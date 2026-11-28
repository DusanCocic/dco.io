/* =========================================================================
   DCO.io — interface behaviour
   Language switch · nav · scroll progress · service index · calculator
   counters · contact form · copy to clipboard
   ========================================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------- language */
  var lang = 'en';

  function applyLang() {
    document.documentElement.lang = lang;
    var nodes = document.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].getAttribute('data-' + lang);
      if (v !== null) nodes[i].textContent = v;
    }
    var btns = document.querySelectorAll('.lang button');
    for (var j = 0; j < btns.length; j++) {
      btns[j].setAttribute('aria-pressed', String(btns[j].dataset.lang === lang));
    }
    renderCalc();
  }

  document.querySelector('.lang').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-lang]');
    if (!b || b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    applyLang();
  });

  /* ------------------------------------------------------- nav and header */
  var head = document.getElementById('masthead');
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var bar = document.getElementById('progress');

  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || document.documentElement.scrollTop;
      head.classList.toggle('is-stuck', y > 12);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* current section in the nav */
  var sections = ['services', 'marketing', 'process', 'studio', 'contact'];
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var links = nav.querySelectorAll('a');
        for (var i = 0; i < links.length; i++) {
          links[i].classList.toggle(
            'is-current',
            links[i].getAttribute('href') === '#' + en.target.id
          );
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ------------------------------------------------------- service index */
  var index = document.getElementById('svc-index');
  index.addEventListener('click', function (e) {
    var btn = e.target.closest('.svc__btn');
    if (!btn) return;
    var open = btn.getAttribute('aria-expanded') === 'true';
    var all = index.querySelectorAll('.svc__btn');
    for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
  });

  /* ------------------------------------------------------- the calculator */
  var ids = ['spend', 'cpc', 'cvr', 'close'];
  var inputs = {};
  ids.forEach(function (id) { inputs[id] = document.getElementById(id); });

  function money(n) {
    var s = Math.round(n).toLocaleString('de-DE');
    return '€' + s;
  }
  function dec(n) {
    return '€' + n.toFixed(2).replace('.', ',');
  }
  function pct(n) {
    return String(n).replace('.', ',') + '%';
  }

  function renderCalc() {
    if (!inputs.spend) return;
    var spend = +inputs.spend.value;
    var cpc = +inputs.cpc.value / 100;        // stored in cents
    var cvr = +inputs.cvr.value / 10;         // stored in tenths of a percent
    var close = +inputs.close.value;

    document.getElementById('spend-out').textContent = money(spend);
    document.getElementById('cpc-out').textContent = dec(cpc);
    document.getElementById('cvr-out').textContent = pct(cvr);
    document.getElementById('close-out').textContent = close + '%';

    var clicks = spend / cpc;
    var leads = clicks * (cvr / 100);
    var customers = leads * (close / 100);

    document.getElementById('o-clicks').textContent = Math.round(clicks).toLocaleString('de-DE');
    document.getElementById('o-leads').textContent = Math.round(leads).toLocaleString('de-DE');
    document.getElementById('o-cac').textContent =
      customers >= 1 ? money(spend / customers) : '—';
  }

  ids.forEach(function (id) {
    if (inputs[id]) inputs[id].addEventListener('input', renderCalc);
  });

  /* the calculator is a form for semantics only — never let it navigate */
  var calcForm = document.getElementById('calc');
  if (calcForm) calcForm.addEventListener('submit', function (e) { e.preventDefault(); });

  /* ------------------------------------------------------------- counters */
  function countUp(el) {
    var target = +el.dataset.count;
    var suffix = el.dataset.suffix || '';
    if (el.dataset.plain) { el.textContent = target; return; }
    if (reduced) { el.textContent = target + suffix; return; }
    var t0 = null, dur = 1100;
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var figures = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countUp(en.target);
        seen.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    for (var k = 0; k < figures.length; k++) seen.observe(figures[k]);
  }

  /* --------------------------------------------------------- contact form */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('f-status');

  var COPY = {
    sending: { en: 'Sending…', sr: 'Šaljem…' },
    ok: {
      en: 'Thank you — your message is on its way. We reply within one business day.',
      sr: 'Hvala — poruka je poslata. Odgovaramo u roku od jednog radnog dana.'
    },
    fail: {
      en: 'That did not go through. Write to dcogroup.info@gmail.com and we will pick it up there.',
      sr: 'Slanje nije uspelo. Pišite na dcogroup.info@gmail.com i javljamo se tamo.'
    }
  };

  function mark(field, bad) {
    field.closest('.field').classList.toggle('is-bad', bad);
    return !bad;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('f-name');
    var mail = document.getElementById('f-mail');
    var msg = document.getElementById('f-msg');

    var ok = true;
    ok = mark(name, name.value.trim().length < 2) && ok;
    ok = mark(mail, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim())) && ok;
    ok = mark(msg, msg.value.trim().length < 4) && ok;

    status.className = 'form__status';
    if (!ok) {
      form.querySelector('.is-bad input, .is-bad textarea').focus();
      return;
    }

    /* No backend is wired up yet: hand the message to the mail client so
       nothing is silently dropped. Swap this block for a fetch() to a form
       endpoint once one exists. */
    var subject = 'DCO.io — ' + document.getElementById('f-type').value;
    var body =
      name.value.trim() + ' <' + mail.value.trim() + '>\n\n' + msg.value.trim();
    status.textContent = COPY.sending[lang];

    window.setTimeout(function () {
      window.location.href =
        'mailto:dcogroup.info@gmail.com?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(body);
      status.textContent = COPY.ok[lang];
      status.className = 'form__status ok';
      form.reset();
    }, 250);
  });

  form.addEventListener('input', function (e) {
    var f = e.target.closest('.field');
    if (f) f.classList.remove('is-bad');
  });

  /* ------------------------------------------------------------ clipboard */
  var copyBtn = document.getElementById('copy-mail');
  copyBtn.addEventListener('click', function () {
    var done = function () {
      var before = copyBtn.textContent;
      copyBtn.textContent = lang === 'sr' ? 'Kopirano' : 'Copied';
      window.setTimeout(function () { copyBtn.textContent = before; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(copyBtn.dataset.copy).then(done, function () {});
    }
  });

  /* ----------------------------------------------------------------- misc */
  document.getElementById('yr').textContent = new Date().getFullYear();
  applyLang();
})();
