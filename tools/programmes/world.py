# -*- coding: utf-8 -*-
"""Slovakia, UK, USA and Japan. China, South Korea and Malaysia are in asia.py. Same row format as make.py."""
import csv, collections
from common import *
def fx():
    return {'EUR': 1.0, **{a: float(b) for a, b in re.findall(r"currency='(\w+)' rate='([\d.]+)'", cache('fx.xml'))}}
def eur(v, cur): return round(v / fx()[cur] / 10) * 10 if v else None
def num(s):
    m = re.search(r'\d[\d,]*', s or ''); return int(m[0].replace(',', '')) if m else 0
DROP = re.compile(r'(?i)study abroad|study in (continental|modern|industry|europe)|year (in|abroad)|with industrial|with placement|intercalat|visiting|part-time|with foundation|preliminary|professional experience|gateway|apprentice|now closed|\(Year 1\)|graduate entry')
AWARD = re.compile(r'\s*\((MSc|MA|MRes|MBA|LLM|MEd|MFA|MPhil|MPH|MMus|MPA|MArch|MSc by Research|PG ?Dip|PG ?Cert|PGDip|PGCert|BSc|BA|BEng|MEng|LLB|MSci|MMath|MPhys|MChem|BASc|MBChB|BVSc|BDS|MBio|MMathStat|MMORSE|MArts|MASt|MSt|Dip|Cert)[^)]*\)\s*$')

def sk(C):
    P = 'https://www.portalvs.sk'; c = C('sk')
    CITY = {'Comenius': 'Bratislava', 'Slovak University of Technology': 'Bratislava', 'Matej Bel': 'Banská Bystrica', 'Šafárik': 'Košice', 'Constantine': 'Nitra', 'Technical University of Košice': 'Košice', 'Žilina': 'Žilina', 'Performing Arts': 'Bratislava', 'Veterinary': 'Košice', 'Catholic': 'Ružomberok', 'Cyril': 'Trnava', 'Zvolen': 'Zvolen', 'Presov': 'Prešov', 'Trnava University': 'Trnava', 'Economics and Business': 'Bratislava', 'Fine Arts': 'Bratislava', 'Selye': 'Komárno', 'Prešov': 'Prešov', 'Agriculture': 'Nitra', 'Trenčín': 'Trenčín', 'Medical University': 'Bratislava', 'Paneuropean': 'Bratislava', 'School of Management': 'Trenčín', 'Security Management': 'Košice', 'Liberal Arts': 'Bratislava', 'Economics and Management': 'Bratislava'}
    names = 'Comenius University Bratislava|Slovak University of Technology in Bratislava|Matej Bel University in Banská Bystrica|Pavol Jozef Šafárik University in Košice|Constantine the Philosopher University in Nitra|The Technical University of Košice|The University of Žilina|Academy of Performing Arts Bratislava|The University of Veterinary Medicine and Pharmacy in Košice|Catholic University in Ruzomberok|University of SS. Cyril and Methodius in Trnava|Technical University in Zvolen|University of Presov in Presov|Trnava University in Trnava|Bratislava University of Economics and Business|Academy of Fine Arts and Design in Bratislava|J. Selye University|Institute of Technology and Business in Prešov|Slovak University of Agriculture in Nitra|Paneuropean University|College DANUBIUS|University of Security Management|School of Management|Bratislava University of Economics and Management|Alexander Dubček University of Trenčín|Slovak Medical University in Bratislava|Bratislava International School of Liberal Arts'.split('|')
    PRIV = 'Paneuropean|DANUBIUS|Security Management|School of Management|Economics and Management|Liberal Arts|Technology and Business'
    GOV = ['ask', 'Two state schemes come back in 2027: the talent scholarship (€5,000 a year in 2026/27) and the government scholarship. Check that this programme and Bangladesh are on their lists.', '2027 calls not announced']
    for r in json.loads(cache('sk_fees.json')):
        m = re.match(r'(.*?) (?:(combined 1\. and 2\.|professionally[^,]*|[123]\.) degree), ([DE]), (.*)$', r[1])
        if not m or m[3] != 'D' or m[4].strip() != 'English': continue
        n = next((x for x in names if r[0].startswith(x)), None)
        if not n or re.search('Teaching of|Armed', m[1]): continue
        l = {'2.': 'M', '3.': 'P'}.get(m[2], 'B'); comb = m[2].startswith('comb')
        if n not in c.ix: c.uni(n, n.replace('Ruzomberok', 'Ružomberok').replace('Presov in Presov', 'Prešov'), next((v for k, v in CITY.items() if k in n), ''), z={} if re.search(PRIV, n) else {'B': GOV, 'M': GOV, 'P': ['ask', 'The government scholarship also covers PhD study at public universities. Check that Bangladesh is on the 2027 list.', '2027 call not announced']}, dl={k: 'Check with the faculty' for k in 'BMP'})
        f = num(r[2]); app = num(r[4]) or num(r[5])
        c.add(n, l, m[1][:1].upper() + m[1][1:], f or None, P + r[6].replace('/en/', '/en/') if len(r) > 6 else P + '/en/poplatky', ft=f'€{f:,}' if f else 'The national portal shows no fee. Confirm it with the faculty.', o=f'€{app}' if app else '', n='Bachelor’s and Master’s in one degree.' if comb else '')
    return c.done()

