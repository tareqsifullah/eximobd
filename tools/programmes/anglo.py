# -*- coding: utf-8 -*-
"""Canada, Australia and New Zealand, read from the universities' own programme pages. Same row format as make.py."""
from common import *
from dates import SEASON, MON
from world import eur
CHECK = {k: 'Check with the university' for k in 'BMP'}
def lev(t): return 'P' if re.search(r'(?i)doctor of (phil|bus|ed|psy|cl|pub|nurs|health|mus|eng)|\bph\.?d\b|doctorate', t) else 'M' if re.search(r'(?i)^(executive |international |global )?master|\bM(Sc|A|Eng|Ed|BA|ASc|Phil|N|SW|PH|FA|CS|DS|Mus|HRM|PP|PAcc|CompSc|TM|Des)\b|juris doctor|doctor of (med|dent|vet|phys|opt)', t) else 'B' if re.search(r'(?i)bachelor|\bB(Sc|A|Eng|Com|Ed|BA|FA|ASc|Mus|CompSc|DEM|SW|HA|N|SCN|HS|Des|Human|PHE)\b', t) else None
def links(s, p): return [(h, clean(b)) for h, b in re.findall(r'(?s)<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', s) if re.search(p, h)]

def ca(C):
    c = C('ca'); D = {'B': ['ask', 'Ask the university about entrance scholarships for international students.', ''], 'M': ['ask', 'Research Master’s students are often funded by the department. Ask before you apply.', ''], 'P': ['some', 'Most PhD offers include funding. Canada’s CGRS doctoral award is CAD 40,000 a year for three years, with up to 15% for international students.', 'University deadlines are around October']}
    def U(k, n, city, dl=None, z=None): c.uni(k, n, city, '', '', {**CHECK, **(dl or {})}, {**D, **(z or {})})
    U('ubc', 'University of British Columbia', 'Vancouver / Kelowna', {}, {'B': ['yes', 'UBC International Scholars and Outstanding International Student Award. The 2027 International Scholars round has closed.', '15 November 2026 (closed)']})
    NM = lambda s: json.loads('"' + s + '"')
    for t, h, camp, deg in re.findall(r'\{"id":\d+,"title":"((?:[^"\\]|\\.)*)","link":"([^"]+)".*?"campuses":\[(.*?)\],"degrees":\[(.*?)\]', cache('ca_ubc').replace('\\/', '/')):
        l = 'M' if re.search('master|juris|doctor', deg) and 'bachelor' not in deg else 'B'; k = ' (Okanagan)' if 'okanagan' in camp and 'vancouver' not in camp else ''
        c.add('ubc', l, html.unescape(NM(t)) + k, None, h, ft='See the programme page for the international fee.')
    U('york', 'York University', 'Toronto'); s = cache('ca_york')
    for b in re.findall(r'(?s)<p class="program__type">(.*?)<div class="program__link">', s):
        ty = clean(b.split('</p>')[0]); m = re.search(r'(?s)<h3><a href="(/program/[^"]+)">(.*?)</a>.*?<strong>(.*?)</strong>', b)
        if not m or '/certificates/' in m[1]: continue
        d = clean(m[3]); l = 'B' if 'Undergraduate' in ty else 'P' if re.fullmatch('PhD', d) else 'M' if 'Graduate' in ty else None
        if not l: continue
        t = clean(m[2]); f = None if l != 'B' else 38000 if t.startswith('Computer Sci') else 47000 if 'Engineering' in t and 'BEng' in d else 40000
        c.add('york', l, t + (f' ({d})' if d and len(d) < 30 else ''), eur(f, 'CAD'), 'https://futurestudents.yorku.ca' + m[1], ft=f'About CAD {f:,} a year (2026/27)' if f else 'Ask the graduate programme.')
    U('uoft', 'University of Toronto', 'Toronto', {}, {'B': ['yes', 'Lester B. Pearson International Scholarship: tuition, books and full residence for four years. The 2027 round has closed.', 'October to November 2026 (closed)'], 'P': ['yes', 'PhD students in funded departments get a yearly package that covers tuition and part of living costs.', 'With your application']})
    c.add('uoft', 'B', 'All undergraduate programmes: use the programme finder', None, 'https://future.utoronto.ca/undergraduate-programs/', ft='See the university fee page.')
    for r in re.findall(r'(?s)<tr data-sgsprog.*?</tr>', cache('ca_uoft')):
        m = re.search(r'(?s)<th[^>]*><a href="([^"]+)">(.*?)</a>', r); d = [clean(x) for x in re.findall(r'(?s)<li>(.*?)</li>', r)]
        if not m: continue
        for l, g in (('M', [x for x in d if x not in ('PhD', 'EdD', 'DMA', 'SJD', 'DNP') and 'Dip' not in x]), ('P', [x for x in d if x in ('PhD', 'EdD', 'DMA', 'SJD')])):
            if g: c.add('uoft', l, clean(m[2]) + ' (' + ', '.join(g[:3]) + ')', None, m[1], ft='See the School of Graduate Studies fee page.')
    U('conc', 'Concordia University', 'Montreal')
    for f, p in (('ca_conc_ug', '/undergraduate/'), ('ca_conc_pg', '/graduate/')):
        for h, t in links(cache(f), '^/academics' + p):
            m = re.search(r'\(([^()]+)\)$', t)
            if not m or re.search(r'Cert|Dip|Minor|Micro|View', t): continue
            l = 'B' if p == '/undergraduate/' else 'P' if 'PhD' in m[1] else 'M'; c.add('conc', l, t, None, 'https://www.concordia.ca' + h, ft='Charged per credit. See the Concordia fee calculator.')
    U('regina', 'University of Regina', 'Regina')
    for h, b in re.findall(r'(?s)<a[^>]+href="(https://www\.uregina\.ca/academics/programs/[^"]+)"[^>]*>(.*?)</a>', cache('ca_regina')):
        x = [a.strip() for a in text(b).split('|') if a.strip()]
        if len(x) < 2: continue
        l = {'Bach': 'B', 'Mast': 'M', 'Doct': 'P', 'PhD': 'P'}.get(next((a[:4] for a in x[:-1] if re.match("Bachelor|Master|Doctor", a)), ''))
        if l: c.add('regina', l, x[-1], None, h, ft='See the university fee page.')
    U('wat', 'University of Waterloo', 'Waterloo'); MA = 'Math|Statistics|Actuarial|Combinatorics|Optimization|Data Science'
    F = lambda t: 73000 if t.startswith('Computer Science') else 58000 if 'Accounting and Financial' in t or 'Sustainability and Financial' in t else 75000 if re.search('Engineering|Architecture', t) else 63000 if 'Risk Management' in t else 62000 if re.search(MA, t) else 64000 if 'Computing and Financial' in t else 56000 if 'Global Business' in t else 54000 if re.search('Health|Kinesiology|Biolog|Biochem|Chemis|Physics|Science|Recreation|Biomedical', t) else None
    for h, t in links(cache('ca_waterloo'), r'^/future-students/programs/[a-z-]+$'):
        if len(t) > 3 and not re.search('(?i)learn more|program', t): f = F(t); c.add('wat', 'B', t, eur(f, 'CAD'), 'https://uwaterloo.ca' + h, ft=f'About CAD {f:,} in the first year, with incidental fees' if f else 'About CAD 51,000 to 58,000 in the first year')
    U('sfu', 'Simon Fraser University', 'Burnaby')
    for h, t, d in re.findall(r'(?s)<a[^>]+href="(/gradstudies/apply/programs/faculties/[^"]+)">(.*?)</a></td>\s*<td[^>]*>[^<]*</td>\s*<td[^>]*>(.*?)</td>', cache('ca_sfu_pg')):
        if t.startswith('Faculty of') or '<br' in t: continue
        d = clean(d); g = [x.strip() for x in d.split(',')]
        for l, q in (('M', [x for x in g if re.match('M|EM|LLM', x)]), ('P', [x for x in g if re.match('PhD|EdD', x)])):
            if q: c.add('sfu', l, clean(t) + ' (' + ', '.join(q) + ')', None, 'https://www.sfu.ca' + h, ft='See the SFU graduate fee page.')
    U('unbc', 'University of Northern British Columbia', 'Prince George')
    for h, t in links(cache('ca_unbc'), r'/(undergraduate|graduate)/programs/(?!list$)[a-z-]+$'): c.add('unbc', 'B' if '/undergraduate/' in h else 'M', t, None, 'https://www.unbc.ca' + h, ft='See the university fee page.')
    U('mun', 'Memorial University of Newfoundland', 'St. John’s')
    for h, t in links(cache('ca_mun'), '^/undergrad/programs/.+/.+'):
        if 'achelor' in t and 'econd degree' not in t.lower(): c.add('mun', 'B', re.sub('^Bachelor of ', '', t), None, 'https://www.mun.ca' + h, ft='See the university fee page.')
    U('lake', 'Lakehead University', 'Thunder Bay / Orillia')
    for h, t in links(cache('ca_lakehead'), '^/programs/undergraduate-programs/.+/node/'): c.add('lake', 'B', t, None, 'https://www.lakeheadu.ca' + h, ft='See the university fee page.')
    return c.done()

