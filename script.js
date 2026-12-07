(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;

  // Night edition toggle
  try { if (localStorage.getItem('gazette-theme') === 'night') root.setAttribute('data-theme', 'night'); } catch (e) {}
  $$('[data-toggle-theme]').forEach(function (b) {
    var sync = function () { b.textContent = root.getAttribute('data-theme') === 'night' ? '☀ Day edition' : '☾ Night edition'; };
    sync();
    b.addEventListener('click', function () {
      var night = root.getAttribute('data-theme') !== 'night';
      if (night) root.setAttribute('data-theme', 'night'); else root.removeAttribute('data-theme');
      try { localStorage.setItem('gazette-theme', night ? 'night' : 'day'); } catch (e) {}
      sync();
    });
  });


  // Click-to-enlarge for screenshots
  $$('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = b.querySelector('img'); if (!img) return;
      var layer = document.createElement('div'); layer.className = 'zoom-layer';
      layer.innerHTML = '<span>Close ✕</span>'; var big = new Image(); big.src = b.getAttribute('data-full') || img.src; big.alt = img.alt; layer.appendChild(big);
      var close = function () { layer.remove(); document.removeEventListener('keydown', onKey); };
      var onKey = function (e) { if (e.key === 'Escape') close(); };
      layer.addEventListener('click', close); document.addEventListener('keydown', onKey);
      document.body.appendChild(layer);
    });
  });

  // Today's date
  try {
    var d = new Date();
    $$('[data-today]').forEach(function (el) { el.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); });
    $$('[data-year]').forEach(function (el) { el.textContent = d.getFullYear(); });
  } catch (e) {}


  // Project timeline bars: position "today" between start and end
  $$('.timeline-bar').forEach(function (tb) {
    var a = new Date(tb.getAttribute('data-start')), b = new Date(tb.getAttribute('data-end')), n = new Date();
    var pct = Math.max(0, Math.min(100, (n - a) / (b - a) * 100));
    tb.setAttribute('data-pct', pct.toFixed(1));
  });

  // Fill bars / meters when visible
  function fill(scope) {
    $$('.bars i[data-h]', scope).forEach(function (b) { b.style.height = b.getAttribute('data-h') + '%'; });
    $$('.meter b[data-w]', scope).forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; });
    $$('.timeline-bar[data-pct]', scope).forEach(function (tb) { var p = tb.getAttribute('data-pct') + '%'; tb.querySelector('.tb-fill').style.width = p; tb.querySelector('.tb-today').style.left = p; tb.querySelector('.tb-now').style.left = p; });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); fill(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });

    // sticky nav state + active section
    var nav = document.querySelector('.secnav');
    var sentinel = document.querySelector('.masthead');
    if (nav && sentinel) {
      new IntersectionObserver(function (es) { nav.classList.toggle('stuck', !es[0].isIntersecting); }).observe(sentinel);
    }
    var links = $$('.secnav a[href^="#"]'), map = {};
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) map[s.id] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) { links.forEach(function (l) { l.classList.remove('active'); }); map[e.target.id].classList.add('active'); } });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { so.observe(document.getElementById(id)); });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); }); fill(document);
  }
})();

/* Omar's portrait: a small fixed circle that stays on screen on every page */
(function () {
  if (document.querySelector('.me-badge') || document.querySelector('.nav-me')) return;
  var home = /(^|\/)(index\.html)?$/.test(location.pathname) || !/case-/.test(location.pathname);
  var a = document.createElement('a');
  a.className = 'me-badge' + (document.querySelector('.secnav') ? ' has-nav' : '');
  a.href = home ? '#front' : 'index.html#front';
  a.setAttribute('aria-label', 'Omar Essa ElBahtieny, Healthcare Data Analyst. Back to the front page');
  a.innerHTML = '<img src="img/omar-avatar.jpg" alt="" width="120" height="120"><span class="me-tag"><b>Omar Essa ElBahtieny</b>Healthcare Data Analyst</span>';
  document.body.appendChild(a);
})();
/* Front page: show the portrait in the section bar only after scrolling past the big portrait */
(function () {
  var nav = document.querySelector('.secnav'), me = document.querySelector('.nav-me');
  var big = document.querySelector('#front img[src*="lead.jpg"]');
  if (!nav || !me) return;
  if (!big) { nav.classList.add('show-me'); return; }
  var ticking = false;
  function check() { ticking = false; nav.classList.toggle('show-me', big.getBoundingClientRect().bottom < 0); }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
  addEventListener('resize', check); check();
})();