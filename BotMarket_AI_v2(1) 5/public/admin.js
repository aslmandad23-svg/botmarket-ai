(function () {
  const { t, esc, loc, money, $, $$ } = BM;
  const A = (path, o = {}) => BM.api(path, { ...o, admin: true });
  BM.add({
    ar: {
      logout: 'خروج', login_title: 'تسجيل دخول الإدارة', password: 'كلمة المرور', login: 'دخول', not_conf_title: 'لوحة الإدارة غير مفعّلة بعد',
      not_conf: 'أضف سراً (Secret) باسم ADMIN_PASSWORD في إعدادات الـ Worker على Cloudflare ثم أعد المحاولة. اختر كلمة مرور طويلة (12 حرفاً أو أكثر).', weak: 'كلمة مرور الإدارة قصيرة؛ يُنصح بـ 12 حرفاً أو أكثر.',
      tab_dash: 'نظرة عامة', tab_orders: 'الطلبات', tab_bots: 'البوتات', tab_leads: 'طلبات التواصل', tab_products: 'المنتجات والأسعار', tab_export: 'تصدير',
      k_orders: 'الطلبات', k_pending: 'بانتظار التأكيد', k_delivered: 'مسلَّمة', k_bots: 'البوتات النشطة', k_msgs: 'رسائل البوتات', k_leads: 'طلبات التواصل', k_ai: 'استهلاك الذكاء الاصطناعي اليوم', k_rev: 'قيمة الطلبات المسلَّمة',
      auto_on: 'تنبيه: التسليم التلقائي بدون تأكيد مفعّل (AUTO_DELIVER=true).',
      ref: 'الطلب', customer: 'العميل', status: 'الحالة', total: 'المبلغ', date: 'التاريخ', bots: 'بوتات', open: 'فتح', none: 'لا يوجد.',
      approve: 'تأكيد الدفع وتسليم البوتات', cancel_o: 'إلغاء الطلب', reopen: 'إعادة فتح', delete_o: 'حذف نهائي', confirm_del: 'حذف الطلب وبوتاته وبيانات عملائه نهائياً؟', confirm_cancel: 'إلغاء الطلب وتعطيل بوتاته؟', pay_ref: 'مرجع الدفع (اختياري)', notes: 'ملاحظات', contact: 'التواصل',
      name: 'الاسم', active: 'مفعّل', disable: 'تعطيل', enable: 'تفعيل', origins: 'النطاقات المسموح بتضمين البوت فيها (https://example.com، افصل بمسافة، واتركه فارغاً للسماح للجميع)', save: 'حفظ', saved: 'تم ✓', message: 'الرسالة',
      price: 'السعر (سنت USD)', enabled: 'متاح للبيع', csv: 'تنزيل الطلبات CSV', json: 'تنزيل نسخة كاملة JSON', export_p: 'نسخ احتياطي لبياناتك. الملفات تحتوي بيانات عملاء، احفظها بأمان.', link: 'رابط', edit: 'إعدادات', msgs: 'رسائل'
    },
    en: {
      logout: 'Logout', login_title: 'Admin sign in', password: 'Password', login: 'Sign in', not_conf_title: 'Admin panel is not enabled yet',
      not_conf: 'Add a Secret named ADMIN_PASSWORD in the Worker settings on Cloudflare, then retry. Choose a long password (12+ characters).', weak: 'The admin password is short; 12+ characters is recommended.',
      tab_dash: 'Overview', tab_orders: 'Orders', tab_bots: 'Bots', tab_leads: 'Leads', tab_products: 'Products & prices', tab_export: 'Export',
      k_orders: 'Orders', k_pending: 'Awaiting confirmation', k_delivered: 'Delivered', k_bots: 'Active bots', k_msgs: 'Bot messages', k_leads: 'Leads', k_ai: 'AI usage today', k_rev: 'Delivered orders value',
      auto_on: 'Warning: automatic delivery without confirmation is on (AUTO_DELIVER=true).',
      ref: 'Order', customer: 'Customer', status: 'Status', total: 'Amount', date: 'Date', bots: 'bots', open: 'Open', none: 'None.',
      approve: 'Confirm payment & deliver bots', cancel_o: 'Cancel order', reopen: 'Reopen', delete_o: 'Delete permanently', confirm_del: 'Permanently delete the order, its bots and customer data?', confirm_cancel: 'Cancel the order and disable its bots?', pay_ref: 'Payment reference (optional)', notes: 'Notes', contact: 'Contact',
      name: 'Name', active: 'Active', disable: 'Disable', enable: 'Enable', origins: 'Origins allowed to embed this bot (https://example.com, space separated, empty = anyone)', save: 'Save', saved: 'Done ✓', message: 'Message',
      price: 'Price (USD cents)', enabled: 'On sale', csv: 'Download orders CSV', json: 'Download full JSON backup', export_p: 'A backup of your data. Files contain customer data — store them safely.', link: 'Link', edit: 'Settings', msgs: 'messages'
    }
  });
  const view = $('#view'), modal = $('#modal'); let tab = 'dash', me;
  const stPill = (s) => `<span class="pill ${{ pending_payment: 'warn', delivered: 'ok', cancelled: 'bad', active: 'ok', disabled: 'bad' }[s] || ''}">${t('st_' + s)}</span>`;
  const closeModal = () => { modal.classList.add('hidden'); modal.innerHTML = ''; };

  function loginView() {
    if (!me.configured) { view.innerHTML = `<div class="panel"><h2>${t('not_conf_title')}</h2><p class="muted">${t('not_conf')}</p></div>`; return; }
    view.innerHTML = `<div class="panel" style="max-width:420px;margin:30px auto"><h2>${t('login_title')}</h2><form id="loginForm"><div class="field"><label>${t('password')}</label><input type="password" id="pw" autocomplete="current-password" required></div><div id="lerr"></div><button type="submit">${t('login')}</button></form></div>`;
    $('#loginForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      try { await A('/api/admin/login', { method: 'POST', body: { password: $('#pw').value } }); me.admin = true; shell(); }
      catch (e) { $('#lerr').innerHTML = `<div class="notice err">${esc(BM.errText(e))}</div>`; }
    });
  }
  function shell() {
    $('#logoutBtn').classList.remove('hidden');
    const tabs = ['dash', 'orders', 'bots', 'leads', 'products', 'export'];
    view.innerHTML = `${me.weak_password ? `<div class="notice">${t('weak')}</div>` : ''}<div class="tabs">${tabs.map((k) => `<button class="${k === tab ? 'on' : 'alt'}" data-tab="${k}">${t('tab_' + k)}</button>`).join('')}</div><div id="tabBody"><p class="muted">${t('loading')}</p></div>`;
    load();
  }
  async function load() {
    const body = $('#tabBody');
    try {
      if (tab === 'dash') {
        const s = await A('/api/admin/stats'); const by = Object.fromEntries(s.orders.map((r) => [r.status, r]));
        const total = s.orders.reduce((a, r) => a + r.c, 0);
        body.innerHTML = `${s.auto_deliver ? `<div class="notice err">${t('auto_on')}</div>` : ''}<div class="kpis">${[[t('k_orders'), total], [t('k_pending'), by.pending_payment?.c || 0], [t('k_delivered'), by.delivered?.c || 0], [t('k_rev'), money(by.delivered?.s || 0)], [t('k_bots'), s.active_bots + ' / ' + s.bots], [t('k_msgs'), s.messages], [t('k_leads'), s.leads], [t('k_ai'), s.ai_today + ' / ' + s.ai_cap]].map(([k, v]) => `<div class="kpi"><span class="muted">${k}</span><b dir="ltr" style="text-align:start">${esc(v)}</b></div>`).join('')}</div>`;
      } else if (tab === 'orders') {
        const { orders } = await A('/api/admin/orders');
        body.innerHTML = orders.length ? `<div class="tablewrap"><table><thead><tr><th>${t('ref')}</th><th>${t('customer')}</th><th>${t('status')}</th><th>${t('total')}</th><th>${t('date')}</th><th></th></tr></thead><tbody>${orders.map((o) => `<tr><td><code>${esc(o.ref)}</code></td><td>${esc(o.name)}<br><small class="muted" dir="auto">${esc(o.contact)}</small></td><td>${stPill(o.status)}</td><td>${money(o.total_cents)}<br><small class="muted">${o.bots} ${t('bots')}</small></td><td>${BM.date(o.created_at)}</td><td><button class="sm" data-open="${o.id}">${t('open')}</button></td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${t('none')}</p>`;
      } else if (tab === 'bots') {
        const { bots } = await A('/api/admin/bots');
        body.innerHTML = bots.length ? bots.map((b) => `<div class="panel" style="margin:10px 0" data-botid="${b.id}"><div class="line"><b>${esc(b.name)}</b><span>${stPill(b.status)} <code>${esc(b.ref)}</code> <small class="muted">${b.msg_count} ${t('msgs')}</small></span></div><div class="field"><label>${t('origins')}</label><input data-origins value="${esc(b.allowed_origins)}"></div><button class="sm" data-botsave="${b.id}">${t('save')}</button> ${b.status === 'active' ? `<button class="danger sm" data-botstatus="disabled" data-id="${b.id}">${t('disable')}</button> <a class="btn alt sm" href="/bot/${b.id}" target="_blank" rel="noopener">${t('link')}</a>` : `<button class="alt sm" data-botstatus="active" data-id="${b.id}">${t('enable')}</button>`} <span data-msg class="muted"></span></div>`).join('') : `<p class="muted">${t('none')}</p>`;
      } else if (tab === 'leads') {
        const { leads } = await A('/api/admin/leads');
        body.innerHTML = leads.length ? `<div class="tablewrap"><table><thead><tr><th>${t('date')}</th><th>${t('name')}</th><th>${t('contact')}</th><th>${t('message')}</th></tr></thead><tbody>${leads.map((l) => `<tr><td>${BM.date(l.created_at)}</td><td>${esc(l.name || '')}</td><td dir="auto">${esc(l.contact)}</td><td dir="auto">${esc(l.message || '')}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${t('none')}</p>`;
      } else if (tab === 'products') {
        const { products } = await A('/api/admin/products');
        body.innerHTML = products.map((p) => `<div class="panel line" data-pid="${p.id}"><b>${p.icon} ${esc(loc(p.name))}</b><span><label>${t('price')} <input type="number" min="0" step="100" data-price value="${p.price_cents}" style="width:120px;display:inline-block"></label> <label><input type="checkbox" data-en ${p.enabled ? 'checked' : ''} style="width:auto"> ${t('enabled')}</label> <button class="sm" data-psave="${p.id}">${t('save')}</button> <span data-msg class="muted"></span></span></div>`).join('');
      } else {
        body.innerHTML = `<div class="panel"><p class="muted">${t('export_p')}</p><a class="btn" href="/api/admin/export?format=csv">${t('csv')}</a> <a class="btn alt" href="/api/admin/export">${t('json')}</a></div>`;
      }
    } catch (e) { if (e.status === 401) { me.admin = false; loginView(); } else body.innerHTML = `<div class="notice err">${esc(BM.errText(e))}</div>`; }
  }
  async function openOrder(id) {
    const o = await A(`/api/admin/order/${id}`);
    modal.innerHTML = `<div class="modal"><div class="head"><h2><code>${esc(o.ref)}</code> ${stPill(o.status)}</h2><button class="alt sm" data-close>${t('close')}</button></div>
<p><b>${esc(o.name)}</b> — <span dir="auto">${esc(o.contact)}</span><br><span class="muted">${BM.date(o.created_at)} · ${money(o.total_cents)}</span></p>${o.notes ? `<p><b>${t('notes')}:</b> <span dir="auto">${esc(o.notes)}</span></p>` : ''}
${o.items.map((b) => `<details><summary>${esc(loc(b.product_name))} — ${esc(b.config.business_name)} ${stPill(b.status)}</summary><pre dir="auto">${esc(JSON.stringify(b.config, null, 2))}</pre>${b.hosted_url ? `<a href="${esc(b.hosted_url)}" target="_blank" rel="noopener">${esc(b.hosted_url)}</a>` : ''}</details>`).join('')}
${o.status === 'pending_payment' ? `<div class="field"><label>${t('pay_ref')}</label><input id="payref" maxlength="100"></div><button data-oact="approve" data-id="${o.id}">${t('approve')}</button> ` : ''}
${o.status === 'cancelled' || o.status === 'delivered' ? `<button class="alt" data-oact="reopen" data-id="${o.id}">${t('reopen')}</button> ` : ''}${o.status !== 'cancelled' ? `<button class="danger" data-oact="cancel" data-id="${o.id}">${t('cancel_o')}</button> ` : ''}<button class="danger" data-oact="delete" data-id="${o.id}">${t('delete_o')}</button><div id="oerr"></div></div>`;
    modal.classList.remove('hidden');
  }

  document.addEventListener('click', async (ev) => {
    const el = ev.target.closest('button,[data-close]'); if (!el) return; const d = el.dataset;
    try {
      if (d.tab) { tab = d.tab; shell(); }
      else if (d.open) await openOrder(d.open);
      else if ('close' in d) closeModal();
      else if (d.oact) {
        if (d.oact === 'delete' && !confirm(t('confirm_del'))) return; if (d.oact === 'cancel' && !confirm(t('confirm_cancel'))) return;
        await A(`/api/admin/order/${d.id}/${d.oact}`, { method: 'POST', body: { payment_ref: ($('#payref') || {}).value || '' } }); closeModal(); load();
      } else if (d.botstatus) { await A(`/api/admin/bot/${d.id}`, { method: 'PUT', body: { status: d.botstatus } }); load(); }
      else if (d.botsave) { const box = el.closest('[data-botid]'); await A(`/api/admin/bot/${d.botsave}`, { method: 'PUT', body: { allowed_origins: $('[data-origins]', box).value } }); $('[data-msg]', box).textContent = t('saved'); }
      else if (d.psave) { const box = el.closest('[data-pid]'); await A(`/api/admin/products/${d.psave}`, { method: 'PUT', body: { price_cents: $('[data-price]', box).value, enabled: $('[data-en]', box).checked } }); $('[data-msg]', box).textContent = t('saved'); }
    } catch (e) { const box = el.closest('[data-botid],[data-pid]'); const m = box && $('[data-msg]', box); if (m) m.textContent = BM.errText(e); else ($('#oerr') || { set innerHTML(v) {} }).innerHTML = `<div class="notice err">${esc(BM.errText(e))}</div>`; }
  });
  modal.addEventListener('click', (ev) => { if (ev.target === modal) closeModal(); });
  $('#logoutBtn').addEventListener('click', async () => { try { await A('/api/admin/logout', { method: 'POST' }); } catch {} me.admin = false; $('#logoutBtn').classList.add('hidden'); loginView(); });

  (async function boot() {
    BM.initLang();
    $('#langBtn').textContent = BM.lang === 'ar' ? 'EN' : 'AR';
    $('#langBtn').addEventListener('click', () => BM.setLang(BM.lang === 'ar' ? 'en' : 'ar'));
    BM.onLang = () => { $('#langBtn').textContent = BM.lang === 'ar' ? 'EN' : 'AR'; me.admin ? shell() : loginView(); };
    try { me = await A('/api/admin/me'); } catch (e) { view.innerHTML = `<div class="notice err">${esc(BM.errText(e))}</div>`; return; }
    me.admin ? shell() : loginView();
  })();
})();
