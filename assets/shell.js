/* Testovex shared header behaviour: mobile menu, current-page highlight and (homepage only) the light/dark switch. */
(function () {
  'use strict';
  var head = document.getElementById('nxHead');
  if (!head) return;
  var menu = document.getElementById('nxMenu');
  if (menu) menu.addEventListener('click', function () {
    var open = head.classList.toggle('open'); menu.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { head.classList.remove('open'); if (menu) menu.setAttribute('aria-expanded', 'false'); } });
  var here = (location.pathname || '/').replace(/\.html$/, '').replace(/\/$/, '') || '/';
  [].forEach.call(head.querySelectorAll('.nx-links a'), function (a) {
    var p = (a.getAttribute('href') || '').split('#')[0].replace(/\.html$/, '').replace(/\/$/, '') || '/';
    if (p === here) a.setAttribute('aria-current', 'page');
  });
  // Theme switch: only shown where the page opts in with data-theme-switch (the homepage).
  var tb = document.getElementById('nxTheme');
  if (tb && document.documentElement.hasAttribute('data-theme-switch')) {
    tb.classList.add('on');
    var sun = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    var moon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    var paint = function () {
      var t = document.documentElement.getAttribute('data-theme');
      tb.innerHTML = t === 'dark' ? sun : moon;
      tb.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      tb.title = tb.getAttribute('aria-label');
    };
    paint();
    // No saved choice: keep following the system setting, including if it changes after the page loads.
    try {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var follow = function () {
        var saved = null; try { saved = localStorage.getItem('tvx_theme'); } catch (e) {}
        if (saved === 'dark' || saved === 'light') return;
        document.documentElement.setAttribute('data-theme', mq.matches ? 'dark' : 'light');
        paint();
      };
      if (mq.addEventListener) mq.addEventListener('change', follow); else if (mq.addListener) mq.addListener(follow);
      follow();
    } catch (e) {}
    tb.addEventListener('click', function () {
      var n = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', n);
      try { localStorage.setItem('tvx_theme', n); } catch (e) {}
      paint();
    });
  }
})();

/* Show clean addresses: if a page is opened as /name.html, drop the extension from the address bar. */
(function () {
  try {
    if (!/^(www\.)?testovex\.com$/.test(location.hostname)) return;
    var p = location.pathname;
    if (!/\.html$/.test(p)) return;
    history.replaceState(null, '', p.replace(/\/index\.html$/, '/').replace(/\.html$/, '') + location.search + location.hash);
  } catch (e) {}
})();

/* Product videos: swap the thumbnail for the YouTube player (privacy-enhanced domain) only when clicked. */
(function () {
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('button.vid[data-yt]');
    if (!b) return;
    var id = b.getAttribute('data-yt');
    if (!/^[\w-]{11}$/.test(id)) return;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1';
    f.title = b.getAttribute('data-title') || 'Testovex video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    b.innerHTML = ''; b.appendChild(f); b.classList.add('on'); b.removeAttribute('type');
    b.style.cursor = 'default'; b.style.setProperty('--x', '0');
  });
})();

/* Assistant: load the chat script only when the visitor starts to use the page (scroll, tap, key), or a few seconds
   after load. It is large and not needed for the first paint. */
(function () {
  var started = false;
  function load() {
    if (started) return; started = true;
    var s = document.createElement('script');
    s.src = '/assets/chatbot.min.js?v=13'; s.defer = true;
    document.body.appendChild(s);
  }
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (e) { addEventListener(e, load, { once: true, passive: true }); });
  var kick = function () { setTimeout(load, 5000); };
  if (document.readyState === 'complete') kick(); else addEventListener('load', kick);
})();
