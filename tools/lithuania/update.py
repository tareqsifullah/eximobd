#!/usr/bin/env python3
"""Weekly refresh of the Lithuania programme list.

  python3 tools/lithuania/update.py            download sources, rebuild data, write last-report.md
  python3 tools/lithuania/update.py --offline  rebuild from the saved snapshot only (after editing data.py or build.py)

Reads the national database (studyin.lt) and the official pages in watch.txt.
Database changes flow into the list by themselves. Changes on official pages are only
reported: a person or Claude reads the page, then edits data.py / build.py.
Stops without touching the list if too much of the database is missing.
"""
import concurrent.futures as cf, datetime, difflib, html, json, os, re, subprocess, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
os.chdir(HERE)
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126 Safari/537.36'}
FIELDS = ('title', 'degree', 'inst', 'deadline', 'non', 'ds')

def get(url, tries=1, timeout=12):
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            err = e
    return err

def lines(s):
    s = re.sub(r'(?s)<(script|style|svg|nav|header|footer|noscript)\b.*?</\1>', '', s)
    s = html.unescape(re.sub(r'<[^>]+>', '\n', s)).replace('\xa0', ' ')
    return [re.sub(r'\s+', ' ', l).strip() for l in s.split('\n') if l.strip()]

def programme(slug, s):
    L = lines(s)
    before = lambda k: L[L.index(k) - 1] if k in L else ''
    after = lambda k: L[L.index(k) + 1] if k in L and L.index(k) + 1 < len(L) else ''
    dg = next((x for x in L if re.search(r'\s@', x)), '')
    if not dg: return None
    inst = dg.split('@', 1)[1].strip() or L[L.index(dg) + 1]
    ds = re.findall(r'(?m)^(\d+(?:\.\d+)?) years$', '\n'.join(L)[:1500])
    return dict(slug=slug, title=L[0].split(' – Study in')[0], degree=dg.split('@')[0].strip(), inst=inst,
                deadline=before('Application deadline'), non=after('Tuition fee for Non-Eu citizens'), ds=ds[0] if ds else '')

KEEP = re.compile(r'€|\bEUR\b|\d{4}|OMPT|IELTS|GPA|scholarship|waiver|deadline|\b(January|February|March|April|May|June|July|August)\b \d|\d (January|February|March|April|May|June|July|August)\b|Bangladesh', re.I)
def facts(s):
    out = []
    for l in lines(s):
        if KEEP.search(l) and l not in out: out.append(l[:400])
    return out

def load(f, default):
    return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else default

