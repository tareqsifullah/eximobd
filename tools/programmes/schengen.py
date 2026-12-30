# -*- coding: utf-8 -*-
"""The Schengen countries added in December 2026. Same row format as make.py. `is` is a Python keyword, so Iceland is registered at the end."""
import collections
from common import *
from dates import TODAY, SEASON, month
from world import eur, num
MON = 'January February March April May June July August September October November December'.split()
def day(s):
    m = re.match(r'(\d{4})-(\d\d)-(\d\d)', s or ''); return f'{int(m[3])} {MON[int(m[2]) - 1]} {m[1]}' if m else ''
split = lambda s: [x.strip() for x in s.split('|') if x.strip()]
ASK = lambda t: {k: ['ask', t, ''] for k in 'BMP'}
CHECK = {k: 'Check with the university' for k in 'BMP'}

def hu(C):
    c = C('hu'); T = dict(BA='B', BSc='B', MA='M', MSc='M', OTM='M', PHD='P', DLA='P'); seen = set()
    SH = {k: ['yes', 'Stipendium Hungaricum: free tuition, a monthly allowance and a room or rent support. Bangladesh is a partner country.', '1 February 2027'] for k in 'BMP'}
    for x in json.loads(cache('hu_raw.json')):
        l = T.get(x['type']); n = x['institution']['name'].strip()
        if not l or x['language'] != 'en' or 'SH Sport' in x['name']: continue
        t = re.sub(r'\s*\((SH|English)[^)]*\)', '', x['name']); k = (n, l, t.lower())
        if k in seen: continue
        seen.add(k)
        if n not in c.ix: c.uni(n, n, (x.get('location') or '').split(',')[0], '', 'The scholarship application is free. You also apply to Bangladesh’s Ministry of Education.', {k2: '1 February 2027, 13:59 Budapest time' for k2 in 'BMP'}, SH)
        c.add(n, l, t, None, 'https://apply.stipendiumhungaricum.hu' + x['seoPath'], ft='No tuition with the Stipendium Hungaricum scholarship. If you pay yourself, ask the university.', n='Bachelor’s and Master’s in one degree.' if x['type'] == 'OTM' else '')
    return c.done()

def at(C):
    c = C('at'); s = ''.join(json.loads(cache('at_raw.json'))); FH = re.compile(r'(?i)applied sciences|fachhochschule|\bFH\b|private|privat|management center|modul|webster|campus|IMC|central european|sigmund|danube|krems|university college|lauder|MCI')
    EN = {'Universität Wien': 'University of Vienna', 'Technische Universität Wien': 'TU Wien', 'Universität Innsbruck': 'University of Innsbruck', 'Universität Graz': 'University of Graz', 'Technische Universität Graz': 'TU Graz', 'Universität Salzburg': 'University of Salzburg', 'Wirtschaftsuniversität Wien': 'WU Vienna'}
    for b in re.split(r'<div class="course ', s)[1:]:
        m = re.search(r'(?s)<h2>(.*?)</h2>\s*<p>(.*?)</p>\s*<b>(.*?)»(.*?)</b>.*?href="([^"]+)"', b)
        if not m: continue
        t, n, lv, city = (clean(m[i]) for i in range(1, 5)); l = 'B' if 'Bachelor' in lv else 'P' if re.search('Doctor|PhD', lv) else 'M' if re.search('Master|Diplom', lv) else None
        if not l or re.search('MBA|continuing', lv): continue
        n = EN.get(n, n) or 'Institution named on the official page'; pub = not (FH.search(n) or n.startswith('Institution named'))  # a few courses come without a name: no fee claimed then
        if n not in c.ix: c.uni(n, n, city, '', '', CHECK, ASK('Ask the university about tuition refunds and merit awards. Austria’s Ernst Mach grants are for study visits, not for a full degree.'))
        c.add(n, l, t, 1450 if pub else None, 'https://www.studienwahl.at' + m[5], ft='€726.72 a semester at public universities, plus €26.20 student union fee' if pub else 'Set by the university. Ask for the non-EU fee.')
    return c.done()

def cz(C):
    c = C('cz'); s = ''.join(json.loads(cache('cz_raw.json')))
    G = {'M': ['ask', 'Czech Government Scholarship: Bangladesh was on the 2027/28 list, for chosen English Master’s and PhD programmes. That call closed on 30 September 2026.', 'Next call expected August 2027'], 'B': ['ask', 'The Czech Government Scholarship does not cover Bachelor’s study. Ask the university about merit awards.', '']}; G['P'] = G['M']
    parts = re.split(r'name="programTitle" value="', s)
    for i, b in enumerate(parts[1:]):  # a card's own link sits just before its hidden title
        t = html.unescape(b.split('"', 1)[0]).strip(); x = text(b); f = lambda k: (re.search(re.escape(k) + r'\|([^|]+)', x) or [0, ''])[1].strip()
        lv = f('Study type'); l = 'P' if lv.startswith('doc') else 'B' if lv.startswith('bach') else 'M' if 'master' in lv else None; p = x.split('Opens in a new window')[0].strip('| ').split('|'); u = re.match(r'(.*?)(?: \((.*)\))?$', p[-1].strip()); n = u[1].strip()
        if not l or 'favourites' in n or not n: continue
        city = (x.split('Opens in a new window|') + [''])[1].split('|')[0].replace('Praha', 'Prague'); h = (re.findall(r'()href="(/plan-your-studies/[^"]+)"', parts[i]) or [None])[-1]; fee = f('Study fee'); m = re.match(r'([\d.]+) (EUR|CZK)', fee); v = float(m[1]) if m else 0
        if n not in c.ix: c.uni(n, n, city if len(city) < 30 else '', '', '', CHECK, G)
        ft = ('€' if m[2] == 'EUR' else 'CZK ') + f'{v:,.0f}' + ' on the national portal. Confirm whether it is per year.' if v else 'The national portal shows no fee. Ask the faculty.'
        e = (eur(v, m[2]) if m[2] == 'CZK' else round(v)) if v else None
        c.add(n, l, t, e, 'https://studyin.gov.cz' + h[1] if h else 'https://studyin.gov.cz/study-programmes', ft=ft, n='Bachelor’s and Master’s in one degree.' if lv.startswith('master') else '')
    return c.done()

