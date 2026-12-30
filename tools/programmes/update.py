# -*- coding: utf-8 -*-
"""Weekly refresh: python3 tools/programmes/update.py [country ...]
Reads every official source, rebuilds build/programmes/<cc>.json and writes last-report.md.
A page that fails or comes back much smaller never replaces the last good copy."""
import sys, time, collections, datetime
from common import *
import make
NO = []
def pages(m):
    D = many(list(m.values()), 8)
    for k, x in m.items():
        if not save(k, D[x]): NO.append(f'{k}: {x} ({D[x][:60]!r})' if D[x].startswith('ERR') else f'{k}: {x} came back without its table, or much smaller')
def js(x, t=90):
    s = get(x, t, 3)
    try: return json.loads(s)
    except ValueError: raise RuntimeError(f'{x} {s[:80]}')
def dump(k, v): 
    if not save(k, json.dumps(v, ensure_ascii=False)): NO.append(k + ' came back much smaller than last time')

def se():
    B = 'https://api.skolverket.se/susa-navet/emil3/%s?schoolType=HS&size=2000&page=%d'; out = dict(educationEvents=[], educationInfos=[]); J = []
    first = {k: js(B % (k, 0)) for k in out}
    for k, d in first.items(): J += [(k, p) for p in range(1, d['page']['totalPages'])]
    def keep(k, d):
        X = [r['content'] for r in d[k]]
        return [x for x in X if 'eng' in (x.get('languageOfInstructions') or []) and (x.get('execution') or {}).get('start', '')[:4] == '2027'] if k == 'educationEvents' else [x for x in X if (x.get('configuration') or {}).get('code') == 'program']
    for k, d in first.items(): out[k] += keep(k, d)
    with cf.ThreadPoolExecutor(6) as e:
        for k, X in e.map(lambda a: (a[0], keep(a[0], js(B % a))), J): out[k] += X
    dump('se_raw.json', out)
def it():
    B = 'https://universitaly-backend.cineca.it/api/offerta-formativa/cerca-corsi?searchType=u&page=%d&lingua=EN&lauree=LM&sortBy=default'; S = {}
    def g(n):
        try: return [v for v in json.loads(get(B % n, 30, 3)).values() if isinstance(v, list)][0]
        except (ValueError, IndexError): return None
    left = list(range(1, 141))
    for _ in range(3):
        with cf.ThreadPoolExecutor(8) as e: R = list(zip(left, e.map(g, left)))
        for _, r in R:
            for c in r or []: S[c['id']] = c
        left = [n for n, r in R if r is None]
        if not left: break
    if left: NO.append(f'it: {len(left)} result pages could not be read')
    dump('it_raw.json', list(S.values()))
def dk():
    B = 'https://studyindenmark.dk/++api++/@search?portal_type=program&fullobjects=1&b_size=50&b_start=%d&sort_on=sortable_title'; f = js(B % 0); I = f['items']
    with cf.ThreadPoolExecutor(4) as e:
        for r in e.map(lambda b: js(B % b), range(50, f['items_total'], 50)): I += r['items']
    dump('dk_raw.json', I); old = json.loads(cache('dkcheck.json')) if os.path.exists(os.path.join(CACHE, 'dkcheck.json')) else {}
    def g(i):
        x = (i.get('programme_url') or '').strip()
        if not x: return i['UID'], dict(st='nourl')
        s = get(x if x.startswith('http') else 'https://' + x, 12, 1); st = 'ok' if not s.startswith('ERR') else s[4:54]
        return i['UID'], (dict(st=st) if st == 'ok' or '404' in st else old.get(i['UID'], dict(st=st)))
    J = [i for i in I if (i.get('degree') or {}).get('token') in ('30', '29', '237', '32', '7445')]
    with cf.ThreadPoolExecutor(14) as e: open(os.path.join(CACHE, 'dkcheck.json'), 'w').write(json.dumps(dict(e.map(g, J))))
    pages({'dk_au': 'https://masters.au.dk/tuitionfees/current-tuition-fee-rates', 'dk_ruc': 'https://ruc.dk/en/tuition-fee-rates', 'dk_aau': 'https://www.en.aau.dk/education/apply/master/non-eu-applicants', 'dk_dtu': 'https://www.dtu.dk/english/education/graduate/msc-programmes'})
