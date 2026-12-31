"""The table "All 161" of docs/design/decorations.md, from the game's own file.  python3 doctable.py"""
import json, re
from list_check import rows
D=json.load(open('/mnt/work/airaider/assets/v6/decorations/decorations.json')); F='../../docs/design/decorations.md'
g={r[1].replace("'",'’'):r[0] for r in rows()}
def grp(d): return 'Skills' if d['from']['name'].startswith('Master of a skill') else g[d['from']['name']]
o=''
for k,t in (('Goals','Goals: everyday things'),('Enemies','Enemies: a thing in that enemy’s own style'),('Deeds','Great deeds: showpieces'),('Skills','Masters of a skill: the legends of their trade')):
    R=[d for d in D.values() if grp(d)==k]; o+=f'### {t} ({len(R)})\n\n| Won by | Decoration | What it is | Copies | Where |\n|---|---|---|---|---|\n'
    for d in R: o+=f"| {d['from']['name'].replace('Master of a skill: ','')} | {d['name']} | {d['text']} | {'unlimited' if d['copies']=='unlimited' else 'one'} | {'room, wall' if 'wall' in d['places'] else 'room'}{' ('+', '.join(d['suits'])+')' if d.get('suits') else ''} |\n"
    o+='\n'
s=open(F).read(); i=re.search(r'^## All \d+',s,re.M).start(); open(F,'w').write(s[:i]+'## All 161\n\nWritten by E-0740 `doctable.py` from `decorations.json`; change it there. The names and the sentences are *Claude’s*, on the accepted list; the Hanging Cage is the designer’s (31 December); it, the Flower Cage, the Friends’ Bench and the Golden Carousel are drawn and wait for the designer’s look (v6-todo B58).\n\n'+o.rstrip()+'\n'); print(len(D))