def fr(C):
    c = C('fr'); LV = {10: 'B', 11: 'B', 12: 'B', 25: 'M', 26: 'M', 21: 'M', 22: 'M', 23: 'M'}
    Z = {'M': ['ask', 'France Excellence Eiffel: €1,200 or more a month. The university must nominate you, and its own deadline comes before 6 January 2027.', '6 January 2027 (sent by the university)'], 'B': ['ask', 'Eiffel does not cover Bachelor’s study. Ask the university about fee reductions.', '']}
    for x in json.loads(cache('fr_raw.json'))['programs']:
        l = LV.get(x['levelObtainedId']); n = x['institutionLabel'].strip()
        if not l or not x['taughtenAll']: continue
        nat = x['hasNatfee'] == 1; v = (2902 if l == 'B' else 3950) if nat else None
        if n not in c.ix: c.uni(n, n, x['institutionCity'].title(), '', 'Bangladeshi students apply through Campus France.', CHECK, Z)
        c.add(n, l, x['programLabel'], v, f"https://taughtie.campusfrance.org/tiesearch/#/program/{x['programId']}", ft=f'€{v:,} a year (2026/27 non-EU rate)' if nat else 'Set by the school. Ask for the full fee.', n={25: 'First year of a Master’s.', 26: 'Second year of a Master’s: you normally need one year of Master’s study first.', 10: 'First year of a Licence.', 11: 'Second year of a Licence.'}.get(x['levelObtainedId'], ''))
    return c.done()

def nl(C):
    c = C('nl'); T = {'Bachelor': 'B', 'Master': 'M'}
    for x in json.loads(cache('nl_raw.json')):
        l = T.get(x['type']); n = x['institution']['name']
        if not l or not any(g['name'] == 'English' for g in x['languages'] or []): continue
        S = {s['name'] for s in x['scholarships'] or []}; fee = sorted(((t['year'], t['amount'], t['period']) for t in x['tuitions'] or [] if t['tuition_fee_type'] in ('institutional', 'international') and t['amount'] and t['program_form'] == 'fulltime'), key=lambda t: str(t[0])); f = fee[-1] if fee else None
        ms = sorted((m for m in x['start_months'] or [] if (m['start_date'] or '') > TODAY), key=lambda m: m['start_date']); ok = [m for m in ms if (m.get('application_deadline_non_eu') or '9') >= TODAY]
        m = next((m for m in ok if m['start_date'] >= SEASON), None) or next(iter(ok or ms), {})
        city = (x['locations'] or [{}])[0].get('name') or ''; v = float(f[1]) if f else 0
        if n not in c.ix: c.uni(n, n, city, '€100 at many universities', '', CHECK, ASK('Some awards are open to non-EU students. Ask the university which ones fit Bangladesh.'))
        y = re.match(r'([\d.]+) year', x['duration'] or ''); y = float(y[1]) if y else 0
        yr = v / y if f and f[2] == 'course' and y > 1 else v
        good = [s for s in S if re.search(r'^NL Scholarship|Holland Scholarship$|LExS|Amsterdam Merit|VU Fellowship|High Potential|University of Twente Scholarship|Eric Bleumink|Radboud Scholarship|Utrecht Excellence|Justus|Amandus|Wittenborg|Tilburg|Holland-High|Excellence', s) and not re.search('Australia|China|Indones', s)]
        z = {}
        if good: z = dict(z='yes', zt=' and '.join(sorted(good)[:2]) + (': €5,000 in the first year.' if len(good) == 1 and good[0] == 'NL Scholarship' else '. Check the amount and rules.'), zd='Each university sets its own date')
        c.add(n, l, x['name'], round(yr) if yr > 500 else None, 'https://www.studyinnl.org/dutch-education/studies/' + x['slug'], ft=(f'€{v:,.0f}' + (' for the whole programme' if f[2] == 'course' else ' a year') + f' (non-EU, {f[0]}/{(int(f[0]) + 1) % 100:02d})') if f and v > 500 else 'The non-EU fee is not listed. Ask the university.', dl=day(m.get('application_deadline_non_eu')), st=month(m.get('start_date')), **z)
    return c.done()