def ie():
    F = 'https://www.ucc.ie/en/financeoffice/fees/schedules/'; U = 'https://hub.ucd.ie/usis/!W_HU_MENU.P_PUBLISH?p_tag=FEESLEVEL&RESD=NONEU&ACYR=2027&DGLEV='
    pages({'ie_ucc_ug': F + 'internationalundergraduatefees202728/', 'ie_ucc_pg': F + 'postgraduateeuandinternationalfees202728/', 'ie_t2': 'https://www.tcd.ie/courses/undergraduate/fees/', 'ie_tcdpg': 'https://www.tcd.ie/courses/postgraduate/fees/', 'ie_dcuug': 'https://www.dcu.ie/fees/undergraduate-fees-2025-2026', 'ie_dcupg': 'https://www.dcu.ie/fees/postgraduate-fees-2025-26', 'ie_gal': 'https://www.universityofgalway.ie/courses/fees-and-funding/fees.html', 'ie_ucdGT': U + 'GT', 'ie_ucdUG': U + 'UG', 'ie_tus': 'https://tus.ie/international-students/international-admissions/fees-and-scholarships/', 'ie_atu': 'https://www.atu.ie/study/global/september-2027-masters-non-eu-students'})
    f = os.path.join(HERE, 'ul.json'); O = json.load(open(f)); D = many([o['s'] for o in O], 10); bad = 0
    for o in O:
        m = re.search(r'(?i)non.?eu[^€]{0,160}€ ?([\d,]+)', text(D[o['s']]))
        if m: o['fee'] = m[1]
        elif D[o['s']].startswith('ERR'): bad += 1
    if bad: NO.append(f'ie: {bad} University of Limerick pages could not be read')
    json.dump(O, open(f, 'w'), ensure_ascii=False, indent=0)
def de():
    pages({'de_lmu': 'https://www.lmu.de/en/study/all-degrees-and-programs/international-degree-programs/', 'de_tueb': 'https://uni-tuebingen.de/en/international/study-in-tuebingen/degree-seeking-students/programs-and-modules-for-international-students/international-degree-programs/', 'de_mann': 'https://www.uni-mannheim.de/en/academics/before-your-studies/programs/', 'de_stuttall': 'https://www.uni-stuttgart.de/en/study/study-programs/', 'de_bre': 'https://www.uni-bremen.de/en/studies/orientation-application/offered-study-program/international-degree-programs', 'de_saar': 'https://www.uni-saarland.de/en/future/international-masters.html', 'de_tubf': 'https://www.tu.berlin/en/studying/study-programs/all-programs-offered', 'de_rwth': 'https://www.rwth-aachen.de/cms/root/studium/vor-dem-studium/studiengaenge/~csei/internationale-masterprogramme/?lidx=1', 'de_kit': 'https://sle.kit.edu/english/vorstudium/1019.php', 'de_goe': 'https://www.uni-goettingen.de/en/46551.html'})
    d = os.path.join(CACHE, 'tum'); os.makedirs(d, exist_ok=True); T = 'https://www.tum.de/en/studies/degree-programs/detail/'
    N = set(os.listdir(d)) | set(re.findall(r'/degree-programs/detail/([a-z0-9-]+)', get('https://www.tum.de/en/studies/degree-programs'))) | {r['s'][len(T):] for r in json.load(open(os.path.join(OUT, 'de.json')))['rows'] if r['s'].startswith(T)}
    pages({'tum/' + n: T + n for n in sorted(N)})
def ee():
    B = 'https://studyinestonia.ee/study/programmes/'; pages({'ee_b': B + 'bachelors-programmes', 'ee_m': B + 'masters-programmes', 'ee_tlu': 'https://www.tlu.ee/en/tuition-fees'})
def ro(): pages({'ro_home': 'https://www.studyinromania.gov.ro/'})

# --- Countries added in December 2026 ---
import urllib.request, http.cookiejar
def hu():
    o = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar())); o.addheaders = [('User-Agent', 'Mozilla/5.0')]; B = 'https://apply.stipendiumhungaricum.hu'
    o.open(B + '/courses/find', timeout=30).read()
    def post(x, kv):
        b = '----x7'; d = ''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k, v in kv) + f'--{b}--\r\n'
        return json.load(o.open(urllib.request.Request(B + x, d.encode(), {'Content-Type': 'multipart/form-data; boundary=' + b, 'X-Requested-With': 'XMLHttpRequest'}), timeout=30))
    C = post('/courses/find/results', [('q', '')])['chunks']
    with cf.ThreadPoolExecutor(3) as e: dump('hu_raw.json', sorted((c for j in e.map(lambda c: post('/courses/find/chunk', [('chunk', c)]), C) for c in j.get('courses', [])), key=lambda c: c['id']))
