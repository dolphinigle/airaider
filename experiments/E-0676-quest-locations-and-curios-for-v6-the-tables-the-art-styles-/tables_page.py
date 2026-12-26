"""E-0676: all 360 finished tables (final/*.yaml) on the page: tables.json beside it, a browser (tables.js) in it. Used by build4.py."""
import glob, json, os, runpy
import final as F
H = os.path.dirname(os.path.abspath(__file__))
KEY = {'gold': 'Gold', 'loot box': 'Loot box', 'recruit': 'Recruit', 'captive': 'Captive', 'material': 'Material', 'goods': 'Goods', 'valuable item': 'Valuable item', 'heals the squad': 'Heals the squad', 'next fight easier': 'Next fight easier'}
hold = lambda h: KEY.get(h) or h.replace('danger: ', 'Danger: ')
CSS = '''
.pk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}.pk label{font-weight:700}.pk select,.pk input{display:block;width:100%;font:inherit;font-weight:400;font-size:17px;min-height:44px;margin-top:4px;padding:8px 12px;border:1px solid var(--mute);border-radius:6px;background:var(--bg);color:inherit}
.pl{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin:0 0 26px}.pl button{font:inherit;font-weight:700;text-align:start;min-height:44px;padding:8px 12px;border:1px solid var(--mute);border-radius:6px;background:none;color:inherit;cursor:pointer}.pl button[aria-pressed=true]{background:var(--hot);border-color:var(--hot);color:#1b2022}.pl small{display:block;font-weight:400;font-size:15px;color:inherit}
.pl button:focus-visible,.pk select:focus-visible,.pk input:focus-visible{outline:3px solid var(--hot);outline-offset:2px}#tb h3{font-size:30px;margin:0 0 4px}#tb .has{font-weight:700}#tb td p{margin:0 0 6px}#tb i{font-style:normal;font-weight:700;white-space:nowrap}#tb td{vertical-align:top}
@media(min-width:761px){#tb table{width:100%;table-layout:fixed}#tb .r th:nth-child(1){width:30%}#tb .r th:nth-child(2){width:36%}#tb .r th:nth-child(3){width:14%}#tb .c th:nth-child(1){width:28%}#tb .c th:nth-child(2){width:34%}#tb .c th:nth-child(4){width:12%}}#tb .lt{margin:6px 0 0}
@media(max-width:600px){.pk{grid-template-columns:1fr}.pl{grid-template-columns:1fr 1fr}#tb .stack td:first-child{display:block;padding-inline-start:0}#tb .stack td:first-child::before{display:none}}
'''
def write(out, L):
    byname = {F.load(f)['location']: (f, F.load(f)) for f in glob.glob(H + '/final/*.yaml')}; rows = []
    for l in L:
        f, d = byname[l['name']]
        A = runpy.run_path(H + '/art/' + os.path.basename(f)[:-5] + '.py'); w = lambda v: (v, '') if isinstance(v, str) else (v[0], v[1] or '')
        rows.append(dict(id=os.path.basename(f)[:-5], n=l['name'], e=l['enemy'], l=l['land'], c=l['concept'],
            r=[[r['name'], r['concept'], r['ground'], r['cover'], int('boss' in r['holds']), *w(A['R'][r['name']])] for r in d['rooms']],
            q=[[q['name'], q['concept'], [hold(h) for h in q['holds']], q['skills'], q['after'], q['rooms'], *A['C'][q['name']][:2]] for q in d['curios']]))
    open(out, 'w').write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n'); return len(rows)
HTML = '''<p>Every location with its 12 rooms and 13 curios, the concept and beside it the art concept: the words the picture is drawn from. Pick an enemy, then one of its ten places. Or search for anything, such as "spider" or "Tailoring".</p>
<div class="pk"><label for="t-e">Enemy<select id="t-e"></select></label><label for="t-l">Land<select id="t-l"><option value="">All ten lands</option></select></label><label for="t-s">Search<input id="t-s" type="search" autocomplete="off"></label></div>
<div class="pl" id="t-p"></div><div id="tb" aria-live="polite"><p>Loading the tables…</p></div>'''
