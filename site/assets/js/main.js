(function () {
  'use strict';
  var D = window.EXIMO || { countries: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inSub = /\/(countries|visas)\//.test(location.pathname);
  var root = document.documentElement.getAttribute('data-root') || (inSub ? '../' : '');

  // Drawer
  var drawer = $('#drawer');
  var openBtn = $('[data-drawer-open]');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (openBtn) openBtn.addEventListener('click', function () { setDrawer(true); });
  $$('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });

  // Sentence finder
  $$('[data-finder]').forEach(function (f) {
    var g = $('[data-f-goal]', f), c = $('[data-f-country]', f);
    var meta = f.parentNode.querySelector('.finder-meta');
    var bnSlugs = (f.getAttribute('data-bn') || '').split(',');
    function update() {
      var country = D.countries.find(function (x) { return x.slug === c.value; });
      if (!country) return;
      var v = country.visas[g.value];
      var dir = f.hasAttribute('data-bn') && bnSlugs.indexOf(country.slug) > -1 ? 'bn/countries/' : 'countries/';
      $('[data-f-link]', f).href = root + dir + country.slug + '.html#' + g.value;
      $$('[data-goal]', f.parentNode).forEach(function (b) {
        var on = b.getAttribute('data-goal') === g.value;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
      });
      if (meta) {
        $('[data-f-name]', meta).textContent = v.name;
        $('[data-f-time]', meta).textContent = 'Typical processing: ' + v.time;
      }
    }
    g.addEventListener('change', update); c.addEventListener('change', update); update();
    $$('[data-goal]', f.parentNode).forEach(function (b) {
      b.addEventListener('click', function () { g.value = b.getAttribute('data-goal'); update(); });
    });
  });

  // Region filter for country cards
  $$('[data-filter]').forEach(function (bar) {
    var list = bar.nextElementSibling;
    $$('button', bar).forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        $$('button', bar).forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-region]', list).forEach(function (a) { a.hidden = f !== 'all' && a.getAttribute('data-region') !== f; });
      });
    });
  });

  // Requirement checklists (saved per device)
  var isBn = document.documentElement.lang === 'bn';
  var digits = function (s) { return isBn ? String(s).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : String(s); };
  $$('[data-checklist]').forEach(function (ck) {
    var key = 'eximo-ck-' + ck.getAttribute('data-checklist'), saved = [];
    try { saved = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { saved = []; }
    var boxes = $$('[data-ck]', ck);
    function upd() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      $('[data-ck-count]', ck).textContent = digits(n + ' / ' + boxes.length);
      $('[data-ck-bar]', ck).style.width = (n / boxes.length * 100) + '%';
      ck.classList.toggle('is-done', n === boxes.length);
    }
    boxes.forEach(function (b) {
      b.checked = saved.indexOf(b.getAttribute('data-ck')) > -1;
      b.addEventListener('change', function () {
        var on = boxes.filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-ck'); });
        try { localStorage.setItem(key, JSON.stringify(on)); } catch (e) {}
        upd();
      });
    });
    upd();
  });

  // Mobile action bar appears once the visitor scrolls past the first screen
  var mb = $('[data-mbar]');
  if (mb) {
    var onScroll = function () { mb.classList.toggle('is-on', window.scrollY > 320); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Reveal-on-scroll, bar-chart growth and count-up figures
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; io.unobserve(el);
        if (el.hasAttribute('data-count')) countUp(el);
        else el.classList.add('in');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    var vh = window.innerHeight;
    $$('.svc > a, .dcards > a, .mk, .steps li, .lcards > a, .grid-3 > *, .faq details, .ck, .result').forEach(function (el, i) {
      if (el.getBoundingClientRect().top < vh) return;
      el.classList.add('rv');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      el.addEventListener('transitionend', function done(ev) {
        if (ev.target !== el || ev.propertyName !== 'opacity') return;
        el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; el.removeEventListener('transitionend', done);
      });
      io.observe(el);
    });
    $$('[data-count]').forEach(function (el) { io.observe(el); });
  }
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), suf = el.getAttribute('data-suf') || '', t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1200), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Compare tool
  $$('[data-compare]').forEach(function (box) {
    var state = { goal: 'study', budget: 2 };
    var ielts = $('[data-ielts]', box), out = $('[data-results]', box);
    function mark(step) { var li = $('[data-step="' + step + '"]', box); if (li) li.classList.add('is-done'); }
    $$('[data-opt]', box).forEach(function (grp) {
      var key = grp.getAttribute('data-opt');
      $$('button', grp).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('button', grp).forEach(function (x) { x.classList.remove('is-on'); });
          b.classList.add('is-on');
          state[key] = key === 'budget' ? Number(b.getAttribute('data-v')) : b.getAttribute('data-v');
          mark(key);
          render();
        });
      });
    });
    ielts.addEventListener('input', function () { mark('ielts'); render(); });
    $$('[data-pref]', box).forEach(function (c) { c.addEventListener('change', function () { mark('pref'); render(); }); });
    function pref(k) { var el = $('[data-pref="' + k + '"]', box); return el && el.checked; }
    var strongJobs = ['uk', 'usa', 'canada', 'australia', 'germany', 'ireland', 'new-zealand', 'singapore', 'japan', 'saudi-arabia', 'qatar', 'italy'];

    // Countries with an established route for Bangladeshi students; keeps small markets from winning on price alone
    var strongStudy = ['uk', 'usa', 'canada', 'australia', 'germany', 'ireland', 'new-zealand', 'malaysia', 'japan', 'south-korea', 'china', 'italy', 'france', 'finland', 'sweden', 'netherlands', 'hungary', 'turkiye'];

    function score(c) {
      var s = 0, max = 0, pros = [], cons = [], band = Number(ielts.value);
      max += 30;
      if (c.cost < state.budget) { s += 30; pros.push('comfortably within budget'); }
      else if (c.cost === state.budget) { s += 25; pros.push('within budget'); }
      else if (c.cost === state.budget + 1) { s += 10; cons.push('above budget'); }
      else cons.push('well above budget');
      max += 25;
      if (band === 0) { if (!c.english) { s += 12; pros.push('local-language routes'); } else { s += 4; cons.push('test usually needed'); } }
      else if (band >= c.ielts) { s += 25; pros.push('meets typical IELTS ' + c.ielts.toFixed(1)); }
      else if (band >= c.ielts - 0.5) { s += 12; cons.push('IELTS slightly low'); }
      else cons.push('IELTS ' + c.ielts.toFixed(1) + '+ typical');
      if (state.goal === 'study') {
        max += 15; s += c.english ? 8 : 3;
        max += 15; if (strongStudy.indexOf(c.slug) > -1) { s += 10; pros.push('established student route'); }
        if (/Graduate Route|PGWP|OPT|485|Post Study|18-month|1[0-9]? ?months|12 months|2 years|Stamp 1G|Orientation/i.test(c.postStudy)) s += 5;
        if (/Graduate|PGWP|OPT|Post Study|Stamp 1G|job-seeker|find work|Orientation year/i.test(c.postStudy)) { s += 7; pros.push(c.postStudy.replace(/\s*\(.*\)/, '')); }
      }
      if (state.goal === 'work') { max += 15; if (strongJobs.indexOf(c.slug) > -1) { s += 15; pros.push('strong demand for workers'); } else s += 5; }
      if (state.goal === 'settle') { max += 25; if (c.pr) s += 25; else cons.push('no clear residence route');
        max += 15; if (['canada', 'australia', 'new-zealand', 'germany', 'uk', 'ireland'].indexOf(c.slug) > -1) { s += 15; pros.push('established skilled-migration route'); } }
      if (pref('pr')) { max += 20; if (c.pr) { s += 20; pros.push('residence pathway'); } else if (state.goal !== 'settle') cons.push('limited residence path'); }
      if (pref('english')) { max += 10; if (c.english) { s += 10; pros.push('English-speaking'); } else cons.push('local language needed'); }
      if (pref('near')) { max += 15; if (c.region === 'Asia' || c.region === 'Middle East') { s += 15; pros.push('close to home'); } }
      return { c: c, pct: Math.round((s / max) * 100), pros: pros, cons: cons };
    }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function render() {
      var b = Number(ielts.value);
      $('[data-ielts-val]', box).textContent = b === 0 ? 'None' : b.toFixed(1);
      var pool = D.countries.filter(function (c) { return !c.noRank && (state.goal !== 'study' || c.study) && !(c.noWork && (state.goal === 'work' || state.goal === 'settle')); });
      var list = pool.map(score).sort(function (a, b2) { return b2.pct - a.pct || a.c.cost - b2.c.cost; }).slice(0, 6);
      var key = state.goal === 'settle' ? 'work' : state.goal;
      out.innerHTML = list.map(function (r, i) {
        if (i === 0) {
          var p = r.pros.slice(0, 3), why = p.length > 1 ? p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1] : (p[0] || 'a balanced option for your profile');
          return '<div class="result result--top"><span class="rk">1</span><div><span class="top-tag">Best fit for you</span><h3>' + r.c.name + '</h3>' +
            '<p class="why"><strong>Why this fit:</strong> ' + cap(why) + '.</p>' +
            (r.cons.length ? '<p class="watch">Worth checking: ' + r.cons.slice(0, 2).join(' · ') + '</p>' : '') +
            '<div class="top-actions"><a class="btn" href="' + root + 'contact.html#book">Discuss ' + r.c.name + ' with an advisor <span class="arr" aria-hidden="true">→</span></a><a class="tlink" href="' + root + 'countries/' + r.c.slug + '.html#' + key + '">Read the ' + r.c.name + ' guide</a></div></div>' +
            '<div class="pct">' + r.pct + '%<small>match</small></div></div>';
        }
        var text = cap(r.pros.slice(0, 3).join(' · ') || '—');
        if (r.cons.length) text += ' · <span class="neg">' + r.cons.slice(0, 2).join(' · ') + '</span>';
        return '<a class="result" href="' + root + 'countries/' + r.c.slug + '.html#' + key + '"><span class="rk">' + (i + 1) + '</span><div><h3>' + r.c.name + '</h3><p>' + text + '</p></div><div class="pct">' + r.pct + '%<small>match</small></div></a>';
      }).join('');
    }
    render();
  });

  // Table filter (Europe overview)
  $$('[data-tagfilter]').forEach(function (g) {
    var rows = $$('[data-tags]', document.getElementById(g.getAttribute('data-tagfilter')));
    $$('button', g).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', g).forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
        var t = b.getAttribute('data-t');
        rows.forEach(function (r) { r.hidden = r.getAttribute('data-tags').split(' ').indexOf(t) < 0; });
      });
    });
  });

  // Tabs
  var tabs = $$('[data-tab]');
  if (tabs.length) {
    var show = function (key, focus) {
      var ok = false;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === key;
        if (on) ok = true;
      });
      if (!ok) return false;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === key;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
        if (on) {
          if (focus) t.focus();
          var bar = t.parentNode;
          bar.scrollLeft = t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2;
        }
      });
      return true;
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { var k = t.getAttribute('data-tab'); show(k); history.replaceState(null, '', '#' + k); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) show(tabs[(i + d + tabs.length) % tabs.length].getAttribute('data-tab'), true);
      });
    });
    var h = location.hash.replace('#', '');
    if (h && show(h)) {
      var bar = $('.tabs-bar');
      var jump = function () { window.scrollTo({ top: bar.offsetTop - 76, behavior: 'instant' }); };
      if (document.readyState === 'complete') jump(); else window.addEventListener('load', jump);
    } else {
      var sel = tabs.find(function (t) { return t.getAttribute('aria-selected') === 'true'; }) || tabs[0];
      show(sel.getAttribute('data-tab'));
    }
  }

  // Country pages: a date that has passed since the last weekly build is taken off or greyed out.
  $$('.tbl [data-until], .pf-aw [data-until]').forEach(function (el) {
    if (Date.now() > Date.parse(el.getAttribute('data-until') + 'T23:59:59+06:00')) { if (el.tagName === 'TR') el.hidden = true; else el.classList.add('is-past'); }
  });

  // Course pages: show the level for the chosen goal
  $$('[data-lgoal]').forEach(function (box) {
    var bs = $$('[data-g]', box), cs = $$('.lg-card', box);
    var pick = function (i) { bs.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', String(k === i)); }); cs.forEach(function (c, k) { c.hidden = k !== i; }); };
    bs.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    pick(0);
  });

  // Conversion tracking: events go to GA4 / Google Ads when gtag is configured, and to dataLayer for GTM.
  function track(name, params) {
    params = params || {};
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, params));
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (/wa\.me\//.test(h)) track('whatsapp_click', { link_location: location.pathname });
    else if (/^tel:/.test(h)) track('phone_click', { link_location: location.pathname });
    else if (/^mailto:/.test(h)) track('email_click', { link_location: location.pathname });
    else if (/contact\.html#book/.test(h)) track('book_consultation_click', { link_location: location.pathname });
  });

  // Forms: the enquiry opens in WhatsApp, pre-filled, so it reaches an advisor without a mail server.
  // Optionally set data-endpoint on the <form> (e.g. a Formspree URL) to also store submissions.
  $$('[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var req = $$('[required]', form), bad = req.filter(function (i) { return !i.value.trim(); });
      req.forEach(function (i) { i.classList.toggle('is-bad', bad.indexOf(i) > -1); });
      if (bad.length) { bad[0].focus(); return; }
      var f = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ''; };
      var bn = form.getAttribute('data-lang') === 'bn';
      var msg = bn
        ? 'হ্যালো Eximo, আমি পরামর্শ নিতে চাই।\n\nনাম: ' + f('name') + '\nফোন: ' + f('phone') +
          (f('email') ? '\nইমেইল: ' + f('email') : '') + '\nআগ্রহ: ' + f('goal') + '\nদেশ: ' + f('country') +
          (f('message') ? '\n\nআমার সম্পর্কে: ' + f('message') : '')
        : 'Hello Eximo, I would like a consultation.\n\nName: ' + f('name') + '\nPhone: ' + f('phone') +
          (f('email') ? '\nEmail: ' + f('email') : '') + '\nInterested in: ' + f('goal') + '\nDestination: ' + f('country') +
          (f('message') ? '\n\nAbout me: ' + f('message') : '');
      var wa = 'https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(msg);
      track('generate_lead', { form: 'consultation', goal: f('goal'), destination: f('country') });
      var ep = form.getAttribute('data-endpoint');
      if (ep) fetch(ep, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).catch(function () {});
      var w = window.open(wa, '_blank', 'noopener');
      if (!w) location.href = wa;
      var done = form.parentNode.querySelector('.form-done');
      // The address stays bare: Analytics records link addresses, and this message holds a name and phone number.
      $('a', done).onclick = function (ev) { ev.preventDefault(); if (!window.open(wa, '_blank', 'noopener')) location.href = wa; };
      form.hidden = true; done.classList.add('is-shown');
    });
  });

  // Quiz: one question at a time, score, then WhatsApp / share
  var qzBox = $('[data-quizzes]');
  if (qzBox) {
    var T = JSON.parse(qzBox.getAttribute('data-t')), quizzes = $$('[data-quiz]', qzBox);
    var fill = function (s, score, n, name) { return s.replace('{s}', digits(score)).replace('{n}', digits(n)).replace('{q}', name); };
    var starts = {};
    var showQuiz = function (key) {
      if (!quizzes.some(function (z) { return z.id === key; })) return false;
      quizzes.forEach(function (z) { z.hidden = z.id !== key; });
      $$('.qz-pick [data-go]').forEach(function (b) { var on = b.getAttribute('data-go') === key; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      return true;
    };
    quizzes.forEach(function (z) {
      var qs = $$('[data-q]', z), end = $('[data-end]', z), dots = $$('.qz-dots i', z), name = z.getAttribute('data-name'), score = 0, begun = false;
      var note = $('[data-until]', z);
      if (note && Date.now() > Date.parse(note.getAttribute('data-until') + 'T23:59:59+06:00')) note.hidden = true;
      function step(i, focus) {
        qs.forEach(function (q, k) { q.hidden = k !== i; });
        end.hidden = i < qs.length;
        if (i === qs.length) {
          $('[data-score]', z).textContent = digits(score + ' / ' + qs.length);
          $('[data-msg]', z).textContent = T.msg[score];
          var wa = $('[data-wa]', z);
          wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(fill(T.wa, score, qs.length, name));
          track('quiz_complete', { quiz: z.id, score: score });
        }
        if (focus) {
          $('h3', i < qs.length ? qs[i] : end).focus({ preventScroll: true });
          if (z.getBoundingClientRect().top < 0) z.scrollIntoView({ block: 'start' });
        }
      }
      function reset(focus) {
        score = 0; begun = false;
        dots.forEach(function (d) { d.className = ''; });
        qs.forEach(function (q) {
          q.classList.remove('is-done'); $('[data-next]', q).hidden = true;
          $('[data-verdict]', q).textContent = T.answer;
          $$('[data-o]', q).forEach(function (b) { b.disabled = false; b.className = ''; });
        });
        step(0, focus);
      }
      qs.forEach(function (q, i) {
        var right = +q.getAttribute('data-c'), next = $('[data-next]', q);
        $$('[data-o]', q).forEach(function (b, j) {
          b.addEventListener('click', function () {
            if (!begun) { begun = true; track('quiz_start', { quiz: z.id }); }
            var ok = j === right;
            if (ok) score++;
            $$('[data-o]', q).forEach(function (x, k) { x.disabled = true; x.className = k === right ? 'is-right' : x === b ? 'is-wrong' : 'is-off'; });
            dots[i].className = ok ? 'is-right' : 'is-wrong';
            $('[data-verdict]', q).textContent = ok ? T.right : T.wrong;
            q.classList.add('is-done');
            next.hidden = false; next.focus({ preventScroll: true });
            var low = next.getBoundingClientRect().bottom - (window.innerHeight - 90);
            if (low > 0) window.scrollBy({ top: low, behavior: 'smooth' });
          });
        });
        next.addEventListener('click', function () { step(i + 1, true); });
      });
      $('[data-again]', z).addEventListener('click', function () { reset(true); });
      $('[data-share]', z).addEventListener('click', function () {
        var btn = this, was = btn.textContent, url = z.getAttribute('data-url'), text = fill(T.share, score, qs.length, name);
        track('quiz_share', { quiz: z.id });
        if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
        if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(function () { btn.textContent = T.copied; setTimeout(function () { btn.textContent = was; }, 2000); }).catch(function () { window.prompt(was, url); });
        else window.prompt(was, url);
      });
      starts[z.id] = reset;
      reset(false);
    });
    $$('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-go'), inCard = !!b.closest('[data-quiz]');
        showQuiz(k); history.replaceState(null, '', '#' + k);
        if (inCard) starts[k](true);
      });
    });
    var fromHash = function () { return showQuiz(location.hash.slice(1)); };
    if (fromHash()) {
      var toCard = function () { document.getElementById(location.hash.slice(1)).scrollIntoView({ block: 'start', behavior: 'instant' }); };
      if (document.readyState === 'complete') toCard(); else window.addEventListener('load', toCard);
    } else showQuiz(quizzes[0].id);
    window.addEventListener('hashchange', fromHash);
  }
})();
