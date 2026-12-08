/* Concept01 — interactions: project index accordion, expand all, scroll spy, reveal, footer dots */
(function () {
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* 1. Project index: one row opens in place */
  var rows = $$('.row');
  function setRow(row, open) {
    var btn = row.querySelector('button');
    if (open) row.setAttribute('data-open', ''); else row.removeAttribute('data-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  rows.forEach(function (row) {
    row.querySelector('button').addEventListener('click', function () {
      var willOpen = !row.hasAttribute('data-open');
      if (!allOpen) rows.forEach(function (r) { if (r !== row) setRow(r, false); });
      setRow(row, willOpen);
      if (willOpen && !allOpen) {
        setTimeout(function () {
          var top = row.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }, 120);
      }
    });
  });

  /* 2. (What I make) — expand / collapse all */
  var allBtn = document.querySelector('[data-all]');
  var allLabel = document.querySelector('[data-all-label]');
  var allOpen = false;
  if (allBtn) {
    allBtn.addEventListener('click', function () {
      allOpen = !allOpen;
      rows.forEach(function (r) { setRow(r, allOpen); });
      allBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
      allBtn.querySelector('svg').style.transform = allOpen ? 'rotate(180deg)' : '';
      if (allLabel) allLabel.textContent = allOpen ? 'Collapse all' : 'Expand all';
    });
  }

  /* 3. Scroll spy: current section stays black, others grey */
  var links = $$('[data-spy]');
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('data-spy')); });
  var dots = $$('.dots i');
  function spy() {
    var k = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= window.innerHeight * 0.35) k = i; });
    if (k !== -1 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) k = secs.length - 1;
    links.forEach(function (a, i) {
      a.classList.toggle('dim', k !== -1 && i !== k);
      if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (dots.length === 2) { dots[0].classList.toggle('on', k === -1); dots[1].classList.toggle('on', k !== -1); }
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();

  /* 4. Reveal on scroll */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
  /* 5. Archive filter */
  var fb = $$('[data-filter]');
  fb.forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-filter');
      fb.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      rows.forEach(function (r) { r.classList.toggle('off', c !== 'all' && r.getAttribute('data-cat') !== c); });
    });
  });
})();

/* copy buttons */
document.querySelectorAll('[data-copy]').forEach(function (b) {
  var label = b.textContent;
  b.addEventListener('click', function () {
    var t = b.getAttribute('data-copy');
    var ok = function () { b.textContent = 'Copied'; b.classList.add('done'); setTimeout(function () { b.textContent = label; b.classList.remove('done'); }, 1600); };
    var fb = function () { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) {} a.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb();
  });
});

/* cover: type the whole line "Oh, you mean" → "Yumin?" quickly, then let the slogan row drop in; Enter jumps to the projects */
(function () {
  var hero = document.querySelector('.hero'); if (!hero) return;
  var l1 = hero.querySelector('.l1'), tx = hero.querySelector('.tx'), caret = hero.querySelector('.caret');
  if (!l1 || !tx || !caret) return;
  var a = l1.textContent, b = tx.textContent;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { hero.classList.remove('typing', 'pre'); } else {
    var rows = [].slice.call(hero.querySelectorAll('.sugg li'));
    rows.forEach(function (r) { r.style.transition = 'none'; });
    hero.classList.add('typing'); void hero.offsetWidth;
    rows.forEach(function (r) { r.style.transition = ''; });
    l1.textContent = ''; tx.textContent = ''; hero.classList.remove('pre');
    var c1 = caret.cloneNode(); c1.classList.add('c1'); l1.appendChild(c1); caret.style.visibility = 'hidden';
    var i = 0, j = 0;
    var t1 = document.createTextNode(''); l1.insertBefore(t1, c1);
    function next(fn, base) { setTimeout(fn, base + Math.random() * base * 0.6); }
    (function typeA() {
      t1.data = a.slice(0, ++i);
      if (i < a.length) next(typeA, a[i - 1] === ' ' ? 70 : 38);
      else setTimeout(function () { c1.remove(); caret.style.visibility = ''; typeB(); }, 160);
    })();
    function typeB() {
      tx.textContent = b.slice(0, ++j);
      if (j < b.length) next(typeB, 55);
      else setTimeout(function () { hero.classList.add('posting'); setTimeout(function () { hero.classList.remove('posting'); hero.classList.remove('typing'); }, 650); }, 200);
    }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.target !== document.body) return;
    var r = hero.getBoundingClientRect(); if (r.bottom < 80) return;
    var w = document.getElementById('work'); if (w) w.scrollIntoView({ behavior: 'smooth' });
  });
})();
