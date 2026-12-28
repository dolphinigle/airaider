"""The art table of finished stories (table/final), the method proposed to the designer on 2026-12-23. One writer plans a whole table side by side.
python3 art_table.py pick NAME SEED   -> table/art/NAME-in.json  (22 events with four stories, 6 moments, 2 fame steps, at random)
python3 art_table.py write NAME       -> table/art/NAME.jsonl    (one art row a story; Opus medium with art.md 3 and 5)
python3 art_table.py count NAME       -> the shares
python3 art_table.py prompts NAME ID..-> prompts/ar-ID.txt ; then ./draw.sh ar-ID"""
import collections, json, os, random, re, sys, time
from llm import ask, lines
sys_argv, sys.argv = sys.argv, ['x', 'none']; import art_pilot as AP, table_pics; sys.argv = sys_argv  # table_pics sets the frame and the beastfolk words
F = 'table/final/'; T = 'table/art/'; os.makedirs(T, exist_ok=True)
load = lambda f: [json.loads(l) for l in open(f)]
A = open('../../docs/design/art.md').read(); sec = lambda n: re.search(rf'^## {n}\. .*?(?=^## )', A, re.M | re.S)[0]
RACES = 'northerner westerner easterner southerner wolfkin catfolk elf dragonkin orc'.split()
SHARES = json.load(open('../../docs/design/body-shares.json')); BUILDS = {g: list(SHARES[g]) for g in ('man', 'woman')}  # the game's own body types and their locked shares, never a list of our own (D-1103 point 3587)
TONES = {  # point 1507, the designer's three tones; the clothes themselves are the writer's, person by person
    'slice': 'They are grown adults with ordinary, everyday faces and builds, in plain clothes.',
    'middle': 'They are striking, attractive grown adults, drawn as appealingly as the heroes of a popular fantasy gacha game, in flattering everyday clothes.',
    'hot': 'They are striking, very attractive grown adults, sexy and hot, still safe for work, drawn as appealingly as the heroes of a popular fantasy gacha game.'}
FACES = ' Every face shows plainly what that person feels about what is happening to them at this very moment.'
ALONE = ' They are the only people in the picture.'  # a line about "anybody else" made the image model add people nobody asked for, some of them young (first draw, 2026-12-23)
BEHIND = ' Behind them, small: {b}, all of them grown adults with mature faces and full adult builds. Nobody else is in the picture.'
ADULT = ' Everyone has a grown, defined adult face and an adult build.'
SYS = 'You are the art director of a fantasy RPG. You plan its event pictures: one row a picture, from which a script builds the prompt for an image model. The story itself, the art style, the frame and what each people looks like are added by the script.\n\nThe art rules:\n\n' + sec(3) + '\n' + sec(5)
RULES = f'''Plan the picture of every story below. You see the whole table at once: plan it as one set, so that somebody flipping through it never feels they have seen a picture before. Vary the places, the people and their clothes, the hours and the weather, the distance and the angle, the feelings.

For each story, first find its one clear moment, then fill in:
- "tone": "slice" (ordinary people, an everyday moment, plain clothes), "middle" (attractive people in an ordinary moment, clothes that flatter and show a little skin: short sleeves, a miniskirt, shorts, an open collar), or "hot" (attractive people in a moment that suits skin: a bath, a swim, a sweaty fight, a hot day's work; bare chests, cleavage, bare legs; safe for work). A picture with a thrall is "slice" or "middle". Whatever the story suits; over a table about a third each, as a guide.
- "names": a fitting name for {{A}} and {{B}} where the story has them, else {{}}.
- "place": what the place is, in a few plain words, with its material where that matters, and the one or two things in it the story needs. The ground runs to the bottom edge.
- "people": one to three, each [who they are (with their name first where the story names them: "Einar the herder"), people, "man" or "woman", build, what they wear, what the body does, the face]. Our people are the ones acting. Follow "who is in it" for the sexes, the people behind included. Peoples: {', '.join(RACES)}: what the story or its trigger says, else spread evenly over the table, orc women half as often as the others. Builds of men: {', '.join(BUILDS['man'])}; of women: {', '.join(BUILDS['woman'])}. Clothes belong to that one person: who they are, their work, the weather; other garments, cloths and colours than the people around them in the table. A thrall wears something poor and torn, their own old clothes or a work smock, and an iron collar, and is never shown in a sexual way. For a picture with no people, a string: "No people in the picture: only ...".
- "behind": the other people, small behind them, in a few words with their number and sex ("four men at the tables"), only where the story needs them; else "".
- "mood": one or two words.
- "hour": the time of day, the weather, and where the light comes from. A season (snow, autumn leaves, blossom) only where the story or its trigger has it.
- "view": how near, from where, what is in front and what lies behind; people only in "people" and "behind".
The four stories of one event are four different pictures. The picture agrees with every fact of the story and shows no thing the story says is gone. Every word is something an eye can see, one action a person, faces and bodies rather than fiddly hands, nothing to read in the picture.

One JSON line a story, in this order, and nothing else:
{{"id":"...","tone":"...","names":{{}},"place":"...","people":[["who","people","man","build","wears","does","face"]],"behind":"...","mood":"...","hour":"...","view":"..."}}

The stories:
'''
def pick(name, seed):
    R = random.Random(seed); four, one, fame = (load(F + f + '.jsonl') for f in ('four', 'one', 'fame')); four = [e for e in four if e['id']]
    E = R.sample(four, 22) + R.sample(one, 6) + R.sample(fame, 2)
    json.dump(E, open(T + name + '-in.json', 'w'), ensure_ascii=False, indent=1); print(sum(len(e.get('cards', [1])) for e in E), 'stories', [e['id'] for e in E])
