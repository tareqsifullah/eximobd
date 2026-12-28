import re,json,collections as C,sys
sys.path.insert(0,'.')
from data import *
# Facts and corrections checked on official pages. They win over the national database.
U['Vilnius Gediminas Technical University (VILNIUS TECH)']=U.pop('Vilnius Gediminas Technical University')
U['Vilnius Academy of Arts']['rule']='Creative programmes set their own entry tasks. Check the programme page.'
U['Lithuanian Academy of Music and Theatre']['rule']='Entrance exam. Check the programme page.'
nk=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
VUD={}
for l in open('vu.txt'):
    a,b,c,d=l.rstrip('\n').split('|');VUD[(a,nk(b))]=(c,int(d))
OMK={(k.split('|')[0][0],nk(k.split('|')[1].replace('specialization','').replace('specialisation','').replace('in Context of','in the Context of').replace('Crisis','Crises'))):v for k,v in OM.items()}
small={'and','of','in','the','for','to','with','a','or'}
def nice(t):
    t=re.sub(r'\s+',' ',t).strip()
    t=re.sub(r' \(PhD\)$','',t);t=re.sub(r'^PHD studies at VMU','PhD studies (all fields)',t);t=re.sub(r'^PhD Social Sciences: ','PhD ',t);t=re.sub(r'^PhD (?!in|at|studies)','',t)
    t=re.sub(r'^(PhD in|BSc|MSc|International MSc|MA –) ','',t) 
    if re.search(r'[A-Z]{5,}',t):
        w=t.split();t=' '.join(x if not re.fullmatch(r'[(]?[A-Z]{2,}[:,)]?',x) else (x.lower() if x.lower() in small and k else x[0]+x[1:].lower()) for k,x in enumerate(w) ) if sum(re.fullmatch(r'[(]?[A-Z]{4,}[:,)]?',x) is not None for x in w)>=1 and 'TESOL' not in t and 'IINGOL' not in t and 'FINDATA' not in t else t
    return t
def field(t):
    t=t.lower()
    for k,p in (('Computing & AI',r'inform|software|cyber|artificial|\bai\b|data sci|data analy|game|programm|multimedia|robotic|digital twin|web|user interface|computer|process automat|testing'),
     ('Health & sport',r'medic|nurs|dent|odont|pharm|physio|health|veterin|cosmet|biomedical|occupational|orthop|beauty|sport|exercise|physical activity|basketball|emergency'),
     ('Arts & design',r'design|art\b|arts\b|music|dance|theat|sculpt|paint|fashion|photograph|animation|ceramic|jewel|scenograph|restor|composition|perform|video|cinema|entertain|graphic|creative ind|choreo|heritage'),
     ('Engineering & building',r'engineer|architect|construct|mechatron|electr|automation|aviation|aircraft|marine|maritime|transport tech|energy|road|building|land use|measurement|geodes|habitat|shipping|control tech|innovative processes'),
     ('Business & economics',r'busi|econom|financ|manag|market|account|entrepr|logist|trade|commerce|bank|tourism|hospital|leadership|audit|sales|real estate|customs|recreation|event|culinary'),
     ('Science & environment',r'bio|chem|physic|mathem|genet|nano|laser|photon|geolog|environ|ecolog|agro|forest|food|animal|geograph|material|light eng|natural'),
     ('Law, politics & society',r'law|legal|politic|govern|polic|social|sociol|psycholog|securit|mediat|diplom|international rel|anthrop|sustainab|regional|iingol|gender|european|econ')):
        if re.search(p,t): return k
    return 'Languages, education & media'