def uk(C):
    c = C('uk'); B = 'https://www.bristol.ac.uk/students/support/finances/tuition-fees/'; W = 'https://warwick.ac.uk/services/finance/studentfinance/fees/'
    ASKU = ['ask', 'International awards change every year. Ask us which ones Bangladeshi students can use here.', '']
    ug = {'B': 'UCAS: 13 January 2027, 6 pm UK time', 'M': 'Check the course page'}
    U = {'bris': ('University of Bristol', 'Bristol'), 'war': ('University of Warwick', 'Coventry'), 'sot': ('University of Southampton', 'Southampton'), 'lb': ('Loughborough University', 'Loughborough'), 'not': ('University of Nottingham', 'Nottingham'), 'york': ('University of York', 'York')}
    for k, (n, city) in U.items():
        c.uni(k, n, city, 'UCAS fee for Bachelor’s', dl=ug, z={'B': ASKU, 'M': ['some', 'International Masters Achievement Scholarship: up to £10,000 for the first year.', 'Check with York'] if k == 'york' else ASKU})
    def put(k, l, t, fee, url, n=''):
        a = AWARD.search(t); aw = a[1] if a else ''; t0 = AWARD.sub('', t)
        if DROP.search(t) or re.match('PG', aw) or fee < 12000: return
        if l == 'B' and re.match(r'M(Eng|Sci|Math|Phys|Chem|Arts|Bio)', aw): n = 'Four years: Bachelor’s and Master’s in one degree.'
        c.add(k, l, t0 + (f' ({aw})' if aw else ''), eur(fee, 'GBP'), url, ft=f'£{fee:,}', n=n)
    for r in rows(cache('uk_bristol_ug')):
        if len(r) == 5 and r[3] == 'Full-time': put('bris', 'B', r[2], num(r[4]), B + 'ug/overseas/27-28/2027-starters/')
    for r in rows(cache('uk_bristol_pg')):
        if len(r) == 5 and r[3] == 'Full-time': put('bris', 'M', r[2], num(r[4]), B + 'pgt/overseas/27-28/2027-starters/')
    for r in rows(cache('uk_warwick_ug')):
        if len(r) == 6 and '£' in r[5]: put('war', 'B', r[0], num(r[5]), W + 'overseasfees/')
    for r in rows(cache('uk_warwick_pg')):
        if len(r) == 7 and r[2] == 'Full Time' and r[3] == 'Overseas' and '£' in r[6]: put('war', 'M', r[0], num(r[6]), W + 'postgraduatefees/')
    for r in rows(cache('uk_soton_pg')):
        if len(r) == 5 and r[2] == 'Full-time' and '£' in r[4] and not re.search('PhD|MPhil|Cert|Dip', r[1]): put('sot', 'M', f'{r[0]} ({r[1]})', num(r[4]), 'https://www.southampton.ac.uk/courses/fees/postgraduate.page', 'The university’s fee page does not name the year. Confirm the 2027 fee.')
    for r in rows(cache('uk_lboro_ug')):
        if len(r) == 3 and '£' in r[2]: put('lb', 'B', f'{r[0]} ({r[1]})', num(r[2]), 'https://lboro.ac.uk/study/undergraduate/fees-funding/fees/international-fees-2027-28/')
    for k0, l, p0 in (('uk_not_ug', 'B', 'undergraduate'), ('uk_not_pg', 'M', 'postgraduate-taught')):
        for r in rows(cache(k0)):
            if len(r) == 5 and '£' in r[4]: put('not', l, re.sub(r'\s*\(\s*see fees note\s*\)| Hons\b', '', r[2]).strip() + ('' if l == 'B' else f' ({r[1]})' if r[1] in ('MSC', 'MA', 'LLM', 'MBA', 'MRES', 'MPH', 'MARCH') else ''), num(r[4]), f'https://www.nottingham.ac.uk/fees/tuitionfees/202728/{p0}.aspx')
    t = text(cache('uk_york_pg')); t = t[t.find('Tuition fees by course'):]
    for m in re.finditer(r'\|([^|£]{4,140}\((?:MSc|MA|LLM|MBA|MRes|MPA|MPH|MEd|MSc by Research|MA by Research)\)) ?\|Full-time \((\d) years?\): £([\d,]+)', t): put('york', 'M', m[1].strip(), num(m[3]), 'https://www.york.ac.uk/study/postgraduate-taught/fees/international/')
    return c.done()

