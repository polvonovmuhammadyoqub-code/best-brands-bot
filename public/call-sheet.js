/* Qo'ng'iroq oynasi: tel: havolasi ishlamaydigan joylarda (ilova ichidagi ko'rinish, iframe, kompyuter)
   raqamni ko'rsatadi, nusxalash va Telegram tugmalarini beradi. Telefonning oddiy brauzerida to'g'ridan-to'g'ri qo'ng'iroq qiladi. */
(function () {
  var s = document.currentScript, TG = (s && s.getAttribute('data-tg')) || '', ACC = (s && s.getAttribute('data-accent')) || '#1f6f5c';
  var T = {
    uz: { t: "Qo'ng'iroq qilish", c: "Qo'ng'iroq", cp: "Raqamni nusxalash", ok: "Nusxa olindi", tg: "Telegram'da yozish", x: "Yopish", h: "Agar qo'ng'iroq ochilmasa, raqamni nusxalab telefoningizdan tering." },
    ru: { t: "Позвонить", c: "Позвонить", cp: "Скопировать номер", ok: "Скопировано", tg: "Написать в Telegram", x: "Закрыть", h: "Если звонок не открылся, скопируйте номер и наберите его с телефона." },
    en: { t: "Call us", c: "Call", cp: "Copy number", ok: "Copied", tg: "Message on Telegram", x: "Close", h: "If the call does not open, copy the number and dial it from your phone." }
  };
  function L() { var l = (document.documentElement.lang || 'uz').slice(0, 2); return T[l] ? T[l] : T.uz; }
  var inFrame = false; try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  var touch = matchMedia('(pointer:coarse)').matches;
  var css = '.cs-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,16,.48);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s}' +
    '.cs-bg.on{opacity:1}.cs{width:min(440px,100%);background:#fff;color:#16181d;border-radius:22px 22px 0 0;padding:22px 20px calc(18px + env(safe-area-inset-bottom));font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;transform:translateY(30px);transition:transform .25s;box-shadow:0 -10px 40px rgba(0,0,0,.2)}' +
    '@media(min-width:700px){.cs-bg{align-items:center}.cs{border-radius:22px}}.cs-bg.on .cs{transform:none}' +
    '.cs h3,.cs .cs-n{font-family:system-ui,-apple-system,"Segoe UI",sans-serif!important}.cs h3{margin:0 0 4px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#6b7078;font-weight:600}.cs .cs-n{font-size:28px;font-weight:700;letter-spacing:.01em;margin:2px 0 16px;user-select:all}' +
    '.cs a,.cs button{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:14px;font:600 16px system-ui,-apple-system,sans-serif;text-decoration:none;cursor:pointer;margin-top:10px}' +
    '.cs .cs-c{background:' + ACC + ';color:#fff}.cs .cs-cp{background:#f1f2f4;color:#16181d}.cs .cs-tg{background:#e8f3fb;color:#1f78b4}.cs .cs-x{background:none;color:#6b7078;font-weight:500;padding:10px}.cs p{margin:12px 0 0;font-size:13px;color:#7a7f87}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function fmt(n) { var d = n.replace(/[^\d+]/g, ''); var m = d.match(/^\+998(\d\d)(\d{3})(\d\d)(\d\d)$/); return m ? '+998 ' + m[1] + ' ' + m[2] + ' ' + m[3] + ' ' + m[4] : d; }
  function copy(txt, b) {
    var done = function () { var t = L(); b.textContent = '✓ ' + t.ok; setTimeout(function () { b.textContent = t.cp; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fb); else fb();
    function fb() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
  }
  function open(num) {
    var t = L(), raw = num.replace(/[^\d+]/g, ''), bg = document.createElement('div');
    bg.className = 'cs-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-modal', 'true');
    bg.innerHTML = '<div class="cs"><h3></h3><div class="cs-n"></div><a class="cs-c" data-cs href="tel:' + raw + '" target="_top"></a><button class="cs-cp" type="button"></button>' +
      (TG ? '<a class="cs-tg" target="_blank" rel="noopener" href="https://t.me/' + TG.replace(/^@/, '') + '"></a>' : '') + '<button class="cs-x" type="button"></button><p></p></div>';
    bg.querySelector('h3').textContent = t.t; bg.querySelector('.cs-n').textContent = fmt(num);
    bg.querySelector('.cs-c').textContent = '📞 ' + t.c; bg.querySelector('.cs-cp').textContent = t.cp; bg.querySelector('.cs-x').textContent = t.x; bg.querySelector('p').textContent = t.h;
    if (TG) bg.querySelector('.cs-tg').textContent = t.tg + ' · ' + TG;
    function close() { bg.classList.remove('on'); setTimeout(function () { bg.remove(); }, 220); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('.cs-x')) close(); if (e.target.closest('.cs-cp')) copy(raw, e.target.closest('.cs-cp')); });
    document.addEventListener('keydown', esc);
    document.body.appendChild(bg); requestAnimationFrame(function () { bg.classList.add('on'); bg.querySelector('.cs-c').focus({ preventScroll: true }); });
  }
  window.openCallSheet = open;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (!a || a.hasAttribute('data-cs')) return;
    if (touch && !inFrame) return; /* oddiy telefon brauzeri: tel: o'zi ishlaydi */
    e.preventDefault(); e.stopPropagation(); open(a.getAttribute('href').slice(4));
  }, true);
})();
