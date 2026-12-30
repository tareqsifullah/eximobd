# -*- coding: utf-8 -*-
"""Start dates and deadlines.
1. Helpers for the country builders: TODAY, SEASON (the next main intake) and month().
2. usual(cc): the country's normal intake, shown as "Usually ..." when a programme's own source gives no start.
3. Run on its own, `python3 tools/programmes/dates.py`:
   - lists every deadline that has passed or ends within 30 days (scholarships, universities, programmes, country facts)
   - re-reads the official page of every scholarship and every hand-kept deadline page and reports dates that are NEW there since last week
   It writes tools/programmes/dates-report.md. It never changes a hand-written date itself: a person or the Monday task reads the page and does that."""
import datetime, json, os, re, subprocess, sys, collections
TODAY = datetime.date.today().isoformat()
_t = datetime.date.today()
SEASON = f'{_t.year if _t.month <= 7 else _t.year + 1}-07'  # starts from this month on belong to the next main intake
MON = 'January February March April May June July August September October November December'.split()
def month(iso): return f'{MON[int(iso[5:7]) - 1]} {iso[:4]}' if iso and len(iso) >= 7 else ''
def day(iso): return f'{int(iso[8:10])} {month(iso)}' if iso and len(iso) >= 10 else ''
U = 'Usually '
AGREE = 'Often flexible: agree it with the supervisor'
S, O, SO, AS, FJ = 'September', 'October', 'September or October', 'August or September', 'February or July'
MAIN = dict(at='October, some in March', be=S, bg=SO, ca='September, some in January or May', ch='September, some in February', cn=S, cy=SO, cz=SO, de='October, some in April', dk=S, ee=S, es=SO, fi=AS, fr=S, gr=SO, hr=O, hu=S, ie=S, it=SO,
            jp='April, some in September or October', kr='March or September', li=S, lt=S, lu=S, lv='September, some in February', mt=O, my='', nl=S, no='August', nz=FJ, au=FJ, pl=O, pt=S, ro=O, se=AS, si=O, sk=S, tr=SO, uk='September, some in January', us='August or September, some in January')
MAIN['is'] = 'August'
FLEX = 'at au be ch de dk ee es fi fr hr ie is lu nl no nz se uk'.split()  # PhD places that often start when the project does
def usual(cc): return {l: AGREE if l == 'P' and cc in FLEX else 'Several intakes a year' if cc == 'my' else U + MAIN[cc] for l in 'BMP'} if cc in MAIN else {}

# ---------- weekly watch ----------
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
DATE = re.compile(r'\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?,?\s+(20\d\d)\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d\d)\b|\b(20\d\d)-(\d\d)-(\d\d)\b|\b(\d{1,2})[./](\d{1,2})[./](20\d\d)\b')
def iso(m):
    g = m.groups(); ix = lambda s: [x[:3] for x in MON].index(s) + 1
    try:
        if g[0]: d = datetime.date(int(g[2]), ix(g[1]), int(g[0]))
        elif g[3]: d = datetime.date(int(g[5]), ix(g[3]), int(g[4]))
        elif g[6]: d = datetime.date(int(g[6]), int(g[7]), int(g[8]))
        else: d = datetime.date(int(g[11]), int(g[10]), int(g[9]))
        return d.isoformat()
    except ValueError: return ''
def found(t):
    """Future dates on a page that stand near a word about applying."""
    D = {}
    for m in DATE.finditer(t):
        d = iso(m); near = t[max(0, m.start() - 160):m.end() + 100]
        if d >= TODAY and re.search(r'(?i)deadline|appl|clos|open|submi|nominat|call|until|before|round|intake', near): D.setdefault(d, re.sub(r'\s+', ' ', near.replace('|', ' ')).strip())
    return D
