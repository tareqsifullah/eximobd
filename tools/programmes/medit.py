# -*- coding: utf-8 -*-
"""Cyprus (Republic of Cyprus only) and Türkiye, added 30 December 2026. Same row format as make.py.
Bachelor's lists and fees are kept by hand from the official pages named in each row; the graduate lists of METU, Boğaziçi and Sabancı are read from cached pages.
Left out because their pages refuse automatic reading or name no teaching language: European University Cyprus, Frederick, ITU, Bahçeşehir, the national search studyinturkiye.gov.tr."""
from common import *
from world import eur
split = lambda s: [x.strip() for x in s.split('|') if x.strip()]
CHECK = {k: 'Check with the university' for k in 'BMP'}
def last(d): return f'Not announced for 2027 (2026: {d})'

def cy(C):
    c = C('cy')
    U = 'https://www.unic.ac.cy/wp-content/uploads/2026/08/UNIC-Nicosia-Tuition-Fees-Non-EU-EN-2026-2027.pdf'
    M = ['yes', 'Scholarships for grades, sport and financial need are open to non-EU students. Ask for the amount in writing before you accept.', '']
    c.uni('unic', 'University of Nicosia', 'Nicosia', '€60', 'Some programmes also run in Greek. Get the teaching language in writing. Non-EU students pay at least the first semester before arrival.', CHECK, dict(B=M, M=M, P=['ask', 'Ask the university about PhD funding.', '']))
    for v, y, L in ((10320, 4, 'Accounting|Business Administration|Hospitality Management|Management in the Energy, Oil and Gas Business|Management Information Systems|Marketing Management|Digital Communication and Mass Media|English Language and Literature|Fine Art|Graphic and Digital Design|Interactive Media and Animation|Interior Design|Psychology|Public Relations, Advertising and Marketing|Politics and Governance in the Era of Transformative Technologies'),
                    (11820, 4, 'Architecture'), (11700, 4, 'Law|Human Biology'), (10800, 4, 'Nursing|Civil and Environmental Engineering|Computer Engineering|Computer Science|Data Science|Electrical Engineering|Mechanical Engineering'), (10800, 5, 'Pharmacy'), (10500, 4, 'Oil and Gas Engineering'),
                    (6960, 3, 'Science, Management and Politics in Global Health'), (24000, 6, 'Medicine'), (21000, 5, 'Veterinary Medicine')):
        for t in split(L): c.add('unic', 'B', t, v, U, ft=f'€{v:,} a year (non-EU, 2026/27)', y=y)
    for t, per, tot, y in (('MBA (Business Administration)', 10500, 15750, 1.5), ('Clinical Psychology', 11760, 35280, 3), ('Counseling Psychology', 11760, 29400, 2.5), ('Digital Media and Communications', 9660, 14490, 1.5), ('Public Administration', 9660, 14490, 1.5), ('Physiotherapy and Rehabilitation', 9660, 14490, 1.5), ('Oil, Gas and Energy Engineering', 9660, 14490, 1.5), ('Biomedical Sciences', 10140, 15210, 1.5)):
        c.add('unic', 'M', t, per, U, ft=f'€{tot:,} for the whole programme (non-EU, 2026/27)', y=y)
    for t in split('Biological Sciences|Business Administration|Computer Science|Education Sciences|Electrical Engineering|Exercise Science and Physical Education|International Relations and European Studies|Law|Media and Communications|Medical Sciences|Nursing|Nutrition and Dietetics|Oil, Gas and Energy Engineering|Pharmaceutical Sciences|Physiotherapy|Psychology|Public Administration|Religion, Culture and Public Life|TESOL'):
        c.add('unic', 'P', t, 5160, U, ft='€15,480 for the whole programme (non-EU, 2026/27)', y=3)
    F = 'https://www.uclancyprus.ac.cy/study/admissions/fees-scholarships/'; B = 'https://www.uclancyprus.ac.cy/undergraduate-course/'; G = 'https://www.uclancyprus.ac.cy/postgraduate-course/'
    BUR = lambda n: ['yes', f'Every student gets a bursary of {n}, already taken off the fee shown. Sport scholarships are open to non-EU students too.', '']
    c.uni('ucl', 'UCLan Cyprus (University of Central Lancashire)', 'Larnaca', '', '', CHECK, dict(B=BUR('€950 a year'), M=BUR('€1,000')))
    SP = lambda a: dict(z='yes', zt=f'Programme scholarship for new students in 2026/27: the fee falls to €{a:,}. Ask if it continues for 2027.')
    for t, s, a in (('Fashion Design', 'ba-hons-fashion-design', 0), ('Graphic Design', 'ba-hons-graphic-design', 0), ('Media Production', 'bsc-hons-media-production', 6965), ('Web Design and Development', 'bsc-hons-web-design-development', 6965), ('Computer Engineering', 'beng-hons-computer-engineering', 6965), ('Computing', 'bsc-hons-computing', 0), ('Electrical and Electronic Engineering', 'beng-hons-electrical-electronic-engineering', 6965), ('Mathematics and Statistics', 'bsc-hons-mathematics-statistics', 5970),
                    ('Accounting and Finance', 'ba-hons-accounting-and-finance', 0), ('Advertising and Marketing Communications', 'ba-hons-advertising-and-marketing-communications', 0), ('Business Administration', 'ba-hons-business-administration', 0), ('English Language and Literature', 'ba-hons-english-language-literature', 6965), ('Law (LLB)', 'bachelor-of-laws-llb-hons', 0), ('Hospitality and Tourism Management', 'ba-hons-hospitality-and-tourism-management', 0), ('Psychology', 'bsc-hons-psychology', 0), ('Sport and Exercise Science', 'bsc-hons-sport-exercise-science', 0)):
        c.add('ucl', 'B', t, 9000, B + s + '/', ft='€9,000 a year (2026/27)', **(SP(a) if a else {}))
    for t, s, a in (('Graphic Design', 'ma-graphic-design', 7350), ('User Experience (UX) Design', 'msc-user-experience-design', 7350), ('Computing', 'msc-computing', 0), ('Cybersecurity', 'msc-cybersecurity', 7350), ('Data Analytics', 'msc-data-analytics', 7350), ('MBA (Business Administration)', 'mba-master-in-business-administration', 0), ('Financial and Corporate Law', 'llm-in-financial-and-corporate-law', 7350), ('Hospitality, Tourism and Events Management', 'ma-hospitality-tourism-events-management', 0), ('Human Resource Management', 'msc-human-resource-management', 7350), ('Law (LLM)', 'master-of-laws-llm', 0), ('Forensic Psychology', 'msc-forensic-psychology', 0), ('Sport and Exercise Sciences', 'msc-sport-exercise-sciences', 7000)):
        c.add('ucl', 'M', t, 9500, G + s + '/', ft='€9,500 for the whole programme (2026/27)', y=1, **(SP(a) if a else {}))
    Q = 'https://www.cut.ac.cy/studies/masters/?languageId=1'
    c.uni('cut', 'Cyprus University of Technology', 'Limassol', '€40', 'Non-EU students pay a €325 deposit and €1,600 of the fee before the visa.', {'M': last('30 April')}, {'M': ['ask', 'Ask the department about assistantships and awards.', '']})
    for t, v in (('Experiential Digital Marketing Communications', 7500), ('Public Health', 5125), ('Artificial Intelligence and Data Engineering', 5125), ('Electronic Science and Technology', 19500), ('Chemical Engineering with Circular (Bio)Economy', 5125), ('Eurofood', 5125)):
        c.add('cut', 'M', t, v, Q, ft=f'€{v:,} for the whole programme', n='The fee shown is for the whole degree, not one year.')
    A = 'https://aucy.ac.cy/admissions/tuition-fees'
    c.uni('auc', 'American University of Cyprus', 'Larnaca', '€55', '', CHECK, {k: ['yes', 'Merit scholarships and financial aid. Ask what you qualify for.', ''] for k in 'BM'})
    for t, v in (('Landscape Architecture', 13000), ('MBA (Business Administration)', 12000), ('Real Estate Management', 12000)): c.add('auc', 'M', t, v, A, ft=f'€{v:,} for the whole programme', n='The fee shown is for the whole degree, not one year.')
    N = 'https://www.nup.ac.cy/on-campus-courses'; ask = dict(ft='The university publishes no fee. Ask before you apply.'); D = {k: ['yes', 'Scholarships and discounts for grades, sport and financial need. Ask for the amount.', ''] for k in 'BM'}
    c.uni('nup', 'Neapolis University Pafos', 'Paphos', '', '', CHECK, D)
    for t in split('Accounting, Banking and Finance|Applied Computer Science|Architecture|Business Administration|Civil Engineering|Law (LLB, University of Reading)|International Relations and Security|Law|Real Estate Valuation and Development|Computer Science and Artificial Intelligence|Product Design Engineering|Communication, Marketing and Public Relations'): c.add('nup', 'B', t, None, N, **ask)
    for t in split('Accounting and Financial Management|Banking, Investment and Finance|MBA (Business Administration)|MBA in Tourism|Data Analytics and Financial Technology|Digital Marketing|Environmental Impact Assessment and Sustainability Management|Financial Crime and Criminal Justice|Forensic Accounting|Information Systems and Digital Innovation|International and European Business Law|Real Estate|Space and Brand Identity|Structural Robustness for Extreme Loading Conditions|International Commercial Law (University of Reading)'): c.add('nup', 'M', t, None, N, **ask)
    Y = 'https://cyprus-mail.com/2026/11/03/english-language-degrees-at-university-of-cyprus-presented'
    c.uni('ucy', 'University of Cyprus', 'Nicosia', '', 'A €500 deposit holds your place.', CHECK, {'B': ['ask', 'Ask the university about awards for non-EU students.', '']})
    for t, v, y in (('Economics and Business Administration', 10000, 4), ('Medicine', 25000, 6), ('Urban Sustainability Studies', 5300, 3)): c.add('ucy', 'B', t, v, Y, ft=f'€{v:,} a year', y=y, st='September 2027', n='New English programme. The details come from a Cyprus Mail report of 3 November 2026: confirm them with the university.')
    return c.done()

