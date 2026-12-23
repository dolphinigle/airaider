import json,glob,html,sys
from PIL import Image
sys.path.insert(0,glob.glob('/home/irvan/airaider/4/experiments/E-0628-*')[0]); import sheet as S
W='/mnt/work/airaider-splash/pages/pose1/'; E=glob.glob('/home/irvan/airaider/4/experiments/E-0635-*')[0]; L=json.load(open(E+'/poses.json'))
J={'catkin-woman/smithing-3':'Smith','wolfkin-man/intimidation-1':'Thrall trainer','westerner-woman/negotiation-1':'Trader','elf-man/thrall-lore-3':'Scribe, thrall','orc-man/doctor-2':'Doctor','orc-woman/thrall-cooking-1':'Cook, thrall','westerner-woman/thrall-melee-2':'Gladiator, thrall. Work: chopping wood','dragonkin-man/polearm-1':'Halberdier. Work: carpenter','catkin-man/two-handed-heavy-3':'Heavy weapon fighter. Work: butcher','northerner-woman/elemental-2':'Elemental mage. Work: gardener','catkin-man/bow-2':'Archer. Work: tailor','westerner-woman/holy-3':'Paladin. Work: drills recruits'}
def pic(u,c,t):
    f=f"s/{u.replace('/','--')}-{c}.webp"; w,h=Image.open(W+'pub/'+f).size
    return f'<img src="{f}" width="{w}" height="{h}" alt="{html.escape(t)}" style="--w:{w};--h:{h}">'
rows=''
for x in L:
    r,_=S.unit(x['id']); p=lambda v,c,k:pic(x['id'],f'{v}{c}',x[k])
    rows+=f'<section><h2>{html.escape(r["name"])}<small>{J[x["id"]]}</small></h2><div class="r"><figure class="i">{p("a",0,"idle")}<figcaption>Idle</figcaption></figure><div class="w"><div class="v">{p("a",1,"workA")}{p("a",2,"workB")}<p>Work, station only</p></div><div class="v">{p("b",1,"workA")}{p("b",2,"workB")}<p>Work, with a backdrop</p></div></div></div></section>'
open(W+'pub/index.html','w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sprite poses: idle and work</title>
<meta name="claude:search" content="Idle and work sprites of twelve characters of a fantasy mercenary game. Each work pair is shown twice, with only the work station and with a backdrop of the workplace, to compare.">
<link href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@700;800&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#15162b);--ink:light-dark(#1c1b2e,#eeecf6);--mute:light-dark(#5b5872,#b3b0cc);--rule:light-dark(#d9d7e6,#34365a);--floor:light-dark(#e6e3ef,#3b3d66)}}:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 'Source Sans 3',system-ui,sans-serif}}header{{background:#292a63;color:#fff;padding:24px max(16px,3vw)}}h1{{font:800 clamp(28px,4vw,42px)/1.1 'Roboto Slab',serif;margin:0 0 6px}}header p{{margin:0;max-width:66ch}}
main{{max-width:1500px;margin:auto;padding:0 max(16px,2vw) 50px}}.rules{{display:grid;grid-template-columns:1fr 1fr;gap:10px 44px;padding:20px 0 8px}}.rules h3{{font:700 21px 'Roboto Slab',serif;margin:0 0 6px}}ul{{margin:0;padding-left:20px}}li{{margin:0 0 6px;max-width:60ch}}
section{{border-top:1px solid var(--rule);padding:18px 0 10px}}h2{{font:700 22px/1.2 'Roboto Slab',serif;margin:0 0 4px}}h2 small{{font:400 17px 'Source Sans 3',sans-serif;color:var(--mute);margin-left:10px}}
.r{{display:grid;grid-template-columns:336fr 1890fr;gap:0 18px;align-items:end}}figure{{margin:0;text-align:center}}.w{{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;align-items:end}}.v{{display:grid;grid-template-columns:1fr 1fr;gap:0 6px;align-items:end}}img{{display:block;margin:auto;width:calc(var(--w)/530*100%);height:auto}}.i img{{width:calc(var(--w)/382*100%)}}figcaption,.v p{{grid-column:1/-1;margin:0;text-align:center;border-top:3px solid var(--floor);padding-top:4px;color:var(--mute);font-weight:600}}
@media(max-width:820px){{.rules{{grid-template-columns:1fr}}.r{{grid-template-columns:1fr;gap:14px}}.i{{width:42%;margin:auto}}.w{{grid-template-columns:1fr;gap:14px}}h2 small{{display:block;margin:0}}}}
</style></head><body><header><h1>Idle and work</h1><p>Second round, twelve characters. The idle now comes from the person and their splash. Each work pair is drawn twice from the same words: with the work station only, and with a piece of the workplace behind them.</p></header><main>
<div class="rules"><div><h3>Idle</h3><ul><li>Pose, face and eyes are the writer’s choice for this person. The rules are only guidelines.</li><li>Standing, turned right, with the thing they carry.</li></ul></div>
<div><h3>Work</h3><ul><li>For fighters, work is a different job from the fighting.</li><li>The weapon is absent or put away, unless it is the tool.</li><li>A dark silhouette where the job is done to or with another person.</li></ul></div></div>
{rows}</main></body></html>''')