def main():
    from common import many, text
    src = "import('./build/programme-hub.mjs').then(m=>console.log(JSON.stringify({a:m.hubAwards.map(a=>[a[0],a[3],a[5],a[6],a[7]]),c:m.hubCountries.map(c=>[c[0],c[2],c[6],c[15]])})))"
    H = json.loads(subprocess.run(['node', '-e', src], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    soon = (datetime.date.today() + datetime.timedelta(days=30)).isoformat(); past, near = [], []
    def look(where, txt, d=''):
        for x in [d] if d else [iso(m) for m in DATE.finditer(txt or '')]:
            if x and x < TODAY and '(closed)' not in (txt or ''): past.append((x, where, txt))
            elif x and TODAY <= x <= soon: near.append((x, where, txt))
    for cc, n, txt, d, url in H['a']: look(f'Scholarship [{cc}] {n}', txt, d)
    for cc, n, txt, url in H['c']: look(f'Country [{cc}] {n}', txt)
    for f in sorted(os.listdir(os.path.join(ROOT, 'build', 'programmes'))):
        if not re.fullmatch(r'[a-z]{2}\.json', f): continue
        d = json.load(open(os.path.join(ROOT, 'build', 'programmes', f))); cc = f[:2]; n = collections.Counter()
        for u in d['unis']:
            for l, v in (u.get('dl') or {}).items(): look(f'University [{cc}] {u["n"]} ({l})', v)
            for l, z in (u.get('z') or {}).items(): look(f'University scholarship [{cc}] {u["n"]} ({l})', z[2])
        for r in d['rows']: n[r.get('dl', '')] += 1
        for v, k in n.items(): look(f'{k} programmes [{cc}]', v)
    pages = sorted({a[4] for a in H['a'] if a[4].startswith('http')} | {c[3] for c in H['c'] if (c[3] or '').startswith('http')}); D = many(pages, 8)
    f = os.path.join(HERE, 'dates-seen.json'); old = json.load(open(f)) if os.path.exists(f) else {}; seen, new, bad = dict(old), [], []
    names = collections.defaultdict(list)
    for a in H['a']: names[a[4]].append(f'[{a[0]}] {a[1]} (we show: {a[2]})')
    for c in H['c']: names[c[3]].append(f'[{c[0]}] {c[1]}, country page')
    for p in pages:
        if D[p].startswith('ERR') or D[p][:5] == '%PDF-': bad.append(p); continue
        now = found(text(D[p])); seen[p] = sorted(now)
        if p in old: new += [(p, x, now[x]) for x in sorted(set(now) - set(old[p]))]
    json.dump(seen, open(f, 'w'), indent=0, sort_keys=True)
    t = datetime.date.today(); out = [f'# Dates to look at, {t.day} {MON[t.month - 1]} {t.year}', '']
    def group(L):  # the same date at 60 French universities is one line
        G = collections.defaultdict(list)
        for d, w, x in sorted(set(L)): G[d, w.split(']')[0] + ']', x].append(w.split('] ', 1)[-1] if '] ' in w else '')
        return [(d, (k + ' ' + n[0]).strip() if len(n) == 1 else k + ' ' + ( f'{len(n)} entries, such as {n[0]}'), x) for (d, k, x), n in G.items()]
    def part(h, L, fmt): out.extend([f'## {h} ({len(L)})'] + ([fmt(x) for x in L] or ['- none']) + [''])
    show = lambda x: f'- {x[0]} | {x[1]} | shown as "{x[2]}"'
    part('Passed: find the next official date, or write that the round is closed', group(past), show)
    part('Ends within 30 days', group(near), show)
    part('New dates on official pages since the last run: open the page and compare', new, lambda x: f'- {x[1]} | {x[0]} | {"; ".join(names[x[0]])[:200]} | page says: {x[2][:260]}')
    part('Pages that could not be read: check by hand', bad, lambda p: f'- {p} | {"; ".join(names[p])[:160]}')
    open(os.path.join(HERE, 'dates-report.md'), 'w').write('\n'.join(out)); print('\n'.join(l for l in out if l.startswith('#')), f'\n{len(pages)} pages, {sum(map(len, seen.values()))} dates remembered')
if __name__ == '__main__': main()