RTP = ['yes', 'Research Training Program and university research awards can cover PhD fees and a living stipend. Each university runs its own rounds.', 'Rounds differ by university']
AAS = ['ask', 'Australia Awards covers full tuition, flights and living costs for Master’s study in agreed fields. The last round closed on 30 April 2026.', '2028 intake dates not announced']
def starts(k, s):
    """The start printed on a course page, in our own words."""
    g = lambda rx: (re.search(rx, s) or [0, ''])[1]
    if k == 'uq':
        L = [f'{next((M for M in MON if M[:3] == m[:3]), m)} {y}' for m, y in re.findall(r'\(\d+ (\w+), (20\d\d)\)', g(r'\|Start Semester\|([^|]+)'))]; return ' or '.join(dict.fromkeys(L[:2]))
    if k == 'adelaide':
        L = [m for m in 'January February March April May June July August September October November'.split() if m in g(r'The month you will commence your studies\.[^|]*\|([A-Z][a-z]+(?:, [A-Z][a-z]+)*)')]; return ' or '.join(L[:3])
    if k == 'unsw': return {'1, 2 & 3': 'February, May or September', '1': 'February', '1 & 3': 'February or September', '1 & 2': 'February or May', '2 & 3': 'May or September', '3': 'September', '2': 'May'}.get(g(r'Commencing Terms \|Term ([\d,& ]+?) ?\|'), '')
    if k in ('uts', 'uow'):
        A, B = ('Autumn Session' in s, 'Spring Session' in s) if k == 'uow' else ('|Autumn Session 20' in s, '|Spring Session 20' in s); return 'February or July' if A and B else 'February' if A else 'July' if B else ''
    if k == 'canterbury':
        t = g(r'Start In\|([^|]+)'); L = [m for m in ('February', 'July', 'November') if m in t]; return 'Any month' if 'any month' in t else ' or '.join(L[:2]) if len(L) < 3 else 'February, July or November'
    return ''