def lv(C):
    c = C('lv'); LV = {'Master level studies': 'M', 'Bachelor level studies': 'B', 'Doctoral studies': 'P'}
    Z = {k: ['ask', 'Latvian state scholarship: open only to countries on its list. Check whether Bangladesh is on the 2027 list when the call opens.', '1 February to 1 April 2027'] for k in 'BMP'}
    for x in json.loads(cache('lv_raw.json'))['data']:
        l = LV.get((x['programme_level'] or {}).get('title')); n = x['university']['title']
        if not l or 'EN' not in [g['short'] for g in x['languages']]: continue
        f = re.sub(r'\s+', ' ', x['fees'] or '').strip(); a = [int(re.sub(r'\D', '', v)) for v in re.findall(r'\d{1,2}[ ,.]?\d{3}|\b\d{3}\b', re.sub(r'20\d\d/\d+', '', f))]; m = re.search(r'(?i)(\d[\d ,]{2,6}) EUR (?:per year )?\((?:non-EU|other|for others)|third countries: EUR ([\d,]+)|or (\d[\d ,]{2,6}) EUR \(non-EU', f)
        a = sorted({v * 2 if 'semester' in f else v for v in a if 500 < v < 25000 and not 2018 <= v <= 2027}); v = a[-1] if a else None
        f = 'Not listed' if not a else f'€{v:,} a year' if len(a) == 1 else f'€{a[0]:,} to €{v:,} a year. Expect the higher rate as a non-EU student.'
        if n not in c.ix: c.uni(n, n, (x['location'] or {}).get('title') or '', '', '', CHECK, Z)
        url = x['programme_link'] if (x['programme_link'] or '').startswith('http') else 'https://www.studyinlatvia.lv/study-programmes'
        c.add(n, l, x['title'], v, url, ft=f, st={'as': 'September or February', 'a': 'September', 's': 'February'}.get(('a' if 'autumn' in (x.get('admition_intake') or []) else '') + ('s' if 'winter' in (x.get('admition_intake') or []) else ''), ''), n=x['study_type']['title'] + ' study.' if x['study_type'] and x['study_type']['title'] != 'Full-time' else '')
    return c.done()

def ch(C):
    c = C('ch'); EN = {'Universität Basel': 'University of Basel', 'Universität Zürich': 'University of Zurich', 'Universität Bern': 'University of Bern', 'Université de Fribourg': 'University of Fribourg', 'Eidgenössische Technische Hochschule Zürich': 'ETH Zurich', 'Universität Luzern': 'University of Lucerne', 'Ecole Polytechnique Fédérale de Lausanne': 'EPFL', 'Université de Genève': 'University of Geneva', 'Università della Svizzera italiana': 'Università della Svizzera italiana (USI)', 'Berner Fachhochschule': 'Bern University of Applied Sciences', 'Université de Lausanne': 'University of Lausanne', 'Fachhochschule Nordwestschweiz': 'FHNW University of Applied Sciences', 'Universität St. Gallen': 'University of St. Gallen', 'Haute Ecole Spécialisée de Suisse occidentale': 'HES-SO University of Applied Sciences', 'Hochschule Luzern': 'Lucerne University of Applied Sciences', 'Université de Neuchâtel': 'University of Neuchâtel', 'Zürcher Hochschule für angewandte Wissenschaften': 'ZHAW Zurich University of Applied Sciences', 'Institut de hautes études internationales et du développement': 'Geneva Graduate Institute', 'Zürcher Hochschule der Künste': 'Zurich University of the Arts', 'Scuola universitaria professionale della Svizzera italiana': 'SUPSI', 'FernUni Schweiz / UniDistance Suisse': 'UniDistance Suisse'}
    FEE = {'ETH Zurich': 2190, 'EPFL': 2190, 'University of Basel': 850, 'University of Bern': 950, 'Università della Svizzera italiana (USI)': 5000}
    G = {'P': ['ask', 'Swiss Government Excellence Scholarships list Bangladesh for PhD and research stays: CHF 2,450 a month. The 2027/28 call has closed.', 'Next call expected August 2027'], 'B': ['ask', 'Scholarships for a Bachelor’s are rare in Switzerland. Ask the university.', ''], 'M': ['ask', 'Ask the university about Master’s excellence awards.', '']}
    Z = {'ETH Zurich': ['yes', 'ETH Excellence Scholarship: CHF 13,500 a semester and free tuition. ETH gives about 60.', 'With the Master’s application'], 'EPFL': ['yes', 'EPFL Master Excellence Fellowship: CHF 10,000 a semester. The 15 December 2026 round has closed.', '15 December 2026 (closed)']}
    D = {}
    for lv, x in json.loads(cache('ch_raw.json')):
        k = (x['institute']['name'], lv, re.sub(r'\W', '', x['name'].lower()))
        if k not in D or x['language'] == 'en': D[k] = (lv, x)
    for lv, x in D.values():
        n = EN.get(x['institute']['name'], x['institute']['name']); l = 'BMP'[lv]; f = FEE.get(n) if l != 'P' else None
        if n not in c.ix: c.uni(n, n, (x['location'] or '').split(',')[0].strip(), '', '', CHECK, {**G, **({'M': Z[n]} if n in Z else {})})
        t = re.sub(r'^(Bachelor|Master|PhD|Doctorate|Doktorat|Doctorat)( of Science| of Arts)?( en| in)? (?=[A-ZÀ-Ý])', '', x['name'])
        c.add(n, l, t, eur(f * 2, 'CHF') if f else None, f"https://www.studyprogrammes.ch/en/start", ft=f'CHF {f:,} a semester' + (' for students starting in 2027/28' if f == 5000 else ' (2026 rate)') if f else 'Ask the university for the current fee.', n='' if x['language'] == 'en' else 'English is one of the teaching languages. Check how much is in English.')
    return c.done()

