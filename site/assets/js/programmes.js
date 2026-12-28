/* Programme finder (lithuania-programmes.html) */
(function () {
  var box = document.querySelector('[data-pf]');
  if (!box) return;
  var $ = function (s) { return box.querySelector(s); };
  var list = $('[data-pf-list]'), count = $('[data-pf-count]'), more = $('[data-pf-more]'), form = $('form');
  var wa = box.getAttribute('data-wa'), PAGE = 20, shown = PAGE, D = null, hits = [];
  var LV = { B: 'Bachelor’s', M: 'Master’s', P: 'PhD' };
  var BADGE = { yes: ['ok', 'Scholarship open'], some: ['mid', 'Small award'], ask: ['mid', 'Ask about aid'], no: ['', 'No scholarship found'] };
  var state = { l: 'B' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var money = function (n) { return '€' + n.toLocaleString('en-US'); };
  var row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; };

  function card(p) {
    var u = D.unis[p.u], b = BADGE[p.z];
    var fee = p.f ? '<b>' + money(p.f) + '</b><small>a year</small>' : '<b class="pf-q">' + (p.l === 'P' && p.z === 'yes' ? 'Funded places' : 'Ask for fee') + '</b>';
    var msg = 'Hi Eximo, I am interested in ' + p.t + ' (' + LV[p.l] + ') at ' + u.n + ', Lithuania. Can you check if I qualify?';
    return '<details class="pf-card"><summary><span class="pf-main"><strong>' + esc(p.t) + '</strong><span>' + esc(u.n) + (u.c ? ' · ' + esc(u.c) : '') + '</span></span><span class="pf-fee">' + fee + '</span>' +
      '<span class="pf-tags"><i>Apply by: ' + esc(p.dl) + '</i><i class="' + b[0] + '">' + b[1] + '</i>' + (p.o.indexOf('OMPT') === 0 ? '<i>Maths test ' + esc(p.o.replace(/^OMPT\S*\s?/, '')) + '</i>' : '') + (p.i ? '<i>Bachelor’s + Master’s</i>' : '') + '</span></summary>' +
      '<div class="pf-body"><dl>' + row('Application fee', esc(u.app)) + row('Length', p.d ? p.d + ' years' : '') +
      row('Scholarship', esc(p.zt) + (p.zd ? ' <em>Deadline: ' + esc(p.zd) + '</em>' : '')) +
      row('Maths test', p.o ? esc(p.o.indexOf('OMPT') === 0 ? p.o + ' minimum' : p.o) : '') + row('Rule to know', p.l === 'P' ? '' : esc(u.rule)) + row('Note', esc(p.n)) + '</dl>' +
      '<div class="pf-acts"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(msg) + '">Check if I qualify</a><a class="tlink" target="_blank" rel="noopener" href="' + esc(p.s) + '">Programme page</a></div></div></details>';
  }
  function draw() {
    list.innerHTML = hits.slice(0, shown).map(card).join('') || '<p class="pf-none">No programme matches. Try fewer words or a higher fee limit.</p>';
    more.hidden = hits.length <= shown;
    more.textContent = 'Show more (' + (hits.length - shown) + ' left)';
  }
  function run() {
    var f = form.elements, q = norm(f.q.value).split(/\s+/).filter(Boolean), a = f.a.value, m = +f.m.value, sc = f.s.checked, nt = f.t.checked;
    var base = D.rows.filter(function (p) {
      if (a !== '' && p.a !== +a) return false;
      if (m && !(p.f && p.f <= m)) return false;
      if (sc && p.z !== 'yes') return false;
      if (nt && p.o) return false;
      return q.every(function (w) { return p.h.indexOf(w) > -1; });
    });
    ['B', 'M', 'P'].forEach(function (l) { $('[data-l=' + l + '] small').textContent = base.filter(function (p) { return p.l === l; }).length; });
    hits = base.filter(function (p) { return p.l === state.l; });
    if (f.o.value === 'fee') hits.sort(function (x, y) { return (x.f || 1e9) - (y.f || 1e9); });
    else hits.sort(function (x, y) { return x.t.localeCompare(y.t); });
    count.textContent = hits.length + (hits.length === 1 ? ' programme' : ' programmes');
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
    D.rows.forEach(function (p) { p.h = norm(p.t + ' ' + D.unis[p.u].n + ' ' + D.unis[p.u].c + ' ' + D.areas[p.a]); });
    var qs = new URLSearchParams(location.search);
    if (LV[qs.get('level')]) level(qs.get('level'));
    if (qs.get('scholarship')) form.elements.s.checked = true;
    form.addEventListener('input', run);
    box.classList.add('is-ready'); run();
  }).catch(function () { count.textContent = 'The search could not load. Use the list by university below.'; });
})();
/* Awards whose date has passed */
document.querySelectorAll('.pf-aw [data-until]').forEach(function (a) {
  if (new Date(a.getAttribute('data-until') + 'T23:59:59') < new Date()) { a.classList.add('is-past'); a.querySelector('.pf-d').textContent = 'Closed for 2027'; }
});
