/* From-to tuition slider, used by programme-hub.js and programmes.js. The markup is feeRange() in build/build.mjs. */
window.eximoFee = function (box) {
  var BN = document.documentElement.lang === 'bn', S = box.getAttribute('data-fr').split(',').map(Number), N = S.length - 1;
  var lo = box.querySelector('[name=lo]'), hi = box.querySelector('[name=hi]'), track = box.querySelector('.fr-t'), out = box.querySelectorAll('output'), un = box.querySelector('.fr-u'), left = 0;
  var num = function (s) { return BN ? String(s).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : String(s); };
  var eur = function (v) { return '€' + num(v.toLocaleString('en-US')); };
  var near = function (v) { return S.reduce(function (b, x, i) { return Math.abs(x - v) < Math.abs(S[b] - v) ? i : b; }, 0); };
  function paint() {
    var a = +lo.value, b = +hi.value, end = b === N ? eur(S[N]) + '+' : eur(S[b]);
    box.style.setProperty('--a', a / N); box.style.setProperty('--b', b / N);
    lo.style.zIndex = a > N / 2 ? 3 : 1; // so the two handles can always be pulled apart
    out[0].textContent = eur(S[a]); out[1].textContent = end;
    lo.setAttribute('aria-valuetext', eur(S[a])); hi.setAttribute('aria-valuetext', end);
    un.hidden = !api.on() || !left;
  }
  function keep(e) { // the handles may meet but not cross
    if (+lo.value > +hi.value) { if (e.target === lo) lo.value = hi.value; else hi.value = lo.value; }
    paint();
  }
  var api = {
    on: function () { return +lo.value > 0 || +hi.value < N; },
    // fee: yearly euros, 0 for no tuition, null when not known
    ok: function (fee) { return !api.on() || (fee === null ? un.querySelector('input').checked : fee >= S[+lo.value] && (+hi.value === N || fee <= S[+hi.value])); },
    from: function () { return +lo.value > 0 ? S[+lo.value] : ''; },
    to: function () { return +hi.value < N ? S[+hi.value] : ''; },
    set: function (a, b) { lo.value = a ? near(+a || 0) : 0; hi.value = b !== null && b !== '' && !isNaN(b) ? near(+b) : N; if (+lo.value > +hi.value) lo.value = hi.value; paint(); },
    unknown: function (n) { left = n; un.hidden = !api.on() || !n; un.querySelector('b').textContent = num(n.toLocaleString('en-US')); }
  };
  lo.addEventListener('input', keep); hi.addEventListener('input', keep);
  track.addEventListener('click', function (e) { // a tap on the line moves the nearer handle
    if (e.target === lo || e.target === hi) return;
    var r = track.getBoundingClientRect(), i = Math.max(0, Math.min(N, Math.round((e.clientX - r.left - 14) / (r.width - 28) * N)));
    var t = Math.abs(i - lo.value) < Math.abs(i - hi.value) || (+lo.value === +hi.value && i < +lo.value) ? lo : hi;
    t.value = i; t.dispatchEvent(new Event('input', { bubbles: true }));
  });
  paint();
  return api;
};