def no(C):
    c = C('no'); s = ''.join(json.loads(cache('no_raw.json'))); B = {}
    for a, v in re.findall(r'([A-Z][^|:]{4,70})\|: ([\d\s]{6,8})\s*NOK per year', text(cache('no_uib'))): B[a.strip().lower()] = int(re.sub(r'\D', '', v))
    CITY = {'Oslo': 'Oslo', 'Arctic': 'Tromsø', 'Science and Technology': 'Trondheim', 'Stavanger': 'Stavanger', 'Life Sciences': 'Ås', 'BI ': 'Oslo', 'Agder': 'Kristiansand', 'Bergen': 'Bergen', 'NHH': 'Bergen', 'Nord ': 'Bodø', 'Academy of Music': 'Oslo'}
    for b in re.findall(r'(?s)<article.*?</article>', s):
        n = clean((re.search(r'(?s)<span>Programme</span>(.*?)</div>', b) or [0, ''])[1]).split(', ')[0].rstrip(','); h = re.search(r'(?s)search-item__title"><a href="([^"]+)"[^>]*>(.*?)</a>', b); lv = clean((re.search(r'(?s)>Level</div>(.*?)</div>', b) or [0, ''])[1]); l = {'Bachelor': 'B', 'Master': 'M'}.get(lv) or ('P' if re.search('PhD|Doctor', lv) else None)
        if not (n and h and l): continue
        w = re.search(r'href="(https?://[^"]+)" title="Visit', b); t = re.sub(r"(?i),? *(\(?two years\)?|(bachelor|master)[’']?s?( degree)?( programme)?( in)?|\(2 years\))$", '', clean(h[2])).strip(' ,-'); v = B.get(re.sub(r' \(.*', '', t.lower())) if 'Bergen' in n else 0
        if n not in c.ix: c.uni(n, n, next((v2 for k, v2 in CITY.items() if k in n), ''), '', 'Many universities take non-EU applications between October and early December.', {k: 'Check with the university. Many 2027 rounds for non-EU students have closed.' for k in 'BM'}, {'M': ['yes', 'BI Presidential Scholarship: free tuition and NOK 50,000 a semester.', '1 March 2027'], 'B': ['ask', '', '']} if n.startswith('BI ') else ASK('Norway has no state scholarship for a full degree. Erasmus Mundus joint Master’s are the main full award.'))
        c.add(n, l, t, eur(v, 'NOK') if v else None, w[1] if w else 'https://www.studyinnorway.no' + h[1], ft=f'NOK {v:,} a year (2027/28)' if v else 'Set by programme. Public universities charge about NOK 60,000 to 390,000 a year.')
    return c.done()

def term(n):
    m = re.search(r'(?i)\b(autumn|august|spring|january) (20\d\d)', n or ''); return f'{m[1].title()} {m[2]}' if m and m[2] >= SEASON[:4] else ''
def fi(C):
    c = C('fi'); LV = {'kandi': 'B', 'kandi-ja-maisteri': 'B', 'maisteri': 'M', 'tohtori': 'P', 'amk-alempi': 'B', 'amk-ylempi': 'M'}
    for q in json.loads(cache('fi_raw.json')):
        k = q['k']; l = LV.get(k['t'])
        for r in sorted(q['R'], key=lambda r: (not r['m'], SEASON[:4] not in (r['n'] or '')))[:1] if l else []:
            U = (k['u'] or {}).get('nimi') or {}; n = U.get('en') or U.get('fi') or 'Several universities'
            pays = [m for m in r['m'] or [] if m.get('maksunMaara')]; m = next((m for m in pays if m['maksullisuustyyppi'] == 'lukuvuosimaksu'), None); f = round(m['maksunMaara']) if m else 0 if l == 'P' else None
            hs = sorted((h[2] or '', h[1] or '') for h in r['h'] if (h[2] or '') >= TODAY and not re.search('(?i)avoim|open univ|open path|siirto|transfer', h[0])); past = r['h'] and not hs; e = hs[0] if hs else None
            if past and l != 'P' and all((h[2] or '9') < TODAY for h in r['h']): dl = 'The last round has closed'
            else: dl = day(e[0]) if e else ''
            if n not in c.ix: c.uni(n, n, (r['city'] or [''])[0], '€100 for Bachelor’s and Master’s', '', {'B': '7 to 21 January 2027 (joint application)', 'M': 'Check the programme page', 'P': 'Check with the doctoral school'}, {'B': ['ask', 'Ask the university about tuition scholarships.', ''], 'M': ['ask', 'Ask the university about tuition scholarships.', ''], 'P': ['some', 'PhD study is free. Many PhD researchers are paid by the university or a foundation.', '']})
            a = r.get('ap') or {}; z = dict(z='yes', zt=f"Tuition scholarship of up to {a['max']:g}{'%' if a.get('yksikko') == 'prosentti' else ' euros'}.", zd='With your application') if a.get('max') and l != 'P' else {}
            t = re.sub(r'\s*\(?\d?,?\d? ?\+[^)]*\)?$', '', re.sub(r'(?i),? \(?(autumn|spring|fall)( semester)? \d{4}\)?|,? \(?\d ?\w*? ?(yrs|years|yr)\)?|, \d{2,3} (ECTS|cr)\b.*$', '', k['n'].get('en') or r['n'] or '')).strip(' ,(')
            if re.search(r'(?i)tutkinto|maisteri|kandidaatti|koulutusohjelma', t): continue
            f = None if f and f < 100 else f
            c.add(n, l, t, f, 'https://opintopolku.fi/konfo/en/koulutus/' + k['oid'], ft='No tuition fee for doctoral study' if f == 0 and l == 'P' else f'€{f:,} a year' if f else 'Not listed. Ask the university.', dl=dl, st=term(r['n']), **z)
    return c.done()

