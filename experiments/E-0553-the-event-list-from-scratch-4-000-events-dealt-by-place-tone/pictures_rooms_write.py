"""Opus writes the rows of table/art/rooms.json for the pictures drawn again (E-0666 pictures.tsv) that can go now: not the Port's, not the level-ups. python3 pictures_rooms_write.py -> table/art/rooms.json (rows already there are kept) and table/art/rooms-now.json (the ids)"""
import glob, json, os, re, time
from concurrent.futures import ThreadPoolExecutor
import buildings as Z
def old(i): return next(p for p in (f'{B}prompts/{i}.txt', f'table/art/rooms-base/{i}.txt') if os.path.exists(p))  # two old prompts were not kept: put together again from their plans
from buildings_edit import WHERE
from llm import ask, lines
B = '/mnt/work/airaider/airaider-events/'; J = 'table/art/rooms.json'; P = json.load(open(J))
F = {f"{e['id']}-{k}": (e, c) for n in ('four', 'one') for e in map(json.loads, open(f'table/final/{n}.jsonl')) for k, c in enumerate(e['cards'], 1)}
STEPS = {json.loads(l)['id'] for l in open('table/buildings/steps-raw.jsonl')}
R = [l.split('\t') + [''] * 3 for l in open(glob.glob('../E-0666*/pictures.tsv')[0]).read().rstrip('\n').split('\n')[1:]]
R = [r for r in R if r[0] not in STEPS and 'Port' not in r[2] and r[0] != 'e4701-4' and (r[0] not in P or len(P) > 4)]
SYS = '''You are the art director of a fantasy RPG about a mercenary company in a castle fort. MERCS are its free fighters, THRALLS its captive workers in plain ragged clothes, CAPTIVES prisoners in plain ragged clothes. Event pictures were drawn for buildings that have since changed, and some have a new story. An image model draws each again from the old prompt; you say what changes in it. The model reads the story itself, so never tell the story again.

For each picture you get its story now, the building's facts, what was wrong with the old picture, and the old prompt's lines (place, people, view, mood, hour). Answer one JSON line each, in order, nothing else, with only the fields that must change ("place" always):
- "id"
- "names": {"A": "...", "B": "..."} when the story has {A} or {B}: the name from the old people line, or a fitting new name when the story is new.
- "place": the place, plainly, in one short line starting with "a" or "an": what kind of room or yard it is, "in a stone castle" or the like, and the one or two things the story needs. It must be true to the building's facts (indoors or outdoors). The rooms' exact looks are not decided, so invent no other detail. In a narrow place say where the people behind stand.
- "view": when the old one shows the wrong place (sky over a room, a hilltop) or does not suit the story.
- "mood", "hour": when they no longer fit; indoors the light comes from windows, fire or candles.
- For a NEW story, or where the wrong kind of people stand there, also "people": the main one to three, as in the old lines, "who they are: people and sex, build", separated by "; ", in the same wording for the peoples as in the old prompts (a furry anthro catman, orange tiger, with a snout, fur all over his face and body, muscular build / a woman with fox ears and a tail, red hair, athletic build / an elf woman with pointed ears / a scaled anthro dragonman, blue dragon, with a snout, scales all over his face and body / an orc man / a fair-skinned northern man / an olive-skinned man / an East Asian woman / a dark brown-skinned man). Keep the old main people wherever they can play the new story, {A} with the sex the story gives. Say in a few words what a hand holds only where the moment hangs on it. Thralls and captives are named as such, "in plain ragged clothes".
- "others": who else is there, in the same wording ("orc men and orc women; more thralls in plain ragged clothes"), or "" for nobody. Only grown adults. Men only where the story says men, women only where it says women.
- "tone": one of "Everyday people in an everyday moment.", "Attractive people in an ordinary moment, in clothes that flatter them." Use the first for any picture with thralls or captives in it.
Vary places, views and light across the table where the stories leave it open.'''
def lines_of(i):
    t = open(old(i)).read(); t = t[t.index('The place:'):t.index('\nStyle:')]
    return re.sub(r' Everyone is drawn as appealingly.*?right now\.| Draw only adults.*?build\.(?= The view)', '', t, flags=re.S).strip().replace('\n\n', '\n')
def row(r):
    i = r[0]; e, c = F[i]; b = Z.K[next((m[1] for m in Z.SLOT.finditer(c['title'] + c['text'] + str(e.get('needs')))), '') or Z.key(r[2])] if (Z.SLOT.search(c['title'] + c['text'] + str(e.get('needs'))) or r[2] in Z.B) else None
    return f"\n## {i} ({'NEW STORY' if r[1] == 'new story' else 'the same story'}; the people in it: {c.get('who') or 'as the story says'})\nStory: \"{Z.show(c['title'])}\". {Z.show(c['text'])}" + (f"\nBuilding: {b['first']}: {b['what']} It is {WHERE[b['where']]}." if b else '') + f"\nWrong before: {r[3]} {r[4]}\nOld lines:\n{lines_of(i)}"
def job(L):
    t = time.time(); a, tok = ask(SYS, '\n'.join(map(row, L)), 'medium', 400, writes=False); print(len(L), len(lines(a)), round(time.time() - t), 's', flush=True); return lines(a)
if __name__ == '__main__':
    N = [r for r in R if r[0] not in P]; n = 19; print(len(N), 'to write', flush=True)
    with ThreadPoolExecutor(4) as ex: A = [x for a in ex.map(job, [N[i:i + n] for i in range(0, len(N), n)]) for x in a]
    assert {x['id'] for x in A} == {r[0] for r in N}, {r[0] for r in N} ^ {x['id'] for x in A}
    for x in A: P[x.pop('id')] = x
    json.dump(P, open(J, 'w'), ensure_ascii=False, indent=1); json.dump([r[0] for r in N], open('table/art/rooms-now.json', 'w'))
