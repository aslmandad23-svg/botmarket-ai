(function () {
  var s = document.currentScript; if (!s) return;
  var id = s.getAttribute('data-bot'); if (!id || !/^[a-z0-9]+$/.test(id)) return;
  var origin = new URL(s.src).origin, pos = s.getAttribute('data-position') === 'left' ? 'left' : 'right';
  var color = s.getAttribute('data-color') || '#57d8cf';
  var btn = document.createElement('button'); btn.type = 'button'; btn.setAttribute('aria-label', 'Chat');
  btn.textContent = '💬';
  btn.style.cssText = 'position:fixed;bottom:18px;' + pos + ':18px;width:58px;height:58px;border-radius:50%;border:0;background:' + color + ';color:#07131c;font-size:26px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35);z-index:2147483646';
  var frame = document.createElement('iframe'); frame.title = 'Chat'; frame.src = origin + '/bot/' + id + '?embed=1'; frame.setAttribute('loading', 'lazy');
  frame.style.cssText = 'position:fixed;bottom:88px;' + pos + ':18px;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 110px));border:1px solid #2a3b55;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.45);z-index:2147483646;display:none;background:#0e1a2d';
  btn.onclick = function () { var open = frame.style.display !== 'none'; frame.style.display = open ? 'none' : 'block'; btn.textContent = open ? '💬' : '✕'; };
  function mount() { document.body.appendChild(frame); document.body.appendChild(btn); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
