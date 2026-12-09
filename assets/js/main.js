// Lepo Event Studio — header state, mobile menu, testimonial slider.
(function () {
  'use strict';

  // ---- header: transparent over the hero, solid once scrolled or with the menu open
  var header = document.querySelector('.site-header');
  var menuBtn = header.querySelector('.menu-btn');
  var mobileNav = header.querySelector('.mobile-nav');
  var menuOpen = false;

  function syncHeader() {
    header.classList.toggle('solid', window.scrollY > 40 || menuOpen);
  }
  function setMenu(open) {
    menuOpen = open;
    header.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    syncHeader();
  }
  menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
  mobileNav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus(); } });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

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
      b.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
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
      if (!reduceMotion) timer = setInterval(function () { show(current + 1); }, 7000);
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

    nav.hidden = false;
    show(0);
    restart();
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
