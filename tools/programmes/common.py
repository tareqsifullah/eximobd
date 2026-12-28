# -*- coding: utf-8 -*-
"""Shared helpers for the multi-country programme list."""
import re, html, json, os, urllib.request as u, urllib.parse as p, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(HERE, 'cache'); OUT = os.path.join(HERE, '..', '..', 'build', 'programmes')
H = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126 Safari/537.36'}
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
def get(x, t=30, n=3):
    err = ''
    for _ in range(n):
        try: return u.urlopen(u.Request(p.quote(x, safe=':/?&=%#+,;@~![]'), headers=H), timeout=t).read().decode('utf-8', 'replace')
        except Exception as e: err = str(e)
    return 'ERR ' + err
def many(U, n=10):
    with cf.ThreadPoolExecutor(n) as e: return dict(zip(U, e.map(get, U)))
def clean(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).replace('\xad', '').strip()
def body(s): return re.sub(r'(?s)<(script|style|nav|header|footer|noscript)\b.*?</\1>', '', s)
def rows(s): return [[clean(c) for c in re.findall(r'(?si)<t[dh][^>]*>(.*?)</t[dh]>', r)] for r in re.findall(r'(?si)<tr.*?</tr>', body(s))]
def text(s): return re.sub(r'(\| ?)+', '|', re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '|', body(s))))).replace('\xad', '')
def cache(k): return open(os.path.join(CACHE, k), encoding='utf-8', errors='replace').read()
def save(k, s):
    """Never replace a good copy with an error page or something much smaller."""
    f = os.path.join(CACHE, k); old = os.path.getsize(f) if os.path.exists(f) else 0
    if s.startswith('ERR') or len(s.encode()) < old * 0.6: return False
    if old and not k.endswith('.json'):
        n = len(re.findall('(?i)<tr', cache(k)))
        if len(re.findall('(?i)<tr', s)) < n * 0.7: return False  # the page answered, but its table is gone
    open(f, 'w', encoding='utf-8').write(s); return True
AREAS = ['Arts & design', 'Business & economics', 'Computing & AI', 'Engineering & building', 'Health & sport', 'Languages, education & media', 'Law, politics & society', 'Science & environment']
RX = [(2, r'comput|software|\bAI\b|artificial intell|machine learn|data sci|data anal|cyber|informati(cs|on sys|on tech)|\bIT\b|digital tech|human.computer|game (design|dev|prog)|robotics and intell|data eng|blockchain|interaction design|algorithm|big data'),
 (4, r'medic|nurs|health|dent|pharm|physio|sport|midwif|veterin|clinical|nutrition|surg|epidemi|rehabil|biomed|psychother|occupational|radiog|therap|exercise|oral |patient|care\b|dietet|optometry|neurosci'),
 (3, r'engineer|architect|construct|building|mechatron|robot|aerospace|aviation|aeronaut|automot|energy|electr|mechanic|civil|manufactur|naval|maritime|nanotech|photonic|telecom|urban design|planning|transport|embedded|pilot|materials|quantity survey|battery|logistics eng'),
 (1, r'business|econom|financ|account|manage|market|entrepren|tourism|hospitality|\bMBA\b|commerce|bank|logistic|supply chain|innovation|leadership|human resource|insurance|actuar|procurement|real estate|trade|consult|taxation'),
 (6, r'\blaws?\b|legal|politic|governance|international rel|social|sociol|public (pol|adm)|human rights|peace|security|global (stud|dev|pol)|europe|gender|anthropol|migration|society|diplom|crimin|develop|geopolit|justice|policy|cognition|psycholog|religio|theolog|asian|african|middle east|american stud|area studies|LL\.?M'),
 (0, r'\barts?\b|design|music|film|theat|dance|fashion|perform|visual|animation|creative|craft|photog|curat|sculpt|paint|compos|cultural herit|conservation and rest|opera|jazz'),
 (5, r'language|linguist|literat|english|translat|teach|educat|pedagog|media|journal|communicat|history|philosoph|human(ities)|classic|philolog|cultur|irish|celtic|archaeolog|studies'),
 (7, r'.')]
def area(t):
    for a, r in RX:
        if re.search(r, t, re.I): return a
