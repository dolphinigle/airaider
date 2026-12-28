"""The pictures of the epithet events, a merc's and a thrall's apart: one a event, of a mixed variant.
python3 epithets2_art.py build ART GROUP [KEY=V ..] (else 3 and 4 in turn) ; RUN=1 python3 art_lean.py write ART ; RUN=1 .. read ART (fresh readers; their mends are applied) ; show ART | table ART.. | prompts ART..
Draw: P=raw/epithets2/prompts O=raw/epithets2/pics through the gate (table/epithets2/art-table.json)"""
import json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, art_run as RU, epithets2 as X, memories_art as MA
R = 'raw/epithets2/'; slug = lambda k: 'ep-' + re.sub(r'[^a-z]+', '-', re.sub("[’']", '', k.lower())).strip('-')
NOTE = '''About this table. "Lucky" is {A}'s new nickname: the same person. In every story {A} gets a nickname, for a deed or for who they are after twenty years with us. {A} is the first of the main people, the one the picture is about; the other one of the story has their part in the moment, plain to see.
- Paint the moment that makes the story worth telling, with something happening in it, never people standing and naming somebody. What the story turns on is large and in the middle.
- A deed on a quest is over: paint the moment at home or on the way back. If the moment is on the quest itself, the enemy is out of the picture.
- The face that the story turns on is seen from the front or the side, never from behind.
- The trigger says whether {A} is a merc or a thrall. A merc wears ordinary good clothes or gear, no collar, no chains. A thrall wears plain worn clothes and an iron collar, and no thrall is ever "hot"; say the collar in "who they are". The mood is the story's own: glad, proud, fun, celebratory or heart-warming, never comic: no silly faces, no pratfalls. A thrall is the proud middle of it, never sad, never frightened, no cage, no chains.
- The trade that {A} had before may show in a gesture or a small thing. A master at a skill is shown at that skill where the story is about it.
- Where the trigger does not name the skill or the task, the picture does not show which it was: no tools, no bow, no workbench with a thing on it.
- Somebody with twenty years with us is between forty and fifty-five, strong and good-looking, never frail or white-bearded; an elf looks about thirty. Say everybody's age in "who they are", from twenty-five up, the slender and round-faced ones from thirty.
- Somebody who is lifted or carried has clear empty air under them, and the one who carries is plainly underneath. Nobody in the background does what a main person does. Where a crowd is needed, it is grown men and women of thirty to fifty.
- "who is in it" is strict: a man and a woman among the main people, as the story has them.
- No season and no snow, no blood, no open wound. Our fort has plain stone rooms, a yard, walls and a gate; no special land.
'''
def build(name, group, *P):
    V = dict(p.rsplit('=', 1) for p in P); S = {(r['key'], r['cast']): r for g in group.split('+') for r in X.picks(g)}; out = []
    for n, k in enumerate(dict.fromkeys(k for k, _ in S)):
        if V and k not in V: continue
        v = int(V.get(k, 3 + (n + n // 2) % 2)); r = S[k, v]; w = k.split('|')[1]
        out.append(dict(id=f'{slug(k)}-{v}', why=f'{{A}} is a {w}. ' + re.sub(r'^\{A\} is a \w+\. ', '', X.event(k)).split(' The enemy is known')[0][:330], v=v, who='men and women', title=r['title'], text=r['text'].replace('{nickname}', 'Lucky')))
    A.save(name, out); open(A.D + name + '-note.txt', 'w').write(NOTE)
def read(name):
    from llm import ask, lines
    L = MA.rows([name]); say = lambda r, s: json.dumps(dict(id=r['id'], trigger=s['why'], story=s['title'] + ': ' + s['text'], **{k: w for k, w in r.items() if k not in ('id', 'tone', 'names')}), ensure_ascii=False); n = max(1, len(L) // 25)
    S = 'You check picture plans for a fantasy game about a mercenary fort. All people are adults. Answer only with JSON lines, one for each fault, nothing for a row that is fine.'
    one = 'Each row is a story and the plan of its picture: the place, the people in front, others further back, hour, mood, view. The painter sees the story and the plan. "Lucky" is the new nickname of {A}, the same person, never somebody else. Report a row when the picture would contradict its story (who is where, what they do, when), when something the story turns on is missing or would be tiny, when the face the story turns on is seen from behind, when the moment cannot be drawn as one clear picture, when a thrall has no iron collar or a merc has one, or when a detail would confuse the painter. "set" gives the mended fields whole, ready to use (place, view, hour, mood, behind, others, or people as a full list in the same form). {"id":"..","fault":"..","set":{"view":"..."},"serious":1-5}\n\n'
    with ThreadPoolExecutor(4) as ex: Z = [x for r in ex.map(lambda k: lines(ask(S, one + '\n'.join(say(*x) for x in L[k::n]), 'low', writes=False)[0]), range(n)) for x in r]
    json.dump(Z, open(X.O + name + '-plan-read.json', 'w'), ensure_ascii=False, indent=1); M = {}
    for x in Z: print(x['id'], x.get('serious'), x['fault'], x.get('set')); M.setdefault(x['id'], {}).update({k: v for k, v in (x.get('set') or {}).items() if k in ('place', 'view', 'hour', 'mood', 'behind', 'others', 'people')})
    Q = [dict(r, **M.get(r['id'], {})) for r in A.load(A.D + name + '.jsonl')]; open(A.D + name + '.jsonl', 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in Q) + '\n'); print(len(L), 'read,', len(M), 'mended')
def table(*N):  # MA.table writes the memories' file: keep that one
    m = "table/memories/art-table.json"; old = open(m).read(); MA.table(list(N)); os.replace(m, X.O + "art-table.json"); open(m, "w").write(old)
FLAG = 'Any flag, banner or shield in the picture is plain coloured cloth or metal, without any symbol on it.'
def prompts(*N):  # the drawn prompts also say: any flag or shield is plain, no symbol (2026-12-28: the painter invents faction marks)
    [os.makedirs(R + d, exist_ok=True) for d in ('prompts', 'pics')]
    for n in N: A.prompts(n, '', [r['id'] for r in A.load(A.D + n + '.jsonl')], R + 'prompts/{id}.txt')
    for n in N:  # the example nickname out, the person's own name in: the painter made "Lucky" a second person (2026-12-28)
        for r in A.load(A.D + n + '.jsonl'): f = R + f"prompts/{r['id']}.txt"; t = open(f).read(); t = t.replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1) if FLAG not in t else t; open(f, 'w').write(re.sub(r'\bLucky\b', (r.get('names') or {}).get('A') or 'Lucky', t))
if __name__ == '__main__': dict(build=build, read=read, show=lambda *N: MA.show(list(N)), table=table, prompts=prompts)[sys.argv[1]](*sys.argv[2:])