def si(C):
    c = C('si'); s = cache('si_list'); I = {'P': re.compile(r'(?i)doctor|ph\.?d|3rd'), 'B': re.compile(r'(?i)bachelor|undergraduate|1st')}
    lv = None
    for m in re.finditer(r'(?s)<tr.*?</tr>|<a class="accordion-toggle".*?</a>', s):
        b = m[0]; t = clean(b)
        if not b.startswith('<tr'):
            if re.search(r'(?i)(bachelor|undergraduate|first cycle|1st cycle)', t): lv = 'B'
            elif re.search(r'(?i)(master|second cycle|2nd cycle)', t): lv = 'M'
            elif re.search(r'(?i)(doctor|third cycle|3rd cycle|ph\.? ?d)', t): lv = 'P'
            continue
        r = [clean(x) for x in re.findall(r'(?s)<t[dh][^>]*>(.*?)</t[dh]>', b)]
        if len(r) < 2 or not r[0] or not r[1] or r[0].lower().startswith('programme'): continue
        u = next((v for k, v in {'University of Ljubljana': 'University of Ljubljana', 'Alma Mater': 'Alma Mater Europaea', 'ALMA': 'Alma Mater Europaea', 'IBS': 'IBS International Business School Ljubljana', 'Jožef': 'Jožef Stefan International Postgraduate School', 'AVA': 'AVA Academy of Visual Arts', 'Visoka': 'College Grm Novo mesto', 'Maribor': 'University of Maribor', 'Primorska': 'University of Primorska', 'Nova Gorica': 'University of Nova Gorica'}.items() if k in r[1]), re.split(',| – | Faculty', r[1])[0].strip())
        if u.startswith('Higher education inst'): continue
        l = 'P' if I['P'].search(r[0]) else 'B' if I['B'].search(r[0]) else 'M' if re.search('(?i)master', r[0]) else lv
        if not l: continue
        h = re.search(r'href="(http[^"]+)"', b)
        if u not in c.ix: c.uni(u, u, '', '', '', CHECK, ASK('Slovenia’s state scholarships go to countries with an agreement. Ask the university what is open to Bangladesh.'))
        c.add(u, l, re.sub(r'(?i)^(academic|professional)? ?(bachelor|master|doctoral programme)s?( degree)?( in| of)? ', '', r[0]), None, h[1] if h else 'https://studyinslovenia.si/study/programmes-in-english/', ft='Set by the faculty. Ask for the non-EU fee.')
    return c.done()

def hr(C):
    c = C('hr'); t = text(cache('hr_list')); t = t[t.find('Undergraduate Study Programme in Engineering') - 1500:] if 'Undergraduate Study Programme in Engineering' in t else t; lv = 'B'; prev = ''
    for x in t.split('|'):
        x = x.strip()
        if re.match(r"GRADUATE \(MASTER", x) or 'INTEGRATED' in x: lv = 'M'
        elif re.match(r'(POSTGRADUATE|DOCTORAL)', x): lv = 'P'
        elif re.match(r'UNDERGRADUATE', x): lv = 'B'
        elif x.startswith(': ') and prev and len(x) < 200:
            u = re.split(r' - |, ', x[2:])[0].strip()
            if re.match('Universit|Algebra|Libertas|RIT|Zagreb|VERN|Edward|Rochester|Catholic|EFFECTUS', u):
                if u not in c.ix: c.uni(u, u, (re.search(r'(Zagreb|Split|Rijeka|Dubrovnik|Osijek|Zadar|Pula)', x) or [0, ''])[1], '', '', CHECK, ASK('Croatia’s state scholarships are for exchange stays. Ask the university about merit awards.'))
                c.add(u, lv, prev, None, 'https://www.studyincroatia.hr/study-in-croatia/study-programmes-in-english/', ft='Set by the faculty. Ask for the non-EU fee.')
        if x and not x.startswith(':'): prev = x if not x.isupper() else ''
    return c.done()

def li(C):
    c = C('li'); B = 'https://www.uni.li/en/studies/study-programmes/'; c.uni('u', 'University of Liechtenstein', 'Vaduz', '', '', CHECK, ASK('Ask the university about merit awards for non-EU students.'))
    for l, t, p, n in (('B', 'Architecture', 'bsc-architecture', ''), ('B', 'Business Administration', 'bsc-business-administration', 'Taught mainly in German.'), ('M', 'Architecture', 'msc-architecture', ''), ('M', 'Entrepreneurship, Innovation and Leadership', 'msc-entrepreneurship-innovation-and-leadership', ''), ('M', 'Innovative Finance', 'msc-innovative-finance', ''), ('M', 'Information Systems', 'msc-information-systems', ''), ('P', 'Architecture and Planning', 'doctoral-programme-architecture', ''), ('P', 'Business Economics', 'doctoral-programme-business-economics', ''), ('P', 'Business Law', 'doctoral-programme-business-law', '')):
        c.add('u', l, t, eur(2500, 'CHF') if p in ('msc-innovative-finance', 'bsc-business-administration') else None, B + p, ft='CHF 950 to 1,250 a semester' if p in ('msc-innovative-finance', 'bsc-business-administration') else 'See the programme page.', n=n)
    return c.done()