P=[];skip=[]
MN=dict(Jan='January',Feb='February',Mar='March',Apr='April',Jun='June',Jul='July',Aug='August',Sep='September')
dl_full=lambda d:re.sub(r'^(\d+ )(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep)(?=\*)',lambda m:m[1]+MN[m[2]],d)
for r in R:
    ins=r['inst'];ti=r['title'];dg=r['degree'];note=''
    if ins not in U: print('WARN new institution, add it to data.py:',ins,'|',ti);continue
    x=U[ins]
    if re.search('[А-Яа-я]',ti) and 'Русистика' not in ti or 'Lithuanian language' in ti: skip.append((x['n'],ti,'not taught in English'));continue
    if 'Русистика' in ti: skip.append((x['n'],ti,'Russian-language programme'));continue
    if 'Humanities Univ' in ins and ti!='Gender Studies': skip.append((x['n'],ti,'mainly in Russian'));continue
    if ins=='Klaipeda University' and ti=='PHYSIOTHERAPY': skip.append((x['n'],ti,'taught in Russian'));continue
    if ins.startswith('Panev') and ti in('Beauty Therapy','Construction','Logistics'): skip.append((x['n'],ti,'not on the college’s 2026 English list'));continue
    if ins.startswith('Šiaul') and ti in('Automotive Electronics','Information Management'): skip.append((x['n'],ti,'not on the college’s 2026 English list'));continue
    if re.match('Prep|Summer|Non-deg',dg): skip.append((x['n'],ti,'preparatory, short or non-degree course'));continue
    lv='P' if dg.startswith('Doct') else 'M' if dg.startswith(('Master','MBA')) else 'B'
    if ti=='Strategic Economics': lv='M'
    integ=dg.startswith('Integ')
    dur=r['ds'] if r['ds'] and 0<float(r['ds'])<7 else ''
    fee=int(re.sub(r'\D','',r['non']) or 0)
    dl={'B':x['ba'],'M':x['ma'],'P':x['phd']}[lv] or (r['deadline']+'*' if r['deadline'] else 'Ask the university')
    if lv=='P' and dl.endswith('*'): dl=r['deadline']+'*'
    om=''
    if ins=='Vilnius University':
        if lv!='P':
            v=VUD.get((lv,nk(ti)))
            if v: om=(f'OMPT-{v[0]}%' if v[0] else ''); fee=v[1]
            elif ti=='Strategic Management of Information Systems': om='Check: OMPT may apply'
            elif ti.startswith(('EuroPhotonics','Financial Data','Financial Mathematics')): pass  # checked: no fee or test on the page
            else: print('WARN VU programme with no line in vu.txt (level|title|maths test|fee):',lv,ti,fee)
            if ti.startswith(('European Studies','International Cybersec')): dl='15 March 2027'
            if ti.startswith('Financial Data'): dl='30 April 2027'
            if ti=='EuroPhotonics': dl='8 February 2027'
        else: fee=6769 if 'Law' in ti else 12680
    if ins.startswith('Vytautas'):
        if lv=='P': fee=12680
        else:
            v=OMK.get((lv,nk(ti.replace('specialization','').replace('specialisation','').replace('(in Kaunas)',''))))
            if v: om='' if v=='Not required' else v
            elif 'MBA' not in ti: print('WARN VMU programme with no maths-test entry in vmu_ompt.json:',ti)
            if 'Performing' in ti and lv=='M': fee=10965
            if 'German' in ti: fee=4400
            if 'Sociolinguistics' in ti: fee=5000
            if 'MBA' in ti: fee=0;note='2027 fee not decided yet'
            if ti.startswith('Accounting and Finance /'): skip.append((x['n'],ti,'first year in Russian'));continue
            if 'Choreomundus' in ti: dl='15 January 2027';note='No application fee; 30 funded places'
    if ins.startswith('Vilnius Ged'):
        if lv=='P': fee=12680
        elif lv=='B': om='OMPT 60%'
        if ti in('Information Systems Engineering','Information Technologies'): fee=4950
        if ti=='Mechanical Engineering' and lv=='M': fee=6450
        if integ: note='Year 5 costs €7,950'
    if ins=='Lithuanian Maritime Academy': om='OMPT 50%'; fee=3600 if 'Logistics' in ti else 4380
    if ins.startswith('Mykolas') and lv!='P': om='OMPT 55%'
    if ins=='Klaipeda University' and lv!='P': om='OMPT-A 55%'
    if ins.startswith('Lietuvos in'): om='OMPT-B 50%'
    if ins.startswith('Kaunas Univ'):
        if lv=='P': fee=12680
        else: om='Check: OMPT may apply'
        if integ: note='Year 5 costs €6,985'
    if ins=='LCC International University' and lv=='B': fee=4500
    if ins=='Klaipeda University' and 'MARINE BIO' in ti: dl='15 May 2027'
    if ins.startswith('Lithuanian University of H'):
        o={'medicine':12800,'veterinarymedicine':9200,'odontologydentistry':13600,'pharmacy':5600,'nursing':4300}.get(nk(ti)); 
        if o: fee=o
        elif lv=='B' and ti!='Occupational Therapy': fee=4201
        elif lv=='M' and not ti.startswith('Laboratory'): fee=5641
        if integ: note={'medicine':'€13,300 from year 4','veterinarymedicine':'€10,700 from year 4','odontologydentistry':'€14,100 from year 4','pharmacy':'€5,700 from year 4'}[nk(ti)]
    if ins.startswith('St. Ig'): fee=4700
    if ins.startswith('Panev'): fee=2800 if 'Business' in ti else 3500
    if ins.startswith('SMK') and fee==440: fee=0;note='Database shows €440, likely a typing error. Ask SMK'
    if ins.startswith('Vilniaus kol') and ti=='Popular Music': fee=9500
    if ins=='Lithuanian Sports University' and lv!='P': pass
    if 'Vilnius Business' in ins and ti in('Game Development','Media Technologies'): fee=4500
    if 'Utenos' in ins and ti=='Social Work': fee=2070
    if 'Performance Analysis' in ti: dl='1 April 2027'
    if ins=='Mykolas Romeris University' and ti.startswith('Global Eng'): dl='Ask the university';note='Fee not published'
    funded = lv=='P'
    if funded: note='No tuition on a funded place, plus a monthly stipend' if not fee else 'Fee is for self-funded study. Funded places pay no tuition'
    if funded and ins.startswith(('Mykolas','Lithuanian Sports')): note='Fee not published. Ask about funded places'
    dl=dl_full(dl)
    P.append(dict(l=lv,i=integ,t=nice(ti),u=x['n'],k=ins,c=x['c'],y=x['t'],d=dur,f=fee,dl=dl,o=om,n=note,a=field(ti),s=f"https://studyin.lt/programs/{r['slug']}/"))
