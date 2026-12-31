"""Which of the twelve voices grunts for each person at a curio: Opus low reads name, concept and after. -> curio-voices.json {sheet: [manner, him|her]}; a second person (`other`) has the same manner and the other sex."""
import json, glob, subprocess, shutil, pathlib, re, collections as C
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; E = glob.glob(str(H.parent/'E-0676-*'))[0]; pts = json.load(open(E+'/points.json')); P = {}; OTHER = {}
for f in sorted(glob.glob(E+'/final/*.json')):
    d = json.load(open(f)); s = pathlib.Path(f).stem
    for c in d.get('curios', []) if isinstance(d, dict) else []:
        if c['kind'] == 'person': k = pts[s][c['name']]['sheet']; P[k] = f"{c['name']}. {c['concept']} Afterwards: {c['after']}"; OTHER[k] = (c.get('other') or {}).get('sex')
M = 'frightened gruff sly jolly haughty gentle'.split(); OUT = H/'raw/assign'; OUT.mkdir(parents=True, exist_ok=True)
ASK = """Each line is a person met on a quest in a fantasy game. When it is over they give one short wordless grunt. Choose who grunts it, by who this person is before the squad deals with them, not by how they end:
frightened (timid, trapped, begging), gruff (rough, tough, stubborn, guards and brutes), sly (thieves, tricksters, sellers, spies), jolly (merry, loud, hearty, silly), haughty (nobles, proud, vain, strict), gentle (kind, sad, dreamy, holy, quiet).
And "him" or "her": a group or a thing goes by its leader, else by its look.
Answer with one JSON object: {"<id>": ["<manner>", "him"|"her"], ...}, every id once.

"""
def one(n, K):
    f = OUT/f'{n:02}.json'
    if f.exists(): return json.loads(f.read_text())
    for _ in range(3):
        p = subprocess.run(['nice', '-n', '19', shutil.which('claude'), '-p', '--model', 'opus', '--effort', 'low', '--system-prompt', 'You answer with only the JSON that is asked for.', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=ASK + '\n'.join(f'{k}: {P[k]}' for k in K), capture_output=True, text=True, timeout=300, cwd=OUT)
        try: r = json.loads(re.search(r'\{.*\}', json.loads(p.stdout)['result'], re.S)[0]); assert set(r) == set(K) and all(v[0] in M and v[1] in ('him', 'her') for v in r.values())
        except Exception as e: print(n, 'again', str(e)[:80], p.stderr[:100]); continue
        f.write_text(json.dumps(r)); return r
    return {}
K = sorted(P); B = [K[i:i+100] for i in range(0, len(K), 100)]; R = {}
with ThreadPoolExecutor(8) as ex:
    for r in ex.map(lambda x: one(*x), enumerate(B)): R.update(r)
R['q103-c3-7-1'] = ['jolly', 'him']; OTHER['q103-c3-7-1'] = 'woman'      # Wriggling sack: a "thing" in the tables, but a laughing elf sits in it
clash = [k for k in R if OTHER[k] and R[k][1] != {'man': 'her', 'woman': 'him'}[OTHER[k]]]
for k in clash: R[k][1] = {'man': 'her', 'woman': 'him'}[OTHER[k]]
(H/'curio-voices.json').write_text('{\n' + ',\n'.join(f' "{k}": {json.dumps(R[k])}' for k in sorted(R)) + '\n}\n')
print(len(R), 'of', len(P), C.Counter(tuple(v) for v in R.values()).most_common(), 'sex mended by the second person:', len(clash))