def au(C):
    c = C('au'); NO = re.compile(r'(?i)\(online\)|online$|graduate certificate|diploma|domestic|flexible double|undeclared')
    Z = lambda b, m=None: {'B': b, 'M': m or AAS, 'P': RTP}; ASKB = ['ask', 'Ask the university about its international merit scholarships.', '']
    aud = lambda v: f'AUD {round(v):,} a year'
    c.uni('anu', 'Australian National University', 'Canberra', '', '', CHECK, Z(ASKB)); d = json.loads(cache('au_anu.json'))
    for x in d['items']:
        l = lev(x['ProgramName']); f = d['fees'].get(x['AcademicPlanCode']); m = re.search(r'\$([\d,]+)', f[0]) if isinstance(f, list) and 'international' in f[0] else None
        if not l or not m or x['ModeOfDelivery'] == 'Online' or x['CareerText'] == 'Non-award': continue
        v = int(m[1].replace(',', '')); c.add('anu', l, re.sub(r'^(Bachelor|Master|Doctor) of (?!Laws|Business Adm|Phil)', '', x['ProgramName'].strip()), eur(v, 'AUD'), f"https://programsandcourses.anu.edu.au/2027/program/{x['AcademicPlanCode']}", ft=aud(v) + ' (2027 indicative)', y=x['Duration'])
    P = (('adelaide', 'Adelaide University', 'Adelaide', r'Indicative annual fees.{0,260}?\$([\d,]+)', ''), ('uq', 'University of Queensland', 'Brisbane', r'\|Fees\|A\$([\d,]+)', ''), ('unsw', 'UNSW Sydney', 'Sydney', r'Indicative First Year Fee ?\|\$([\d,]+)', ''), ('uts', 'University of Technology Sydney', 'Sydney', None, 'The page opens with local fees. Switch it to “international student”.'), ('uow', 'University of Wollongong', 'Wollongong', None, 'The page opens with local fees. Switch it to “international student”.'))
    for k, n, city, rx, note in P:
        if not os.path.exists(os.path.join(CACHE, f'au_{k}.json')): continue
        c.uni(k, n, city, '', '', CHECK, Z({'unsw': ['yes', 'UNSW International Scholarships: one form covers several awards. The Term 1 2027 round has closed.', '30 October 2026 (closed)']}.get(k, ASKB)))
        for h, (t, s) in json.loads(cache(f'au_{k}.json')).items():
            l = lev(t) or lev(h.rstrip('/').split('/')[-1].replace('-', ' '))
            if not t or not l or NO.search(t) or s[:3] == 'ERR': continue
            if re.search(r'(?i)not available to international students wishing to study in Australia on a student visa|not eligible to enrol on a student visa', s) or 'apprenticeship' in h: continue
            if k == 'unsw' and not re.search(r'CRICOS code ?\|?\s*\d{5,}', s): continue  # no course code for student visas: online or local only
            m = re.search(rx, s) if rx else None; v = int(m[1].replace(',', '')) if m else 0
            if not v and k == 'unsw': continue  # the "First Year FULL Fee" is for locals; no "First Year Fee" means it is not offered to international students
            c.add(k, l, re.sub(r'^(Bachelor|Master) of (?!Laws|Business Adm|Phil)', '', t), eur(v, 'AUD') if v > 9000 else None, h, ft=aud(v) + ' (international)' if v > 9000 else 'International fee: see the course page.', n='No student visa course code (CRICOS) on the page. Ask if it is open to you.' if k == 'uq' and not re.search(r'CRICOS Code\|\d', s) else note, st=starts(k, s))
    return c.done()

