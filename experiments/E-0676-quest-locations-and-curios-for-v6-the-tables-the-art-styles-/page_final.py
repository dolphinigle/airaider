"""E-0676: a finished location (final/*.yaml) as a section of the page: its rooms and its curios, a picture in every row. Used by build4.py."""
from pic import PIC
import os, re
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from stage import sky
up = lambda s: s[0].upper() + s[1:]
CSS = '''
.rt td,.ct td{vertical-align:top}.rt th:first-child{width:46%}.rt th:nth-child(3){width:15%}.rt .pb img{aspect-ratio:16/9;object-fit:cover}.ct th:nth-child(1),.ct th:nth-child(2){width:35%}.fact{display:block;font-size:16px;color:var(--mute);margin-top:6px}.nm{display:block;font-weight:700;font-size:20px}.ct .w p{margin:8px 0 0}.ct i{font-style:normal;font-weight:700;color:var(--hot);white-space:nowrap}
@media(min-width:761px){.rt table,.ct table{width:100%;table-layout:fixed}}
@media(min-width:761px){.ct td:nth-child(1),.ct td:nth-child(2){vertical-align:bottom}}
@media(max-width:760px){.rt .stack td,.ct .stack td{display:block;padding-inline-start:0}.rt .stack td::before{float:none;margin:0;width:auto}.rt .stack td::before{content:attr(data-l) ': '}.rt .stack td:nth-child(-n+2)::before,.ct .stack td::before{display:none}.ct td figure,.rt td figure{margin-top:8px}}'''
def pictures(H, PD, d, new):
    def one(j):
        s, o, sk = j
        if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(s): return
        i = Image.open(s)
        if sk: i = i.convert('RGBA'); g = sky(*i.size).convert('RGBA'); g.alpha_composite(i); i = g
        i.convert('RGB').resize((1280, round(i.height * 1280 / i.width)), Image.LANCZOS).save(o, quality=86); new.append(o)
    J = [(PIC(f"{H}/raw/pics/{r['picture']}.png"), f"{PD}/{r['picture']}.webp", 1) for r in d['rooms']] + [(f"{H}/raw/play/final/{q['picture']}-{z}.jpg", f"{PD}/at-{q['picture']}-{z}.webp", 0) for q in d['curios'] for z in 'ab']
    with ThreadPoolExecutor(3) as ex: list(ex.map(one, J))
def section(d, concept, pic, S, cast, demo):
    here = lambda n: ', '.join(q['name'] for q in d['curios'] if n in q['rooms'])
    R = ''.join(f"<tr><td>{pic(r['picture'], r['name'])}</td><td><span class='nm'>{r['name']}</span>{r['concept']}</td><td>{r['ground']}<span class='fact'>{up(r['cover'])}</span></td><td>{'<b>Boss</b> or a fight' if 'boss' in r['holds'] else 'A fight, or: ' + here(r['name'])}</td></tr>" for r in d['rooms'])
    ways = lambda q: ''.join(f"<p><b>{s}:</b> {h}. <i>{p}</i></p>" for s, h, p in q['skills'])
    Q = ''.join(f"<tr><td><span class='nm'>{q['name']}</span>{q['concept']}{pic('at-' + q['picture'] + '-a', q['name'] + ', as it is found', cast[q['picture']][1] + ', in the ' + cast[q['picture']][0][0].lower() + cast[q['picture']][0][1:])}</td><td><span class='nm'>Once it is done</span>{q['after']}{pic('at-' + q['picture'] + '-b', q['name'] + ', once it is done', '&nbsp;')}</td><td class='w'><b>Holds:</b> {', '.join(q['holds'])}{ways(q)}<span class='fact'>Can stand in: {', '.join(q['rooms'])}</span></td></tr>" for q in d['curios'])
    return S(d['code'], d['location'], f"<p>{concept}</p><h3>Its 12 rooms</h3><div class='scroll rt'><table class='stack'><thead><tr><th>Picture</th><th>Room</th><th>Squad stands on</th><th>What can be in it</th></tr></thead><tbody>{R}</tbody></table></div><h3>Its 13 curios</h3><p>Each one is shown in one of its rooms, with a merc of the right skill in the pose that is used.</p><div class='scroll ct'><table class='stack'><thead><tr><th>Curio</th><th>After</th><th>What it holds, and what the merc does</th></tr></thead><tbody>{Q}</tbody></table></div>" + demo)