def be(C):
    c = C('be'); V = ['ask', 'VLIR-UOS ICP Connect pays everything on 12 chosen programmes. Check that yours and Bangladesh are on the 2027 list.', '28 February 2027 (check your programme)']
    Z = {'M': V, 'B': ['ask', 'Scholarships for a Bachelor’s are rare in Belgium. Ask the university.', ''], 'P': ['some', 'Many PhD researchers are paid by the university. Look for open PhD positions.', '']}
    c.uni('ua', 'University of Antwerp', 'Antwerp', '', '', CHECK, Z); c.uni('kul', 'KU Leuven', 'Leuven', '', '', {k: 'Rolling. Some programmes have a fixed date.' for k in 'BMP'}, Z); c.uni('uh', 'Hasselt University', 'Hasselt', '', '', CHECK, Z)
    for h, b in re.findall(r'(?s)<a[^>]+href="(/en/study/programmes/all-programmes/[^"]+)"[^>]*>(.*?)</a>', cache('be_ua')):
        lv = (re.search(r'Programme levels ?\|([^|]+)', text(b)) or [0, ''])[1].strip(); l = {'Bachelor': 'B', 'Master': 'M', 'Advanced Master': 'M', 'PhD': 'P'}.get(lv)
        if not l: continue
        t = clean(b.split('Language')[0]); f = None if lv != 'Master' or 'Erasmus' in t else 5700 if 'Rehabilitation' in t else 7800
        if re.search('Globalisation and Development|Governance and Development|Development Evaluation', t): f = 7800
        c.add('ua', l, t, f, 'https://www.uantwerpen.be' + h, ft=f'€{f:,} a year (2026/27 non-EEA rate)' if f else 'See the programme page.', n='Advanced Master: you need a Master’s first.' if lv == 'Advanced Master' else '')
    for t in split('Business Administration|Business Engineering|Engineering Technology|European Studies|Philosophy|Theology and Religious Studies|Biomedical Sciences|Joint Bachelor in Sustainability'): c.add('kul', 'B', t, None, 'https://www.kuleuven.be/internationalprogrammes', ft='Use the KU Leuven fee page for the non-EEA rate.')
    for t in split('Management|Interior Architecture|Transportation Sciences|Energy Engineering Technology'): c.add('uh', 'M', t, None, 'https://www.uhasselt.be/Tuition-fees', ft='See the non-EEA rate on the university fee page.')
    return c.done()

def pl(C):
    c = C('pl'); Z = {'M': ['ask', 'Ask the university about merit awards. Poland’s Banach scholarship is only for listed countries, so check the 2027 list.', '2027 call not announced'], 'B': ['ask', 'Ask the university about merit awards after the first year.', '']}
    c.uni('agh', 'AGH University of Krakow', 'Kraków', '', '', CHECK, Z); c.uni('pw', 'Warsaw University of Technology', 'Warsaw', '', '', CHECK, Z); c.uni('amu', 'Adam Mickiewicz University', 'Poznań', '', '', CHECK, Z)
    x = [a.strip() for a in text(cache('pl_agh')).split('|')]; i = x.index('Field of study'); r = [a for a in x[i:] if a and not re.match(r'^\d$', a)]
    for j in range(len(r) - 2):
        for l, v in (('B', r[j + 1]), ('M', r[j + 2])):
            m = re.match(r'EUR (\d+)', v)
            if m and re.match(r'EUR|not available', r[j + 1]) and re.match(r'EUR|not available', r[j + 2]) and not re.match('EUR|not avail', r[j]): c.add('agh', l, r[j], int(m[1]) * 2 if int(m[1]) else 0, 'https://www.international.agh.edu.pl/en/studies/fees', ft=f'€{int(m[1]):,} a semester (2026/27)' if int(m[1]) else 'No tuition fee')
    for t, l in re.findall(r'(?m)^([A-Z][A-Za-z ,]+), (first|second)-cycle [−\-\d]+ (?!−|-)\d{4} [−\-\d]+$', cache('pl_pw.txt')): c.add('pw', 'B' if l == 'first' else 'M', t, None, 'https://eng.pw.edu.pl/', ft='The university has a 2026 English-programme fee. Ask for the exact yearly amount.')
    t = text(cache('pl_amu')); t = t[t.rfind('Master Degree Programs|'):]
    for a, b in re.findall(r'\|(Master of [^|]+?) ?\|(Faculty|Collegium)', t): c.add('amu', 'M', re.sub(r'^Master of (Science|Arts|Research) in ', '', a).replace('Master of ', ''), None, 'https://amu.edu.pl/en/admissions/master-degree-programs', ft='See the university tuition page.')
    return c.done()

def es(C):
    c = C('es'); c.uni('upc', 'Universitat Politècnica de Catalunya (UPC)', 'Barcelona', '', '', CHECK, ASK('Ask UPC about its Master’s grants for international students.')); c.uni('uc3m', 'Universidad Carlos III de Madrid', 'Madrid', '', '', CHECK, {'B': ['ask', 'Ask the university what is open to non-EU students.', '']})
    for a, h, t in re.findall(r'(?s)<li degree_id="\d+" class="([^"]*)">\s*<a href="([^"]+)"[^>]*>\s*<strong>(.*?)</strong>', cache('es_upc')):
        if 'filtre-en_100-1' not in a: continue
        t = re.sub(r"^(Erasmus Mundus )?[Mm]aster's degree in ", r'\1', clean(t)); em = 'Erasmus' in t; c.add('upc', 'M', t, None if em else 3200, h, ft='Set by the joint programme.' if em else 'About €3,200 for 60 credits (non-EU)', **(dict(z='yes', zt='Erasmus Mundus scholarship: tuition and up to €1,400 a month.', zd='Usually by January 2027') if em else {}))
    return c.done()

