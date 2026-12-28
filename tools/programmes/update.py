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
        if not save(k, D[x]): NO.append(f'{k}: {x} ({D[x][:60]!r})' if D[x].startswith('ERR') else f'{k}: {x} came back much smaller')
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
    F = 'https://www.ucc.ie/en/financeoffice/fees/schedules/'; U = 'https://www.ucd.ie/students/fees/noneucoursefees/'
    pages({'ie_ucc_ug': F + 'internationalundergraduatefees202728/', 'ie_ucc_pg': F + 'postgraduateeuandinternationalfees202728/', 'ie_t2': 'https://www.tcd.ie/courses/undergraduate/fees/', 'ie_tcdpg': 'https://www.tcd.ie/courses/postgraduate/fees/', 'ie_dcuug': 'https://www.dcu.ie/fees/undergraduate-fees-2025-2026', 'ie_dcupg': 'https://www.dcu.ie/fees/postgraduate-fees-2025-26', 'ie_gal': 'https://www.universityofgalway.ie/courses/fees-and-funding/fees.html', 'ie_ucdGT': U + 'non-eugraduatetaughtfees202728/', 'ie_ucdUG': U + 'internationalnon-euundergraduatefees202728/', 'ie_tus': 'https://tus.ie/international-students/international-admissions/fees-and-scholarships/'})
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

if __name__ == '__main__':
    t = time.time(); R = []; ccs = [a for a in sys.argv[1:] if len(a) == 2] or ['de', 'dk', 'ee', 'ie', 'it', 'ro', 'se']
    def run(cc):
        try: globals()[cc]()
        except Exception as e: NO.append(f'{cc}: {type(e).__name__} {str(e)[:120]}. The last good copy is still used.')
    with cf.ThreadPoolExecutor(3) as e: list(e.map(run, ccs))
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
