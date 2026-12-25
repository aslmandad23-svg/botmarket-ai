(function () {
  const { t, $ } = BM;
  BM.add({
    ar: { contact_team: 'تواصل مع الفريق', l_name: 'الاسم', l_contact: 'هاتفك أو بريدك *', l_msg: 'رسالتك', l_send: 'إرسال', l_ok: 'وصلت رسالتك، سيتواصل معك الفريق.', ai_note: 'مساعد ذكاء اصطناعي قد يخطئ؛ تحقق من المعلومات المهمة.', clinic_note: 'للمعلومات الإدارية فقط، وليس للتشخيص أو العلاج. في الحالات الطارئة اتصل بالطوارئ فوراً.', not_active: 'هذا البوت غير متاح.', err_contact_invalid: 'أدخل وسيلة تواصل.' },
    en: { contact_team: 'Contact the team', l_name: 'Name', l_contact: 'Your phone or email *', l_msg: 'Your message', l_send: 'Send', l_ok: 'Message received — the team will contact you.', ai_note: 'AI assistant, it may make mistakes; verify important details.', clinic_note: 'Administrative information only — not diagnosis or treatment. In an emergency call emergency services immediately.', not_active: 'This bot is not available.' }
  });
  const id = location.pathname.split('/')[2];
  const token = (/[#&]t=([^&]+)/.exec(location.hash) || [])[1];
  const headers = token ? { 'x-order-token': decodeURIComponent(token) } : {};
  let info, chat;
  function render() {
    const lang = info.languages === 'ar' || info.languages === 'en' ? info.languages : BM.lang;
    $('#name').textContent = info.name;
    const w = $('#warn'); if (info.clinic) { w.textContent = t('clinic_note'); w.classList.remove('hidden'); }
    $('#langBtn').classList.toggle('hidden', info.languages !== 'both');
    $('#langBtn').textContent = BM.lang === 'ar' ? 'EN' : 'AR';
    return lang;
  }
  function mount() {
    chat = BM.chat($('#chat'), { color: info.color, welcome: info.welcome || t('chat_welcome'), send: async (history) => (await BM.api(`/api/bot/${id}/chat`, { method: 'POST', headers, body: { messages: history } })).reply });
  }
  async function boot() {
    BM.initLang();
    try { info = await BM.api(`/api/bot/${id}/info`, { headers }); } catch (e) { $('#name').textContent = t('not_active'); $('#chat').innerHTML = `<div class="notice err" style="margin:16px">${BM.errText(e)}</div>`; $('#leadBtn').classList.add('hidden'); return; }
    if (info.languages === 'ar' || info.languages === 'en') BM.setLang(info.languages);
    document.title = info.name;
    document.documentElement.style.setProperty('--a', info.color);
    render(); mount();
    BM.onLang = () => { render(); mount(); };
    $('#langBtn').addEventListener('click', () => BM.setLang(BM.lang === 'ar' ? 'en' : 'ar'));
    $('#leadBtn').addEventListener('click', () => $('#lead').classList.toggle('hidden'));
    if (info.status !== 'active') $('#leadBtn').classList.add('hidden');
    $('#lead').addEventListener('submit', async (ev) => {
      ev.preventDefault(); const r = $('#l_res');
      try { await BM.api(`/api/bot/${id}/lead`, { method: 'POST', body: { name: $('#l_name').value, contact: $('#l_contact').value, message: $('#l_msg').value } }); r.innerHTML = `<div class="notice ok">${t('l_ok')}</div>`; $('#lead').reset(); }
      catch (e) { r.innerHTML = `<div class="notice err">${BM.esc(BM.errText(e))}</div>`; }
    });
  }
  boot();
})();