def at():
    a = lambda n: get(f'https://www.studienwahl.at/studies/?language=english&page={n}&per-page=50', 60, 3); f = a(1)
    n = int(re.search(r'resulted in\s*(?:<[^>]+>\s*)*(\d+)', f)[1]); per = len(set(re.findall(r'href="(/studies/[^"]+/\d+-[^"]+)"', f))) or 50
    with cf.ThreadPoolExecutor(4) as e: L = [f] + list(e.map(a, range(2, -(-n // per) + 1)))
    if any(x.startswith('ERR') for x in L): return NO.append('at: some result pages could not be read, old copy kept')
    dump('at_raw.json', L)
def cz():
    s = get('https://studyin.gov.cz/study-programmes?language=en&pageSize=20&page=1', 60, 3)
    v = re.search(r'name="studyLanguages"[^>]*value="([^"]+)"(?:(?!name="studyLanguages").)*?data-option-label>\s*English\s*<', s, re.S) or re.search(r'value="([^"]+)"[^>]*name="studyLanguages"(?:(?!studyLanguages).)*?data-option-label>\s*English', s, re.S)
    a = lambda n: get(f'https://studyin.gov.cz/study-programmes?language=en&studyLanguages={v[1]}&pageSize=100&page={n}&orderBy=title_sort%3Aasc', 60, 3); f = a(1); last = max(map(int, re.findall(r'[;&]page=(\d+)', f)) or [1])
    with cf.ThreadPoolExecutor(4) as e: L = [f] + list(e.map(a, range(2, last + 1)))
    if any(x.startswith('ERR') for x in L): return NO.append('cz: some result pages could not be read, old copy kept')
    dump('cz_raw.json', [x[max(0, x.find('name="programTitle"') - 3000):] for x in L])
def fr(): dump('fr_raw.json', js('https://tie-api.campusfrance.org/sgetprograms/1'))
def nl():
    L = []
    for o in range(0, 5000, 50):
        P = js(f'https://www.studyinnl.org/api/programs?limit=50&offset={o}').get('data', {}).get('programs', [])
        if not P: break
        L += P
    for x in L:
        for k in ('description', 'language_requirements', 'accreditations', 'instruction_modes'): x.pop(k, None)
    dump('nl_raw.json', L)
def lv(): dump('lv_raw.json', js('https://cms.studyinlatvia.lv/api/v1/universities/study-programmes'))
def ch():
    L = []
    for l in (0, 1, 2):
        b = f'https://api.studyprogrammes.ch/list_studyprogrammes?language=en&study_languages=21&degree_level={l}&page='; d = js(b + '1'); X = d['data']
        with cf.ThreadPoolExecutor(3) as e: X += [x for r in e.map(lambda i: js(b + str(i)), range(2, d['metadata']['page_count'] + 1)) for x in r['data']]
        L += [(l, x) for x in X]
    for _, x in L: x.pop('description', None)
    dump('ch_raw.json', L)
def no():
    L = []
    for i in range(0, 200):
        s = get(f'https://studyinnorway.no/study-opportunities?page={i}', 40, 3)
        if s.startswith('ERR'): return NO.append(f'no: page {i} could not be read, old copy kept')
        if '<span>Programme</span>' not in s: break
        L.append(s)
    dump('no_raw.json', L); pages({'no_uib': 'https://www.uib.no/en/studies/admission-and-application/tuition-fee-for-international-students'})
def fi():
    B = 'https://opintopolku.fi/konfo-backend/'; en = lambda d: (d or {}).get('en') or (d or {}).get('fi') or ''; H = []
    for t in ('kandi', 'kandi-ja-maisteri', 'maisteri', 'tohtori', 'amk-alempi', 'amk-ylempi'):
        n = 1
        while True:
            d = js(B + f'search/koulutukset?lng=en&size=100&sort=name&order=asc&opetuskieli=oppilaitoksenopetuskieli_4&koulutustyyppi={t}&page={n}')
            H += [dict(t=t, oid=h['oid'], n=h['nimi'], u=h['toteutustenTarjoajat'], k=h['koulutukset'][:1], o=h.get('opintojenLaajuusNumero')) for h in d['hits']]
            if n * 100 >= d['total']: break
            n += 1
    def one(k):
        R = []
        for t in js(B + 'koulutus/' + k['oid']).get('toteutukset') or []:
            q = js(B + 'toteutus/' + t['oid']); o = (q.get('metadata') or {}).get('opetus') or {}; hs = []
            if not any('kieli_4' in z.get('koodiUri', '') for z in o.get('opetuskieli') or []): continue
            for h in q.get('hakutiedot') or []:
                for c in h.get('hakukohteet') or []: hs += [[en(h.get('nimi')), a.get('alkaa'), a.get('paattyy')] for a in c.get('hakuajat') or h.get('hakuajat') or []]
                hs += [[en(h.get('nimi')), a.get('alkaa'), a.get('paattyy')] for a in h.get('hakuajat') or []]
            R.append(dict(oid=t['oid'], n=en(q.get('nimi')), city=[en((z.get('paikkakunta') or {}).get('nimi')) for z in t.get('tarjoajat') or []][:2], m=o.get('maksut'), ap=o.get('apuraha') and {a: o['apuraha'].get(a) for a in ('min', 'max', 'yksikko')}, y=o.get('suunniteltuKestoVuodet'), lang=[z['nimi'].get('en') for z in o.get('opetuskieli') or []], h=hs[:6]))
        return dict(k=k, R=R)
    with cf.ThreadPoolExecutor(6) as e: dump('fi_raw.json', list(e.map(one, H)))
def si(): pages({'si_list': 'https://studyinslovenia.si/study/programmes-in-english/'})
def hr(): pages({'hr_list': 'https://www.studyincroatia.hr/study-in-croatia/study-programmes-in-english/'})
def be(): pages({'be_ua': 'https://www.uantwerpen.be/en/study/programmes/'})
def es(): pages({'es_upc': 'https://www.upc.edu/en/masters'})
def pt(): pages({'pt_iseg': 'https://www.iseg.ulisboa.pt/secretaria/en/?p=4827'})
def pl(): pages({'pl_agh': 'https://www.international.agh.edu.pl/en/studies/fees', 'pl_amu': 'https://amu.edu.pl/en/admissions/master-degree-programs'})
globals()['is'] = lambda: pages({'is_hi': 'https://english.hi.is/study/apply/university-fees-including-tuition-fees'})
def ca():
    pages({'ca_ubc': 'https://you.ubc.ca/programs/', 'ca_york': 'https://futurestudents.yorku.ca/programs', 'ca_uoft': 'https://www.sgs.utoronto.ca/programs/', 'ca_conc_ug': 'https://www.concordia.ca/academics/undergraduate.html', 'ca_conc_pg': 'https://www.concordia.ca/academics/graduate.html', 'ca_regina': 'https://www.uregina.ca/academics/programs/index.html', 'ca_waterloo': 'https://uwaterloo.ca/future-students/programs', 'ca_unbc': 'https://www.unbc.ca/programs', 'ca_mun': 'https://www.mun.ca/undergrad/programs/', 'ca_lakehead': 'https://www.lakeheadu.ca/programs/undergraduate-programs', 'ca_sfu_pg': 'https://www.sfu.ca/gradstudies/apply/programs.html'})
def fixed(): pass
for k in ('li', 'lu', 'mt', 'bg', 'gr', 'cy'): globals()[k] = fixed  # short lists kept by hand in schengen.py and medit.py: check them against the official page
def tr(): pages({'tr_metu_grad': 'http://www.metu.edu.tr/graduate-programs-and-degrees-offered-odtu', 'tr_bogazici_grad': 'https://adaylar.bogazici.edu.tr/en-EN/Page/Admissions/Graduate/History', 'tr_sabanci': 'https://www.sabanciuniv.edu/en/academic/faculties-and-programs/all-programs'})

def courses(k, workers=4, wait=0):
    """Every course page of one university (Australia, New Zealand). The addresses are the ones in the last good copy. Read again when it is over four weeks old."""
    f = os.path.join(CACHE, k + '.json')
    if not os.path.exists(f): return NO.append(f'{k}: no list of course pages in cache')
    if time.time() - os.path.getmtime(f) < 28 * 86400: return
    old = json.load(open(f)); bad = []
    def g(x):
        s = get(x, 40, 2); time.sleep(wait)
        if s.startswith('ERR'):
            bad.append(x); return x, old[x] if '404' not in s and '410' not in s else ['', 'ERR gone']
        h = re.search(r'(?s)<h1[^>]*>(.*?)</h1>', s); return x, [clean(h[1]) if h else '', text(s)[:60000]]
    with cf.ThreadPoolExecutor(workers) as e: D = dict(e.map(g, old))
    if len(bad) > len(old) * 0.2: return NO.append(f'{k}: {len(bad)} of {len(old)} course pages failed, old copy kept')
    json.dump(D, open(f, 'w'), ensure_ascii=False)
def au():
    f = os.path.join(CACHE, 'au_anu.json')
    if time.time() - os.path.getmtime(f) > 28 * 86400:
        I = js('https://programsandcourses.anu.edu.au/data/ProgramSearch/GetPrograms?SelectedYear=2027&PageIndex=0&MaxPageSize=500&PageSize=500')['Items']; F = {}
        with cf.ThreadPoolExecutor(5) as e:
            for x, s in zip(I, e.map(lambda x: get(f"https://programsandcourses.anu.edu.au/2027/program/{x['AcademicPlanCode']}", 40, 2), I)):
                t = re.sub(r'(\| ?)+', '|', re.sub(r'\s+', ' ', re.sub('<[^>]+>', '|', s))); F[x['AcademicPlanCode']] = [m[0] for m in re.finditer(r'.{60}(?:international|INT).{0,200}\$[\d,.]+', t)][:3] or t[:80]
        dump('au_anu.json', dict(items=I, fees=F))
    with cf.ThreadPoolExecutor(4) as e: list(e.map(courses, ['au_uq', 'au_adelaide', 'au_uts', 'au_uow']))
def nz():
    with cf.ThreadPoolExecutor(2) as e: list(e.map(courses, ['nz_canterbury', 'nz_massey']))

if __name__ == '__main__':
    if 'unsw' in sys.argv: courses('au_unsw', 1, 10); print(NO or 'UNSW read'); sys.exit()  # about 45 minutes: its robots.txt asks for 10 seconds between pages
    t = time.time(); R = []; ccs = [a for a in sys.argv[1:] if len(a) == 2] or ['at', 'au', 'be', 'bg', 'ca', 'ch', 'cy', 'cz', 'de', 'dk', 'ee', 'es', 'fi', 'fr', 'gr', 'hr', 'hu', 'ie', 'is', 'it', 'li', 'lu', 'lv', 'mt', 'nl', 'no', 'nz', 'pl', 'pt', 'ro', 'se', 'si', 'tr']
    def run(cc):
        try: globals()[cc]()
        except Exception as e: NO.append(f'{cc}: {type(e).__name__} {str(e)[:120]}. The last good copy is still used.')
    with cf.ThreadPoolExecutor(6) as e: list(e.map(run, ccs))  # different sites, so this is not heavier for any one of them
    for cc in ccs:
        try: R.append(make.write(cc))
        except Exception as e: NO.append(f'{cc}: could not rebuild, {type(e).__name__} {str(e)[:120]}')
    d = datetime.date.today(); L = [f'# Programme search: weekly report, {d.day} {make.MON[d.month-1]} {d.year}', '']
    for r in R:
        L.append(f"## {r['cc']}: {r['old']} -> {r['now']}{'  STOPPED, old list kept' if r['stopped'] else ''}")
        for k in ('gone', 'new'): L += [f'- {k}: {" | ".join(x)}' for x in r[k][:40]] + ([f'- {k}: {len(r[k]) - 40} more'] if len(r[k]) > 40 else [])
        L += [f'- changed: {" | ".join(k)}: {a} -> {b}' for k, a, b in r['changed'][:60]] + ([f"- changed: {len(r['changed']) - 60} more"] if len(r['changed']) > 60 else [])
        if not (r['gone'] or r['new'] or r['changed']): L.append('- no change')
    L += ['', '## Sources that could not be read'] + ([f'- {n}' for n in NO] or ['- none'])
    open(os.path.join(HERE, 'last-report.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n'); print('\n'.join(L)[:6000]); print(f'{time.time() - t:.0f} s')
