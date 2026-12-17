// Lepo Event Studio — header state, mobile menu, testimonial slider.
(function () {
  'use strict';

  // ---- interface text in the page language (Serbian is the main language, /en/ is English)
  var sr = /^sr/i.test(document.documentElement.lang);
  var t = sr
    ? { menu: 'Meni', close: 'Zatvori', quote: 'Prikaži utisak ', copied: 'Email adresa je kopirana: ', write: 'Pišite nam na ' }
    : { menu: 'Menu', close: 'Close', quote: 'Show testimonial ', copied: 'Email address copied: ', write: 'Write to us at ' };

  // ---- header: transparent over the hero, solid once scrolled or with the menu open
  var header = document.querySelector('.site-header');
  var menuBtn = header.querySelector('.menu-btn');
  var mobileNav = header.querySelector('.mobile-nav');
  var menuOpen = false;

  function syncHeader() {
    header.classList.toggle('solid', header.hasAttribute('data-solid') || window.scrollY > 40 || menuOpen);
  }
  function setMenu(open) {
    menuOpen = open;
    header.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? t.close : t.menu;
    syncHeader();
  }
  menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
  mobileNav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus(); } });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // ---- "back to top" links and the logo: #top is the fixed header, so the
  // browser cannot scroll to it on its own; scroll the page itself instead.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#top"]');
    if (!a) return;
    e.preventDefault();
    if (menuOpen) setMenu(false);
    var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  });

  // ---- testimonials
  var data = document.getElementById('quotes');
  var quotes = [];
  try { quotes = JSON.parse(data.textContent); } catch (err) { quotes = []; }
  var nav = document.querySelector('.quote-nav');
  if (quotes.length > 1 && nav) {
    var quoteEl = document.querySelector('.stories blockquote');
    var coupleEl = document.querySelector('.stories figcaption');
    var dotsEl = nav.querySelector('.dots');
    var current = 0;
    var timer = null;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var dots = quotes.map(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', t.quote + (i + 1));
      b.addEventListener('click', function () { show(i); restart(); });
      dotsEl.appendChild(b);
      return b;
    });

    function show(i) {
      current = (i + quotes.length) % quotes.length;
      quoteEl.textContent = quotes[current].quote;
      coupleEl.textContent = '— ' + quotes[current].couple;
      dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === current)); });
    }
    function restart() {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(function () { show(current + 1); }, 14000);
    }

    nav.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () { show(current + Number(b.dataset.step)); restart(); });
    });
    // pause while the visitor reads or uses the controls
    var stories = document.getElementById('stories');
    stories.addEventListener('mouseenter', function () { clearInterval(timer); });
    stories.addEventListener('mouseleave', restart);
    stories.addEventListener('focusin', function () { clearInterval(timer); });
    stories.addEventListener('focusout', function (e) { if (!stories.contains(e.relatedTarget)) restart(); });

    // keep the section the height of the longest testimonial, so the page does not jump
    var figure = quoteEl.parentNode;
    function fitHeight() {
      figure.style.minHeight = '';
      var max = 0;
      quotes.forEach(function (_, i) { show(i); max = Math.max(max, figure.offsetHeight); });
      figure.style.minHeight = max + 'px';
      show(current);
    }
    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(fitHeight, 150); });
    if (document.fonts) document.fonts.ready.then(fitHeight);

    nav.hidden = false;
    fitHeight();
    show(0);
    restart();
  }

  // ---- email links: the mail app opens if the visitor has one; the address is also
  // copied and a notice shown, because on many computers mailto: does nothing.
  var toast = document.querySelector('.toast');
  var toastTimer = null;
  function notify(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    void toast.offsetWidth;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.hidden = true; }, 300);
    }, 5000);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }
  document.querySelectorAll('[data-copy-email]').forEach(function (a) {
    a.addEventListener('click', function () {
      var email = a.getAttribute('data-copy-email');
      copyText(email).then(
        function () { notify(t.copied + email); },
        function () { notify(t.write + email); }
      );
    });
  });

  // ---- full gallery: lightbox
  var box = document.querySelector('.lightbox');
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  if (box && links.length && box.showModal) {
    var big = box.querySelector('img');
    var count = box.querySelector('.lightbox-count');
    var index = 0;
    var opener = null;
    var showPhoto = function (i) {
      index = (i + links.length) % links.length;
      var a = links[index];
      big.src = a.getAttribute('href');
      big.width = +a.getAttribute('data-w');
      big.height = +a.getAttribute('data-h');
      big.alt = a.querySelector('img').alt;
      count.textContent = (index + 1) + ' / ' + links.length;
      new Image().src = links[(index + 1) % links.length].getAttribute('href');
    };
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        opener = a;
        showPhoto(i);
        box.showModal();
      });
    });
    box.querySelector('.lightbox-prev').addEventListener('click', function () { showPhoto(index - 1); });
    box.querySelector('.lightbox-next').addEventListener('click', function () { showPhoto(index + 1); });
    box.querySelector('.lightbox-close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('close', function () { if (opener) opener.focus(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') showPhoto(index - 1);
      if (e.key === 'ArrowRight') showPhoto(index + 1);
    });
    var touchX = null;
    box.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) showPhoto(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
