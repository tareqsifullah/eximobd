# -*- coding: utf-8 -*-
"""Turn the cached source pages into build/programmes/<country>.json. Run: python3 tools/programmes/make.py [country ...]
Row: l level (B/M/P), t title, u university index, a subject area, f yearly tuition in EUR (0 = no tuition, null = not listed),
     ft fee in the original currency or a note, s source link, optional dl (own deadline) and n (note).
University: n name, c city, app application fee, rule, dl {B,M,P}, z {B,M,P}: [yes|some|ask|no, text, date]."""
import sys, datetime, collections
from common import *
from dates import TODAY, SEASON, month, usual
ASK = ['ask', '', '']
MON = 'January February March April May June July August September October November December'.split()
class C:
    def __init__(s, cc): s.cc, s.unis, s.rows, s.ix, s.seen = cc, [], [], {}, set()
    def uni(s, k, n, c='', app='', rule='', dl=None, z=None):
        s.ix[k] = len(s.unis); s.unis.append(dict(n=n, c=c, app=app, rule=rule, dl=dl or {}, z=z or {}))
    def add(s, k, l, t, f, url, **x):
        t = re.sub(r'\s+', ' ', t).strip(' -–,;')
        t = re.sub(r"^(International |Joint |Nordic )?(Two-year )?(The )?(Master|Bachelor)[´’']?s?[´’']?( Degree)?( of Science)?( of Arts)?( Programme| Program)?( in| of|,| -|:) (?=[A-Z(])", '', t, flags=re.I) if not re.match(r'(Master|Bachelor) of (Laws|Business|Public|Fine|Engineering|Medicine)', t) else t
        t = re.sub(r' \(am Campus Heilbronn\)', ' (Heilbronn campus)', t); t = re.sub(r'^School of (?=[A-Z])', '', t)
        t = re.sub(r'^(MSc|MA|MBS|BSc|BA|MEng)( in)? (?=[A-Z])', '', t)
        if t.isupper() and len(t) > 6: t = t.title().replace(' And ', ' and ').replace(' Of ', ' of ').replace(' In ', ' in ').replace(' For ', ' for ').replace(' The ', ' the ')
        # Ireland: anything cheaper is part-time, a short course or an EU rate
        if s.cc == 'ie' and l != 'P' and (f < 11000 or re.search(r'^(GD|GC|PD) |\bTerm\b|Start- ?Up Programme|PT\b|Year 5\)', t)): return
        key = (k, l, t.lower())
        if not t or l not in ('B', 'M', 'P', 'L') or key in s.seen: return
        s.seen.add(key); s.rows.append({'l': l, 't': t, 'u': s.ix[k], 'a': area(t), 'f': f, 's': url, **{a: b for a, b in x.items() if b}})
    def done(s):
        used = sorted({r['u'] for r in s.rows}); m = {u: i for i, u in enumerate(used)}
        for r in s.rows: r['u'] = m[r['u']]
        s.unis = [s.unis[u] for u in used]; s.rows.sort(key=lambda r: ('LBMP'.index(r['l']), r['t'].lower(), r['u']))
        return s