def pt(C):
    c = C('pt'); c.uni('iseg', 'ISEG, University of Lisbon', 'Lisbon', '', '', CHECK, ASK('Ask ISEG about merit awards for international students.'))
    for r in rows(cache('pt_iseg')):
        if len(r) >= 4 and r[1].startswith('€') and not re.search('Year|Total|Type', r[0]):
            a = [int(re.sub(r'\D', '', v)) for v in r[1:4]]
            if a[2] < a[0]: continue
            c.add('iseg', 'M', r[0], a[0], 'https://www.iseg.ulisboa.pt/secretaria/en/academic-information/masters-degrees/tuition-fees/', ft=f'€{a[0]:,} in year 1 and €{a[1]:,} in year 2 (2025/26 non-EU rate)', n='Check that your chosen track is taught in English.')
    return c.done()

def gr(C):
    c = C('gr'); c.uni('ihu', 'International Hellenic University', 'Thessaloniki', '', '', CHECK, ASK('Ask the university about fee reductions for good grades.')); U = 'https://www.ihu.gr/ucips/postgraduate-programmes'
    for t in split('Art Law and Arts Management|Black Sea and Eastern Mediterranean Studies|Classical Archaeology and the Ancient History of Macedonia|Banking, Financial Technology and Risk Management|Energy Law, Business, Regulation and Policy|International Accounting, Auditing and Taxation|Management|Cybersecurity|Data Science|e-Business and Digital Marketing'): c.add('ihu', 'M', t, None, U, ft='Ask the university for the fee.', n='Distance learning with some weekends. Ask whether it supports a student visa.' if re.match('Art Law|Energy Law', t) else '')
    INT = 'One degree that ends at Master’s level.'
    c.uni('nkua', 'National and Kapodistrian University of Athens', 'Athens', '', 'Applications come in two windows: to 20 January 2027, then 1 March to 15 May 2027. After that you pay a €5,000 deposit.', {'B': '15 May 2027'}, {'B': ['ask', 'Ask the programme about awards.', '']})
    c.add('nkua', 'B', 'Medicine', 17000, 'https://medicen.uoa.gr/faqs/', ft='€17,000 a year from 2027–28', y=6, st='September 2027', n=INT)
    c.uni('patras', 'University of Patras', 'Patras', '€200', 'Applications open on 1 February 2027 for one month. A €6,000 deposit follows, refunded only if the visa is refused.', {'B': '1 March 2027'}, {'B': ['ask', 'Ask the programme about awards.', '']})
    c.add('patras', 'B', 'Medicine', 12000, 'https://meden.upatras.gr/en/fees-n-funding/', ft='€12,000 a year from 2027–28', y=6, st='September 2027', n=INT)
    c.uni('thessaly', 'University of Thessaly', 'Larissa', '€200', 'Round one for 2027–28 closed on 15 December 2026. Ask when the next round opens.', {'B': 'Check with the university'}, {'B': ['ask', 'Ask the programme about awards.', '']})
    c.add('thessaly', 'B', 'Medicine', 13500, 'https://medical.edu.gr/admission-fees/', ft='€13,500 a year', y=6, n=INT)
    c.uni('auth', 'Aristotle University of Thessaloniki', 'Thessaloniki', '€150', 'Files are read as they arrive and the visa takes time, so apply in spring. A €1,000 deposit holds the place.', {'B': '30 September 2027'}, {'B': ['ask', 'Ask the programme about awards.', '']})
    c.add('auth', 'B', 'Environmental Sciences and Engineering', 6000, 'https://envsen.auth.gr/admissions/fees-and-costs', ft='€6,000 a year', y=5, n=INT)
    A = 'https://www.unic.ac.cy/wp-content/uploads/2026/08/UNIC-Athens-Tuition-Fees-2026-2027-ENG.pdf'; c.uni('unica', 'University of Nicosia, Athens campus', 'Athens', '', '', CHECK, {'B': ['ask', 'Ask the university about awards for non-EU students.', '']})
    for t, v, y in (('Accounting', 18420, 4), ('Business Administration', 18420, 4), ('Marketing Management', 18420, 4), ('Computer Science', 18420, 4), ('Data Science', 18420, 4), ('Medicine', 30420, 6)): c.add('unica', 'B', t, v, A, ft=f'€{v:,} a year (non-EU, 2026/27)', y=y)
    return c.done()

def bg(C):
    c = C('bg'); c.uni('v', 'Medical University of Varna', 'Varna', '', '', CHECK, ASK('Bulgaria’s state places are only for some countries. Ask the university.'))
    for t, v, y in (('Medicine', 10000, 6), ('Dental Medicine', 10000, 6), ('Pharmacy', 8000, 5)): c.add('v', 'B', t, v, 'https://www.mu-varna.bg/EN/Admission/Pages/tuition-fees-cost-living.aspx', ft=f'€{v:,} a year (2026/27)', y=y, n='Bachelor’s and Master’s in one degree.')
    return c.done()

