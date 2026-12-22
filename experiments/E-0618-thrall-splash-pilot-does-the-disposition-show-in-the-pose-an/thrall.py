"""E-0618: splash and faces for the picked thralls. The merc writer's brief (E-0613, E-0614) with the thrall part in it: the disposition leads. One Opus low call plans all 28 side by side and chooses every pose freely; code deals nothing.
  python3 thrall.py write | redo ID.. (rewrite those, notes in notes.json) | prompts"""
import collections, glob, importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); s = importlib.util.spec_from_file_location('s13', glob.glob(HERE + '/../E-0613-*/splash.py')[0]); A = sys.argv; sys.argv = ['x']; S = importlib.util.module_from_spec(s); s.loader.exec_module(S); sys.argv = A
PICK = json.load(open(HERE + '/pick.json')); KEY = S.KEY; MS = {}
def M(t):
    if t not in MS: MS[t] = S.table(t)
    return MS[t]
P = M(PICK[0]['table']).P; D = json.load(open(HERE + '/dispositions.json'))
F = ('id', 'plan', 'shows', 'kind', 'low', 'eyes', 'pose', 'place', 'out', 'res', 'kit', 'look', 'faces')
SHAPES = 'standing still, working with the hands, hauling or carrying, swinging, thrusting, throwing, casting, bracing, walking or running, turning, leaning, sitting, kneeling or crouching, lying'
def system(n):
    b = S.system(P.WORLD, n); i, j = b.index('THE MIX'), b.index('IDEAS FROM OTHER GAMES'); k = b.index('THE LINES')
    b = b[:i] + f'''THESE ARE THRALLS: captives kept to work for the company, or to fight for show in its arena. Everyone is a new person with an old life, as striking and likeable as any mercenary. Players keep them for months, so each picture makes one want to know this person.

THE DISPOSITION LEADS. It is how this one person carries being a thrall, and it is the first thing a player reads in the picture: in the body first, then in the face. Read the disposition, then the twist and the old life, and ask: what is this person doing right now that nobody of another disposition would do, or would do this way? Picture the viewer as the one who runs the hold and has just come in. How they meet that look, or do not, is the disposition: a defiant one glares, a fearful one flinches from it, a cold one gives nothing, a content one looks up glad of the visit, a broken one does not look up at all.
Two dispositions that sound close must look different: docile is soft and yielding, perfectly trained is exact and drilled; resigned is tired, enduring is steady; menacing is slow and still, violent is sudden; defiant is angry with a cause.
What it is about is work, pride, temper, weariness, hope and humour: never flirting with the keeper, never a pose offered up, never pain enjoyed, no beaten face.
Defiant ones are angry in action, with their own work tool in hand and the restraints they wear, never straining at a chain fixed to a wall.

THE KINDS. You choose freely, by who they are; the disposition decides:
- "movement": caught in a big movement they could not hold for a minute, at their own trade or in the arena. Someone in big movement at work does the trade itself: the hands, the tool and the thing being made in one action.
- "attitude": a held pose full of character.
- "quiet": at rest, or absorbed in something small.
Restraints are worn as given and real: with wrists chained together, both hands work close to each other. They may be part of the action (a chain swinging out with the blow, a cuff resting on the ledger). Someone in no restraint simply moves freely.

HOW TO PLAN. Read all {n} first. Set the {n} moments side by side and make each a different picture: another movement, another shape of the body, another use of the hands. The whole figure and the face are clearly seen.

''' + b[j:k] + b[k:]
    b = b.replace('- "kind": movement', '- "shows": 4 to 10 words, what in the body tells the disposition with the face hidden.\n- "kind": movement').replace('their expression, and where they look ("his face turned to the viewer, eyes on the viewer")', 'their expression, and where they look, said outright ("his face turned to the viewer, eyes on the viewer"; "her eyes lowered to the floor")')
    b = b.replace('- "kit":', '- "res": the restraints in under 20 words, every piece named with where it sits ("a broad flat iron collar, and iron cuffs joined by a short chain"), or "" if none.\n- "kit":').replace('the weapon, tool or companion', 'the work tool or weapon they hold')
    b = b.replace('- "out":', '- In "out", rags are worn, dull-coloured cloth, and old clothes are faded and battered; clothes that cover the body say so: closed to the neck, falling to the ankles, long sleeves.\n- "out":')
    b = '\n'.join(l for l in b.split('\n') if not re.search('inviting|teasing|sly smile|smug', l))  # merc poses that would flirt
    b = re.sub(r'- "faces":.*?\n', '- "faces": four, each 2 to 5 words: neutral, happy, angry, shocked, all four in this disposition and in this person\'s own way. A broken one\'s happy face is barely a smile; a defiant one\'s is a sneer.\n', b); return b