def add(ins,lv,t,d,f,om='',dl=None,note='',s=''):
    x=U[ins];P.append(dict(l=lv,i=False,t=t,u=x['n'],k=ins,c=x['c'],y=x['t'],d=d,f=f,dl=dl or {'B':x['ba'],'M':x['ma']}[lv],o=om,n=note,a=field(t),s=s))
v='https://www.vu.lt/en/studies/'
for lv,t,f,om,s in(('B','Environmental Analytics',4800,'OMPT-A 55%','environmental-analytics'),('B','English Philology and Public Relations',4550,'OMPT-C 55%','english-philology-and-public-relations'),('B','Indian and South Asian Studies',4201,'','indian-and-south-asian-studies'),('M','Audiovisual Translation: Screen Language, Media and Accessibility',6000,'OMPT-C 55%','audiovisual-translation-screen-language-media-and-accessibility'),('M','Economic Analytics',5460,'OMPT-A 55%','economic-analytics'),('M','Small States Security',4690,'OMPT-C 55%','small-states-security'),('M','MBA Business Development',12600,'','mba-business-development')):
    add('Vilnius University',lv,t,'',f,om,note='On VU’s site only. Confirm it is taught in English',s=v+('bachelor' if lv=='B' else 'master')+'-studies/'+s)