def nz(C):
    c = C('nz'); M = ['ask', 'Manaaki New Zealand Scholarships: sources disagree on whether Bangladesh is eligible. Check the official 2027 country list first.', 'March to April 2027']
    P3 = ['ask', 'Ask about the university’s doctoral scholarship. International PhD students usually pay the local PhD fee.', '']
    for k, n, city, zb in (('canterbury', 'University of Canterbury', 'Christchurch', 'Ask about Canterbury’s international scholarships.'), ('massey', 'Massey University', 'Palmerston North / Auckland / Wellington', 'Ask Massey about its international scholarships.')):
        c.uni(k, n, city, '', '', CHECK, {'B': ['ask', zb, ''], 'M': M, 'P': P3})
        for h, (t, s) in json.loads(cache(f'nz_{k}.json')).items():
            a = [x.strip() for x in t.split(' – ')]; q = a[-1]; l = lev(q)
            if not l or re.search('(?i)specialisations|diploma', t): continue
            if 'Not open to new enrol' in s: continue
            i = s.find('|Fees |'); w = s[i:i + 3000] if i >= 0 else ''; j = re.search(r'\|International( students)?\|', w); m = re.search(r'2027[^$|]{0,60}\$([\d,]+)(?: per | \()(\d+) points', w[j.end():j.end() + 700]) if j else None
            if k == 'massey' and 'International students: Not applicable' in s: continue
            if k == 'massey': m = re.search(r'International students: \$([\d,]+)', s)
            v = int(m[1].replace(',', '')) if m else 0
            if v and k == 'canterbury': v = round(v * 120 / max(int(m[2]), 120))  # 120 points is one year; longer degrees print the whole fee
            name = q if len(a) == 1 or 'Without spec' in a[0] else f'{a[0]} ({q})'
            c.add(k, l, re.sub(r'^(Bachelor|Master) of (?!Laws|Business Adm|Phil)', '', name) if len(a) == 1 or 'Without' in a[0] else name, eur(v, 'NZD') if v > 5000 else None, h, ft=f'NZD {v:,} a year (2027 estimate)' if v > 5000 else 'See the programme page.', st=starts(k, s))
    return c.done()
