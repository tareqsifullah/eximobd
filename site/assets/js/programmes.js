/* Programme finder (lithuania-programmes.html, English and Bangla) */
(function () {
  var box = document.querySelector('[data-pf]');
  if (!box) return;
  var $ = function (s) { return box.querySelector(s); };
  var list = $('[data-pf-list]'), count = $('[data-pf-count]'), more = $('[data-pf-more]'), form = $('form'), fees = window.eximoFee($('.fr')), dates = window.eximoDates($('.dr'), function () { run(); });
  var wa = box.getAttribute('data-wa'), PAGE = 20, shown = PAGE, D = null, hits = [];
  var BN = document.documentElement.lang === 'bn';
  var X = BN ? {
    yes: 'স্কলারশিপ আছে', some: 'ছোট স্কলারশিপ', ask: 'স্কলারশিপ জিজ্ঞেস করুন', no: 'স্কলারশিপ পাওয়া যায়নি', year: 'বছরে', funded: 'Funded আসন', askfee: 'ফি জিজ্ঞেস করুন',
    by: 'শেষ তারিখ: ', test: 'গণিত পরীক্ষা ', app: 'আবেদন ফি', len: 'মেয়াদ', years: ' বছর', sch: 'স্কলারশিপ', dl: 'শেষ তারিখ: ', mt: 'গণিত পরীক্ষা', min: ' (ন্যূনতম)', maybe: 'OMPT লাগতে পারে, যাচাই করুন', rule: 'যে নিয়ম জানা দরকার', note: 'নোট', wa: 'আমি যোগ্য কি না দেখুন', page: 'প্রোগ্রামের পেজ',
    none: 'কোনো প্রোগ্রাম মেলেনি। কম শব্দ লিখুন, ইংরেজিতে লিখুন, অথবা ফি বা তারিখের সীমা বাড়ান।', more: function (n) { return 'আরও দেখুন (বাকি ' + n + 'টি)'; }, count: function (n) { return num(n) + 'টি প্রোগ্রাম'; }, fail: 'সার্চ লোড হয়নি। নিচে বিশ্ববিদ্যালয় ধরে তালিকা দেখুন।',
    msg: function (t, l, u) { return 'আসসালামু আলাইকুম Eximo, লিথুয়ানিয়ার ' + u + '-এ ' + t + ' (' + l + ') প্রোগ্রামে আগ্রহী। আমি যোগ্য কি না দেখবেন?'; }
  } : {
    yes: 'Scholarship open', some: 'Small award', ask: 'Ask about aid', no: 'No scholarship found', year: 'a year', funded: 'Funded places', askfee: 'Ask for fee',
    by: 'Apply by: ', test: 'Maths test ', app: 'Application fee', len: 'Length', years: ' years', sch: 'Scholarship', dl: 'Deadline: ', mt: 'Maths test', min: ' minimum', maybe: '', rule: 'Rule to know', note: 'Note', wa: 'Check if I qualify', page: 'Programme page',
    none: 'No programme matches. Try fewer words or a wider fee or date range.', more: function (n) { return 'Show more (' + n + ' left)'; }, count: function (n) { return n + (n === 1 ? ' programme' : ' programmes'); }, fail: 'The search could not load. Use the list by university below.',
    msg: function (t, l, u) { return 'Hi Eximo, I am interested in ' + t + ' (' + l + ') at ' + u + ', Lithuania. Can you check if I qualify?'; }
  };
  var num = function (s) { return BN ? String(s).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : String(s); };
  var LV = { B: 'Bachelor’s', M: 'Master’s', P: 'PhD' };
  var BADGE = { yes: 'ok', some: 'mid', ask: 'mid', no: '' };
  var state = { l: 'B' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var money = function (n) { return '€' + num(n.toLocaleString('en-US')); };
  var row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; };

  function card(p) {
    var u = D.unis[p.u], city = u.cb || u.c, ompt = p.o.indexOf('OMPT') === 0;
    var fee = p.f ? '<b>' + money(p.f) + '</b><small>' + X.year + '</small>' : '<b class="pf-q">' + (p.l === 'P' && p.z === 'yes' ? X.funded : X.askfee) + '</b>';
    return '<details class="pf-card"><summary><span class="pf-main"><strong lang="en">' + esc(p.t) + '</strong><span>' + esc(u.n) + (city ? ' · ' + esc(city) : '') + '</span></span><span class="pf-fee">' + fee + '</span>' +
      '<span class="pf-tags"><i>' + X.by + esc(p.dl) + '</i><i class="' + BADGE[p.z] + '">' + X[p.z] + '</i>' + (ompt ? '<i>' + X.test + esc(num(p.o.replace(/^OMPT\S*\s?/, ''))) + '</i>' : '') + (p.i ? '<i>Bachelor’s + Master’s</i>' : '') + '</span></summary>' +
      '<div class="pf-body"><dl>' + row(X.app, esc(u.app)) + row(X.len, p.d ? num(p.d) + X.years : '') +
      row(X.sch, esc(p.zt) + (p.zd ? ' <em>' + X.dl + esc(p.zd) + '</em>' : '')) +
      row(X.mt, p.o ? esc(ompt ? num(p.o) + X.min : X.maybe || p.o) : '') + row(X.rule, p.l === 'P' ? '' : esc(u.rule)) + row(X.note, esc(p.n)) + '</dl>' +
      '<div class="pf-acts"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(X.msg(p.t, LV[p.l], u.n)) + '">' + X.wa + '</a><a class="tlink" target="_blank" rel="noopener" href="' + esc(p.s) + '">' + X.page + '</a></div></div></details>';
  }
  function draw() {
    list.innerHTML = hits.slice(0, shown).map(card).join('') || '<p class="pf-none">' + X.none + '</p>';
    more.hidden = hits.length <= shown;
    more.textContent = X.more(num(hits.length - shown));
  }
  function run() {
    var f = form.elements, q = norm(f.q.value).split(/\s+/).filter(Boolean), a = f.a.value, sc = f.s.checked, nt = f.t.checked, unk = 0, und = 0;
    var base = D.rows.filter(function (p) {
      if (a !== '' && p.a !== +a) return false;
      if (sc && p.z !== 'yes') return false;
      if (nt && p.o) return false;
      if (!q.every(function (w) { return p.h.indexOf(w) > -1; })) return false;
      var f1 = fees.ok(p.f || null), d1 = dates.ok(p.td);
      if (!p.f && d1 && p.l === state.l) unk++;
      if (!p.td && f1 && p.l === state.l) und++;
      return f1 && d1;
    });
    fees.unknown(unk); dates.unknown(und);
    ['B', 'M', 'P'].forEach(function (l) { $('[data-l=' + l + '] small').textContent = num(base.filter(function (p) { return p.l === l; }).length); });
    hits = base.filter(function (p) { return p.l === state.l; });
    if (f.o.value === 'fee') hits.sort(function (x, y) { return (x.f || 1e9) - (y.f || 1e9); });
    else hits.sort(function (x, y) { return x.t.localeCompare(y.t); });
    count.textContent = X.count(hits.length);
    shown = PAGE; draw();
  }
  function level(l) {
    state.l = l;
    box.querySelectorAll('[data-l]').forEach(function (b) { var on = b.getAttribute('data-l') === l; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  }
  box.querySelectorAll('[data-l]').forEach(function (b) { b.addEventListener('click', function () { level(b.getAttribute('data-l')); run(); }); });
  more.addEventListener('click', function () { var n = shown; shown += PAGE; draw(); var c = list.children[n]; if (c) c.querySelector('summary').focus({ preventScroll: true }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  fetch(box.getAttribute('data-pf')).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    D = d;
    D.rows.forEach(function (p) { p.td = window.eximoDay(p.de || p.dl); p.h = norm(p.t + ' ' + D.unis[p.u].n + ' ' + D.unis[p.u].c + ' ' + D.areas[p.a]); });
    var qs = new URLSearchParams(location.search);
    if (LV[qs.get('level')]) level(qs.get('level'));
    if (qs.get('scholarship')) form.elements.s.checked = true;
    form.addEventListener('input', run);
    box.classList.add('is-ready'); run();
  }).catch(function () { count.textContent = X.fail; });
})();
/* Awards whose date has passed */
document.querySelectorAll('.pf-aw [data-until]').forEach(function (a) {
  if (new Date(a.getAttribute('data-until') + 'T23:59:59') < new Date()) { a.classList.add('is-past'); a.querySelector('.pf-d').textContent = document.documentElement.lang === 'bn' ? '২০২৭-এর জন্য বন্ধ' : 'Closed for 2027'; }
});