pk='https://panko.lt/en/english-tuition-fee/'
for t,f in(('Business Management',2800),('Dental Hygiene',3500),('Informatics Engineering',3500),('Electronic Engineering and Robotics',3500)): add('Panevėžio kolegija / State Higher Education Institution','B',t,'',f,s=pk)
STI=re.compile('Business|Econom|Financ|Market|Account|Management|Audit')
def sch(p):
    k,l,t=p['k'],p['l'],p['t'];x=U[k]
    if l=='P':
        if k.startswith('Lithuanian Sports'): return 'ask','Ask the university about state-funded PhD places.',''
        return 'yes','State-funded PhD places pay no tuition and give a monthly stipend (€1,406 in year 1, €1,628 later). Non-EU students can compete for them.','With your application'
    if k=='Vilnius University':
        if l=='M': return 'yes','Five 100% tuition waivers for the strongest non-EU Master’s applicants, across the whole university.','1 April 2027'
        if t in FEBA: return 'some','The faculty gives a few one-off €1,000 awards. Number and amount come from an older notice.','With your application'
        if t.startswith('Politics of Global'): return 'some','The institute has offered one tuition waiver to a non-EU applicant for this programme. Ask if it runs for 2027.','Ask the university'
        return 'no','No award for new non-EU Bachelor’s students found for this programme.',''
    if k.startswith('Mykolas'):
        return ('yes',x['sch'].split(' PhD:')[0],x['sd']) if l=='B' else ('no','The university’s full waiver is for Bachelor’s only.','')
    if k.startswith('Vilnius Academy'): return ('some',x['sch'],x['sd']) if l=='M' else ('no','The 50% waivers are for Master’s only.','')
    if k.startswith('Vytautas'):
        if t.startswith('Sociolinguistics'): return 'yes','90% off the first semester for everyone admitted.','With your application'
        if t.startswith('Choreomundus'): return 'yes','30 funded places through Erasmus Mundus.','15 January 2027'
        return 'no','The university’s 25–90% waivers are for priority countries. Bangladesh is not on the list.',''
    if k.startswith('LCC') and l=='M': return 'ask','Aid is described for Bachelor’s. Ask about this Master’s.',''
    if k.startswith('Kaunas Univ'): return 'yes','Full or partial tuition waiver for strong applicants of any country. You are considered automatically.' if l=='M' else 'Partial tuition waiver for strong applicants of any country. You are considered automatically.','With your application'
    if k.startswith('Vilnius Ged') or 'Maritime' in k: return ('yes','Tuition-free places (marks 80%+) and 50% or 25% off (marks 70%+).','20 April 2027') if 'Maritime' not in k else ('ask',x['sch'],x['sd'])
    return {'yes':'yes','limited':'ask','none':'no','no':'no'}[x['s']],x['sch'],x['sd']
FEBA={'Economics and Finance','Global Marketing','Management','Accounting and Audit','Quantitative Economics'}
for p in P: p['z'],p['zt'],p['zd']=sch(p)
# merge PhD topic duplicates
seen={};Q=[]
for p in P:
    k=(p['l'],p['k'],p['t'],p['i'])
    if p['l']=='P' and k in seen: seen[k]['m']=seen[k].get('m',1)+1;continue
    seen[k]=p;Q.append(p)
P=Q
for p in P:
    if p.get('m'): p['n']=(p['n']+'. ' if p['n'] else '')+f"{p.pop('m')} research topics listed"
P.sort(key=lambda p:('BMP'.index(p['l']),p['u'],p['t']))
json.dump(dict(P=P,U={x['n']:x for k,x in U.items()},skip=skip),open('clean.json','w'),ensure_ascii=False)
print(len(P),C.Counter(p['l'] for p in P),'integrated',sum(p['i'] for p in P),'skipped',len(skip),C.Counter(s[2] for s in skip))
print('unis with rows',len({p['u'] for p in P}));print('no fee',[(p['u'][:14],p['t'][:34],p['l']) for p in P if not p['f']])
print('no dur',sum(not p['d'] for p in P));print(C.Counter(p['a'] for p in P));print(C.Counter(p['dl'] for p in P).most_common(45))
print([p['t'] for p in P if p['a'].startswith('Lang')])