def is_(C):
    c = C('is'); d = json.loads(html.unescape(re.search(r'(?s)data-programmes="(.*?)">', cache('is_hi'))[1]))
    W = ('Applied Biotechnology', 'Earth Sciences', 'Environment and Natural', 'Food Science', 'Geology', 'Geophysics', 'Historical Arch', 'Medieval Icelandic', 'Practical Arch', 'Translation', 'Viking and')
    yes = ['yes', 'University of Iceland tuition scholarship for students from outside Europe, on 11 chosen Master’s. No separate form.', 'Decisions before 1 April 2027']; no = ['no', 'The university’s tuition scholarship covers 11 chosen Master’s, not this one.', '']
    c.uni('hi', 'University of Iceland', 'Reykjavik', '', '', {'B': '1 February 2027 (check)', 'M': '1 February 2027 (check)', 'P': 'Agree with a supervisor first'}, {'B': ['no', 'The university’s tuition scholarship is for Master’s only.', ''], 'M': no, 'P': ['ask', 'Ask the supervisor about a funded PhD position.', '']}); seen = set()
    for g in d['schools'].values():
        for k, l in (('bachelors', 'B'), ('masters', 'M')):
            for x in g.get(k, []):
                t = x['label'].replace('biostatistics', 'Biostatistics')
                if t in seen or re.match('Danish|French|German|Spanish|Italian', t): continue
                seen.add(t); v = int(x['isk_plain']); z = yes if l == 'M' and t.startswith(W) else None
                c.add('hi', l, t, int(re.sub(r'\D', '', x['eur'])), 'https://english.hi.is/study/apply/university-fees-including-tuition-fees', ft=f'ISK {v:,} a year from 2027–28', **(dict(z=z[0], zt=z[1], zd=z[2]) if z else {}))
    c.add('hi', 'P', 'PhD study in five schools', None, 'https://english.hi.is/study/doctoral-studies/prospective-phd-students', ft='Ask the school for the PhD fee.')
    A = ['ask', 'See the scholarships page of Reykjavik University.', '']; c.uni('ru', 'Reykjavik University', 'Reykjavik', '', '', {'M': '31 January 2027', 'P': 'Agree with a supervisor first'}, {'M': A, 'P': A}); U = 'https://www.ru.is/en/departments/'
    for t, h, f in (('Artificial Intelligence (MSc)', 'dcs/artificial-intelligence-msc', 1052), ('AI and Language Technology (MSc)', 'dcs/gervigreind-og-maltaekni-msc', 1052), ('Digital Health (MSc)', 'dcs/stafraenn-heilbrigdistaekni', 1052), ('Financial Engineering (MSc)', 'de/fjarmalaverkfraedi-msc', 1052), ('Mechatronic Engineering (MSc)', 'de/hataekniverkfraedi-msc', 1052), ('Biomedical Engineering (MSc)', 'de/heilbrigdisverkfraedi-msc', 1052), ('Electric Power Engineering (MSc)', 'de/raforkuverkfraedi', 1052), ('Engineering Management (MSc)', 'de/rekstrarverkfraedi-msc', 1052), ('Sustainable Energy Science (MSc)', 'de/sustainable-energy-science-msc', 1246), ('Sustainable Energy Engineering (MSc)', 'de/sustainable-energy-engineering-msc', 1246), ('Sport Science (MSc)', 'dss/ithrottavisindi', 1052), ('Applied Behaviour Analysis (MSc)', 'dp/hagnyt-atferlisgreining-msc', 1052), ('Corporate Finance', 'dbe/fjarmal-fyrirtaekja', 1117), ('Human Resource Management and Organisational Psychology', 'dbe/mannaudsstjornun-og-vinnusalfraedi', 1117), ('Marketing', 'dbe/markadsfraedi', 1117), ('Digital Management and Data Analysis', 'dbe/stafraen-stjornun-og-gagnagreining', 1117), ('Innovation Management', 'dbe/stjornun-nyskopunar', 1117), ('Business Management', 'dbe/vidskiptafraedi-msc', 1117)):
        c.add('ru', 'M', t, round(f * 2000 / 137, -1), U + h, ft=f'ISK {f},000 a semester (2026/27)'.replace('1052,', '1,052,').replace('1117,', '1,117,').replace('1246,', '1,246,'))
    return c.done()
globals()['is'] = is_

def lu(C):
    c = C('lu'); A = ['ask', 'The fee is already low. Ask the university about grants for living costs.', '']
    c.uni('u', 'University of Luxembourg', 'Esch-sur-Alzette', '', '', {'B': '26 March 2027 (opens 1 February)', 'M': '26 March 2027 (opens 1 February)', 'P': 'Rolling, by vacancy'}, {'B': A, 'M': A, 'P': ['yes', 'Most doctoral candidates are hired by the university and paid a salary.', 'By vacancy']})
    N = {'FR': 'French', 'DE': 'German'}
    for r in cache('lu_list.txt').strip().splitlines():
        f, t, g, h = r.split('|'); o = [N[x] for x in g.split() if x in N]
        c.add('u', 'B' if t.startswith('Bachelor') else 'M', re.sub('^(Bachelor|Master) in ', '', t), 800, f'https://www.uni.lu/{f}-en/study-programs/{h}/', ft='Usually €400 a semester', n='Partly in ' + ' and '.join(o) + '.' if o else '')
    c.add('u', 'P', 'Doctoral education in all faculties', None, 'https://www.uni.lu/en/admissions/doctoral-candidates/', ft='See the doctoral admissions page.')
    return c.done()

def mt(C):
    c = C('mt'); A = ['ask', 'Ask the university which awards are open to students from outside Europe.', '']; c.uni('u', 'University of Malta', 'Msida', '', '', CHECK, {k: A for k in 'BMP'}); L = 'https://www.um.edu.mt/courses/'
    for l, t, f in (('B', 'Arts and business Bachelor’s degrees', 8500), ('B', 'Science, ICT and engineering Bachelor’s degrees', 10800), ('B', 'Medicine and Surgery (MD)', 26000), ('M', 'Arts and business Master’s degrees', 10800), ('M', 'Science Master’s degrees', 13400), ('M', 'Executive MBA', 14400), ('M', 'Dental Surgery', 26000), ('M', 'Music (MMus)', 7400), ('P', 'Doctoral programmes', 11000)):
        c.add('u', l, t, f, L, n='One entry for the whole group. Search the course finder for the exact course.' if f not in (26000, 14400, 7400) else '')
    return c.done()