def us(C):
    c = C('us'); OUT = 'Western Gov|Liberty Univ|Grand Canyon|Southern New Hampshire|Maryland Global|Digital Immersion|Cumberlands|National University|Nova South|Brigham Young University-Hawaii'
    R = [r for r in json.loads(cache('us_raw.json')) if not re.search(OUT, r['school.name'])]; g = lambda r, k: r.get(k) or 0
    R.sort(key=lambda r: -(g(r, 'latest.student.demographics.race_ethnicity.non_resident_alien') * g(r, 'latest.student.size') + .15 * g(r, 'latest.student.grad_students')))
    ST = dict(x.split(':') for x in 'AL:Alabama|AR:Arkansas|AZ:Arizona|CA:California|CO:Colorado|CT:Connecticut|DC:Washington DC|FL:Florida|GA:Georgia|IA:Iowa|IL:Illinois|IN:Indiana|KS:Kansas|KY:Kentucky|LA:Louisiana|MA:Massachusetts|MD:Maryland|MI:Michigan|MN:Minnesota|MO:Missouri|NC:North Carolina|NE:Nebraska|NH:New Hampshire|NJ:New Jersey|NY:New York|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|TN:Tennessee|TX:Texas|UT:Utah|VA:Virginia|WA:Washington|WI:Wisconsin'.split('|'))
    MB = ['ask', 'Many US universities give merit aid to international Bachelor’s students, and a few meet full need. Check this university’s aid page before you apply.', '']
    MM = ['ask', 'Ask the department about teaching and research assistantships. They can cover tuition and pay a stipend.', '']
    for r in R[:100]:
        k = r['id']; f = r['latest.cost.tuition.out_of_state']; n = re.sub(r'-(Main|Seattle|Pittsburgh) Campus$|-Ann Arbor$| Campus Immersion$| at Raleigh$', '', r['school.name'])
        c.uni(k, n, 'Washington DC' if r['school.state'] == 'DC' else f"{r['school.city']}, {ST.get(r['school.state'], r['school.state'])}", 'Usually $50 to $125 for each university', z={'B': MB, 'M': MM, 'P': ['ask', 'Most research PhD places come with tuition cover and a stipend. Confirm it in the offer letter.', '']}, dl={x: 'Check the course page' for x in 'BMP'}); c.unis[-1]['s'] = 'https://' + re.sub(r'^https?://', '', r['school.school_url'] or f'collegescorecard.ed.gov/school/?{k}')
        for g0 in r['latest.programs.cip_4_digit']:
            l = {3: 'B', 5: 'M', 6: 'P'}.get(g0['credential']['level']); a = (g0.get('counts') or {}).get('ipeds_awards2') or 0
            if not l or a < {'B': 75, 'M': 30, 'P': 15}[l]: continue
            t = re.sub(r',? (General|Other|and Related (Services|Programs|Studies|Fields|Sciences|Support Services))\.?$|\.$', '', g0['title'].strip()); t = re.sub(r',? (General|Other)\.?$', '', t)
            c.add(k, l, t, eur(f, 'USD') if l == 'B' else None, '', ft=f'${f:,} a year, latest published out-of-state rate' if l == 'B' and f else 'Set by the department' if l == 'M' else 'Usually covered when you are admitted with funding')
    return c.done()

PREF = 'Hokkaido Aomori Iwate Miyagi Akita Yamagata Fukushima Ibaraki Tochigi Gunma Saitama Chiba Tokyo Kanagawa Niigata Toyama Ishikawa Fukui Yamanashi Nagano Gifu Shizuoka Aichi Mie Shiga Kyoto Osaka Hyogo Nara Wakayama Tottori Shimane Okayama Hiroshima Yamaguchi Tokushima Kagawa Ehime Kochi Fukuoka Saga Nagasaki Kumamoto Oita Miyazaki Kagoshima Okinawa'.split()
def sjis(t):
    """The government file has Japanese punctuation that was damaged when it was exported. Put the plain signs back."""
    for x, y in (('f', '’'), ('g', '“'), ('h', '”'), ('i', ' ('), ('j', ')'), ('E', ' · '), ('y', ' ['), ('z', ']')): t = t.replace('\ufffd' + x, y)
    t = re.sub(r'\s*\([^()]*\ufffd[^()]*\)', '', t).replace('\ufffd', '').replace('&#039;', '’').replace(' ? ', ' and ')
    return re.sub(r'\s+', ' ', t).strip()