def tr(C):
    c = C('tr'); usd = lambda v: eur(v, 'USD'); year = lambda v, r='2026/27': dict(ft=f'${v:,} a year ({r})'); sem = lambda v: dict(ft=f'${v:,} a semester (2026/27)')
    TB = 'Türkiye Scholarships also covers this level: tuition, stipend, housing and flights.'; TD = '20 February 2027'
    ST = {k: ['yes', TB, TD] for k in 'BMP'}
    # METU: everything is taught in English
    c.uni('metu', 'Middle East Technical University (METU)', 'Ankara', '', 'Teaching is in English at every level.', {'B': last('1 July'), 'M': CHECK['M'], 'P': CHECK['P']}, ST); Q = 'https://iso.metu.edu.tr/en/international-students-quotas-undergraduate-programs'
    for v, L in ((1200, 'Industrial Design|Architecture|City and Regional Planning|Biology|Physics|Statistics|Chemistry|Mathematics|Molecular Biology and Genetics|Computer Engineering|Environmental Engineering|Electrical and Electronics Engineering|Industrial Engineering|Food Engineering|Aerospace Engineering|Civil Engineering|Geological Engineering|Chemical Engineering|Mining Engineering|Mechanical Engineering|Metallurgical and Materials Engineering|Petroleum and Natural Gas Engineering'),
                 (800, 'Philosophy|Psychology|Sociology|History|Economics|Business Administration|Political Science and Public Administration|International Relations|Computer Education and Instructional Technology|Physics Education|English Language Teaching|Chemistry Education|Mathematics Education|Physical Education and Sports')):
        for t in split(L): c.add('metu', 'B', t, usd(v * 2), Q, y=4, **sem(v))
    x = text(cache('tr_metu_grad')); x = x[x.index('Graduate School of Natural and Applied Sciences|Program|'):x.index('METU Northern Cyprus Campus|Program|')]
    G = 'https://iso.metu.edu.tr/en/graduate-applications'; t = ''
    for k in (k.strip() for k in x.split('|')):
        if re.match(r'Ph\.D', k): d = 'P'
        elif re.match(r'M\.(S|A|B\.A|ARCH|Arch|C\.P)\.', k): d = 'M' if '(1' in k else ''  # (1) is the daytime Master's with a thesis
        else: t = '' if re.search(r'Program|Degree|Graduate School|Institute|^METU', k) or len(k) < 5 else k; continue
        if t and d and not t.startswith(('Neuroscience &', 'Computational Design')): c.add('metu', d, t, usd(750), G, y=2 if d == 'M' else '', **sem(375))
    # Boğaziçi: English, except Turkish Language and Literature. Law is left out: its teaching language is not stated
    c.uni('boun', 'Boğaziçi University', 'Istanbul', '', 'Teaching is in English, so you show an English test or pass the university’s own.', {'B': last('5 June'), 'M': CHECK['M'], 'P': CHECK['P']}, ST); H = 'https://globalstudents.bogazici.edu.tr/en/pages/tuition-fees/3022'
    for v, L in ((5000, 'Computer Engineering|Electrical and Electronics Engineering|Industrial Engineering|Civil Engineering|Chemical Engineering|Mechanical Engineering|Economics|Management|Political Science and International Relations|International Trade|Management Information Systems|Tourism Administration'), (4000, 'Chemistry|Mathematics|Molecular Biology and Genetics|Physics|History|Linguistics|Philosophy|Psychology|Sociology|Translation and Interpreting Studies|Western Languages and Literatures')):
        for t in split(L): c.add('boun', 'B', t, usd(v * 2), H, y=4, **sem(v))
    x = text(cache('tr_bogazici_grad')); P = [(m.start(), m[1].strip()) for m in re.finditer(r'\|([^|]+)\|Program Webpage\|', x)]; W = 'https://adaylar.bogazici.edu.tr/en-EN/Page/Admissions/Graduate/History'
    for i, (a, t) in enumerate(P):
        if t.startswith('Turkish Language'): continue
        k = re.findall(r'\|((?:M\.|Ph\.)[^|]{0,30})\|Quota', x[a:P[i + 1][0] if i + 1 < len(P) else a + 9000])
        if any('With Thesis' in d and d[0] == 'M' for d in k): c.add('boun', 'M', t, usd(600), W, y=2, **sem(300))
        if any(d[0] == 'P' for d in k): c.add('boun', 'P', t, usd(600), W, **sem(300))
    # Bilkent
    WB = ['yes', 'Tuition waivers of 20% to 100% for strong applicants. A few top students also get a room.', 'With your application']; WG = ['ask', 'Ask the graduate school about waivers and stipends.', '']; WS = dict(z='yes', zt='Almost all engineering and science graduate students get a full tuition waiver and a monthly stipend.', zd='With your application')
    c.uni('bil', 'Bilkent University', 'Ankara', '', 'Bachelor’s applicants need an accepted exam such as SAT 1000 or three A levels at grade C.', {'B': '16 July 2027', 'M': CHECK['M'], 'P': CHECK['P']}, dict(B=WB, M=WG, P=WG)); fee = year(18400)
    for t in split('Architecture|Communication and Design|Fine Arts|Graphic Design|Interior Architecture and Environmental Design|Urban Design and Landscape Architecture|Management|Economics|International Relations|Political Science and Public Administration|Psychology|Computer Engineering|Electrical and Electronics Engineering|Industrial Engineering|Mechanical Engineering|American Culture and Literature|Archaeology|English Language and Literature|Philosophy|Chemistry|Mathematics|Molecular Biology and Genetics|Physics|Music|Information Systems and Technologies|Tourism and Hotel Management'): c.add('bil', 'B', t, usd(18400), 'https://w3.bilkent.edu.tr/international/how-to-apply/', y=4, **fee)
    BG = 'https://w3.bilkent.edu.tr/en/gradstudents/'
    for L, k, z in (('Archaeology|Conference Interpreting|Media and Design|Media and Visual Studies|Music|Curriculum and Instruction with IB Teaching and Learning|Teaching English as a Foreign Language', 'M', {}), ('Business Administration|Economics|History|Interior Architecture and Environmental Design|International Relations|Philosophy|Political Science|Psychology|Curriculum and Instruction', 'MP', {}), ('Architecture', 'M', WS), ('Chemistry|Computer Engineering|Electrical and Electronics Engineering|Industrial Engineering|Materials Science and Nanotechnology|Mathematics|Mechanical Engineering|Molecular Biology and Genetics|Neuroscience|Physics', 'MP', WS)):
        for t in split(L):
            for l in k: c.add('bil', l, t, usd(18400), BG, **fee, **z)
    # Koç. Law and Nursing are left out: at least part of them is in Turkish
    KW = ['yes', 'Admitted thesis Master’s and PhD students get a full tuition waiver.', 'With your application']
    c.uni('koc', 'Koç University', 'Istanbul', '', 'Three Bachelor’s rounds: early to 15 February, regular to 30 April, late to 30 June 2027. Apply early for a scholarship.', {'B': '30 June 2027', 'M': CHECK['M'], 'P': CHECK['P']}, dict(B=['ask', 'Ask about merit awards in the early round.', '15 February 2027'], M=KW, P=KW)); KU = 'https://international.ku.edu.tr/undergraduate-programs/programs-offered/'; KG = 'https://international.ku.edu.tr/graduate-programs/programs-offered/'
    for t in split('International Relations|Economics|Business Administration|Chemical and Biological Engineering|Computer Engineering|Electrical and Electronics Engineering|Industrial Engineering|Mechanical Engineering|Chemistry|Physics|Mathematics|Molecular Biology and Genetics|Archaeology and History of Art|Comparative Literature|History|Psychology|Philosophy|Sociology|Media and Visual Arts'): c.add('koc', 'B', t, usd(38000), KU, y=4, **year(38000, '2025/26'))
    c.add('koc', 'B', 'Medicine', usd(59000), KU, y=6, **year(59000, '2025/26'))
    for L, k in (('Comparative Studies in History and Society|Comparative Literature|Computational Social Sciences|Philosophy|Reproductive Biology|Global Health|Critical Care Nursing', 'M'), ('Archaeology and History of Art|Design, Technology and Society|Economics|International Relations and Political Science|Psychology|Sociology|Biomedical Sciences and Engineering|Chemical and Biological Engineering|Chemistry|Computational Sciences and Engineering|Computer Science and Engineering|Electrical and Electronics Engineering|Industrial Engineering and Operations Management|Materials Science and Engineering|Mathematics|Mechanical Engineering|Molecular Biology and Genetics|Physics|Medical Physiology|Medical Microbiology|Immunology|Neuroscience|Cellular and Molecular Medicine', 'MP'), ('History|Reproductive Medicine|Business Administration', 'P')):
        for t in split(L):
            for l in k: v = 25500 if l == 'M' else 32500; c.add('koc', l, t, usd(v), KG, **year(v), n='The fee is what the university charges before the waiver.')
    # Sabancı
    c.uni('sab', 'Sabancı University', 'Istanbul', '', '', CHECK, dict(B=['yes', 'Merit scholarships are decided with your application. There is no separate form.', 'With your application'], M=['yes', 'Full scholarship for strong applicants: no tuition, TL 43,500 a month and a dorm place (2026/27).', 'With your application'], P=['yes', 'Full scholarship for strong applicants: no tuition, TL 67,500 a month and a dorm room (2026/27).', 'With your application'])); SP = 'https://www.sabanciuniv.edu/en/academic/faculties-and-programs/all-programs'
    x = text(cache('tr_sabanci')); K = r"(?:Undergraduate|Ph\.D\.|Minor|Professional Master's Degree|Master's Degree with Thesis|Non-thesis Master)"
    for m in re.finditer(r'\|((?:' + K + r'\|)+)([^|]+)\|([^|]+)\|Program Details', x):
        t = m[2].strip()
        if 'Undergraduate' in m[1]: c.add('sab', 'B', t, None, SP, y=4, ft='The university’s fee page could not be read. Ask for the fee.')
        if 'with Thesis' in m[1]: c.add('sab', 'M', t, usd(24500), SP, **year(24500), n='The fee is what the university charges before a scholarship.')
        if 'Ph.D.' in m[1]: c.add('sab', 'P', t, usd(24500), SP, **year(24500), n='The fee is what the university charges before a scholarship.')
    # Acıbadem: only the programmes its fee table marks as English
    c.uni('aci', 'Acıbadem University', 'Istanbul', '', 'If you need the English preparatory year, it costs $5,500 and no scholarship covers it.', {'B': '31 July 2027'}, {'B': ['yes', 'Tuition scholarships for strong applicants, decided on your whole file.', 'With your application']}); AF = 'https://acibadem.edu.tr/en/international-office/international-students/admissions/undergraduate/tuition-fees'
    for t, v, y in (('Medicine', 36000, 6), ('Pharmacy', 16000, 5), ('Biomedical Engineering', 15000, 4), ('Computer Engineering', 15000, 4), ('Molecular Biology and Genetics', 15000, 4), ('Psychology', 8500, 4), ('Nursing', 8500, 4), ('Nutrition and Dietetics', 8500, 4)): c.add('aci', 'B', t, usd(v), AF, y=y, **year(v))
    # Medipol: graduate programmes its fee list marks as English
    c.uni('med', 'Istanbul Medipol University', 'Istanbul', '', '', CHECK, {k: ['ask', 'Ask the graduate school about discounts.', ''] for k in 'MP'}); MF = 'https://www.medipol.edu.tr/sites/default/files/document/ucret-ve-indirimler-ing_0.pdf'
    for t, a in (('Computer Engineering', 7500), ('Biomedical Engineering and Bioinformatics', 7500), ('Electrical-Electronics Engineering and Cyber Systems', 7500), ('Artificial Intelligence Engineering', 7000)): c.add('med', 'M', t, usd(a / 2), MF, y=2, ft=f'${a:,} for the whole programme. The yearly figure assumes 2 years.')
    for t in ('Computer Engineering', 'Biomedical Engineering and Bioinformatics', 'Electrical-Electronics Engineering and Cyber Systems'): c.add('med', 'P', t, usd(15000 / 4), MF, y=4, ft='$15,000 for the whole programme. The yearly figure assumes 4 years.')
    return c.done()
