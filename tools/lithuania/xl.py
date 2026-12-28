import json,sys
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.utils import get_column_letter as L
D=json.load(open('clean.json'));P=D['P'];U=D['U'];W=Workbook()
NAVY=PatternFill('solid',fgColor='1F2B7A');F='Arial';thin=Border(bottom=Side(style='thin',color='E6DCCB'))
COL={'yes':('Yes, open to Bangladeshis','DDEFE4'),'some':('Limited','FBF0D9'),'ask':('Ask the university','FBF0D9'),'no':('None found','FFFFFF')}
def sheet(name,cols,rows,first=False):
    w=W.active if first else W.create_sheet();w.title=name
    for i,(h,wd) in enumerate(cols,1):
        c=w.cell(1,i,h);c.font=Font(name=F,bold=True,color='FFFFFF',size=10);c.fill=NAVY;c.alignment=Alignment(wrap_text=True,vertical='center');w.column_dimensions[L(i)].width=wd
    w.row_dimensions[1].height=32
    for r,row in enumerate(rows,2):
        for i,v in enumerate(row,1):
            c=w.cell(r,i);link=isinstance(v,str) and v.startswith('http')
            c.value='Open page' if link else v
            if link:c.hyperlink=v
            c.font=Font(name=F,size=10,color='1F4FA8' if link else '101A3C',underline='single' if link else None);c.alignment=Alignment(wrap_text=True,vertical='top');c.border=thin
            if cols[i-1][0].startswith('Tuition'): c.number_format='€#,##0'
            if cols[i-1][0].startswith('Scholarship for'):
                for a,b in COL.values():
                    if v==a:c.fill=PatternFill('solid',fgColor=b)
    w.freeze_panes='B2';w.auto_filter.ref=f'A1:{L(len(cols))}{len(rows)+1}'
    w.page_setup.orientation='landscape';w.page_setup.fitToWidth=1;w.page_setup.fitToHeight=0;w.sheet_properties.pageSetUpPr.fitToPage=True;w.print_title_rows='1:1'
    return w
n={l:[p for p in P if p['l']==l] for l in'BMP'}
w=W.active;w.title='Read me';w.column_dimensions['A'].width=30;w.column_dimensions['B'].width=105;w.sheet_view.showGridLines=False
R=[('Study in Lithuania in English','For students from Bangladesh. Prepared by Eximo, www.eximobd.com'),('Checked on',sys.argv[1]),
('What is inside',f"{len(P)} programmes at {len({p['u'] for p in P})} institutions: {len(n['B'])} Bachelor’s (including {sum(p['i'] for p in P)} integrated degrees), {len(n['M'])} Master’s, {len(n['P'])} PhD fields."),
('Where it comes from','The national database Study in Lithuania (studyin.lt), then corrected with the universities’ own fee, deadline and admission pages where these were published.'),
('Dates with a star *','The last date we could find, from the national database or the last intake. It is not confirmed for 2027. Ask before you plan around it.'),
('Tuition','Per year, for students from outside the EU. Some universities have published 2027/28 fees; for the others this is the 2026/27 fee. An empty cell means no fee was published.'),
('Maths test (OMPT)','An online maths exam that many Lithuanian universities now ask for from applicants educated in Bangladesh. An empty cell means no rule was found, not that there is none.'),
('Language','The database lists programmes for international students. Not every page states the teaching language, so confirm it is 100% in English before you pay.'),
('Scholarship column','“Yes” means Bangladeshi applicants can compete. It never means a guaranteed award.'),
('State Master’s scholarship','The Lithuanian state scholarship for full Master’s degrees does not include Bangladesh.'),
('Not a guarantee','Admission, scholarships and residence permits are decided by the universities and the Lithuanian authorities.')]
for i,(a,b) in enumerate(R,1):
    c=w.cell(i,1,a);c.font=Font(name=F,bold=True,size=16 if i==1 else 10,color='1F2B7A');d=w.cell(i,2,b);d.font=Font(name=F,size=10,color='101A3C')
    for x in(c,d):x.alignment=Alignment(wrap_text=True,vertical='top')
    w.row_dimensions[i].height=44 if i==1 else 32
cols=[('Programme',42),('University',34),('City',16),('Type',12),('Subject area',20),('Years',8),('Tuition per year (non-EU)',14),('Application fee',22),('Application deadline',22),('Scholarship for Bangladeshis?',20),('Scholarship details',48),('Scholarship deadline',22),('Maths test',18),('Rule to know',46),('Notes',32),('Programme page',14)]
for l,nm in(('B','Bachelor’s'),('M','Master’s'),('P','PhD')):
    rows=[]
    for p in n[l]:
        x=U[p['u']]
        rows.append([p['t']+(' (integrated Bachelor’s + Master’s)' if p['i'] else ''),p['u'],p['c'],p['y'],p['a'],float(p['d']) if p['d'] else None,p['f'] or None,x['app'],p['dl'],COL[p['z']][0],p['zt'],p['zd'],p['o'],x['rule'] if l!='P' else '',p['n'],p['s']])
    sheet(nm,cols,rows)
rows=[]
for k in sorted(U):
    x=U[k];m={l:sum(p['u']==k for p in n[l]) for l in'BMP'}
    rows.append([k,x['c'],x['t'],m['B'],m['M'],m['P'],x['app'],x['ba'],x['ma'],x['phd'],x['rule'],x['sch'],x['sd'],x['url']])
sheet('Universities',[('University',40),('City',22),('Type',14),('Bachelor’s',11),('Master’s',10),('PhD fields',10),('Application fee',26),('Bachelor’s deadline',22),('Master’s deadline',22),('PhD deadline',20),('Rule to know',50),('Scholarships',60),('Scholarship deadline',24),('Official page',13)],rows)
sheet('Left out',[('University',40),('Programme',52),('Why it is not in the list',48)],[list(s) for s in D['skip']])
for o in sys.argv[2:]: W.save(o)
print({s.title:s.max_row for s in W})