def jp(C):
    c = C('jp'); D = json.loads(cache('jl_pages.json')); L = json.loads(cache('jl_list.json'))
    MEXT = {k: ['yes', 'Japanese Government (MEXT) Scholarship: tuition, a monthly stipend and flights. Bangladeshi students apply through the Embassy or the university.', '2028 call expected in spring 2027'] for k in 'BMP'}
    for r in csv.DictReader(open(os.path.join(CACHE, 'jp_courses.csv'), encoding='utf-8')):
        d, k = r['Degree'], r['School Name']
        if not k or k not in c.ix: c.uni(k, k, '', dl={x: 'Check the course page' for x in 'BMP'}, z=MEXT)
        t = next((x.strip() for x in (r['Major /Speciality  Division'], r['Faculty']) if x and x.strip()), ''); fac = r['Faculty'].strip()
        if fac and fac != t and len(t) < 60: t = f'{t} ({fac})'
        t = sjis(t)
        nat = r['Type'] == 'National'; m = ' and '.join(dict.fromkeys(x for x in (r['Begins in(1)'], r['Begins in(2)']) if x))
        for l in ('MP' if 'and Doctoral' in d else 'B' if 'Bachelor' in d else 'M' if 'Master' in d else 'P' if 'Doctor' in d else ''):
            c.add(k, l, t, eur(535800, 'JPY') if nat else None, r['Web site(faculty/department)'].strip() or 'https://www.studyinjapan.go.jp/en/search-for-schools/school_search.php', ft='¥535,800 a year is the standard fee at national universities, plus ¥282,000 once on entry. A few charge more.' if nat else f"{r['Type']} university. Ask for the fee.", st=m.replace(' and ', ' or '), n=('Some teaching in Japanese.' if 'Supp' in r['Medium of Instruction'] else 'Taught fully in English.'))
    for h, s in D.items():
        n = L[h]; T = rows(s); t = text(s); n = n.title().replace("'S", "'s") if n.isupper() else n
        n = re.sub(r'\b(And|Of|The|For|In)\b', lambda m: m[1].lower(), n); n = n[:1].upper() + n[1:]
        ad = re.search(r'\|■\|Address\|(.*?)\|■', t) or re.search(r'(?:Address|Location)\|([^■]{5,160})\|', t); ad = ad[1] if ad else ''
        city = next((p0 for p0 in PREF if re.search(p0, ad, re.I)), ''); bd = re.search(r'Bangladesh\|(\d+)', t); bd = int(bd[1]) if bd else 0
        cert = next((r for r in T if r and r[0] == 'Certified' and len(r) == 7), None); ex = next((r for r in T if r and r[0] == 'Examinees' and len(r) == 7), None)
        note = (f'JLPT 2024: {cert[6]} passes from {ex[6]} sittings (N1 {cert[1]}, N2 {cert[2]}, N3 {cert[3]}, N4 {cert[4]}, N5 {cert[5]}). ' if cert and ex and num(ex[6]) else '') + (f'{bd} student{"" if bd == 1 else "s"} from Bangladesh in the latest count. ' if bd else '')
        k = 'jl' + h; c.uni(k, n, city, rule='Most schools want at least 150 hours of Japanese study or JLPT N5 before the visa application. Ask the school for its rule.', dl={'L': 'April intake: apply by about October. October intake: by about April.'}, z={'L': ['ask', 'JASSO pays ¥30,000 a month to some language school students. The school nominates you after you arrive.', '']}); c.unis[-1]['s'] = 'https://www.nisshinkyo.org/search/' + h.replace('&amp;', '&')
        G = collections.OrderedDict()
        for r in T:
            if len(r) != 11 or not re.search('year|month', r[2], re.I) or not num(r[10]): continue
            y = re.search(r'[\d.]+', r[2]); y = float(y[0]) if y else 0; y = y / 12 if 'month' in r[2].lower() and 'year' not in r[2].lower() else y
            if y: G.setdefault((round(y, 2), num(r[10])), [set(), r])[0].update(re.findall(r'\d+', r[5]))
        for (y, tot), (mo, r) in G.items():
            w = [['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][int(x) - 1] for x in sorted(mo, key=int) if 1 <= int(x) <= 12]
            y2 = int(y) if y == int(y) else y; lab = f'{y2} year' + ('' if y2 == 1 else 's') if y >= 1 else f'{round(y * 12)} months'
            c.add(k, 'L', f'Japanese language course, {lab}', eur(tot / y, 'JPY'), '', ft=f'¥{tot:,} in total for {lab}, with entry fees', y=y2, n=note, st=', '.join(w[:-1]) + ' or ' + w[-1] if len(w) > 1 else ''.join(w))
    c.done(); return c
