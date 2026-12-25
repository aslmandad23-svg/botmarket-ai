import { DatabaseSync } from 'node:sqlite';
const norm = (p) => p.map((v) => (v === undefined ? null : v));
export function makeDB() {
  const db = new DatabaseSync(':memory:');
  const mk = (sql, params = []) => {
    const st = {
      sql, params,
      bind(...p) { return mk(sql, norm(p)); },
      async first() { const r = db.prepare(sql).get(...params); return r ? { ...r } : null; },
      async all() { return { results: db.prepare(sql).all(...params).map((r) => ({ ...r })) }; },
      async run() { db.prepare(sql).run(...params); return { success: true }; }
    };
    return st;
  };
  return {
    prepare: (sql) => mk(sql),
    async batch(stmts) { db.exec('BEGIN'); try { const out = []; for (const s of stmts) out.push(await s.all()); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; } },
    raw: db
  };
}
export function makeEnv(extra = {}) {
  const calls = [];
  const env = { DB: makeDB(), ADMIN_PASSWORD: 'correct horse battery', AI: { calls, fail: false, async run(model, input) { calls.push({ model, input }); if (env.AI.fail) throw new Error('boom'); const last = input.messages[input.messages.length - 1].content; return { response: 'MOCK: ' + last }; } }, ...extra };
  return env;
}
export function client(worker, env, base = 'https://shop.example') {
  const jar = {};
  const call = async (path, { method = 'GET', body, headers = {}, ip = '1.1.1.1', cookie = true, raw } = {}) => {
    const h = { 'cf-connecting-ip': ip, ...headers };
    if (body !== undefined) h['content-type'] = 'application/json';
    if (cookie && jar.bm_admin) h.cookie = 'bm_admin=' + jar.bm_admin;
    const res = await worker.fetch(new Request(base + path, { method, headers: h, body: body !== undefined ? (raw ? body : JSON.stringify(body)) : undefined }), env);
    const sc = res.headers.get('set-cookie'); if (sc) { const m = /bm_admin=([^;]*)/.exec(sc); if (m) jar.bm_admin = m[1]; }
    const ct = res.headers.get('content-type') || '';
    return { status: res.status, headers: res.headers, json: ct.includes('json') ? await res.json() : null, text: ct.includes('json') ? null : await res.text() };
  };
  call.jar = jar; return call;
}
export const cfg = (o = {}) => ({ business_name: 'Test Biz', knowledge: 'Open daily. Price 10.', ...o });
