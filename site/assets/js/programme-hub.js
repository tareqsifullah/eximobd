/* Programme and scholarship search across countries (programmes.html, English and Bangla) */
(function () {
  var box = document.querySelector('[data-hub]');
  if (!box) return;
  var $ = function (s) { return box.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); };
  var BN = document.documentElement.lang === 'bn', BASE = box.getAttribute('data-hub'), WA = 'https://wa.me/' + box.getAttribute('data-wa') + '?text=';
  var C = JSON.parse(document.getElementById('hub-countries').textContent); // code -> [name, checked, fee label]
  var CODES = Object.keys(C), PAGE = 20, shown = PAGE, DATA = {}, TXT = {}, hits = [], view = 'p', level = 'M', on = [], region = '', ticket = 0;
  var list = $('[data-pf-list]'), count = $('[data-pf-count]'), more = $('[data-pf-more]'), form = $('form'), fees = window.eximoFee($('.fr')), dates = window.eximoDates($('.dr'), function () { run(); }), bar = document.querySelector('[data-hub-bar]');
  var num = function (s) { return BN ? String(s).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : String(s); };
  var X = BN ? {
    yes: 'স্কলারশিপ আছে', some: 'ছোট স্কলারশিপ', ask: 'স্কলারশিপ জিজ্ঞেস করুন', no: 'স্কলারশিপ পাওয়া যায়নি', year: 'বছরে', free: 'টিউশন নেই', funded: 'Funded আসন', askfee: 'ফি জিজ্ঞেস করুন',
    by: 'শেষ তারিখ: ', closed: 'এই intake বন্ধ', check: 'শেষ তারিখ দেখে নিন', fee: 'টিউশন', app: 'আবেদন ফি', len: 'মেয়াদ', years: ' বছর', sch: 'স্কলারশিপ', dl: 'শেষ তারিখ: ', rule: 'যে নিয়ম জানা দরকার', note: 'নোট', wa: 'আমি যোগ্য কি না দেখুন', page: 'অফিসিয়াল পেজ', save: 'তালিকায় রাখুন', saved: 'রাখা হয়েছে', checked: 'যাচাই',
    start: 'শুরু', starts: 'শুরু: ', ld: 'শেষ তারিখ', allc: 'সব দেশ দেখুন', less: 'কম দেখুন', none: 'কোনো প্রোগ্রাম মেলেনি। কম শব্দ লিখুন, ইংরেজিতে লিখুন, তারিখ বাড়ান, অথবা আরও দেশ বাছুন।', load: 'প্রোগ্রাম লোড হচ্ছে…', fail: 'তালিকা লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।',
    more: function (n) { return 'আরও দেখুন (বাকি ' + n + 'টি)'; }, count: function (n) { return n + 'টি প্রোগ্রাম'; }, aw: function (n) { return n + 'টি স্কলারশিপ'; }, bar: function (n) { return n + 'টি প্রোগ্রাম রাখা হয়েছে'; },
    msg: function (t) { return 'আসসালামু আলাইকুম Eximo, আমি এই প্রোগ্রামে আগ্রহী: ' + t + '। আমি যোগ্য কি না দেখবেন?'; }, msgs: 'আসসালামু আলাইকুম Eximo, এই প্রোগ্রামগুলোর কোনটিতে আমি যোগ্য?\n'
  } : {
    yes: 'Scholarship available', some: 'Small award', ask: 'Ask about aid', no: 'No scholarship found', year: 'a year', free: 'No tuition', funded: 'Funded places', askfee: 'Ask for fee',
    by: 'Apply by: ', closed: 'Closed for this intake', check: 'Check the deadline', fee: 'Tuition', app: 'Application fee', len: 'Length', years: ' years', sch: 'Scholarship', dl: 'Deadline: ', rule: 'Rule to know', note: 'Note', wa: 'Check if I qualify', page: 'Official page', save: 'Save', saved: 'Saved', checked: 'Checked',
    start: 'Starts', starts: 'Starts: ', ld: 'Deadline', allc: 'Show all countries', less: 'Show fewer', none: 'No programme matches. Try fewer words, a wider fee or date range, or more countries.', load: 'Loading programmes…', fail: 'The list could not load. Check your connection and try again.',
    more: function (n) { return 'Show more (' + n + ' left)'; }, count: function (n, one) { return n + (one ? ' programme' : ' programmes'); }, aw: function (n, one) { return n + (one ? ' scholarship' : ' scholarships'); }, bar: function (n, one) { return n + (one ? ' programme saved' : ' programmes saved'); },
    msg: function (t) { return 'Hi Eximo, I am interested in ' + t + '. Can you check if I qualify?'; }, msgs: 'Hi Eximo, which of these programmes do I qualify for?\n'
  };
  var LEVELS = ['B', 'M', 'P', 'L'], LV = { B: 'Bachelor’s', M: 'Master’s', P: 'PhD', L: 'Japanese language' }, BADGE = { yes: 'ok', some: 'mid', ask: 'mid', no: '' };
  var TODAY = new Date();
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var tx = function (s) { return s ? esc(BN ? TXT[s] || num(s) : s) : ''; };
  var row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; };

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem('eximo-programmes') || '{}'); } catch (e) { saved = {}; }
  function drawBar() {
    var k = Object.keys(saved), n = k.length;
    bar.hidden = !n;
    if (!n) return;
    bar.querySelector('b').textContent = X.bar(num(n), n === 1);
    bar.querySelector('a').href = WA + encodeURIComponent(X.msgs + k.slice(0, 12).map(function (i) { return '• ' + saved[i]; }).join('\n'));
  }

  function prep(cc, d) {
    d.rows.forEach(function (p, i) {
      var u = d.unis[p.u], z = p.z ? [p.z, p.zt, p.zd] : (u.z && u.z[p.l]) || ['ask', '', ''];
      p.id = [cc, p.l, u.n, p.t].join('|'); p.cc = cc; p.uni = u; p.sz = z; p.dd = p.dl || (u.dl && u.dl[p.l]) || ''; p.td = window.eximoDay(p.dd); p.t0 = /^\d+ [A-Z]/.test(p.dd) ? p.td : 0; // t0: after this day it is closed. UCAS and date ranges only sort and filter
       p.st = p.st || (d.start && d.start[p.l]) || '';
      p.h = norm([p.t, u.n, u.c, C[cc][3], d.areas[p.a]].join(' '));
    });
    DATA[cc] = d;
  }
  function get(url) { return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function need(codes) {
    var jobs = codes.filter(function (c) { return !DATA[c]; }).map(function (c) { return get(BASE + c + '.json').then(function (d) { prep(c, d); }); });
    if (BN && !TXT._) jobs.push(get(BASE + 'bn.json').then(function (d) { TXT = d; TXT._ = 1; }));
    return Promise.all(jobs);
  }

  function card(p) {
    var u = p.uni, z = p.sz, past = p.t0 && p.t0 < TODAY, s = saved[p.id];
    var fee = p.f ? '<b>€' + num(p.f.toLocaleString('en-US')) + '</b><small>' + X.year + '</small>' : '<b class="pf-q' + (p.f === 0 ? ' pf-free' : '') + '">' + (p.f === 0 && p.ft ? X.free : p.l === 'P' && z[0] === 'yes' ? X.funded : (/^Private/.test(p.ft || '') ? '' : C[p.cc][2]) || X.askfee) + '</b>';
    return '<details class="pf-card"><summary><span class="pf-main"><strong lang="en">' + esc(p.t) + '</strong><span>' + esc(u.n) + (u.c && u.n.indexOf(u.c) < 0 ? ' · ' + esc(u.c) : '') + '</span></span><span class="pf-fee">' + fee + '</span>' +
      '<span class="pf-tags"><i class="cty">' + C[p.cc][0] + '</i><i' + (past ? ' class="mid"' : '') + '>' + (past ? X.closed : p.dd ? (p.t0 ? X.by : '') + tx(p.dd) : X.check) + '</i>' + (p.st ? '<i class="st">' + X.starts + tx(p.st) + '</i>' : '') + '<i class="' + BADGE[z[0]] + '">' + X[z[0]] + '</i></span></summary>' +
      '<div class="pf-body"><dl>' + row(X.fee, tx(p.ft)) + row(X.start, tx(p.st)) + row(X.ld, p.t0 ? tx(p.dd) + (past ? ' · ' + X.closed : '') : tx(p.dd)) + row(X.app, tx(p.o || u.app)) + row(X.len, p.y ? num(p.y) + (p.y === 1 && !BN ? ' year' : X.years) : '') +
      row(X.sch, tx(z[1]) + (z[2] ? ' <em>' + X.dl + tx(z[2]) + '</em>' : '')) + row(X.rule, p.l === 'P' ? '' : tx(u.rule)) + row(X.note, tx(p.n)) + '</dl>' +
      '<div class="pf-acts"><a class="btn" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(X.msg(line(p))) + '">' + X.wa + '</a><button type="button" class="btn btn--line" data-save="' + esc(p.id) + '" aria-pressed="' + !!s + '">' + (s ? X.saved : X.save) + '</button>' + (p.s || u.s ? '<a class="tlink" target="_blank" rel="noopener" href="' + esc(p.s || u.s) + '">' + X.page + '</a>' : '') + '</div></div></details>';
  }
  function line(p) { return p.t + ' (' + LV[p.l] + '), ' + p.uni.n + ', ' + C[p.cc][3]; }
  function draw() {
    list.innerHTML = hits.slice(0, shown).map(card).join('') || '<p class="pf-none">' + X.none + '</p>';
    more.hidden = hits.length <= shown; more.textContent = X.more(num(hits.length - shown));
  }
  // Countries in play: the ones picked, or the region, or all.
  function scope() { return on.length ? on : CODES.filter(function (c) { return !region || C[c][5] === region; }); }
  function awards() {
    var n = 0, codes = scope();
    $$('.pf-aw article').forEach(function (a) { var ok = (codes.indexOf(a.getAttribute('data-cc')) > -1 || a.getAttribute('data-cc') === 'eu' && codes.some(function (c) { return C[c][5] === 'eu'; })) && a.getAttribute('data-lv').indexOf(level) > -1; a.hidden = !ok; if (ok) n++; });
    count.textContent = X.aw(num(n), n === 1);
    $('[data-aw-none]').hidden = n > 0;
  }
  function run() {
    var codes = scope(), t = ++ticket;
    $$('[data-notes] [data-cc]').forEach(function (d) { d.hidden = on.length === 0 || on.indexOf(d.getAttribute('data-cc')) < 0; });
    if (view === 's') return awards();
    if (codes.some(function (c) { return !DATA[c]; }) || (BN && !TXT._)) count.textContent = X.load;
    need(codes).then(function () {
      if (t !== ticket || view === 's') return;
      var f = form.elements, q = norm(f.q.value).split(/\s+/).filter(Boolean), a = f.a.value, sc = f.s.checked, op = f.d.checked, base = [], unk = 0, und = 0;
      codes.forEach(function (c) {
        DATA[c].rows.forEach(function (p) {
          if (a !== '' && p.a !== +a) return;
          if (sc && p.sz[0] !== 'yes') return;
          if (op && !(p.td > TODAY)) return;
          for (var i = 0; i < q.length; i++) if (p.h.indexOf(q[i]) < 0) return;
          var fee = p.f || (p.f === 0 && p.ft ? 0 : null);
          var f1 = fees.ok(fee), d1 = dates.ok(p.td), shut = !p.td && /closed/i.test(p.dd);
          if (dates.on() && shut) return;
          if (fee === null && d1 && p.l === level) unk++;
          if (!p.td && f1 && p.l === level) und++;
          if (f1 && d1) base.push(p);
        });
      });
      fees.unknown(unk); dates.unknown(und);
      LEVELS.forEach(function (l) { $('[data-l=' + l + '] small').textContent = num(base.filter(function (p) { return p.l === l; }).length); });
      hits = base.filter(function (p) { return p.l === level; });
      var az = function (x, y) { return x.t.localeCompare(y.t); }, fee = function (p) { return p.f === 0 && p.ft ? 0 : p.f || 1e9; }, o = f.o.value;
      hits.sort(o === 'fee' ? function (x, y) { return fee(x) - fee(y) || az(x, y); } : o === 'dl' ? function (x, y) { var k = function (p) { return p.td > TODAY ? p.td : 9e15; }; return k(x) - k(y) || az(x, y); } : az);
      count.textContent = X.count(num(hits.length.toLocaleString('en-US')), hits.length === 1);
      shown = PAGE; draw(); link();
    }).catch(function () { if (t === ticket) { count.textContent = X.fail; list.innerHTML = ''; more.hidden = true; } });
  }
  function link() { // keep the address shareable
    var s = new URLSearchParams(), f = form.elements;
    if (on.length) s.set('country', on.map(function (c) { return C[c][4]; }).join(','));
    else if (region) s.set('region', region);
    if (level !== 'M') s.set('level', level);
    if (f.q.value) s.set('q', f.q.value);
    if (fees.from() !== '') s.set('from', fees.from());
    if (fees.to() !== '') s.set('to', fees.to());
    if (dates.from()) s.set('after', dates.from());
    if (dates.to()) s.set('before', dates.to());
    if (f.s.checked) s.set('scholarship', '1');
    if (view === 's') s.set('show', 'scholarships');
    s = s.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) { /* file preview */ }
  }
  function press(sel, test) { $$(sel).forEach(function (b) { var y = test(b); b.classList.toggle('is-on', y); b.setAttribute('aria-pressed', y); }); }
  function paint() {
    press('[data-c]', function (b) { var c = b.getAttribute('data-c'); return c ? on.indexOf(c) > -1 : !on.length; });
    press('[data-r]', function (b) { return b.getAttribute('data-r') === region; });
    $$('[data-g]').forEach(function (b) { b.hidden = !!region && b.getAttribute('data-g') !== region; });
    $('[data-l=L]').hidden = scope().indexOf('jp') < 0;
    fold();
    press('[data-l]', function (b) { return b.getAttribute('data-l') === level; });
    press('[data-v]', function (b) { return b.getAttribute('data-v') === view; });
    $('[data-pane=p]').hidden = view !== 'p'; $('[data-pane=s]').hidden = view !== 's'; form.hidden = view !== 'p';
    box.classList.toggle('is-awards', view === 's');
  }
  function fold() { // long country list: two or three rows until asked for more
    var c = $('.hub-c'), b = $('[data-all]'), open = b.getAttribute('aria-expanded') === 'true';
    c.classList.toggle('is-open', open);
    b.hidden = !open && c.scrollHeight <= c.clientHeight + 4;
    b.textContent = open ? X.less : X.allc;
  }
  function fit() { // a country with nothing at this level: show the level it has most of
    var n = LEVELS.map(function (_, i) { return on.reduce(function (t, c) { return t + (C[c][6][i] || 0); }, 0); });
    if (on.length && !n[LEVELS.indexOf(level)]) level = LEVELS[n.indexOf(Math.max.apply(null, n))];
  }
  function go() { if (level === 'L' && scope().indexOf('jp') < 0) level = 'M'; paint(); run(); link(); }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-c')) { var c = b.getAttribute('data-c'); if (!c) on = []; else if (on.indexOf(c) > -1) on = on.filter(function (x) { return x !== c; }); else on = on.concat(c); if (on.length === CODES.length) on = []; fit(); go(); }
    else if (b.hasAttribute('data-r')) { region = b.getAttribute('data-r'); on = []; go(); }
    else if (b.hasAttribute('data-all')) { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); fold(); }
    else if (b.hasAttribute('data-l')) { level = b.getAttribute('data-l'); go(); }
    else if (b.hasAttribute('data-v')) { view = b.getAttribute('data-v'); go(); }
    else if (b.hasAttribute('data-save')) {
      var id = b.getAttribute('data-save'), p = hits.find(function (x) { return x.id === id; });
      if (saved[id]) delete saved[id]; else saved[id] = line(p);
      b.textContent = saved[id] ? X.saved : X.save; b.setAttribute('aria-pressed', !!saved[id]);
      try { localStorage.setItem('eximo-programmes', JSON.stringify(saved)); } catch (err) { /* private mode */ }
      drawBar();
    }
  });
  bar.querySelector('button').addEventListener('click', function () { saved = {}; try { localStorage.removeItem('eximo-programmes'); } catch (e) { /* private mode */ } drawBar(); $$('[data-save]').forEach(function (b) { b.textContent = X.save; b.setAttribute('aria-pressed', false); }); });
  more.addEventListener('click', function () { var n = shown; shown += PAGE; draw(); var c = list.children[n]; if (c) c.querySelector('summary').focus({ preventScroll: true }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  var wait; form.addEventListener('input', function () { clearTimeout(wait); wait = setTimeout(run, 120); });
  $$('.pf-aw [data-until]').forEach(function (a) {
    var u = a.getAttribute('data-until');
    if (u && new Date(u + 'T23:59:59') < TODAY) { a.classList.add('is-past'); a.querySelector('.pf-d').textContent = X.closed; a.parentNode.appendChild(a); }
  });

  var qs = new URLSearchParams(location.search);
  on = (qs.get('country') || '').split(',').map(function (s) { return CODES.find(function (c) { return C[c][4] === s || c === s; }); }).filter(Boolean);
  if (!on.length && /^(eu|as|uk)$/.test(qs.get('region') || '')) region = qs.get('region');
  if (LV[qs.get('level')]) level = qs.get('level');
  if (qs.get('scholarship')) form.elements.s.checked = true;
  fees.set(qs.get('from'), qs.get('to')); dates.set(qs.get('after'), qs.get('before'));
  if (qs.get('q')) form.elements.q.value = qs.get('q');
  if (qs.get('show') === 'scholarships' || location.hash === '#scholarships') view = 's';
  drawBar(); if (level === 'L' && scope().indexOf('jp') < 0) level = 'M'; paint(); run();
  window.addEventListener('resize', fold);
})();
