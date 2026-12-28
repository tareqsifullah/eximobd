# -*- coding: utf-8 -*-
"""Write site/assets/files/study-abroad-programmes.xlsx. Run after `node build/build.mjs`. Needs openpyxl."""
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); P = os.path.join(R, 'build', 'programmes')
X = json.load(open(os.path.join(P, 'scholarships.tmp'))); NAME = {**{c[0]: c[1] for c in X['countries']}, 'eu': 'Several (Europe)'}; LV = dict(B='Bachelor’s', M='Master’s', P='PhD', L='Japanese language')
F = 'Arial'; NAVY = PatternFill('solid', fgColor='1F2B7A'); LINE = Border(bottom=Side(style='thin', color='E6DCCB')); Z = dict(yes=('Yes', 'DDEFE4'), some=('Small award', 'FBF0D9'), ask=('Ask', 'FBF0D9'), no=('None found', 'FFFFFF'))
W = Workbook(); W.remove(W.active)
def sheet(title, cols, rows):
    w = W.create_sheet(title); w.freeze_panes = 'B2'; w.auto_filter.ref = f'A1:{L(len(cols))}{len(rows) + 1}'
    for i, (h, wd) in enumerate(cols, 1):
        c = w.cell(1, i, h); c.font = Font(name=F, bold=True, color='FFFFFF', size=10); c.fill = NAVY; c.alignment = Alignment(wrap_text=True, vertical='center'); w.column_dimensions[L(i)].width = wd
    w.row_dimensions[1].height = 32
    for r, row in enumerate(rows, 2):
        for i, v in enumerate(row, 1):
            c = w.cell(r, i); link = isinstance(v, str) and v.startswith('http'); c.value = 'Open page' if link else (v if v != '' else None)
            if isinstance(v, str) and v[:1] in '=+-@' and v: c.value = "'" + v
            if link: c.hyperlink = v
            c.font = Font(name=F, size=10, color='1F4FA8' if link else '101A3C', underline='single' if link else None); c.alignment = Alignment(wrap_text=True, vertical='top'); c.border = LINE
            if cols[i - 1][0].startswith('Tuition a year'): c.number_format = '€#,##0'
            if cols[i - 1][0].startswith('Scholarship for'):
                for a, b in Z.values():
                    if v == a: c.fill = PatternFill('solid', fgColor=b)
    w.page_setup.orientation = 'landscape'; w.page_setup.fitToWidth = 1; w.page_setup.fitToHeight = 0; w.sheet_properties.pageSetUpPr.fitToPage = True; w.print_title_rows = '1:1'
data = {c[0]: X['lt'] if c[0] == 'lt' else json.load(open(os.path.join(P, c[0] + '.json'))) for c in X['countries']}; total = sum(len(d['rows']) for d in data.values())
w = W.create_sheet('Read me'); w.column_dimensions['A'].width = 26; w.column_dimensions['B'].width = 110; w.sheet_view.showGridLines = False
info = [('Study programmes abroad', 'For students from Bangladesh. Prepared by Eximo, www.eximobd.com'), ('What is inside', f'{total:,} programmes in {len(data)} countries (Japan includes language schools), one sheet per country, and {len(X["awards"])} scholarships.'), ('Tuition', 'Per year, for international students. Fees in other currencies are converted to euros and rounded. An empty cell means we could not confirm a fee.'), ('Scholarship column', 'Yes = an official page shows Bangladeshi applicants can compete. Ask = we could not confirm. No scholarship, admission or visa is guaranteed.'), ('Before you pay', 'Confirm the fee, deadline and teaching language on the official page.'), ('', '')] + [(c[1], f'{len(data[c[0]]["rows"]):,} programmes. Checked {data[c[0]]["checked"]}. {c[6]}') for c in sorted(X['countries'], key=lambda c: c[1])]
for i, (a, b) in enumerate(info, 1):
    for j, v in enumerate((a, b), 1):
        c = w.cell(i, j, v); c.font = Font(name=F, size=14 if i == 1 and j == 1 else 10, bold=j == 1, color='1F2B7A' if j == 1 else '101A3C'); c.alignment = Alignment(wrap_text=True, vertical='top')
sheet('Scholarships', [('Scholarship', 44), ('Country', 13), ('Level', 20), ('What you get', 28), ('Details', 60), ('Deadline', 26), ('Link', 12)], [[a[3], NAME[a[0]], ', '.join(LV[l] for l in a[1]), a[2], a[4], a[5], a[7] if a[7].startswith('http') else 'https://www.eximobd.com/' + a[7]] for a in sorted(X['awards'], key=lambda a: (NAME[a[0]], a[6] or '9999'))])
for c in sorted(X['countries'], key=lambda c: c[1]):
    d = data[c[0]]; rows = []
    for r in d['rows']:
        u = d['unis'][r['u']]; z = [r['z'], r.get('zt', ''), r.get('zd', '')] if r.get('z') else (u.get('z') or {}).get(r['l'], ['ask', '', '']); y = r.get('y') or None
        rows.append([r['t'], LV[r['l']], X['areas'][r['a']], u['n'], u.get('c', ''), r['f'], r.get('ft', ''), r.get('dl') or (u.get('dl') or {}).get(r['l'], ''), r.get('st') or (d.get('start') or {}).get(r['l'], ''), r.get('o') or u.get('app', ''), Z[z[0]][0], z[1], z[2], y, ' '.join(v for v in (r.get('n', ''), u.get('rule', '')) if v), r['s'] or u.get('s', '')])
    sheet(c[1], [('Programme', 48), ('Level', 12), ('Subject area', 22), ('University', 34), ('City', 16), ('Tuition a year (EUR)', 13), ('Fee note', 28), ('Apply by', 18), ('Starts', 20), ('Application fee', 20), ('Scholarship for Bangladeshis', 15), ('Scholarship details', 46), ('Scholarship deadline', 20), ('Years', 7), ('Notes', 40), ('Link', 12)], rows)
f = os.path.join(R, 'site', 'assets', 'files', 'study-abroad-programmes.xlsx'); W.save(f); print(total, 'programmes,', os.path.getsize(f) // 1024, 'KB')
