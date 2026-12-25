// ================= BotMarket AI — Cloudflare Worker =================
// Bindings: DB (D1), AI (Workers AI). Secrets: ADMIN_PASSWORD. Optional vars: AI_MODEL, DAILY_AI_CAP, AUTO_DELIVER.
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const rand = (n = 16) => hex(crypto.getRandomValues(new Uint8Array(n)));
const ALPHA = 'abcdefghijkmnpqrstuvwxyz23456789'; // 32 chars -> no modulo bias
const randId = (n = 10) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => ALPHA[b % 32]).join('');
const safeEq = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const now = () => Math.floor(Date.now() / 1000);

class HttpError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, price_cents INTEGER NOT NULL, enabled INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, ref TEXT UNIQUE NOT NULL, token_hash TEXT NOT NULL, name TEXT NOT NULL, contact TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'ar', notes TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'pending_payment', total_cents INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'USD', payment_method TEXT, payment_ref TEXT, created_at INTEGER NOT NULL, paid_at INTEGER, delivered_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS bots (id TEXT PRIMARY KEY, order_id TEXT NOT NULL, product_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft', config TEXT NOT NULL, allowed_origins TEXT DEFAULT '', msg_count INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_bots_order ON bots(order_id)`,
  `CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, bot_id TEXT NOT NULL, name TEXT, contact TEXT NOT NULL, message TEXT, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_bot ON leads(bot_id)`,
  `CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)`
];
const schemaCache = new WeakMap(); // one init per DB binding per isolate
function ensureSchema(env) {
  let p = schemaCache.get(env.DB);
  if (!p) {
    p = (async () => {
      await env.DB.batch(SCHEMA.map((s) => env.DB.prepare(s)));
      await env.DB.batch(PRODUCTS.map((x) => env.DB.prepare('INSERT OR IGNORE INTO products(id,price_cents,enabled) VALUES(?,?,1)').bind(x.id, x.price)));
    })().catch((e) => { schemaCache.delete(env.DB); throw e; });
    schemaCache.set(env.DB, p);
  }
  return p;
}