def row(x):
    r = x['row']; return json.dumps({'id': KEY(x), 'gender': x['table'].split('-')[1], 'disposition': r['disposition'] + ': ' + D[r['disposition']]} | {k: r[k] for k in ('name', 'before', 'twist', 'personality', 'expression', 'job', 'work', 'face', 'body', 'clothesKind', 'clothes', 'restraint', 'jobPiece', 'kit', 'keepsake', 'mark') if r.get(k) and r[k] != 'none'}, ensure_ascii=False)
def run(X, extra, what):
    def go():
        r = P.lastjson(P.ask(system(len(X)), '\n'.join(map(row, X)) + extra + '\n\nReply with one JSON object per character, in this order, each on ONE line: {' + ', '.join(f'"{k}"' for k in F) + '}.', effort='low', writes=False)[0], len(X)); assert [y['id'] for y in r] == [KEY(x) for x in X], 'ids'
        for x, y in zip(X, r): assert set(F) <= set(y) and len(y['faces']) == 4 and y['kind'] in ('movement', 'attitude', 'quiet') and bool(y['res']) == (x['row']['restraint'] != 'none'), (y['id'], y.get('res'))
        for y in r: y['pose'] = y['pose'][0].upper() + y['pose'][1:]
        return r
    return P.tries(go, what)
def show(L):
    C = collections.Counter; print(C(y['kind'] for y in L), 'low', sum(y['low'] for y in L), 'at the viewer', sum(y['eyes'] == 'viewer' for y in L))
    for x, y in zip(PICK, L): print('\n' + ('* ' if x['draw'] else '  ') + x['row']['disposition'].upper(), '|', y['id'], '|', y['kind'], '| low' if y['low'] else '', '|', y['eyes'], '| shows:', y['shows'], '\n   ', y['pose'], '\n   ', y['place'], '| res:', y['res'], '| kit:', y['kit'], '\n    out:', y['out'], '\n   ', y['faces'])
def write(): L = run(PICK, '', 'write'); json.dump(L, open(HERE + '/lines.json', 'w'), indent=1, ensure_ascii=False); show(L)
def redo(ids):
    L = json.load(open(HERE + '/lines.json')); N = json.load(open(HERE + '/notes.json')); X = [x for x in PICK if KEY(x) in ids]
    new = {y['id']: y for y in run(X, '\n\nEach was written once and needs another picture:\n' + '\n'.join(f'- {i}: it was "{next(y["pose"] for y in L if y["id"] == i)}" {N[i]}' for i in ids) + '\n\nThe others, already written; make other pictures in other places:\n' + '\n'.join(f"- {y['plan']}. {y['place']}" for y in L if y['id'] not in ids), 'redo')}
    L = [new.get(y['id'], y) for y in L]; json.dump(L, open(HERE + '/lines.json', 'w'), indent=1, ensure_ascii=False)
    for y in new.values(): print(y['id'], '|', y['kind'], '|', y['pose'], '|', y['place'], '|', y['shows'])
def prompts():
    os.makedirs(HERE + '/prompts', exist_ok=True)
    for x, l in zip(PICK, json.load(open(HERE + '/lines.json'))):
        if not x['draw']: continue
        m = M(x['table']); k = KEY(x); d = dict(id=x['id'], out=l['out'], lower='', res=l['res'], kit=l['kit'], look=l['look'], pose='Dynamic action shot: ' + l['pose'] if l['kind'] == 'movement' else l['pose'], place=l['place'], faces=l['faces'])
        m.ask = lambda a, b, effort='low', d=d: (json.dumps(d, ensure_ascii=False), 0); f = HERE + '/raw/tmp/' + k; m.lean(os.path.relpath(f, m.D), [x['id']]); open(f'{HERE}/prompts/{k}.txt', 'w').write(open(f'{f}/prompts/{x["id"]}.txt').read())
if __name__ == '__main__': {'write': write, 'show': lambda: show(json.load(open(HERE + '/lines.json'))), 'redo': lambda: redo(sys.argv[2:]), 'prompts': prompts}[sys.argv[1]]()
