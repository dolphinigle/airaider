"""Count catalog actions and choose fixed comparable installed samples; no model calls."""
from collections import Counter, defaultdict
from pathlib import Path
import json,subprocess,hashlib
here=Path(__file__).resolve().parent
raw=here/'raw'
def read(rev,path):
    return json.loads(subprocess.check_output(['git','show',rev+':'+path]))
def action(row):return (row.get('splash') or row.get('action')).split(';')[0].strip()
def active(row):return not row.get('legacyKey') and not row.get('designerApproved') and (row.get('splash') or row.get('action'))
def combat(row):return row['skill'] in ('Melee','Magic','Spirit','Ranged')
def kind(row):return (row.get('splashScene') or {}).get('kind','other')
# Join the actual character table to the final approved pose, not the earlier plan.
for concept_run,pose_run in [('0208','0213'),('0354','0354')]:
    samples=[]
    for table in sorted(here.parent.glob(f'E-{concept_run}-*/table/*.json')):
        specs=json.loads(next(here.parent.glob(f'E-{pose_run}-*/specs/{table.name}')).read_text())
        for entry in json.loads(table.read_text()):
            spec=specs[entry['key']]
            samples.append([table.stem,entry['key'],entry.get('twist'),spec['poses']['splash'],spec.get('posture')])
    print(pose_run,len(samples),len({row[3] for row in samples}),Counter(row[4] for row in samples))
    (raw/f'original-{pose_run}.json').write_text(json.dumps(samples,indent=2))
for character in ['merc','thrall']:
    path=f'v6/tools/{character}-looks/looks.json'
    early,prev,now=[read(rev,path) for rev in ('5bef7a23f','0dce97904^','4e2b9a492')]
    for group in [True,False]:
        keys=[k for k,v in now.items() if k in prev and active(v) and combat(v)==group]
        print(character, 'combat' if group else 'trade',len(keys),'changed since painted switch',sum(action(prev[k])!=action(now[k]) for k in keys))
        for name,table in [('E0501',early),('before',prev),('current',now)]:
            rows=[table[k] for k in keys if k in table]
            print(' ',name,len(rows),len(set(map(action,rows))),dict(Counter(map(kind,rows))))
    if character=='merc':continue
    arena=json.load(open('v6/tools/thrall-looks/combat-arena-ids.json'))
    for table in [early,prev,now]:
        print('gladiator subset',len(arena),len(set(action(table[k]) for k in arena)),dict(Counter(kind(table[k]) for k in arena)))
installed=read('4e2b9a492','v6/tools/merc-looks/installed.json')
groups=defaultdict(lambda:defaultdict(list))
for k,v in installed.items():
    if k not in now or not active(now[k]) or not v['base'].startswith('img/units/shared/'):continue
    p=Path('v6/merc-looks')/(k+'-splash.webp')
    with p.open('rb') as f: h=f.read(32)
    assert h[8:12]==b'WEBP'
    alpha=bool(h[20]&16) if h[12:16]==b'VP8X' else bool(h[24]&16) if h[12:16]==b'VP8L' else False
    groups[now[k]['skill']][alpha].append(k)
for flag in [True,False]:
    for cat in [True,False]:
        keys=[k for pair in groups.values() for k in pair[flag] if combat(now[k])==cat]
        print('cutout' if flag else 'opaque','combat' if cat else 'trade',len(keys),len(set(action(now[k]) for k in keys)),Counter(kind(now[k]) for k in keys))
pairs=[]
for skill in ['Melee','Ranged','Magic','Spirit','Smithing','Mining','Cooking','Tailoring','Animal Handling','Crafting','Doctor','Athletics']:
    pool=groups[skill];matches=[(a,b) for a in pool[True] for b in pool[False] if action(now[a])==action(now[b])]
    if not matches:print('no matches',skill);continue
    def rank(pair):
        a,b=pair;return (kind(now[a])!='work',now[a]['gender']!=now[b]['gender'],hashlib.sha256((a+b).encode()).hexdigest())
    a,b=min(matches,key=rank);pairs.append([a,b])
    print(skill,kind(now[a]),a,b,action(now[a])[:90])
(raw/'pairs.json').write_text(json.dumps(pairs,indent=2))