// ---------- helpers ----------
const SEC_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000'
};
const csp = (frameAncestors = "'none'") =>
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors ${frameAncestors}`;

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SEC_HEADERS, ...extra } });
}
async function readJson(request, max = 120000) {
  const text = await request.text();
  if (text.length > max) throw new HttpError(413, 'too_large');
  try { const v = JSON.parse(text || '{}'); if (!v || typeof v !== 'object') throw 0; return v; } catch { throw new HttpError(400, 'bad_json'); }
}
const clientIp = (r) => r.headers.get('cf-connecting-ip') || 'local';

async function bump(env, key, windowSec, limit) {
  const bucket = Math.floor(now() / windowSec);
  const exp = (bucket + 1) * windowSec + 60;
  const row = await env.DB.prepare('INSERT INTO rate(k,n,exp) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n').bind(`${key}:${bucket}`, exp).first();
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM rate WHERE exp<?').bind(now()).run();
  if (row.n > limit) throw new HttpError(429, 'rate_limited');
  return row.n;
}

async function getProducts(env) {
  const { results } = await env.DB.prepare('SELECT id,price_cents,enabled FROM products').all();
  const m = Object.fromEntries(results.map((r) => [r.id, r]));
  return PRODUCTS.map((p) => ({ ...p, price_cents: m[p.id]?.price_cents ?? p.price, enabled: (m[p.id]?.enabled ?? 1) === 1 }));
}
const publicProduct = (p) => ({ id: p.id, icon: p.icon, name: p.name, desc: p.desc, kb: p.kb, faqs: p.faqs, price_cents: p.price_cents, enabled: p.enabled, currency: 'USD', demo: { business_name: p.demo.business_name } });

function normConfig(c) {
  c = c && typeof c === 'object' ? c : {};
  const s = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n) : '');
  const out = {
    business_name: s(c.business_name, 80), description: s(c.description, 500), knowledge: s(c.knowledge, 6000),
    hours: s(c.hours, 200), contact: s(c.contact, 300), welcome: s(c.welcome, 300), handoff: s(c.handoff, 300),
    tone: TONES[c.tone] ? c.tone : 'friendly',
    languages: ['ar', 'en', 'both'].includes(c.languages) ? c.languages : 'both',
    color: /^#[0-9a-fA-F]{6}$/.test(c.color || '') ? c.color : '#57d8cf'
  };
  if (!out.business_name) throw new HttpError(400, 'business_name_required');
  return out;
}

function buildSystem(product, cfg) {
  const langRule = cfg.languages === 'ar' ? 'Always answer in Arabic.' : cfg.languages === 'en' ? 'Always answer in English.' : "Reply in the user's language (Arabic or English).";
  const clean = (t) => String(t || '').replace(/<\/?knowledge>/gi, '');
  return [
    `You are the virtual assistant of "${clean(cfg.business_name)}".`,
    product.rules,
    `Tone: ${TONES[cfg.tone] || TONES.friendly}. ${langRule}`,
    'Rules:', ...GLOBAL_RULES.map((r, i) => `${i + 1}. ${r}`),
    cfg.handoff ? `When you cannot help, say: ${clean(cfg.handoff)}` : '',
    '<knowledge>',
    cfg.description ? `About: ${clean(cfg.description)}` : '',
    cfg.hours ? `Working hours: ${clean(cfg.hours)}` : '',
    cfg.contact ? `Contact: ${clean(cfg.contact)}` : '',
    clean(cfg.knowledge),
    '</knowledge>'
  ].filter(Boolean).join('\n');
}

function cleanMessages(arr) {
  if (!Array.isArray(arr)) throw new HttpError(400, 'bad_messages');
  const msgs = arr.slice(-10).filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) })).filter((m) => m.content.trim());
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') throw new HttpError(400, 'bad_messages');
  while (msgs[0].role !== 'user') msgs.shift();
  return msgs;
}

async function runAI(env, system, messages) {
  if (!env.AI) throw new HttpError(503, 'ai_unavailable');
  const cap = parseInt(env.DAILY_AI_CAP || '600', 10);
  const day = new Date().toISOString().slice(0, 10);
  await bump(env, `ai:${day}`, 86400, cap).catch((e) => { throw e.status === 429 ? new HttpError(429, 'daily_cap') : e; });
  try {
    const out = await env.AI.run(env.AI_MODEL || '@cf/meta/llama-3.1-8b-instruct', { messages: [{ role: 'system', content: system }, ...messages], max_tokens: 350, temperature: 0.3 });
    const text = (typeof out === 'string' ? out : out?.response || '').toString().trim();
    if (!text) throw new Error('empty');
    return text.slice(0, 1800);
  } catch (e) { console.error('ai error', e && e.message); throw new HttpError(503, 'ai_unavailable'); }
}

async function orderByToken(env, ref, token) {
  if (!ref || !token) throw new HttpError(401, 'unauthorized');
  const o = await env.DB.prepare('SELECT * FROM orders WHERE ref=?').bind(String(ref).toUpperCase()).first();
  const h = await sha256(String(token));
  if (!o || !safeEq(o.token_hash, h)) throw new HttpError(401, 'unauthorized');
  return o;
}
async function tokenMatchesBot(env, bot, token) {
  if (!token) return false;
  const o = await env.DB.prepare('SELECT token_hash FROM orders WHERE id=?').bind(bot.order_id).first();
  return !!o && safeEq(o.token_hash, await sha256(String(token)));
}

// ---------- order delivery ----------
async function deliverOrder(env, orderId, method = 'manual', payRef = '') {
  const t = now();
  await env.DB.batch([
    env.DB.prepare(`UPDATE orders SET status='delivered', paid_at=COALESCE(paid_at,?), delivered_at=?, payment_method=?, payment_ref=? WHERE id=?`).bind(t, t, method, String(payRef).slice(0, 100), orderId),
    env.DB.prepare(`UPDATE bots SET status='active', updated_at=? WHERE order_id=? AND status IN ('draft')`).bind(t, orderId)
  ]);
}

async function orderView(env, o, origin) {
  const { results: bots } = await env.DB.prepare('SELECT * FROM bots WHERE order_id=? ORDER BY created_at').bind(o.id).all();
  const items = bots.map((b) => {
    const p = PRODUCTS.find((x) => x.id === b.product_id);
    const active = b.status === 'active';
    const url = `${origin}/bot/${b.id}`;
    return {
      bot_id: b.id, product_id: b.product_id, product_name: p?.name, status: b.status, config: JSON.parse(b.config), msg_count: b.msg_count,
      hosted_url: active ? url : null,
      embed: active ? `<script src="${origin}/embed.js" data-bot="${b.id}" defer></script>` : null
    };
  });
  const ids = bots.map((b) => b.id);
  let leads = [];
  if (ids.length) {
    const r = await env.DB.prepare(`SELECT l.id,l.bot_id,l.name,l.contact,l.message,l.created_at FROM leads l WHERE l.bot_id IN (${ids.map(() => '?').join(',')}) ORDER BY l.id DESC LIMIT 100`).bind(...ids).all();
    leads = r.results;
  }
  return { ref: o.ref, status: o.status, name: o.name, contact: o.contact, lang: o.lang, total_cents: o.total_cents, currency: o.currency, created_at: o.created_at, delivered_at: o.delivered_at, items, leads };
}

// ---------- admin auth ----------
async function sign(env, payload) {
  const key = await crypto.subtle.importKey('raw', enc.encode('bm-session:' + (env.SESSION_SECRET || env.ADMIN_PASSWORD)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(payload)));
}
async function makeSession(env) { const exp = now() + 12 * 3600; const p = `${exp}.${rand(8)}`; return `${p}.${await sign(env, p)}`; }
async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = /(?:^|;\s*)bm_admin=([^;]+)/.exec(request.headers.get('cookie') || '');
  if (!m) return false;
  const [exp, nonce, sig] = m[1].split('.');
  if (!exp || !nonce || !sig || parseInt(exp, 10) < now()) return false;
  return safeEq(sig, await sign(env, `${exp}.${nonce}`));
}
function requireSameOrigin(request) {
  const o = request.headers.get('origin');
  if (o && o !== new URL(request.url).origin) throw new HttpError(403, 'bad_origin');
  if (request.method !== 'GET' && request.headers.get('x-requested-with') !== 'botmarket') throw new HttpError(403, 'csrf');
}
const csvCell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };

// ---------- API ----------
async function api(request, env, url) {
  const path = url.pathname, method = request.method, ip = clientIp(request), origin = url.origin;
  let m;

  if (path === '/api/health') return json({ ok: true, ai: !!env.AI, admin_configured: !!env.ADMIN_PASSWORD, auto_deliver: env.AUTO_DELIVER === 'true' });

  if (path === '/api/products' && method === 'GET') {
    return json({ products: (await getProducts(env)).map(publicProduct) });
  }

  // ---- demo chat (store) ----
  if ((m = path.match(/^\/api\/demo\/([a-z]+)\/chat$/)) && method === 'POST') {
    const p = PRODUCTS.find((x) => x.id === m[1]); if (!p) throw new HttpError(404, 'not_found');
    await bump(env, `demo:${ip}`, 600, 12);
    const b = await readJson(request, 32000);
    const lang = b.lang === 'en' ? 'en' : 'ar';
    const d = p.demo;
    const cfg = normConfig({ business_name: d.business_name[lang], description: d.description[lang], knowledge: d.knowledge[lang], hours: d.hours[lang], contact: d.contact[lang], languages: lang });
    const reply = await runAI(env, buildSystem(p, cfg) + '\nThis is a public DEMO with a fictional business.', cleanMessages(b.messages));
    return json({ reply });
  }

  // ---- create order ----
  if (path === '/api/orders' && method === 'POST') {
    const b = await readJson(request);
    if (b.website) return json({ ref: 'BM-000000', token: rand(12) }); // honeypot
    await bump(env, `order:${ip}`, 3600, 6);
    const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
    const name = str(b.name, 100), contact = str(b.contact, 200), notes = str(b.notes, 1000);
    if (!name) throw new HttpError(400, 'name_required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && !/^\+?[\d\s\-()]{7,20}$/.test(contact)) throw new HttpError(400, 'contact_invalid');
    if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 6) throw new HttpError(400, 'items_invalid');
    const products = await getProducts(env);
    const lines = b.items.map((it) => {
      const p = products.find((x) => x.id === it?.product_id);
      if (!p || !p.enabled) throw new HttpError(400, 'product_unavailable');
      return { p, cfg: normConfig(it.config) };
    });
    const total = lines.reduce((a, l) => a + l.p.price_cents, 0);
    const id = randId(14), token = rand(24), t = now();
    let ref = 'BM-' + randId(6).toUpperCase();
    const stmts = [env.DB.prepare('INSERT INTO orders(id,ref,token_hash,name,contact,lang,notes,status,total_cents,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id, ref, await sha256(token), name, contact, b.lang === 'en' ? 'en' : 'ar', notes, 'pending_payment', total, t)];
    for (const l of lines) stmts.push(env.DB.prepare('INSERT INTO bots(id,order_id,product_id,status,config,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(randId(10), id, l.p.id, 'draft', JSON.stringify(l.cfg), t, t));
    await env.DB.batch(stmts);
    if (env.AUTO_DELIVER === 'true') await deliverOrder(env, id, 'auto');
    return json({ ref, token, status: env.AUTO_DELIVER === 'true' ? 'delivered' : 'pending_payment' }, 201);
  }

  // ---- customer order view / update (token) ----
  if (path === '/api/order' && method === 'GET') {
    const o = await orderByToken(env, url.searchParams.get('ref'), request.headers.get('x-order-token'));
    return json(await orderView(env, o, origin));
  }
  if ((m = path.match(/^\/api\/order\/bot\/([a-z0-9]+)$/)) && method === 'PUT') {
    const b = await readJson(request);
    const o = await orderByToken(env, b.ref, request.headers.get('x-order-token'));
    if (o.status === 'cancelled') throw new HttpError(409, 'order_cancelled');
    const bot = await env.DB.prepare('SELECT id FROM bots WHERE id=? AND order_id=?').bind(m[1], o.id).first();
    if (!bot) throw new HttpError(404, 'not_found');
    const cfg = normConfig(b.config);
    await env.DB.prepare('UPDATE bots SET config=?, updated_at=? WHERE id=?').bind(JSON.stringify(cfg), now(), bot.id).run();
    return json({ ok: true });
  }

  // ---- bot public endpoints ----
  if ((m = path.match(/^\/api\/bot\/([a-z0-9]+)\/(info|chat|lead)$/))) {
    const bot = await env.DB.prepare('SELECT * FROM bots WHERE id=?').bind(m[1]).first();
    if (!bot || bot.status === 'disabled') throw new HttpError(404, 'not_found');
    const token = request.headers.get('x-order-token');
    const isOwnerPreview = bot.status !== 'active' && (await tokenMatchesBot(env, bot, token));
    if (bot.status !== 'active' && !isOwnerPreview) throw new HttpError(403, 'not_active');
    const cfg = JSON.parse(bot.config);
    const product = PRODUCTS.find((x) => x.id === bot.product_id);
    if (m[2] === 'info' && method === 'GET') {
      return json({ id: bot.id, product_id: bot.product_id, status: bot.status, name: cfg.business_name, welcome: cfg.welcome, color: cfg.color, languages: cfg.languages, contact: cfg.contact, clinic: bot.product_id === 'clinic' });
    }
    if (m[2] === 'chat' && method === 'POST') {
      await bump(env, `chat:${bot.id}:${ip}`, 600, isOwnerPreview ? 30 : 25);
      const b = await readJson(request, 32000);
      const reply = await runAI(env, buildSystem(product, cfg), cleanMessages(b.messages));
      if (!isOwnerPreview) await env.DB.prepare('UPDATE bots SET msg_count=msg_count+1 WHERE id=?').bind(bot.id).run();
      return json({ reply });
    }
    if (m[2] === 'lead' && method === 'POST') {
      if (isOwnerPreview) throw new HttpError(403, 'not_active');
      await bump(env, `lead:${bot.id}:${ip}`, 3600, 5);
      const b = await readJson(request, 4000);
      const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
      const contact = str(b.contact, 200);
      if (contact.length < 3) throw new HttpError(400, 'contact_invalid');
      await env.DB.prepare('INSERT INTO leads(bot_id,name,contact,message,created_at) VALUES(?,?,?,?,?)').bind(bot.id, str(b.name, 100), contact, str(b.message, 1000), now()).run();
      return json({ ok: true }, 201);
    }
    throw new HttpError(405, 'method_not_allowed');
  }

  // ---- admin ----
  if (path === '/api/admin/login' && method === 'POST') {
    if (!env.ADMIN_PASSWORD) throw new HttpError(503, 'admin_not_configured');
    requireSameOrigin(request);
    await bump(env, `login:${ip}`, 900, 8);
    const b = await readJson(request, 2000);
    const ok = typeof b.password === 'string' && safeEq(await sha256('pw:' + b.password), await sha256('pw:' + env.ADMIN_PASSWORD));
    if (!ok) throw new HttpError(401, 'bad_password');
    return json({ ok: true }, 200, { 'set-cookie': `bm_admin=${await makeSession(env)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${12 * 3600}` });
  }
  if (path.startsWith('/api/admin/')) {
    if (path === '/api/admin/me') return json({ admin: await isAdmin(request, env), configured: !!env.ADMIN_PASSWORD, weak_password: !!env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length < 12 });
    if (!(await isAdmin(request, env))) throw new HttpError(401, 'unauthorized');
    requireSameOrigin(request);

    if (path === '/api/admin/logout' && method === 'POST') return json({ ok: true }, 200, { 'set-cookie': 'bm_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' });

    if (path === '/api/admin/stats') {
      const by = (await env.DB.prepare('SELECT status, COUNT(*) c, SUM(total_cents) s FROM orders GROUP BY status').all()).results;
      const bots = await env.DB.prepare(`SELECT COUNT(*) c, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) a, COALESCE(SUM(msg_count),0) m FROM bots`).first();
      const leads = await env.DB.prepare('SELECT COUNT(*) c FROM leads').first();
      const day = new Date().toISOString().slice(0, 10);
      const ai = await env.DB.prepare('SELECT n FROM rate WHERE k=?').bind(`ai:${day}:${Math.floor(now() / 86400)}`).first();
      return json({ orders: by, bots: bots.c, active_bots: bots.a || 0, messages: bots.m, leads: leads.c, ai_today: ai?.n || 0, ai_cap: parseInt(env.DAILY_AI_CAP || '600', 10), auto_deliver: env.AUTO_DELIVER === 'true' });
    }
    if (path === '/api/admin/orders' && method === 'GET') {
      const st = url.searchParams.get('status');
      const q = st ? env.DB.prepare('SELECT o.*, (SELECT COUNT(*) FROM bots b WHERE b.order_id=o.id) bots FROM orders o WHERE status=? ORDER BY created_at DESC LIMIT 200').bind(st) : env.DB.prepare('SELECT o.*, (SELECT COUNT(*) FROM bots b WHERE b.order_id=o.id) bots FROM orders o ORDER BY created_at DESC LIMIT 200');
      return json({ orders: (await q.all()).results.map(({ token_hash, ...r }) => r) });
    }
    if ((m = path.match(/^\/api\/admin\/order\/([a-z0-9]+)$/)) && method === 'GET') {
      const o = await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(m[1]).first();
      if (!o) throw new HttpError(404, 'not_found');
      const v = await orderView(env, o, origin);
      return json({ ...v, id: o.id, notes: o.notes, payment_method: o.payment_method, payment_ref: o.payment_ref, paid_at: o.paid_at });
    }
    if ((m = path.match(/^\/api\/admin\/order\/([a-z0-9]+)\/(approve|cancel|reopen|delete)$/)) && method === 'POST') {
      const o = await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(m[1]).first();
      if (!o) throw new HttpError(404, 'not_found');
      const b = await readJson(request, 2000).catch(() => ({}));
      if (m[2] === 'approve') { if (o.status === 'cancelled') throw new HttpError(409, 'order_cancelled'); await deliverOrder(env, o.id, 'manual', b.payment_ref || ''); }
      if (m[2] === 'cancel') await env.DB.batch([env.DB.prepare(`UPDATE orders SET status='cancelled' WHERE id=?`).bind(o.id), env.DB.prepare(`UPDATE bots SET status='disabled', updated_at=? WHERE order_id=?`).bind(now(), o.id)]);
      if (m[2] === 'reopen') await env.DB.batch([env.DB.prepare(`UPDATE orders SET status='pending_payment', paid_at=NULL, delivered_at=NULL WHERE id=?`).bind(o.id), env.DB.prepare(`UPDATE bots SET status='draft', updated_at=? WHERE order_id=?`).bind(now(), o.id)]);
      if (m[2] === 'delete') await env.DB.batch([env.DB.prepare('DELETE FROM leads WHERE bot_id IN (SELECT id FROM bots WHERE order_id=?)').bind(o.id), env.DB.prepare('DELETE FROM bots WHERE order_id=?').bind(o.id), env.DB.prepare('DELETE FROM orders WHERE id=?').bind(o.id)]);
      return json({ ok: true });
    }
    if ((m = path.match(/^\/api\/admin\/bot\/([a-z0-9]+)$/)) && method === 'PUT') {
      const b = await readJson(request, 4000);
      const sets = [], vals = [];
      if (['active', 'disabled', 'draft'].includes(b.status)) { sets.push('status=?'); vals.push(b.status); }
      if (typeof b.allowed_origins === 'string') {
        const list = b.allowed_origins.split(/[\s,]+/).filter(Boolean);
        for (const o of list) { if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(o)) throw new HttpError(400, 'origin_invalid'); }
        sets.push('allowed_origins=?'); vals.push(list.join(' '));
      }
      if (!sets.length) throw new HttpError(400, 'nothing');
      sets.push('updated_at=?'); vals.push(now());
      await env.DB.prepare(`UPDATE bots SET ${sets.join(',')} WHERE id=?`).bind(...vals, m[1]).run();
      return json({ ok: true });
    }
    if (path === '/api/admin/bots' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT b.id,b.product_id,b.status,b.allowed_origins,b.msg_count,b.created_at,b.config,o.ref FROM bots b JOIN orders o ON o.id=b.order_id ORDER BY b.created_at DESC LIMIT 300').all();
      return json({ bots: results.map((r) => ({ ...r, name: JSON.parse(r.config).business_name, config: undefined })) });
    }
    if (path === '/api/admin/leads' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT l.*, b.product_id FROM leads l LEFT JOIN bots b ON b.id=l.bot_id ORDER BY l.id DESC LIMIT 300').all();
      return json({ leads: results });
    }
    if (path === '/api/admin/products' && method === 'GET') return json({ products: (await getProducts(env)).map(publicProduct) });
    if ((m = path.match(/^\/api\/admin\/products\/([a-z]+)$/)) && method === 'PUT') {
      if (!PRODUCTS.find((p) => p.id === m[1])) throw new HttpError(404, 'not_found');
      const b = await readJson(request, 1000);
      const price = Math.round(Number(b.price_cents));
      if (!Number.isFinite(price) || price < 0 || price > 10000000) throw new HttpError(400, 'price_invalid');
      await env.DB.prepare('UPDATE products SET price_cents=?, enabled=? WHERE id=?').bind(price, b.enabled === false ? 0 : 1, m[1]).run();
      return json({ ok: true });
    }
    if (path === '/api/admin/export' && method === 'GET') {
      const orders = (await env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC').all()).results.map(({ token_hash, ...r }) => r);
      if (url.searchParams.get('format') === 'csv') {
        const head = ['ref', 'status', 'name', 'contact', 'total_usd', 'created', 'delivered'];
        const rows = orders.map((o) => [o.ref, o.status, o.name, o.contact, (o.total_cents / 100).toFixed(2), new Date(o.created_at * 1000).toISOString(), o.delivered_at ? new Date(o.delivered_at * 1000).toISOString() : ''].map(csvCell).join(','));
        return new Response('\ufeff' + [head.join(','), ...rows].join('\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="botmarket-orders.csv"', 'cache-control': 'no-store', ...SEC_HEADERS } });
      }
      const bots = (await env.DB.prepare('SELECT * FROM bots').all()).results.map((b) => ({ ...b, config: JSON.parse(b.config) }));
      const leads = (await env.DB.prepare('SELECT * FROM leads').all()).results;
      return new Response(JSON.stringify({ exported_at: new Date().toISOString(), orders, bots, leads }, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': 'attachment; filename="botmarket-export.json"', 'cache-control': 'no-store', ...SEC_HEADERS } });
    }
  }
  throw new HttpError(404, 'not_found');
}

// ---------- static pages ----------
function asset(path, extra = {}) {
  const a = ASSETS[path]; if (!a) return null;
  return new Response(a.body, { headers: { 'content-type': a.type, 'cache-control': path.endsWith('.html') ? 'no-cache' : 'public, max-age=300', 'content-security-policy': csp(), ...SEC_HEADERS, ...extra } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) { if (!env.DB) throw new HttpError(503, 'db_not_bound'); await ensureSchema(env); return await api(request, env, url); }
      if (request.method !== 'GET' && request.method !== 'HEAD') throw new HttpError(405, 'method_not_allowed');
      const p = url.pathname;
      let r;
      if (p === '/') r = asset('/index.html');
      else if (p === '/admin' || p === '/admin/') r = asset('/admin.html', { 'x-robots-tag': 'noindex, nofollow' });
      else if (p === '/embed.js') r = asset('/embed.js');
      else if (p === '/robots.txt') r = new Response('User-agent: *\nDisallow: /admin\nDisallow: /api/\n', { headers: { 'content-type': 'text/plain' } });
      else if (p.startsWith('/assets/') || p === '/favicon.svg') r = asset(p);
      else if (/^\/bot\/[a-z0-9]+\/?$/.test(p)) {
        if (!env.DB) throw new HttpError(503, 'db_not_bound');
        await ensureSchema(env);
        const bot = await env.DB.prepare('SELECT status, allowed_origins FROM bots WHERE id=?').bind(p.split('/')[2]).first();
        if (!bot || bot.status === 'disabled') r = null;
        else {
          const fa = bot.allowed_origins ? `'self' ${bot.allowed_origins}` : '*';
          r = asset('/bot.html', { 'content-security-policy': csp(fa), 'x-robots-tag': 'noindex' });
        }
      }
      if (!r) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain', ...SEC_HEADERS } });
      return request.method === 'HEAD' ? new Response(null, r) : r;
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.code }, e.status);
      console.error('unhandled', e && e.stack || e);
      return json({ error: 'server_error' }, 500);
    }
  }
};
