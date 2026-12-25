(function () {
  const dict = { ar: {}, en: {} };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const BM = {
    lang: 'ar', ls,
    add(d) { for (const l in d) Object.assign(dict[l], d[l]); },
    t(k, vars) { let s = dict[BM.lang][k] ?? dict.en[k] ?? k; if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]); return s; },
    esc: (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    loc: (o) => (o ? o[BM.lang] || o.en || '' : ''),
    money: (c) => '$' + (c % 100 ? (c / 100).toFixed(2) : c / 100),
    date: (s) => new Date(s * 1000).toLocaleString(BM.lang === 'ar' ? 'ar' : 'en-GB'),
    $: (s, r = document) => r.querySelector(s), $$: (s, r = document) => [...r.querySelectorAll(s)],
    async api(path, { method = 'GET', body, headers = {}, admin = false } = {}) {
      const h = { ...headers }; if (body) h['content-type'] = 'application/json'; if (admin) h['x-requested-with'] = 'botmarket';
      let res; try { res = await fetch(path, { method, headers: h, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' }); } catch { const e = new Error('network'); e.code = 'network'; throw e; }
      const ct = res.headers.get('content-type') || ''; const data = ct.includes('json') ? await res.json().catch(() => ({})) : {};
      if (!res.ok) { const e = new Error(data.error || 'error'); e.code = data.error || 'server_error'; e.status = res.status; throw e; }
      return data;
    },
    errText(e) { const k = 'err_' + (e && e.code); const v = dict[BM.lang][k]; return v || BM.t('err_generic'); },
    applyStatic() {
      document.documentElement.lang = BM.lang; document.documentElement.dir = BM.lang === 'ar' ? 'rtl' : 'ltr';
      BM.$$('[data-i18n]').forEach((el) => { el.textContent = BM.t(el.dataset.i18n); });
      BM.$$('[data-i18n-ph]').forEach((el) => { el.placeholder = BM.t(el.dataset.i18nPh); });
    },
    setLang(l) { BM.lang = l === 'en' ? 'en' : 'ar'; ls.set('bm_lang', BM.lang); BM.applyStatic(); if (BM.onLang) BM.onLang(); },
    initLang() {
      const q = new URLSearchParams(location.search).get('lang');
      const saved = ls.get('bm_lang');
      BM.lang = q === 'en' || q === 'ar' ? q : saved || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en');
      BM.applyStatic();
    },
    // reusable chat box. opts: {send(history)->reply, welcome, color}
    chat(root, opts) {
      root.innerHTML = '<div class="chatbox"><div class="msgs" aria-live="polite"></div><form class="chatfoot"><input maxlength="500" autocomplete="off"><button type="submit"></button></form></div>';
      const box = BM.$('.chatbox', root), msgs = BM.$('.msgs', root), form = BM.$('form', root), input = BM.$('input', root), btn = BM.$('button', root);
      if (opts.color) box.style.setProperty('--ub', opts.color + '55');
      const hist = []; let busy = false;
      const label = () => { input.placeholder = BM.t('chat_ph'); btn.textContent = BM.t('send'); };
      label();
      const add = (txt, cls) => { const d = document.createElement('div'); d.className = 'msg ' + (cls || ''); d.textContent = txt; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; };
      add(opts.welcome || BM.t('chat_welcome'));
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault(); const v = input.value.trim(); if (!v || busy) return;
        input.value = ''; add(v, 'user'); hist.push({ role: 'user', content: v }); busy = true; btn.disabled = true;
        const typing = add('…', 'typing');
        try { const reply = await opts.send(hist.slice(-8)); typing.remove(); add(reply); hist.push({ role: 'assistant', content: reply }); }
        catch (e) { typing.remove(); hist.pop(); add(BM.errText(e), 'err'); }
        busy = false; btn.disabled = false; input.focus();
      });
      return { relabel: label };
    }
  };
  BM.add({
    ar: {
      send: 'إرسال', chat_ph: 'اكتب سؤالك…', chat_welcome: 'أهلاً! كيف أقدر أساعدك؟', close: 'إغلاق', save: 'حفظ', cancel: 'إلغاء', loading: 'جارٍ التحميل…',
      err_generic: 'حدث خطأ غير متوقع، حاول مرة أخرى.', err_network: 'تعذر الاتصال بالخادم.', err_rate_limited: 'محاولات كثيرة، انتظر قليلاً ثم حاول.', err_daily_cap: 'بلغ المساعد حدّه اليومي المجاني، حاول غداً أو تواصل معنا مباشرة.',
      err_ai_unavailable: 'المساعد غير متاح حالياً، حاول بعد قليل.', err_not_active: 'هذا البوت غير مفعّل بعد.', err_not_found: 'غير موجود.', err_unauthorized: 'غير مصرح.', err_bad_password: 'كلمة المرور غير صحيحة.',
      err_name_required: 'الاسم مطلوب.', err_contact_invalid: 'أدخل بريداً إلكترونياً أو رقم هاتف صحيحاً.', err_business_name_required: 'اسم النشاط مطلوب لكل بوت.', err_items_invalid: 'السلة فارغة أو تتجاوز 6 عناصر.', err_product_unavailable: 'منتج غير متاح حالياً.', err_too_large: 'المحتوى أكبر من الحد المسموح.', err_order_cancelled: 'الطلب ملغى.', err_admin_not_configured: 'لم يُضبط ADMIN_PASSWORD بعد.', err_origin_invalid: 'النطاق غير صالح (يجب أن يبدأ بـ https://).', err_price_invalid: 'سعر غير صالح.',
      st_pending_payment: 'بانتظار التأكيد', st_delivered: 'تم التسليم', st_cancelled: 'ملغى', st_draft: 'قيد التجهيز', st_active: 'مفعّل', st_disabled: 'معطّل'
    },
    en: {
      send: 'Send', chat_ph: 'Type your question…', chat_welcome: 'Hello! How can I help you?', close: 'Close', save: 'Save', cancel: 'Cancel', loading: 'Loading…',
      err_generic: 'Something went wrong, please try again.', err_network: 'Could not reach the server.', err_rate_limited: 'Too many attempts, please wait a bit.', err_daily_cap: 'The assistant reached its free daily limit. Please try tomorrow or contact us directly.',
      err_ai_unavailable: 'The assistant is unavailable right now, try again shortly.', err_not_active: 'This bot is not active yet.', err_not_found: 'Not found.', err_unauthorized: 'Unauthorized.', err_bad_password: 'Wrong password.',
      err_name_required: 'Name is required.', err_contact_invalid: 'Enter a valid email or phone number.', err_business_name_required: 'A business name is required for every bot.', err_items_invalid: 'Cart is empty or has more than 6 items.', err_product_unavailable: 'Product currently unavailable.', err_too_large: 'Content is too large.', err_order_cancelled: 'Order is cancelled.', err_admin_not_configured: 'ADMIN_PASSWORD is not set yet.', err_origin_invalid: 'Invalid origin (must start with https://).', err_price_invalid: 'Invalid price.',
      st_pending_payment: 'Awaiting confirmation', st_delivered: 'Delivered', st_cancelled: 'Cancelled', st_draft: 'Being prepared', st_active: 'Active', st_disabled: 'Disabled'
    }
  });
  window.BM = BM;
})();
