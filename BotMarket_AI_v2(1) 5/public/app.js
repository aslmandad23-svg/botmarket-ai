(function () {
  const { t, esc, loc, money, $, $$, api, ls } = BM;
  BM.add({
    ar: {
      nav_home: 'الرئيسية', nav_orders: 'طلباتي', nav_cart: 'السلة', nav_admin: 'الإدارة', footer: '© 2026 BotMarket AI',
      hero_pill: 'حلول ذكية للأعمال', hero_h1a: 'بوت ذكاء اصطناعي', hero_h1b: 'يخدم عملاءك 24/7', hero_p: 'اختر النوع المناسب، خصّصه بمعلومات نشاطك، ويصلك جاهزاً: رابط محادثة وكود تضمين لموقعك.', hero_cta: 'استكشف المنتجات', hero_box: 'نماذج قابلة للتخصيص حسب نشاطك، ومدعومة بذكاء اصطناعي حقيقي.', hero_n: '6 أنواع بوتات',
      catalog: 'منتجاتنا', customizable: 'قابل للتخصيص', sample_price: 'سعر تجريبي', add: 'أضف للسلة', added: 'في السلة ✓', details: 'التفاصيل / جرّب', unavailable: 'غير متاح حالياً',
      how: 'كيف يعمل؟', s1: 'اختر البوت المناسب لنشاطك', s2: 'عبّئ معلومات نشاطك (الخدمات، الأسعار، ساعات العمل)', s3: 'أرسل الطلب، ونتواصل معك لتأكيده', s4: 'بعد التأكيد يُفعَّل بوتك تلقائياً مع رابط وكود تضمين',
      notice_pay: 'الدفع الإلكتروني غير مفعّل بعد. بعد إرسال الطلب سنتواصل معك لتأكيده والاتفاق على الدفع، ثم يُسلَّم البوت تلقائياً.',
      try_bot: 'جرّب البوت (نشاط وهمي)', faq: 'أسئلة شائعة', demo_note: 'تجربة على نشاط افتراضي. بوتك سيعرف معلومات نشاطك أنت.',
      cart_title: 'سلة المشتريات', cart_empty: 'السلة فارغة.', remove: 'حذف', total: 'الإجمالي', checkout: 'متابعة وتخصيص البوتات', browse: 'تصفح المنتجات',
      co_title: 'إتمام الطلب', co_you: 'بياناتك', f_name: 'الاسم', f_contact: 'وسيلة التواصل (بريد أو هاتف)', f_notes: 'ملاحظات (اختياري)', co_bots: 'خصّص بوتاتك', submit: 'إرسال الطلب',
      c_business_name: 'اسم النشاط *', c_description: 'نبذة عن النشاط', c_knowledge: 'قاعدة المعرفة', c_knowledge_h: 'اكتب هنا كل ما يجب أن يعرفه البوت. هو يجيب فقط من هذه المعلومات.', c_hours: 'ساعات العمل', c_contact: 'بيانات التواصل (تظهر للعميل)', c_welcome: 'رسالة الترحيب', c_handoff: 'ماذا يقول عندما لا يعرف؟', c_tone: 'الأسلوب', c_languages: 'اللغة', c_color: 'اللون',
      tone_friendly: 'ودود', tone_formal: 'رسمي', tone_concise: 'مختصر', lang_ar: 'العربية', lang_en: 'الإنجليزية', lang_both: 'حسب لغة العميل',
      done_title: 'تم استلام طلبك', done_p: 'احتفظ برابط هذه الصفحة؛ هو مفتاحك لمتابعة الطلب وتعديل بوتك. حفظناه أيضاً في هذا المتصفح (طلباتي).', ref: 'رقم الطلب',
      orders_title: 'طلباتي (على هذا المتصفح)', orders_empty: 'لا توجد طلبات محفوظة هنا. افتح رابط طلبك إن كان لديك.',
      ord_status: 'حالة الطلب', ord_wait: 'سنتواصل معك على {c} لتأكيد الطلب. يمكنك تجربة بوتك وتعديل معلوماته الآن.', ord_ok: 'تم التسليم! بوتك مفعّل. انسخ الكود أدناه والصقه في صفحات موقعك، أو شارك الرابط.',
      ord_cancelled: 'هذا الطلب ملغى.', test_bot: 'جرّب بوتك', edit: 'تعديل المعلومات', saved: 'تم الحفظ ✓', hosted: 'رابط المحادثة', embed: 'كود التضمين (الصقه قبل </body>)', copy: 'نسخ', copied: 'تم النسخ ✓',
      leads: 'طلبات التواصل الواردة', leads_empty: 'لا توجد طلبات تواصل بعد.', not_found_order: 'الطلب غير موجود أو الرابط غير صحيح.', msgs: 'رسائل'
    },
    en: {
      nav_home: 'Home', nav_orders: 'My orders', nav_cart: 'Cart', nav_admin: 'Admin', footer: '© 2026 BotMarket AI',
      hero_pill: 'Smart solutions for business', hero_h1a: 'An AI bot that serves', hero_h1b: 'your customers 24/7', hero_p: 'Pick the right type, customize it with your business info, and receive it ready: a chat link and an embed code for your site.', hero_cta: 'Explore products', hero_box: 'Customizable bots for your business, powered by real AI.', hero_n: '6 bot types',
      catalog: 'Our products', customizable: 'Customizable', sample_price: 'sample price', add: 'Add to cart', added: 'In cart ✓', details: 'Details / Try it', unavailable: 'Currently unavailable',
      how: 'How it works', s1: 'Pick the bot that fits your business', s2: 'Fill in your business info (services, prices, hours)', s3: 'Submit the order and we contact you to confirm', s4: 'After confirmation your bot activates automatically with a link and embed code',
      notice_pay: 'Online payment is not enabled yet. After you submit, we contact you to confirm and agree on payment, then the bot is delivered automatically.',
      try_bot: 'Try the bot (fictional business)', faq: 'FAQ', demo_note: 'Demo on a fictional business. Your bot will know YOUR business.',
      cart_title: 'Shopping cart', cart_empty: 'Your cart is empty.', remove: 'Remove', total: 'Total', checkout: 'Continue & customize bots', browse: 'Browse products',
      co_title: 'Checkout', co_you: 'Your details', f_name: 'Name', f_contact: 'Contact (email or phone)', f_notes: 'Notes (optional)', co_bots: 'Customize your bots', submit: 'Submit order',
      c_business_name: 'Business name *', c_description: 'About the business', c_knowledge: 'Knowledge base', c_knowledge_h: 'Write everything the bot should know. It answers only from this information.', c_hours: 'Working hours', c_contact: 'Contact details (shown to customers)', c_welcome: 'Welcome message', c_handoff: 'What should it say when it does not know?', c_tone: 'Tone', c_languages: 'Language', c_color: 'Color',
      tone_friendly: 'Friendly', tone_formal: 'Formal', tone_concise: 'Concise', lang_ar: 'Arabic', lang_en: 'English', lang_both: 'Match the customer',
      done_title: 'Order received', done_p: 'Keep this page link — it is your key to track the order and edit your bot. We also saved it in this browser (My orders).', ref: 'Order ref',
      orders_title: 'My orders (this browser)', orders_empty: 'No saved orders here. Open your order link if you have one.',
      ord_status: 'Order status', ord_wait: 'We will contact you at {c} to confirm. You can test your bot and edit its info now.', ord_ok: 'Delivered! Your bot is live. Copy the code below into your site pages, or share the link.',
      ord_cancelled: 'This order is cancelled.', test_bot: 'Test your bot', edit: 'Edit info', saved: 'Saved ✓', hosted: 'Chat link', embed: 'Embed code (paste before </body>)', copy: 'Copy', copied: 'Copied ✓',
      leads: 'Incoming contact requests', leads_empty: 'No contact requests yet.', not_found_order: 'Order not found or the link is wrong.', msgs: 'messages'
    }
  });

  let products = [], cart = [], orders = [];
  try { cart = JSON.parse(ls.get('bm_cart') || '[]'); orders = JSON.parse(ls.get('bm_orders') || '[]'); } catch {}
  const view = $('#view'), modal = $('#modal');
  const saveCart = () => { ls.set('bm_cart', JSON.stringify(cart)); $('#count').textContent = cart.length; };
  const prod = (id) => products.find((p) => p.id === id);

  function cfgFields(prefix, cfg, p) {
    const v = (k) => esc(cfg[k] || '');
    const sel = (k, opts, pre) => `<select data-k="${k}">${opts.map((o) => `<option value="${o}" ${cfg[k] === o ? 'selected' : ''}>${t(pre + o)}</option>`).join('')}</select>`;
    return `<div class="field"><label>${t('c_business_name')}</label><input data-k="business_name" maxlength="80" value="${v('business_name')}"></div>
<div class="field"><label>${t('c_description')}</label><textarea data-k="description" maxlength="500" rows="2">${v('description')}</textarea></div>
<div class="field"><label>${t('c_knowledge')} — ${esc(loc(p.kb))}</label><textarea data-k="knowledge" maxlength="6000" rows="7">${v('knowledge')}</textarea><small>${t('c_knowledge_h')}</small></div>
<div class="grid2"><div class="field"><label>${t('c_hours')}</label><input data-k="hours" maxlength="200" value="${v('hours')}"></div><div class="field"><label>${t('c_contact')}</label><input data-k="contact" maxlength="300" value="${v('contact')}"></div></div>
<div class="field"><label>${t('c_welcome')}</label><input data-k="welcome" maxlength="300" value="${v('welcome')}"></div>
<div class="field"><label>${t('c_handoff')}</label><input data-k="handoff" maxlength="300" value="${v('handoff')}"></div>
<div class="grid"><div class="field"><label>${t('c_tone')}</label>${sel('tone', ['friendly', 'formal', 'concise'], 'tone_')}</div><div class="field"><label>${t('c_languages')}</label>${sel('languages', ['both', 'ar', 'en'], 'lang_')}</div><div class="field"><label>${t('c_color')}</label><input type="color" data-k="color" value="${esc(cfg.color || '#57d8cf')}"></div></div>`;
  }
  const readCfg = (root) => Object.fromEntries($$('[data-k]', root).map((e) => [e.dataset.k, e.value]));

  // ---------- views ----------
  function home() {
    view.innerHTML = `<section class="hero"><div><span class="pill">${t('hero_pill')}</span><h1>${t('hero_h1a')} <span>${t('hero_h1b')}</span></h1><p class="muted">${t('hero_p')}</p><a class="btn" href="#catalog" data-act="scroll">${t('hero_cta')}</a></div><div class="heroBox"><div style="font-size:46px">✦</div><h2>BotMarket AI</h2><p class="muted">${t('hero_box')}</p><span class="pill">${t('hero_n')}</span></div></section>
<section id="catalog"><h2>${t('catalog')}</h2><div class="grid">${products.map((p) => `<article class="card"><div class="emoji">${p.icon}</div><span class="pill">${t('customizable')}</span><h3>${esc(loc(p.name))}</h3><p>${esc(loc(p.desc))}</p><b class="price">${money(p.price_cents)} <small class="muted">${t('sample_price')}</small></b><div>${p.enabled ? `<button data-act="add" data-id="${p.id}">${cart.includes(p.id) ? t('added') : t('add')}</button>` : `<span class="muted">${t('unavailable')}</span>`}<button class="alt" data-act="detail" data-id="${p.id}">${t('details')}</button></div></article>`).join('')}</div></section>
<section><h2>${t('how')}</h2><ol class="steps"><li>${t('s1')}</li><li>${t('s2')}</li><li>${t('s3')}</li><li>${t('s4')}</li></ol></section>
<div class="notice">${t('notice_pay')}</div>`;
  }

  function openDetail(id) {
    const p = prod(id);
    modal.innerHTML = `<div class="modal"><div class="head"><div><div class="emoji">${p.icon}</div><h2>${esc(loc(p.name))}</h2></div><button class="alt sm" data-act="closemodal">${t('close')}</button></div><p class="muted">${esc(loc(p.desc))}</p><b class="price">${money(p.price_cents)} <small class="muted">${t('sample_price')}</small></b>
<h3>${t('try_bot')}</h3><p class="muted"><small>${esc(loc(p.demo.business_name))} — ${t('demo_note')}</small></p><div id="demoChat"></div>
<h3>${t('faq')}</h3>${p.faqs.map((f) => `<details><summary>${esc(loc(f.q))}</summary><p class="muted">${esc(loc(f.a))}</p></details>`).join('')}
<p>${p.enabled ? `<button data-act="add" data-id="${p.id}" data-close="1">${t('add')}</button>` : ''}</p></div>`;
    modal.classList.remove('hidden');
    BM.chat($('#demoChat'), { welcome: t('chat_welcome'), send: async (history) => (await api(`/api/demo/${p.id}/chat`, { method: 'POST', body: { messages: history, lang: BM.lang } })).reply });
  }
  const closeModal = () => { modal.classList.add('hidden'); modal.innerHTML = ''; };

  function cartView() {
    const items = cart.map(prod).filter(Boolean);
    if (!items.length) { view.innerHTML = `<h2>${t('cart_title')}</h2><div class="panel"><p class="muted">${t('cart_empty')}</p><a class="btn" href="#/">${t('browse')}</a></div>`; return; }
    view.innerHTML = `<h2>${t('cart_title')}</h2><div class="panel">${items.map((p) => `<div class="line"><span>${p.icon} ${esc(loc(p.name))}</span><b>${money(p.price_cents)}</b><button class="alt sm" data-act="remove" data-id="${p.id}">${t('remove')}</button></div>`).join('')}<h3>${t('total')}: ${money(items.reduce((a, p) => a + p.price_cents, 0))} <small class="muted">(${t('sample_price')})</small></h3><a class="btn" href="#/checkout">${t('checkout')}</a></div><div class="notice">${t('notice_pay')}</div>`;
  }

  function checkoutView() {
    const items = cart.map(prod).filter(Boolean);
    if (!items.length) { location.hash = '#/cart'; return; }
    view.innerHTML = `<h2>${t('co_title')}</h2><form id="coForm" novalidate><div class="panel"><h3>${t('co_you')}</h3><div class="grid2"><div class="field"><label>${t('f_name')}</label><input id="f_name" maxlength="100" autocomplete="name" required></div><div class="field"><label>${t('f_contact')}</label><input id="f_contact" maxlength="200" autocomplete="email" required></div></div><div class="field"><label>${t('f_notes')}</label><textarea id="f_notes" maxlength="1000" rows="2"></textarea></div><div class="hp" aria-hidden="true"><input id="f_site" tabindex="-1" autocomplete="off"></div></div>
<h3>${t('co_bots')}</h3>${items.map((p, i) => `<details open data-product="${p.id}"><summary>${p.icon} ${esc(loc(p.name))}</summary>${cfgFields('i' + i, { tone: 'friendly', languages: 'both', color: '#57d8cf' }, p)}</details>`).join('')}
<div class="notice">${t('notice_pay')}</div><div id="coErr"></div><p><b>${t('total')}: ${money(items.reduce((a, p) => a + p.price_cents, 0))}</b> <small class="muted">(${t('sample_price')})</small></p><button type="submit" id="coBtn">${t('submit')}</button></form>`;
  }

  async function submitOrder(ev) {
    ev.preventDefault();
    const err = $('#coErr'), btn = $('#coBtn'); err.innerHTML = ''; btn.disabled = true;
    try {
      const body = { name: $('#f_name').value, contact: $('#f_contact').value, notes: $('#f_notes').value, website: $('#f_site').value, lang: BM.lang, items: $$('details[data-product]').map((d) => ({ product_id: d.dataset.product, config: readCfg(d) })) };
      const r = await api('/api/orders', { method: 'POST', body });
      orders.unshift({ ref: r.ref, token: r.token, date: Date.now() }); ls.set('bm_orders', JSON.stringify(orders.slice(0, 30)));
      cart = []; saveCart(); location.hash = `#/order/${r.ref}/${r.token}/new`;
    } catch (e) { err.innerHTML = `<div class="notice err">${esc(BM.errText(e))}</div>`; btn.disabled = false; err.scrollIntoView({ block: 'center' }); }
  }

  function ordersView() {
    view.innerHTML = `<h2>${t('orders_title')}</h2>` + (orders.length ? orders.map((o) => `<div class="panel line"><b>${esc(o.ref)}</b><span class="muted">${new Date(o.date).toLocaleString(BM.lang === 'ar' ? 'ar' : 'en-GB')}</span><a class="btn sm" href="#/order/${esc(o.ref)}/${esc(o.token)}">${t('details')}</a></div>`).join('') : `<div class="panel muted">${t('orders_empty')}</div>`);
  }

  async function orderView(ref, token, isNew) {
    view.innerHTML = `<p class="muted">${t('loading')}</p>`;
    let o;
    try { o = await api(`/api/order?ref=${encodeURIComponent(ref)}`, { headers: { 'x-order-token': token } }); }
    catch (e) { view.innerHTML = `<div class="notice err">${t('not_found_order')}</div>`; return; }
    if (!orders.find((x) => x.ref === o.ref)) { orders.unshift({ ref: o.ref, token, date: Date.now() }); ls.set('bm_orders', JSON.stringify(orders.slice(0, 30))); }
    const stCls = { pending_payment: 'warn', delivered: 'ok', cancelled: 'bad' }[o.status];
    const msg = o.status === 'delivered' ? t('ord_ok') : o.status === 'cancelled' ? t('ord_cancelled') : t('ord_wait', { c: esc(o.contact) });
    view.innerHTML = `${isNew ? `<div class="notice ok"><b>${t('done_title')}</b><br>${t('done_p')}</div>` : ''}
<h2>${t('ref')}: <code>${esc(o.ref)}</code></h2><div class="status"><span class="pill ${stCls}">${t('st_' + o.status)}</span><span class="pill">${money(o.total_cents)}</span></div><div class="notice ${o.status === 'delivered' ? 'ok' : ''}">${msg}</div>
${o.items.map((b) => `<div class="panel" data-bot="${b.bot_id}" style="margin:12px 0"><div class="line"><b>${esc(loc(b.product_name))} — ${esc(b.config.business_name)}</b><span class="pill ${b.status === 'active' ? 'ok' : ''}">${t('st_' + b.status)}</span></div>
${b.status === 'active' ? `<div class="field"><label>${t('hosted')}</label><pre>${esc(b.hosted_url)}</pre><button class="alt sm" data-act="copy" data-text="${esc(b.hosted_url)}">${t('copy')}</button></div><div class="field"><label>${t('embed')}</label><pre>${esc(b.embed)}</pre><button class="alt sm" data-act="copy" data-text="${esc(b.embed)}">${t('copy')}</button></div>` : ''}
${o.status !== 'cancelled' ? `<h3>${t('test_bot')}</h3><iframe title="bot" src="/bot/${b.bot_id}#t=${encodeURIComponent(token)}" style="width:100%;height:420px;border:1px solid var(--line);border-radius:14px;background:#0e1a2d" loading="lazy"></iframe>
<details><summary>${t('edit')}</summary><div class="cfg">${cfgFields('e', b.config, prod(b.product_id) || { kb: {} })}</div><button data-act="savebot" data-ref="${esc(o.ref)}" data-id="${b.bot_id}">${t('save')}</button> <span class="muted" data-saved></span></details>` : ''}</div>`).join('')}
${o.status === 'delivered' || o.leads.length ? `<h3>${t('leads')}</h3>${o.leads.length ? `<div class="tablewrap"><table><tbody>${o.leads.map((l) => `<tr><td>${BM.date(l.created_at)}</td><td>${esc(l.name || '')}</td><td dir="auto">${esc(l.contact)}</td><td dir="auto">${esc(l.message || '')}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${t('leads_empty')}</p>`}` : ''}`;
    view.dataset.token = token;
  }

  // ---------- router ----------
  function route(keepScroll) {
    closeModal();
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    if (keepScroll !== true) window.scrollTo(0, 0);
    if (parts[0] === 'cart') cartView();
    else if (parts[0] === 'checkout') checkoutView();
    else if (parts[0] === 'orders') ordersView();
    else if (parts[0] === 'order' && parts[1] && parts[2]) orderView(decodeURIComponent(parts[1]), decodeURIComponent(parts[2]), parts[3] === 'new');
    else home();
  }

  document.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, id = el.dataset.id;
    if (a === 'scroll') { ev.preventDefault(); $('#catalog') && $('#catalog').scrollIntoView({ behavior: 'smooth' }); }
    if (a === 'add') { if (!cart.includes(id)) cart.push(id); saveCart(); if (el.dataset.close) closeModal(); route(true); }
    if (a === 'remove') { cart = cart.filter((x) => x !== id); saveCart(); cartView(); }
    if (a === 'detail') openDetail(id);
    if (a === 'closemodal') closeModal();
    if (a === 'copy') { try { await navigator.clipboard.writeText(el.dataset.text); el.textContent = t('copied'); } catch { const r = document.createRange(); r.selectNodeContents(el.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); } }
    if (a === 'savebot') {
      const box = el.closest('[data-bot]'), tag = $('[data-saved]', box); el.disabled = true;
      try { await api(`/api/order/bot/${id}`, { method: 'PUT', headers: { 'x-order-token': view.dataset.token }, body: { ref: el.dataset.ref, config: readCfg($('.cfg', box)) } }); tag.textContent = t('saved'); }
      catch (e) { tag.textContent = BM.errText(e); }
      el.disabled = false;
    }
  });
  modal.addEventListener('click', (ev) => { if (ev.target === modal) closeModal(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeModal(); });
  document.addEventListener('submit', (ev) => { if (ev.target.id === 'coForm') submitOrder(ev); });
  window.addEventListener('hashchange', () => route());

  async function boot() {
    BM.initLang();
    $('#langBtn').textContent = BM.lang === 'ar' ? 'EN' : 'AR';
    $('#langBtn').addEventListener('click', () => BM.setLang(BM.lang === 'ar' ? 'en' : 'ar'));
    BM.onLang = () => { $('#langBtn').textContent = BM.lang === 'ar' ? 'EN' : 'AR'; if (location.hash.startsWith('#/checkout')) { /* keep typed form */ } else route(); };
    try { products = (await api('/api/products')).products; } catch (e) { view.innerHTML = `<div class="notice err">${esc(BM.errText(e))}</div>`; return; }
    cart = cart.filter((id) => prod(id)); saveCart(); route();
  }
  boot();
})();