def se():
    SEK = 11.3  # SEK per euro, the rate Lund University uses on its scholarship page
    d = json.loads(cache('se_raw.json')); N = {i['identifier']: i for i in d['educationInfos']}; c = C('se')
    LUND = ['yes', 'Lund University Global Scholarship: covers part or all of the tuition for top applicants.', 'February 2027 (date not announced)']
    ORG = {'lu': ('Lund University', 'Lund', dict(B=LUND, M=LUND)), 'uu': ('Uppsala University', 'Uppsala', dict(M=['yes', 'Uppsala University Global Scholarships: full tuition. Your Uppsala programme must be your first choice.', '1 February 2027'])),
     'su': ('Stockholm University', 'Stockholm', dict(M=['yes', 'Stockholm University Scholarship: full tuition waiver for top Master’s applicants.', 'March 2027 (check the date)'])), 'gu': ('University of Gothenburg', 'Gothenburg', {k: ['yes', 'Axel Adler Scholarship: tuition waiver. Gothenburg must be your first choice.', '15 January 2027 (programme application)'] for k in 'BM'}),
     'kth': ('KTH Royal Institute of Technology', 'Stockholm', dict(M=['yes', 'KTH Scholarship: full tuition for the whole Master’s. About 9% of applicants were nominated in 2026.', '15 January 2027'])), 'umu': ('Umeå University', 'Umeå', {}),
     'lnu': ('Linnaeus University', 'Växjö / Kalmar', {k: ['yes', 'Linnaeus scholarship: 50% of tuition.', 'February 2027 (date not announced)'] for k in 'BM'}), 'hj': ('Jönköping University', 'Jönköping', {k: ['yes', 'Jönköping University scholarships: 10% to 30% of tuition.', '2 May 2027'] for k in 'BM'}),
     'liu': ('Linköping University', 'Linköping', {k: ['yes', 'LiU International Scholarship: usually 50% off tuition, after you are admitted to your first choice.', '1 to 5 April 2027'] for k in 'BM'}), 'cth': ('Chalmers University of Technology', 'Gothenburg', dict(M=['yes', 'Avancez, IPOET and other Chalmers scholarships cut the tuition fee.', 'Check with Chalmers'])),
     'mau': ('Malmö University', 'Malmö'), 'ltu': ('Luleå University of Technology', 'Luleå'), 'hs': ('University of Skövde', 'Skövde'), 'slu': ('Swedish University of Agricultural Sciences', 'Uppsala'), 'sh': ('Södertörn University', 'Stockholm'), 'kau': ('Karlstad University', 'Karlstad'),
     'mdu': ('Mälardalen University', 'Västerås'), 'miu': ('Mid Sweden University', 'Sundsvall / Östersund'), 'hb': ('University of Borås', 'Borås'), 'hda': ('Dalarna University', 'Falun / Borlänge'), 'hh': ('Halmstad University', 'Halmstad'), 'hv': ('University West', 'Trollhättan'), 'bth': ('Blekinge Institute of Technology', 'Karlskrona'),
     'hig': ('University of Gävle', 'Gävle'), 'skh': ('Stockholm University of the Arts', 'Stockholm'), 'ki': ('Karolinska Institutet', 'Stockholm'), 'oru': ('Örebro University', 'Örebro'), 'kmh': ('Royal College of Music in Stockholm', 'Stockholm'), 'kf': ('Konstfack University of Arts, Crafts and Design', 'Stockholm'),
     'hkr': ('Kristianstad University', 'Kristianstad'), 'fhs': ('Swedish Defence University', 'Stockholm'), 'hhs': ('Stockholm School of Economics', 'Stockholm'), 'ehs': ('University College Stockholm', 'Stockholm'), 'kkh': ('Royal Institute of Art', 'Stockholm'), 'sih': ('Sophiahemmet University', 'Stockholm'), 'gih': ('Swedish School of Sport and Health Sciences', 'Stockholm'), 'rkh': ('Swedish Red Cross University', 'Stockholm')}
    name = lambda x, l='eng': (lambda q: (q.get(l) or q.get('swe') or '').strip())({z['lang']: z['value'] for z in (x or {}).get('strings', [])})
    for e in sorted(d['educationEvents'], key=lambda e: e['identifier']):
        i = N.get(e.get('education')); x = e['extensions'][0]
        if not i or e.get('isCancelled') or e['execution']['start'] < SEASON or not (x.get('applicationDetails') or {}).get('visibleToInternationalApplicants'): continue
        k = e['providers'][0].split('.')[-1]; o = ORG.get(k) or (k.upper(), '', {}); cr = (i.get('credits') or {}).get('credits') or 0
        if cr < 60: continue
        if k not in c.ix: c.uni(k, o[0], o[1], 'SEK 900 for the whole application', dl={k2: '15 January 2027' for k2 in 'BM'}, z={'M': ['ask', 'The SI Scholarship covers many Swedish Master’s programmes. Check that this one is on its list.', '24 February 2027'], **(o[2] if len(o) > 2 else {})})
        tot = (x.get('tuitionFee') or {}).get('total'); yr = tot / (cr / 60) if tot else None; us = {z['lang']: z['value'] for z in (e.get('url') or {}).get('urls', [])}; last = (e.get('application') or {}).get('last') or ''
        dl = '' if last in ('', '2027-01-15') and TODAY <= '2027-01-15' else f'{int(last[8:])} {MON[int(last[5:7])-1]} {last[:4]}' if last >= TODAY else 'Closed'
        t = name(i['title'])
        if 'only for Swedish/EU' in t or dl == 'Closed': continue
        t = re.sub(r"(?i)\s*[-–,]?\s*(first and main admission round|\(international admissions round\)|\((the )?master[´’']?s? ?(programme)?\)|\((two|one)[- ]years?\)|\(INT\)|\((MSc|BSc)\))", '', t); t = re.sub(r"(?i)\s*[-–,]?\s*(two-year )?(international )?(master|bachelor)[´’']?s?[´’']? program(me)?$", '', t).strip(' ,-–') or t
        if not last: dl = 'Check the course page'
        n = 'Part-time' if ((e.get('paceOfStudy') or {}).get('percentage') or 100) < 100 else 'Distance course' if e.get('distance') else 'Second round: a residence permit may not arrive in time.' if last >= '2027-03-15' else ''
        c.add(k, 'B' if i.get('educationLevels', [{}])[0].get('code') == 'grund' else 'M', t, round(yr / SEK / 10) * 10 if yr else None, us.get('eng') or us.get('swe') or '', ft=f'SEK {round(yr):,}' if yr else '', dl=dl, st=month(e['execution']['start']), y=cr / 60 if cr % 60 else int(cr // 60), n=n)
    return c.done()

def dk():
    c = C('dk'); I = json.loads(cache('dk_raw.json')); ok = json.loads(cache('dkcheck.json')); J15, F1 = '15 January 2027', '1 February 2027'; M15 = '15 March 2027 at 12:00'
    gov = lambda t, d: ['yes', t, d]
    c.uni('ku', 'University of Copenhagen', 'Copenhagen', 'DKK 1,120 (about €150)', '', dict(M=J15), dict(M=gov('Danish Government Scholarship: full tuition and DKK 11,225 a month (2026 rate). You are considered automatically.', J15)))
    c.uni('au', 'Aarhus University', 'Aarhus', '€150', '', dict(M=J15, B=M15), dict(M=gov('Tuition waivers, some with a monthly grant. Considered with your application.', J15)))
    c.uni('aau', 'Aalborg University', 'Aalborg', '€200', '', dict(M=J15, B=M15), dict(M=gov('About 15 awards a year: full tuition and DKK 11,500 a month. You are considered automatically.', J15), B=['no', 'Aalborg has no scholarships for Bachelor’s programmes.', '']))
    c.uni('dtu', 'Technical University of Denmark (DTU)', 'Kongens Lyngby', '€150', '', dict(M=J15), dict(M=gov('Tuition waiver for two years. Send a separate personal statement with your application.', J15)))
    c.uni('cbs', 'Copenhagen Business School', 'Copenhagen', 'DKK 1,500 (about €200)', '', dict(M=J15, B=M15), dict(M=gov('Full tuition and DKK 8,000 a month. Add a personal statement and tick the scholarship box.', J15), B=['no', 'The CBS scholarship is for Master’s only.', '']))
    c.uni('sdu', 'University of Southern Denmark', 'Odense', '€200', '', dict(M=F1, B=M15), {})
    c.uni('ruc', 'Roskilde University', 'Roskilde', '€200', '', dict(M=J15), dict(M=gov('Tuition waiver and DKK 7,800 a month for up to 22 months, on selected Master’s programmes.', J15)))
    c.uni('itu', 'IT University of Copenhagen', 'Copenhagen', '€150', '', dict(M='1 March 2027', B=M15), dict(M=gov('Three or four awards a year: free tuition and part of your living costs. All admitted Master’s students are considered.', '1 March 2027')))
    c.uni('via', 'VIA University College', 'Horsens / Herning', '€150', '', dict(B=M15)); c.uni('kadk', 'Royal Danish Academy', 'Copenhagen'); c.uni('kol', 'Kolding School of Design', 'Kolding'); c.uni('aaa', 'Aarhus School of Architecture', 'Aarhus'); c.uni('ucn', 'University College of Northern Denmark (UCN)', 'Aalborg', '', '', dict(B=M15))
    c.uni('iba', 'IBA International Business Academy', 'Kolding', '', '', dict(B=M15)); c.uni('baaa', 'Business Academy Aarhus', 'Aarhus', '', '', dict(B=M15)); c.uni('dania', 'Dania Academy', 'Randers', '', '', dict(B=M15)); c.uni('ek', 'Business Academy Copenhagen', 'Copenhagen', '', '', dict(B=M15)); c.uni('abs', 'University College Absalon', 'Zealand', '', '', dict(B=M15)); c.uni('ram', 'Royal Danish Academy of Music', 'Copenhagen')
    hit = 0
    for r in rows(cache('dk_au')):
        if len(r) == 3 and r[0].startswith('Master'): hit += 1; continue
        m = len(r) == 3 and re.search(r'EUR ?([\d.,]+)', r[2])
        if hit == 1 and m: c.add('au', 'M', r[0], int(re.sub(r'\D', '', m[1])), 'https://masters.au.dk/tuitionfees/current-tuition-fee-rates')
    t = text(cache('dk_aau')); t = t[t.find('Tuition fee rates for one academic year'):]
    for n, f in re.findall(r'\|([^|]+)\|[\d. ]+DKK / (\d+) EUR', t.replace('Applied Industrial Electronics /|AI', 'Applied Industrial Electronics / AI')): c.add('aau', 'M', re.sub(r' ?\((Aalborg|Copenhagen|Esbjerg)\)', '', n), int(f), 'https://www.en.aau.dk/education/apply/master/non-eu-applicants')
    for n, f in (('Applied Industrial Electronics', 15803), ('Chemical Engineering and Biotechnology', 15803), ('Energy Engineering', 15803), ('Economics and Business Administration', 7587)): c.add('aau', 'B', n, f, 'https://www.en.aau.dk/education/apply/bachelor/finance-and-fees')
    for a, b in re.findall(r'(?s)<a[^>]*href="(/english/education/graduate/msc-programmes/[a-z0-9-]+)"[^>]*>(.*?)</a>', cache('dk_dtu')):
        n = a.rsplit('/', 1)[1].replace('-', ' ').title().replace(' And ', ' and ').replace(' For ', ' for ')
        c.add('dtu', 'M', n, 16000, 'https://www.dtu.dk' + a)
    t = text(cache('dk_ruc')); t = t[t.find('entry from September 2026 |'):]; t = t[:t.find('Please note that tuition fees')]
    for n, mid, f in re.findall(r'\|([A-Z][^|]{5,60})\|((?:The programme is open[^|]*\|only\|)?)Fee per semester[^|]*\|Fee per year \(60 ECTS\): ([\d,]+) Euro', t):
        if not mid: c.add('ruc', 'M', n, int(f.replace(',', '')), 'https://ruc.dk/en/tuition-fee-rates')
    P = {'university-of-copenhagen-ucph': 'ku', 'copenhagen-business-school-cbs': 'cbs', 'university-of-southern-denmark-sdu': 'sdu', 'it-university-of-copenhagen-itu': 'itu', 'via-university-college': 'via', 'royal-danish-academy-architecture-design-and': 'kadk', 'kolding-school-of-design': 'kol', 'aarhus-school-of-architecture': 'aaa', 'university-college-of-northern-denmark-ucn': 'ucn', 'international-business-academy-iba': 'iba', 'business-academy-aarhus': 'baaa', 'dania-academy': 'dania', 'business-academy-copenhagen': 'ek', 'university-college-absalon': 'abs', 'the-royal-danish-academy-of-music': 'ram'}
    SCH = re.compile(r'Engineering Physics|Electrical Engineering|Mechanical Engineering|Mechatronics|Software Engineering', re.I)
    for i in I:
        k = P.get(i['parent']['@id'].split('/')[4]); dg = (i.get('degree') or {}).get('token'); st = ok.get(i['UID'], {}).get('st', '')
        if not k or dg not in ('30', '29', '237', '32', '7445') or not (st == 'ok' or ('timed out' in st and i['modified'] > '2025') or '403' in st and k == 'cbs'): continue
        one = dg == '237'; l = 'M' if dg in ('30', '237') else 'B'; n = i['title'].replace(' (available from September 2023)', ''); v = re.sub(r'\D', '', str(i.get('tuition_per_term__non_eu_eaa_ch') or '')); v = int(v) if v and len(v) < 6 else 0; f = None
        if k == 'cbs': f = 20025 if one else 16000 if l == 'M' else 13000
        elif k == 'sdu': f = v if v in (10800, 15000, 17300) else None
        elif k == 'itu': f = 16500
        elif k in ('ku', 'kadk', 'kol', 'aaa') and v: f = v * 2
        elif k == 'via' and 7000 < v < 9000: f = v * 2
        x = {}
        ds = sorted((y['start'], y.get('deadline') or '') for y in (i.get('programme_dates') or {}).get('data') or [] if (y.get('start') or '') >= SEASON and re.search('(?i)non.?EU|autumn|summer|fall', y.get('title') or '')); STX = month(ds[0][0]) if ds else ''
        if 'not available in English' in n: continue
        if k == 'ku' and f: f = min(f, 17000) if f > 9999 else None; x['ft'] = 'About. Copenhagen charges €10,000 to €17,000 a year.' if f else ''
        if k == 'sdu' and l == 'B' and re.fullmatch(r'(Artificial Intelligence|Computer Science)( \(BSc\))?', n): x = dict(z='yes', zt='Danish Government Scholarship at the Vejle campus: full tuition. You are considered with your application.', zd='Check with SDU')
        if k == 'sdu' and l == 'M' and SCH.search(n): x = dict(z='yes', zt='Danish Government Scholarship at the Sønderborg campus: full tuition. You are considered with your application.', zd=F1)
        if 'executive' in n.lower(): f = None
        c.add(k, l, re.sub(r' \((MSc|BSc|BEng|MA)\)$', '', n), f, i['programme_url'], n={'32': 'Top-up degree: 1.5 years after a diploma', '7445': 'Academy Profession degree: about 2 years'}.get(dg, ''), y=1 if one else 0, st=STX, **x)
    return c.done()

def ie():
    c = C('ie'); euro = lambda s: (lambda z: int(z[1].replace(',', '')) if z else 0)(re.search(r'€ ?([\d,]{5,})', s or '')); URL = 'https://www.ucc.ie/en/financeoffice/fees/schedules/'
    MX = r'\b(M\.?Sc|MA|MBA|MEng|M\.?Phil|LL\.?M|MBS|MCL|MPH|ME|MEngSc|MFA|MEd|MSW|MAcc|MArch|MCh|MPlan|MRegReg|MTech|MRes|MMus|MLitt|MHSc|MSocSc|MComm?|MEconSc|MAgrSc|MVM)\b|Master'
    def lv(t): return 'P' if re.search(r'PhD|Doctor', t) else 'B' if re.match(r'Bachelor', t) else 'M' if re.search(MX, t) else 'B' if re.search(r'\bB[A-Z]\w*\b|Bachelor|\(Hons\)|LLB', t) else ''
    auto = lambda t: {k: ['yes', t, 'With your application'] for k in 'BM'}
    c.uni('ucd', 'University College Dublin', 'Dublin', '', '', {}, dict(B=['yes', 'Global Excellence Scholarship: 50% or 100% of tuition.', '31 March 2027'], M=['yes', 'Global Excellence Scholarship: 50% or 100% of tuition. South Asian graduates have an early date.', '28 February 2027']))
    c.uni('tcd', 'Trinity College Dublin', 'Dublin', '', '', {'B': '30 June 2027'}, {k: ['yes', 'Global Excellence Scholarship: €2,000 to €5,000 off the first year.', '15 June 2027'] for k in 'BM'})
    c.uni('ucc', 'University College Cork', 'Cork', '', '', {}, dict(B=['yes', 'International merit awards are given with the offer. The science one takes €2,000 off each year.', 'With your application'], M=['yes', '20% off tuition for a first-class result (1H1 or equal).', 'With your application']))
    c.uni('gal', 'University of Galway', 'Galway', '', '', {}, {k: ['ask', 'Global Scholarships for 2027 are not open yet.', ''] for k in 'BM'})
    c.uni('dcu', 'Dublin City University', 'Dublin', '', '', {k: '1 July 2027' for k in 'BM'}, auto('Merit scholarships: you are considered when you apply.')); c.uni('ul', 'University of Limerick', 'Limerick', dl={k: 'Not announced for 2027 (2026: 1 July)' for k in 'BM'}); c.uni('tus', 'Technological University of the Shannon', 'Limerick / Athlone')
    for k, L in (('ie_ucdUG', 'B'), ('ie_ucdGT', 'M')):
        for r in rows(cache(k)):
            if len(r) < 5 or 'Full' not in r[2] or not re.search(r'Year$|1$|^$', r[3]): continue
            z = re.search(r'([\d,]+)\.\d\d', r[4]); n = re.sub(r'\s*(FT|PT)?\s*\(([A-Z]\d+|[A-Z]{2,}\w*\d+)\)|\s*\b(DN\d{3}|FT|Full Time)\b|\s*- ?[A-Z]{2,4}\d*$', '', r[0]).strip(' -')
            if z and n and lv(n) != 'P' and not re.search(r'Cert|Dip\b|Diploma|HDip|GradDip|Occasional|Continu', n): c.add('ucd', L, n, int(z[1].replace(',', '')), 'https://www.ucd.ie/students/fees/noneucoursefees/')
    for r in rows(cache('ie_ucc_ug')):
        if len(r) > 2 and lv(r[0]) == 'B': c.add('ucc', 'B', r[0], euro(r[1]), URL + 'internationalundergraduatefees202728/')
    for r in rows(cache('ie_ucc_pg')):
        if len(r) > 3 and 'Non-EU' in r and 'Full' in r[3] and euro(r[1]): c.add('ucc', {'M': 'M', 'P': 'P'}.get(lv(r[0]), ''), r[0], euro(r[1]), URL + 'postgraduateeuandinternationalfees202728/')
    for r in rows(cache('ie_t2')):
        if len(r) == 7 and euro(r[6]) and 'One Year' not in r[2]: c.add('tcd', 'B', r[2], euro(r[6]), 'https://www.tcd.ie/courses/undergraduate/fees/', dl='1 February 2027' if re.search(r'^(Music|Drama|Dental Science|Medicine)', r[2]) else '')
    for r in rows(cache('ie_tcdpg')):
        if len(r) == 6 and r[3].startswith('Full') and euro(r[5]):
            n = re.sub(r' in School of [A-Z][\w ,&]*?, (?=[A-Z])', ' in ', r[2]); c.add('tcd', lv(r[2]).replace('B', ''), re.sub(r'^(Doctor (in|of) Philosophy|Masters?) (in|of) (Literatures and Cultures, )?', '', n) if lv(r[2]) == 'P' else n, euro(r[5]), 'https://www.tcd.ie/courses/postgraduate/fees/')
    for k, L, s in (('ie_dcuug', 'B', 'undergraduate-fees-2025-2026'), ('ie_dcupg', 'M', 'postgraduate-fees-2025-26')):
        for r in rows(cache(k)):
            v = euro([x for x in r if '€' in x][-1]) if L == 'B' and any('€' in x for x in r[1:]) else euro(r[5]) if len(r) > 5 else 0
            if v > 9000 and not re.search(r'Cert|Diploma', r[0]) and lv(r[0]) != 'P': c.add('dcu', L, r[0], v, 'https://www.dcu.ie/fees/' + s)
    for r in rows(cache('ie_gal')):
        m = [x for x in r if '€' in x]; n = [x for x in r if '€' not in x and re.search('[a-z]{3}', x)]
        if len(m) > 1 and n:
            n = n[-1]
            if not re.search(r'part.time|Research|MLitt|MCh|Bachelor and Master|Diploma|Cert|HDip|PDip|^\d', n, re.I) and lv(n): c.add('gal', lv(n), n, euro(m[-1]), 'https://www.universityofgalway.ie/courses/fees-and-funding/fees.html')
    for o in json.load(open(os.path.join(HERE, 'ul.json'))):
        if o['fee'] and int(o['fee'].replace(',', '')) > 11000 and not (o['l'] == 'M' and re.search(r'- BA$|- BSc$', o['t'])) and not re.search(r'Cert|Diploma|Online', o['t']): c.add('ul', 'P' if 'PhD' in o['t'] else o['l'], o['t'], int(o['fee'].replace(',', '')), o['s'])
    for r in rows(cache('ie_tus')):
        if len(r) == 2 and euro(r[1]) and lv(r[0]) == 'M': c.add('tus', 'M', re.sub(r' \(Level 9\)', '', r[0]), euro(r[1]), 'https://tus.ie/international-students/international-admissions/fees-and-scholarships/')
    # Atlantic TU: on-campus Master's open to non-EU students, from its own list page
    c.uni('atu', 'Atlantic Technological University', 'Galway / Sligo / Letterkenny', '€30', 'Applicants who need a visa pay the full fee by 31 May.', {'M': '1 May 2027'}, {'M': ['ask', 'Ask the international office about awards for 2027.', '']})
    x = text(cache('ie_atu')); x = x[x.index('Business Courses|'):x.index('Frequently Asked Questions')]
    for q in re.finditer(r'(?:^|\|)([A-Z][^|]+)\|(Master of [A-Z][a-z]+) ?\|(Blended \|)?([\d.]+) Years? \|([^|]+)\|Apply Now', x): c.add('atu', 'M', q[1], 15000, 'https://www.atu.ie/study/global/september-2027-masters-non-eu-students', ft='€15,000 a year from 2027–28', y=float(q[4]) if '.' in q[4] else int(q[4]), st='September 2027', n='Part of the course is online. Ask whether it supports a student visa.' if q[3] else '')
    return c.done()

def de():
    c = C('de'); T = lambda k: text(cache('de_' + k)); BWT = '€1,500 a semester, plus the semester fee'; FREE = 'No tuition. You pay a semester fee.'
    c.uni('tum', 'Technical University of Munich (TUM)', 'Munich', '', '', {}, dict(M=['yes', 'TUM waiver scholarship: no tuition for two semesters for high-achieving Master’s students. You can apply again.', '31 May 2027'], B=['ask', 'TUM has waivers for hardship. Ask before you apply.', '']))
    for k, n, t in (('lmu', 'LMU Munich', 'Munich'), ('rwth', 'RWTH Aachen University', 'Aachen'), ('saar', 'Saarland University', 'Saarbrücken'), ('bre', 'University of Bremen', 'Bremen'), ('tub', 'TU Berlin', 'Berlin'), ('goe', 'University of Göttingen', 'Göttingen'), ('mann', 'University of Mannheim', 'Mannheim'), ('stutt', 'University of Stuttgart', 'Stuttgart'), ('kit', 'Karlsruhe Institute of Technology (KIT)', 'Karlsruhe'), ('tueb', 'University of Tübingen', 'Tübingen')): c.uni(k, n, t)
    L = lambda s: 'B' if re.search(r'\bB\.?(Sc|A)\b|Bachelor', s) else 'M'
    bw = lambda k, l, t, u, **x: c.add(k, l, t, 3000, u, ft=BWT, **x); fr = lambda k, l, t, u, **x: c.add(k, l, t, 0, u, ft=FREE, **x)
    for f in sorted(os.listdir(os.path.join(CACHE, 'tum'))):
        q = cache('tum/' + f); t = text(q); m = re.search(r'Required Language Proficiency \|([^|]+)\|([^|]*)\|', t)
        if not m or m[1].strip() != 'English' or m[2].strip() == 'German' or 'TUM Asia' in t[:3500]: continue
        h = re.search(r'\|((?:Bachelor|Master)[^|]*)\|([^|]+)\|', t); z = re.search(r'third countries for this degree program are\s*<strong>\s*([\d,.]+)', q); a = re.search(r'Winter semester: [\d.]+ – (\d\d)\.(\d\d)\.', t)
        c.add('tum', 'B' if 'bachelor' in f or (h and 'Bachelor' in h[1]) else 'M', h[2] if h else f.replace('-', ' ').title(), int(re.sub(r'\D', '', z[1])) * 2 if z else None, 'https://www.tum.de/en/studies/degree-programs/detail/' + f, dl=f'{int(a[1])} {MON[int(a[2])-1]} 2027' if a else '')
    t = T('lmu'); i = t.find('American History, Culture'); U = 'https://www.lmu.de/en/study/all-degrees-and-programs/international-degree-programs/'
    for x in t[i:t.find('|Double degree programs|')].split('|'):
        if 'Executive' in x or 'LL.M' in x: c.add('lmu', 'M', x, None, U)
        else: fr('lmu', 'M', x, U)
    for a, b in re.findall(r'\|([^|]+)\|((?:Bachelor|Master)[^|]*)\|English \|', T('mann')):
        if 'MBS' not in a: bw('mann', L(b), a, 'https://www.uni-mannheim.de/en/academics/before-your-studies/programs/')
    P = T('stuttall').split('|')
    for i, x in enumerate(P):
        if x.strip() == 'English' and re.match(r'(Master|Bachelor) of', P[i-2]) and 'Education' not in P[i-2] and 'emester' in P[i-1]: bw('stutt', L(P[i-2]), P[i-3], 'https://www.uni-stuttgart.de/en/study/study-programs/')
    t = T('saar'); i = t.find('Taught in English')
    for x in t[i+18:t.find('|Taught in French')].split('|'):
        if x.strip() and 'phased out' not in x: fr('saar', 'M', re.sub(r'\((M\.|Master).*', '', x), 'https://www.uni-saarland.de/en/future/international-masters.html')
    for m in re.finditer(r'\|([^|]{4,90}?) ?\(((?:M|B|LL)\.[^)]*)\)\|(.*?)Required languages?[^|]*\|([^|]+)\|', T('bre')):
        if 'English' in m[4] and 'German' not in m[4] and ' / ' not in m[1]:
            g = fr if 'no tuition fees' in m[3] else lambda k, l, t, u: c.add(k, l, t, None, u); g('bre', L(m[2]), m[1], 'https://www.uni-bremen.de/en/studies/orientation-application/offered-study-program/international-degree-programs')
    for r in rows(cache('de_rwth')):
        if len(r) == 2 and r[0] and r[0] != 'Degree Program': fr('rwth', 'M', re.sub(r' A Joint Master.*| M\.(Sc|A)\.', '', r[0]), 'https://www.rwth-aachen.de/cms/root/studium/vor-dem-studium/studiengaenge/~csei/internationale-masterprogramme/?lidx=1')
    for r in rows(cache('de_kit')):
        if len(r) == 8 and r[7].strip() == 'English':
            n = re.sub(r'( (Erde|Umwelt|Technik|Informatik|Mathematik|Physik|Wirtschaft|Naturwissenschaft|Bauen))+$', '', r[0]); d = re.match(r'(\w+) (\d+)', r[5]); d = f'{d[2]} {d[1]} 2027' if d else ''; U = 'https://sle.kit.edu/english/vorstudium/1019.php'
            if 'Postgraduate' in n: c.add('kit', 'M', n.replace(' (Postgraduate Course)', ''), None, U, dl=d, n='Professional Master’s with its own fee')
            else: bw('kit', L(r[1]), n, U, dl=d)
    for r in rows(cache('de_tueb')):
        if len(r) == 2 and r[1].startswith('English') and 'Minor' not in r[0]: bw('tueb', L(r[0]), re.sub(r'^(MSc|MA|BA) ', '', r[0]).replace('Master of Public Policy', 'Public Policy'), 'https://uni-tuebingen.de/en/international/study-in-tuebingen/degree-seeking-students/programs-and-modules-for-international-students/international-degree-programs/', n='Some electives in German' if 'electives' in r[1] else '')
    for a, b in re.findall(r'\|([^|]+)\|\([^|]*\)\|Degree \|([^|]+)\|Program start \|[^|]+\|Admission \|[^|]+\|Language of instruction \|English \|', T('tubf')): fr('tub', L(b), a, 'https://www.tu.berlin/en/studying/study-programs/all-programs-offered')
    for r in rows(cache('de_goe')):
        if len(r) == 3 and 'German' not in r[2] and re.match(r'(M|B|LL)\.', r[0]): c.add('goe', L(r[0]), r[1], None, 'https://www.uni-goettingen.de/en/46551.html')
    return c.done()

def it():
    c = C('it'); V = json.loads(cache('it_raw.json')); G = 'https://www.universitaly.it/en/cerca-corsi'
    def nm(s):
        s = re.sub(r'\s+', ' ', s).strip(); s = re.sub(r"^(Alma Mater Studiorum - )?Università (degli Studi )?(di |del |della |dell'|\")?", '', s) if s.startswith(('Università degli', 'Alma', 'Università di', 'Università del')) else s
        return s.strip('" ')
    EN = {'BOLOGNA': 'University of Bologna', 'PADOVA': 'University of Padua', 'ROMA "La Sapienza': 'Sapienza University of Rome', 'MILANO': 'University of Milan', 'TORINO': 'University of Turin', 'Napoli Federico II': 'University of Naples Federico II', 'Politecnico di MILANO': 'Politecnico di Milano', 'Politecnico di TORINO': 'Politecnico di Torino', "Università Ca' Foscari VENEZIA": 'Ca’ Foscari University of Venice', 'FIRENZE': 'University of Florence', 'ROMA "Tor Vergata': 'University of Rome Tor Vergata', 'GENOVA': 'University of Genoa', 'MILANO-BICOCCA': 'University of Milano-Bicocca', 'Università Cattolica del Sacro Cuore': 'Università Cattolica del Sacro Cuore'}
    FIX = {'Luiss Libera Università Internazionale degli Studi Sociali Guido Carli': 'Luiss Guido Carli', 'CASSINO e del LAZIO MERIDIONALE': 'University of Cassino and Southern Lazio', 'Università Politecnica delle MARCHE': 'Polytechnic University of Marche', 'Urbino Carlo Bo': 'University of Urbino Carlo Bo', 'Università Commerciale "Luigi Bocconi" MILANO': 'Bocconi University', 'HUMANITAS University': 'Humanitas University', 'Magna Graecia" di CATANZARO': 'Magna Graecia University of Catanzaro', 'University of Scienze Gastronomiche': 'University of Gastronomic Sciences', 'Libera Università degli Studi "Maria SS.Assunta" - LUMSA': 'LUMSA University', 'Libera Università di lingue e comunicazione IULM-MI': 'IULM University', 'UNISR - Università Vita Salute San Raffaele': 'Vita-Salute San Raffaele University', 'Università IUAV di VENEZIA': 'Iuav University of Venice', "University of Valle D'Aosta": 'University of Aosta Valley', 'University of Aquila': 'University of L’Aquila', 'Campania "Luigi Vanvitelli': 'University of Campania Luigi Vanvitelli', 'Libera Università di BOLZANO': 'Free University of Bozen-Bolzano', 'Università per Stranieri di PERUGIA': 'University for Foreigners of Perugia', 'University of Roma Tre': 'Roma Tre University', 'UniCamillus - Saint Camillus International University of Health Sciences': 'UniCamillus University', 'SANNIO di BENEVENTO': 'University of Sannio, Benevento', 'Mediterranea" di REGGIO CALABRIA': 'Mediterranea University of Reggio Calabria', 'INSUBRIA Varese-Como': 'University of Insubria', 'NAPOLI "Parthenope': 'Parthenope University of Naples', 'G. d\'Annunzio" CHIETI-PESCARA': 'G. d’Annunzio University of Chieti-Pescara', 'ROMA "Foro Italico': 'University of Rome Foro Italico', 'MODENA e REGGIO EMILIA': 'University of Modena and Reggio Emilia', 'EUROPEA di ROMA': 'European University of Rome', 'BARI ALDO MORO': 'University of Bari Aldo Moro', 'LINK CAMPUS University': 'Link Campus University', 'Internazionali di ROMA (UNINT)': 'UNINT, Rome', 'Politecnico di BARI': 'Politecnico di Bari', 'Università "Campus Bio-Medico" di ROMA': 'Campus Bio-Medico University of Rome', 'LUM "Giuseppe Degennaro': 'LUM Giuseppe Degennaro University', 'NAPOLI "L\'Orientale': 'University of Naples L’Orientale', 'Università "Carlo Cattaneo" - LIUC': 'LIUC Carlo Cattaneo University'}
    PRIV = re.compile(r'Luiss|Bocconi|Humanitas|Gastronomic|LUMSA|IULM|San Raffaele|Cattolica|UniCamillus|European University|Link Campus|UNINT|Bio-Medico|LUM |LIUC|Neuromed')
    DSU = 'Regional DSU scholarship: tuition waiver plus money, meals or a room, based on family income. Bangladesh is on the ministry’s 2026/27 list of countries with simpler income papers.'
    for x in V:
        raw = x['nomeStruttura']; n = nm(raw); tel = re.search(r'telematic', raw, re.I); n = EN.get(n) or EN.get(raw) or ('University of ' + n.title() if n.isupper() and len(n.split()) < 3 else n)
        if tel or 'Unitelma' in n: continue
        n = FIX.get(n, n)
        if raw not in c.ix:
            z = {k: ['yes', DSU, 'Calls usually open in summer'] for k in 'BM'}
            if n == 'Politecnico di Milano': z['M'] = ['yes', 'Polimi scholarship: full tuition, some with up to €10,000 a year. The 2027 call was for applications sent by 1 December 2026. The regional DSU scholarship opens in summer.', 'DSU: summer 2027']
            c.uni(raw, n, (collections.Counter(v['sede'] for v in V if v['nomeStruttura'] == raw and isinstance(v.get('sede'), str) and v['sede']).most_common(1) or [('',)])[0][0].title(), '', '', {}, z)
        k = x['tipoLaurea']['id']; t = (x.get('nomeCorsoEn') or x['nomeCorso']).strip(); s = x.get('url') or G; s = s if s.startswith('http') else 'https://' + s
        f, ft = None, 'Private university. Ask for the fee.' if PRIV.search(n) else 'Based on family income'
        if n == 'University of Padua': f, ft = 997, 'Flat fee of €930 to €997 for countries on the ministry’s list, which includes Bangladesh (2026/27)'
        c.add(raw, 'M' if k == 2 else 'B', t, f, s, ft=ft, y=x.get('durataAnni') or 0, n='Partly in Italian or another language. Ask how much is in English.' if x['lingua'] == 'mu' else '')
    return c.done()

RO = {'Inteligență artificială': 'Artificial Intelligence', 'Leadership în sectorul public': 'Leadership in the Public Sector', 'Abordări centrate pe natură pentru sustenabilitate': 'Nature-Based Approaches to Sustainability', 'Administrarea afacerilor mici şi mijlocii': 'Small and Medium Business Administration', 'Administrarea afacerilor în industriile creative și culturale': 'Business Administration in the Creative and Cultural Industries', 'Analiză de date în afaceri': 'Business Data Analysis', 'Antreprenoriat şi administrarea afacerilor, în domeniul energiei': 'Entrepreneurship and Business Administration in Energy', 'Lingvistica limbii engleze. Metode şi aplicaţii': 'English Linguistics: Methods and Applications', 'Managementul afacerilor mici și mijlocii': 'Small and Medium Business Management', 'Metode avansate de cercetare în fizică Advanced research methods in physics': 'Advanced Research Methods in Physics', 'Modelare matematică în știință și tehnologie': 'Mathematical Modelling in Science and Technology', 'Perspective transdisciplinare în transformările socio-ecologice': 'Transdisciplinary Perspectives on Socio-Ecological Transformations', 'Politică comparată': 'Comparative Politics', 'Tipuri de modernitate în spaţiul anglofon şi francofon': 'Types of Modernity in the English- and French-Speaking World', 'Ştiinţe biomedicale': 'Biomedical Sciences'}
def ro():
    c = C('ro'); q = cache('ro_home')
    for m in re.finditer(r'\["\d\d\.\d+","\d\d\.\d+",("(?:[^"\\]|\\.)*"(?:,(?:"(?:[^"\\]|\\.)*"|null))*)\]', q):
        r = [html.unescape(v or '') for v in json.loads('[' + m[1] + ']')]
        if len(r) < 5 or 'English' not in r[2]: continue
        n = re.sub(r'\s+', ' ', re.sub(r'[”“"„]|,,|\'\'', '', r[3])).strip(); t = r[0].strip()
        if '/' in t and re.search(r'[ăâîșşțţ]|\b(și|in|de)\b', t.split('/')[0]): t = t.split('/')[-1].strip()
        t = RO.get(t, t)
        if n not in c.ix: c.uni(n, n, '', '', '', {}, dict(P=['yes', 'Romanian Government Scholarship: tuition and a monthly grant. For a PhD you can study in English if the doctoral school offers it.', '2027 call not announced'], B=['no', 'The Romanian Government Scholarship covers Bachelor’s degrees in Romanian only.', ''], M=['no', 'The Romanian Government Scholarship covers Master’s degrees in Romanian only.', '']))
        c.add(n, {'Bachelor': 'B', 'Master': 'M', 'PhD': 'P'}[r[1]], t, None, 'https://www.studyinromania.gov.ro/', ft='Set by the university. The official range is €2,000 to €10,000 a year.', n='' if r[2] == 'English' else 'Language: ' + r[2].replace('/', ' and '))
    return c.done()

def ee():
    c = C('ee')
    for n, t, app, dl, z in (('University of Tartu', 'Tartu', '€100', {}, {k: ['no', 'Since 2026/27 Tartu gives no tuition waivers to new non-EU students.', ''] for k in 'BM'}), ('Tallinn University of Technology', 'Tallinn', '', {k: '22 March 2027' for k in 'BM'}, {}), ('Tallinn University', 'Tallinn', '', {k: '1 March 2027' for k in 'BM'}, {}), ('Estonian Business School', 'Tallinn', '', {k: '1 April 2027' for k in 'BM'}, {})): c.uni(n, n, t, app, '', dl, z)
    TLU = {}
    for r in rows(cache('ee_tlu')):
        if len(r) >= 3 and re.match(r'^\d{4}$', r[2].replace(' ', '')): TLU[r[0].lower()] = int(r[2])
    for k, l in (('ee_b', 'B'), ('ee_m', 'M')):
        for r in rows(cache(k)):
            if len(r) < 3 or not r[1] or r[1] == 'University': continue
            n = re.sub(r'\s+', ' ', r[1]).strip(); m = re.search(r'(?i)non-EU\D{0,4}([\d ,]{4,7})|([\d ,]{4,7}) ?EUR for non-EU|other countries €([\d,]+)|([\d,]{4,7})(?:/year)? for non-EU', r[2]); a = re.findall(r'\d[\d ,]{2,5}\d', r[2]); v = next((g for g in m.groups() if g), '') if m else a[0] if len(a) == 1 else ''
            v = int(re.sub(r'\D', '', v)) if re.sub(r'\D', '', v) else None
            if n == 'Tallinn University' and r[0].lower() in TLU and not re.search('non-EU', r[2]): v = TLU[r[0].lower()]
            if n not in c.ix: c.uni(n, n)
            c.add(n, l, r[0], v if v and v > 900 else None, 'https://studyinestonia.ee/study/programmes/' + ('bachelors-programmes' if l == 'B' else 'masters-programmes'), ft='' if v else r[2][:60])
    return c.done()

def other(cc):
    """Countries kept in their own files: world.py (sk uk us jp), asia.py (cn kr my), schengen.py, anglo.py (ca au nz), medit.py (cy tr)."""
    import importlib
    for m in ('world', 'asia', 'schengen', 'anglo', 'medit'):
        try: f = getattr(importlib.import_module(m), cc, None)
        except ImportError: f = None
        if f: return f(C)
    raise SystemExit('no builder for ' + cc)
def write(cc):
    c = globals()[cc]() if cc in globals() else other(cc); f = os.path.join(OUT, cc + '.json'); old = json.load(open(f)) if os.path.exists(f) else None
    key = lambda d: {(d['unis'][r['u']]['n'], r['l'], r['t']): (r['f'], r.get('dl', ''), r.get('st', '')) for r in d['rows']}
    a, b = (key(old) if old else {}), key(dict(unis=c.unis, rows=c.rows)); gone, new, ch = sorted(set(a) - set(b)), sorted(set(b) - set(a)), sorted(k for k in a if k in b and a[k] != b[k])
    out = dict(cc=cc, old=len(a), now=len(b), gone=gone, new=new, changed=[(k, a[k], b[k]) for k in ch], stopped=bool(old) and (len(b) < len(a) * 0.9 or len(gone) + len(new) > max(40, len(a) * 0.15)) and '--force' not in sys.argv)
    if out['stopped']: print(f'STOPPED {cc}: {len(a)} -> {len(b)}, {len(gone)} gone, {len(new)} new. Kept the old list.'); return out
    t = datetime.date.today(); json.dump(dict(cc=cc, checked=f'{t.day} {MON[t.month-1]} {t.year}', start=usual(cc), unis=c.unis, rows=c.rows), open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
    k = collections.Counter(r['l'] for r in c.rows); print(cc, len(c.rows), dict(k), 'unis', len(c.unis), 'no fee', sum(r['f'] is None for r in c.rows), 'no link', sum(not r['s'].startswith('http') for r in c.rows)); return out
if __name__ == '__main__':
    for cc in [a for a in sys.argv[1:] if len(a) == 2] or ['at', 'au', 'be', 'bg', 'ca', 'ch', 'cy', 'cz', 'de', 'dk', 'ee', 'es', 'fi', 'fr', 'gr', 'hr', 'hu', 'ie', 'is', 'it', 'li', 'lu', 'lv', 'mt', 'nl', 'no', 'nz', 'pl', 'pt', 'ro', 'se', 'si', 'tr']: write(cc)