def dump(f, x):
    json.dump(x, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

def rebuild(checked):
    """build.py -> clean.json -> build/lithuania.json + the Excel file. Returns build.py's warnings."""
    r = subprocess.run([sys.executable, 'build.py'], capture_output=True, text=True)
    if r.returncode: sys.exit('build.py failed:\n' + r.stderr)
    D = load('clean.json', None); U = list(D['U'].values()); ix = {x['n']: i for i, x in enumerate(U)}; A = sorted({p['a'] for p in D['P']})
    out = dict(checked=checked, areas=A,
        unis=[dict(n=x['n'], c=x['c'], y=x['t'], app=x['app'], b=x['ba'], m=x['ma'], p=x['phd'], rule=x['rule'], s=x['sch'], sd=x['sd'], url=x['url']) for x in U],
        rows=[dict(l=p['l'], i=1 if p['i'] else 0, t=p['t'], u=ix[p['u']], a=A.index(p['a']), d=p['d'], f=p['f'], dl=p['dl'], o=p['o'], n=p['n'], z=p['z'], zt=p['zt'], zd=p['zd'], s=p['s']) for p in D['P']])
    target = os.path.join(ROOT, 'build', 'lithuania.json'); old = load(target, dict(rows=[], unis=[]))
    key = lambda d: {(p['l'], d['unis'][p['u']]['n'], p['t'], p['i']): p for p in d['rows']}
    a, b = key(old), key(out)
    if a and len(b) < 0.9 * len(a): sys.exit(f'STOPPED: the list would shrink from {len(a)} to {len(b)} programmes. Nothing was changed.')
    name = lambda k: f"{k[2]} ({ {'B': 'Bachelor’s', 'M': 'Master’s', 'P': 'PhD'}[k[0]]}, {k[1]})"
    ch = [f'- Added: {name(k)}' for k in b if k not in a] + [f'- Removed: {name(k)}' for k in a if k not in b]
    for k in b:
        if k in a:
            d = [f"{lab}: {a[k][f] or 'none'} → {b[k][f] or 'none'}" for f, lab in (('f', 'fee'), ('dl', 'deadline'), ('o', 'maths test'), ('z', 'scholarship'), ('zt', 'scholarship text'), ('zd', 'scholarship deadline'), ('d', 'years'), ('n', 'note')) if a[k][f] != b[k][f]]
            if d: ch.append(f"- Changed: {name(k)}: {'; '.join(d)}")
    json.dump(out, open(target, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    py = os.path.join(HERE, '.venv', 'bin', 'python')
    if not os.path.exists(py):
        subprocess.run([sys.executable, '-m', 'venv', '.venv'], check=True)
        subprocess.run([py, '-m', 'pip', 'install', '-q', 'openpyxl==3.1.5'], check=True)
    subprocess.run([py, 'xl.py', checked, os.path.join(ROOT, 'site', 'assets', 'files', 'study-in-lithuania-programmes.xlsx')], check=True, stdout=subprocess.DEVNULL)
    warn = [l for l in r.stdout.split('\n') if l.startswith('WARN')]
    return ch, warn, len(b)

def main():
    now = datetime.date.today(); today = f'{now.day} {now:%B %Y}'
    old = load('snapshot.json', []); report = [f'# Lithuania list, {today}', '']
    if '--offline' in sys.argv:
        ch, warn, n = rebuild(load(os.path.join(ROOT, 'build', 'lithuania.json'), {}).get('checked', today))
        print('\n'.join([f'{n} programmes', *ch, *warn])); return
    index = get('https://studyin.lt/wp-sitemap.xml')
    if isinstance(index, Exception): sys.exit(f'STOPPED: studyin.lt did not answer ({index}). Nothing was changed.')
    maps = [u for u in re.findall(r'<loc>([^<]+)</loc>', index) if 'program' in u and 'posts-' in u]
    urls = sorted({u for m in maps for u in re.findall(r'<loc>(https://studyin\.lt/programs/[^<]+/)</loc>', str(get(m)))})
    slug = lambda u: u.rstrip('/').split('/')[-1]
    watch = [l.strip() for l in open('watch.txt') if l.strip()]
    with cf.ThreadPoolExecutor(14) as ex:
        w = [ex.submit(get, u, 2, 20) for u in watch]
        got = list(ex.map(get, urls)); pages = [f.result() for f in w]
        slow = [i for i, s in enumerate(got) if isinstance(s, Exception)]      # second, more patient pass
        for i, s in zip(slow, ex.map(lambda i: get(urls[i], 2, 25), slow)): got[i] = s
    prev = {r['slug']: r for r in old}; R = []; failed = []
    for u, s in zip(urls, got):
        r = None if isinstance(s, Exception) else programme(slug(u), s)
        if r is None:
            failed.append(u); r = prev.get(slug(u))      # keep last week's record for a page that did not load
        if r: R.append(r)
    if not R or len(failed) > 0.05 * len(urls) or (old and len(R) < 0.9 * len(old)):
        sys.exit(f'STOPPED: read {len(R)} of {len(urls)} programme pages ({len(failed)} failed), last time {len(old)}. Nothing was changed.')
    R.sort(key=lambda r: r['slug']); new = {r['slug']: r for r in R}
    raw = [f"- New page: {r['title']} ({r['inst']}): {r['non']}, {r['deadline']}" for s, r in new.items() if s not in prev]
    raw += [f"- Page gone: {r['title']} ({r['inst']})" for s, r in prev.items() if s not in new]
    for s, r in new.items():
        d = [f'{f}: {prev[s][f]} → {r[f]}' for f in FIELDS if s in prev and prev[s][f] != r[f]]
        if d: raw.append(f"- {r['title']} ({r['inst']}): {'; '.join(d)}")
    seen = load('watch.json', {}); off = []; bad = []
    for u, s in zip(watch, pages):
        if isinstance(s, Exception) or not facts(s): bad.append(f'- {u} ({s if isinstance(s, Exception) else "no readable facts"})'); continue
        f = facts(s)
        if u in seen and seen[u] != f:
            d = [l for l in difflib.unified_diff(seen[u], f, lineterm='', n=0) if l[0] in '+-' and l[:3] not in ('+++', '---')]
            off.append(f'### {u}\n```\n' + '\n'.join(d[:40]) + '\n```')
        seen[u] = f
    before = open('snapshot.json', encoding='utf-8').read() if old else None
    dump('snapshot.json', R)
    try: ch, warn, n = rebuild(today)
    except SystemExit:
        if before is not None: open('snapshot.json', 'w', encoding='utf-8').write(before)
        raise
    dump('watch.json', {u: seen[u] for u in watch if u in seen})
    for h, x in (('Changes in the list', ch), ('Changes in the national database (fees and dates set by hand in build.py win over these: check them)', raw), ('Needs a decision', warn), ('Official pages that changed: read them, then edit data.py or build.py', off), ('Official pages that could not be read', bad), ('Programme pages that failed (last week’s record kept)', [f'- {u}' for u in failed])):
        report += [f'## {h}', *(x or ['None.']), '']
    report.insert(2, f'{n} programmes. Read {len(urls) - len(failed)} of {len(urls)} database pages and {len(watch) - len(bad)} of {len(watch)} official pages.\n')
    open('last-report.md', 'w', encoding='utf-8').write('\n'.join(report)); print('\n'.join(report))

if __name__ == '__main__': main()