def stories(name):
    for e in json.load(open(T + name + '-in.json')):
        for i, c in enumerate(e.get('cards') or [e], 1): yield f"{e['id']}-{i}", e, c
def write(name):
    q, last = [], None
    for k, e, c in stories(name):
        if e['id'] != last: q.append(f"\n# {e.get('row') or 'Our fame has grown'}" + (f" ({e['thing']})" if e.get('thing') else '') + (f". Comes because: {e['needs']}" if e.get('needs') else '')); last = e['id']
        q.append(f"{k} | who is in it: {c.get('who') or 'our people'} | {c['title']}: {c['text']}")
    t0 = time.time(); t, tok = ask(SYS, RULES + '\n'.join(q), 'medium', 3000, writes=False); R = lines(t)
    open(T + name + '.jsonl', 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in R) + '\n')
    want = [k for k, *_ in stories(name)]; print(len(R), 'of', len(want), tok, 'tokens', round(time.time() - t0), 's', 'missing', [k for k in want if k not in {r['id'] for r in R}])
def count(name):
    R = load(T + name + '.jsonl'); P = [p for r in R if isinstance(r['people'], list) for p in r['people']]; C = lambda it: dict(collections.Counter(it).most_common(20))
    first = lambda s, w: next(iter(re.findall(w, s.lower())), '?')
    print(len(R), 'rows', len(P), 'people'); print('tone', C(r['tone'] for r in R)); print('race', C(p[1] for p in P)); print('orc women', sum(p[1] == 'orc' and p[2] == 'woman' for p in P), 'men/women', C(p[2] for p in P)); print('build', C(p[3] for p in P))
    print('people a picture', C(len(r['people']) if isinstance(r['people'], list) else 0 for r in R)); print('hour', C(first(r['hour'], 'dawn|morning|noon|midday|afternoon|dusk|sunset|evening|night') for r in R)); print('mood', C(m.strip() for r in R for m in r['mood'].split(',')))
    print('leather', sum('leather' in p[4] for p in P), 'linen', sum('linen' in p[4] for p in P), 'smile', sum(bool(re.search('smil|grin|laugh', p[6])) for p in P)); print('snow/autumn', [r['id'] for r in R if re.search('snow|autumn|blossom', str(r))])
def prompts(name, ids):
    S = {k: (e, c) for k, e, c in stories(name)}; R = {r['id']: r for r in load(T + name + '.jsonl')}
    for i in ids:
        r, (e, c) = R[i], S[i]; ppl = r['people']; d = dict(title=c['title'], text=c['text'], names=r['names'])
        look = lambda p: (AP.BEAST[p[2]].get(p[1]) or (AP.SEEN[p[1]].format(g=p[2]) if p[1] in AP.SEEN else p[1]))  # a demon or a wax giant is seen as the row says
        who = ppl if isinstance(ppl, str) else 'The people:\n' + '\n'.join(f"- {p[0]}: {look(p)}, {p[3]} build. Wears: {re.sub('^in ', '', p[4])}. Action: {p[5]}. Face: {p[6]}." for p in ppl) + '\n' + (BEHIND.format(b=r['behind']) if r.get('behind') else ALONE).strip() + ' ' + TONES[r['tone']] + ADULT + FACES + (' ' + table_pics.NEVER.strip() if 'thrall' in str(ppl) else '')
        open(f'prompts/ar-{i}.txt', 'w').write('\n\n'.join([AP.FRAME, AP.text(d), f"The place: {r['place']}.", who + ' ' + AP.look(r), AP.STYLE]) + '\n')
if __name__ == '__main__':
    a = sys.argv; {'pick': lambda: pick(a[2], int(a[3])), 'write': lambda: write(a[2]), 'count': lambda: count(a[2]), 'prompts': lambda: prompts(a[2], a[3:])}[a[1]]()
