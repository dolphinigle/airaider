# E-0563: the ten samples again with only the setting rewritten short (D-1103 point 1736), from their first-run rows (rows-v1).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build
from llm import ask
HERE = build.HERE; D = json.load(open(HERE + '/deal.json')); ids = json.load(open(HERE + '/samples.json'))
def v1(i):
    gid = i.rsplit('-', 1)[0].replace('--', '/')
    return gid, [u for u in json.load(open(f"{HERE}/rows-v1/{gid.replace('/', '--')}.json"))['rows'] if u['id'] == i][0]
rows = {i: v1(i) for i in ids}
SYS = ('You rewrite the setting line of character splash prompts for a medieval-fantasy RPG (swords, crossbows, flintlocks, magic; nothing modern). '
       'The rule, the designer\'s: the setting is AT MOST 30 WORDS: "At {hour}, {weather}, in {place name}: {three to six of the place\'s words}." then at most the one or two props the moment needs. '
       'No story (no foe\'s action, no second person, no history), no light clause: the light comes from the place on its own. The place\'s words are a pool to pick from: leave out any that read modern or futuristic '
       '(tiled walls, steel tables, pipes, gears, a huge lamp) or say them the old way (stone, timber, plaster, iron, brass, candles, oil lamps). Keep what the pose needs to make sense.')
f = os.path.join(HERE, 'settings2.json')
if not os.path.exists(f):
    body = '\n\n'.join(f"=== {i}\nPose: {u['pose']}\nKit: {u['kit']}\nPlace dealt: {json.dumps([l for l in D['groups'][g]['looks'] if l['id'] == i][0]['place'], ensure_ascii=False)}\nOld setting: {u['setting']}" for i, (g, u) in rows.items())
    txt, toks = ask(SYS, body + '\n\nReply with one JSON object per prompt, each on ONE line: {"id": ..., "setting": ...}', effort='medium')
    new = {x['id']: x['setting'] for x in build.__dict__.get('lines', None) or [json.loads(l) for l in txt.splitlines() if l.strip().startswith('{')]}
    json.dump(new, open(f, 'w'), indent=1, ensure_ascii=False)
new = json.load(open(f))
os.makedirs(HERE + '/prompts-s2', exist_ok=True)
for i, (g, u) in rows.items():
    p = build.render_one(g, u | {'setting': new[i]}, D)  # writes prompts/<id>.txt; move it to prompts-s2
    os.replace(f"{HERE}/prompts/{i}.txt", f"{HERE}/prompts-s2/{i}.txt")
    print(i, len(new[i].split()), 'words |', new[i])
