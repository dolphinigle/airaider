"""The art table, the short form (D-1103 point 2072): the AI fills in only what the story leaves open, code adds the rest.
python3 art_lean.py pick NAME N SEED  -> table/art/NAME-in.json (N events at random, one of each event's stories at random)
python3 art_lean.py first NAME A B     -> the same from rows A to B of the first run's list (table/art/first.json)
python3 art_lean.py write NAME        -> table/art/NAME.jsonl   (Opus medium, the whole table at once)
python3 art_lean.py count NAME ; python3 art_lean.py prompts NAME PREFIX ID.. -> prompts/PREFIX-ID.txt"""
import collections, hashlib, json, os, random, re, sys, time
from llm import ask, lines
import art_table as T
AP = T.AP; load = T.load; D = T.T
TONES = {'slice': 'Everyday people in an everyday moment.', 'middle': 'Attractive people in an ordinary moment, in clothes that flatter them.', 'hot': 'Very attractive people, sexy and showing skin, still safe for work.', 'heartwarming': 'Appealing people who are close to each other or good to each other. Looking at them warms the heart: it shows in their faces, in how near they are and how they turn to each other, and in soft, warm light.'}
PEOPLE = ' Everyone is drawn as appealingly as the heroes of a popular fantasy gacha game, dressed for who they are, the work and the weather, and every face shows what that person feels right now.{others} Draw only adults between twenty and sixty years old, in the background too, with grown-up faces and full adult height and build.'
ANIMAL = {'wolfkin': 'wolf', 'catfolk': 'cat', 'dragonkin': 'dragon'}
def animal(x, kind): return ANIMAL[x] if x != 'wolfkin' or not kind or re.search('wol(f|ves)\\b', kind.lower()) else next((a for a in ('fox', 'jackal') if a in kind.lower()), 'dog')  # the wolfkin men are also dogs and foxes (point 2090)
CROC = 'crocodile'  # a kind that starts so is a true crocodile, no dragon (D-1103 points 2367, 2371; unit-art.md section 3)
def doc_words():  # {sex: {body: the painter's words}} from docs/design/body-types.md, the core document
    t = open('../../docs/design/body-types.md').read(); out = {}
    for g, part in (('woman', t[t.index('## Women'):t.index('## Men')]), ('man', t[t.index('## Men'):])):
        for l in part.splitlines():
            m = re.match(r'\| \*\*(\w+)\*\*(?: \(`(\w+)`\))? \|.*\| "(?:an? )?(.*)" \|$', l)
            if m: out.setdefault(g, {})[{'Beefy': 'musclegut', 'Burly': 'bear'}.get(m[1]) or m[2] or m[1].lower()] = m[3]
    assert all(set(out[g]) == set(T.BUILDS[g]) for g in out), out; return out
WORDS = doc_words()
OWN = 'her figure: ' + WORDS['woman']['curvy'].partition(': ')[2]  # the document's "then her own figure" is an instruction, never a painter's word: hourglass unless the row's table names another
WORDS['woman']['mature'] = WORDS['woman']['mature'].replace('then her own figure', OWN); assert OWN in WORDS['woman']['mature']
BODY = {'bara': WORDS['man']['bara'] + ', a huge bull neck', 'musclegut': WORDS['man']['musclegut'] + ', a huge bull neck'}  # a true crocodile: the document's words and his neck
def body(p):  # only the game's own body types (docs/design/body-shares.json); an old plan with another word stops here (D-1103 point 3591)
    if len(p) > 4 and p[4].startswith(CROC) and p[3] in BODY: return BODY[p[3]]
    assert p[3] in WORDS[p[2]], f'"{p[3]}" is no body type of a {p[2]}: {p}'; return WORDS[p[2]][p[3]]
def beast(x, g, kind):  # a man is the whole animal, a woman has its ears and tail, or horns (point 2080)
    if x == 'dragonkin' and g == 'man' and kind.startswith(CROC): return f'a fully scaled anthro crocodile, a crocodile man, {kind.partition(", ")[2] or "a heavy ridged tail"}, with a true crocodile head: a long, broad, heavy snout, scaly lips that cover his teeth when his mouth is closed, bony ridges over his brows and down his neck, no horns, no ears, no hair'
    if g == 'man': return f'a scaled anthro dragonman, {kind}, with a snout, clearly visible overlapping scales of that same colour covering his face, neck, chest, belly and arms, a scaled chest' if x == 'dragonkin' else f'a furry anthro {animal(x, kind)}man, {kind}, with a snout, fur all over his face and body, a furry chest'
    if x == 'dragonkin':  # a dragon's tail, not a devil's (point 2114): heavy and scaled, no spade or hook tip
        if 'scale' not in kind: kind = re.sub(r'\b(slim|medium|thin|slender)\b ', '', re.sub(r' (with|ending in) an? ([a-z]+ )?(spade|hook|hooked|arrow)\b[a-z ]*', '', kind)); kind = re.sub(r'\bdragon tail\b', 'dragon tail, heavy at the base and covered in scales,', kind, count=1).rstrip(',')
    if x == 'dragonkin': return 'a woman with ' + (kind if 'dragon' in kind else 'dragon horns and a dragon tail, ' + kind)
    a, _, hair = kind.partition(', ')  # "tiger, orange hair": her ears and tail are said once (2026-12-23)
    return f'a woman with {a} ears and a tail, {hair}' if hair and 'hair' not in a else f'a woman with {ANIMAL[x]} ears and a tail, {kind}'
MANY = {'northerner': 'fair-skinned human', 'westerner': 'olive-skinned human', 'easterner': 'East Asian human', 'southerner': 'dark-skinned human', 'elf': 'elven', 'orc': 'orc'}
def others(r, sex):  # the people behind, by the peoples the row names; [people, kind] for the beast peoples
    how = r.get('behind')  # nobody, a few or a crowd (D-1103 point 3261); the pictures drawn before it have none and keep their words
    if how == 'nobody': return ' Nobody else is in the picture.'
    if not r['others']: return {'men': ' Anybody else near them is a man.', 'women': ' Anybody else near them is a woman.'}.get(sex, '')
    def one(o, g):
        x, k = (o, '') if isinstance(o, str) else (o + [''])[:2]
        if x not in ANIMAL: return f'{MANY[x]} {g}'
        croc = x == 'dragonkin' and CROC in k; k = ', '.join(y for y in k.split(', ') if CROC not in y); k = ' or '.join(k.rsplit(', ', 1)); pick = f' ({k})' if k else ''  # several kinds to choose from, so that no two behind are the same animal (point 2104)
        if g == 'women': return f'grown women in their thirties with {"dragon horns and tails" if x == "dragonkin" else ANIMAL[x] + " ears and tails"}, no two with the same colours'
        return f'scaled anthro dragonmen with snouts, no two the same colour{pick}' + (', and one massive, heavily muscled crocodile man without horns' if croc else '') if x == 'dragonkin' else f'furry anthro men with animal snouts and fur all over, no two the same animal{pick}'
    return {'a few': ' Behind them, small and further back, only two to five other people, of these: ', 'a crowd': ' Around them, further back, a crowd of: '}.get(how, ' Around them, further back: ') + '; '.join(' and '.join(one(o, g) for g in (sex.split(' and ') if ' and ' in sex else [sex])) for o in r['others']) + '.'
SYS = 'You are the art director of a fantasy RPG about a mercenary company, its mercs and its thralls. You choose how the pictures of its events look. A script then builds the prompt for an image model: it adds the story itself, the art style and what each people looks like.'
RULES = f'''Choose the picture of every story below. The image model reads the story too, so never describe the scene again: fill in only what the story leaves open, in a few plain words, and leave the rest to the painter.

You see the whole table at once. Vary the pictures across it: the places, the peoples and builds, the tones, the moods, the hours and the weather, the distance and the angle. Ids that differ only in the last number are the four stories of one event: give those four different people, places and views, so that they look like four different days.

- "names": a fitting name for {{A}} and {{B}} where the story has them, else {{}}.
- "place": what the place is, plainly ("a big castle kitchen").
- "people": the main one to three, each [who they are, with their name if they have one ("Mateo, the farmer", never "{{A}}"); people; "man" or "woman"; build; kind]. Peoples: {', '.join(T.RACES)}: what the story or its trigger says, else whoever fits it naturally. Cast them as "The cast" below says. Build: one of the body types under "The cast"; a story that asks for a body (strong, frail, a body type) gets it. The sexes as "who is in it" says. Everybody is a grown adult of ordinary size: never a child, never a giant. "kind" is for wolfkin, catfolk and dragonkin only, "" for everybody else: a few words, by "The cast" below: the animal and its colour for a wolfkin or catfolk man ("orange tiger", "black wolf", "German shepherd", "red fox"); the colour and the tail for a dragonkin man ("red dragon, tail with spikes along the top"), or for a crocodile "crocodile", then his scales and tail ("crocodile, dark olive scales, a pale yellow belly, a heavy ridged tail"); the animal, then only her hair, for a wolfkin or catfolk woman ("wolf, long black hair", "tiger, short orange hair", "cat, messy grey hair"); the hair, horns and tail for a dragonkin woman ("long red hair, ivory dragon horns and a thick red dragon tail covered in scales, with small spikes along the top"). For a picture with no people, [].
- "behind": how many people stand behind the main ones, by what makes sense at that place, at that moment. No share to aim for: judge every story by itself.
  - "nobody": somebody is alone or two are among themselves; a secret, a night watch, a lonely or closed place; or others there would contradict the story (nobody saw the thief).
  - "a few": two to five others who have a reason to be there: they work there, wait, pass by or lend a hand.
  - "a crowd": the moment itself is one: a feast, a fair, a market day, a match, a battle, a show, the whole company together.
  We are a mercenary company of many people: when a story is about the whole company ("our mercs", "everybody"), several people are in the picture, "a few" when some of them do it, "a crowd" when all of them do.
- "others": which one to three peoples those behind are ("dragonkin" at the Dragon Throne's court; our own company is mixed); [] when "behind" is "nobody". For the three beast peoples write [people, three or four different kinds] by the shares in "The cast", and none like a main person's: the painter picks from them, so that no two people behind are the same animal (["catfolk", "orange tiger, black panther, lion"], ["wolfkin", "grey wolf, husky, red fox"], ["dragonkin", "red, black, teal"]).
- "tone": "slice" (everyday people, an everyday moment), "middle" (attractive people in an ordinary moment) "hot" (attractive people showing skin) or "heartwarming" (people who are close or good to each other: comfort, gratitude, friendship, family, somebody taken care of, an animal loved; the picture catches the moment the player feels it). Your choice, as the story suits; use all four readily, "heartwarming" wherever that is what the story is about. A thrall's picture is never hot. Two members of one family together are never hot.
- "mood": one or two words.
- "hour": the time of day and the weather. Snow or autumn leaves only where the story or its trigger has them.
- "view": two to six words ("close on the two faces", "wide, from the wall"). Where a story speaks of dung or droppings, choose a place and view that do not show them.

The cast. You hand out the peoples over the whole table yourself. First see which stories already settle who somebody is; then give all the other places away so that the whole table comes out about like this. It is the aim for the table, never a reason to put somebody where the story makes them odd.
- The nine peoples come up about equally often, each about one in nine of all the people, among the men and among the women; only orc women about half as often as the other women. Westerners and northerners are not the default: a farmer, a guard, a merchant or a thief is as readily a wolfkin, a dragonkin or an easterner. The same for the peoples in "others": count them too, wolfkin, catfolk and dragonkin stand behind as often as orcs, elves or any humans.
- Body types, of 100 women: {', '.join(f'{b} {round(v)}' for b, v in T.SHARES['woman'].items())}. Of 100 men: {', '.join(f'{b} {round(v)}' for b, v in T.SHARES['man'].items())} (bara: huge muscles; musclegut: a Muscular man with a round belly, never huge; bear: broad, burly and solid, massive arms and legs; chubby: moderately soft and rounded; mature: in the forties or fifties, never a wolfkin or catfolk man). A crocodile man is bara, now and then musclegut. The body comes from the shares, not from the job: a cook is as readily curvy or slender.
- Catfolk men, of 100: orange tigers 20, lions 20, white tigers 13, black panthers 11, other tigers (black, golden, blue-grey) 10, snow leopards 10, house cats 8, leopards or jaguars 5, a lynx, puma or cheetah 3.
- Wolfkin men, of 100: wolves 64 (grey 23, black 13, brown 12, white 9, red 4, golden 3), dogs 27 (mostly German shepherds and huskies, then Samoyeds and Dobermans, now and then a Saint Bernard, very rarely a golden retriever, never a Rottweiler), foxes 9; very rarely a jackal.
- Dragonkin men, of 100: red 22, black 18, blue or teal 15, white 10, gold 10, green 10, grey 6, purple 4, orange 3, brown 2. Their tails: spikes or plates along the top 30, a blade or hook tip 14, a flame, crystal or ice tip 12, fins 10, a long eastern tail with a fur tuft 10, smooth 10, ridged like a crocodile's 8, a spade tip 6; mostly of medium thickness.
- Crocodiles are men only, never a woman. Of 100 dragonkin men about 6 are true crocodiles instead: no dragon, no horns, a long heavy snout, a heavy ridged tail, scales in any natural or strong colour. They are cool and dangerous men: sellswords, hunters, guards, pit fighters, sailors, strong workers; never a cook or a comic one. Build bara (huge muscles), now and then musclegut (big muscles and a round belly).
- Dragonkin women: any colour. Their tails read as a dragon's, never a devil's: always thick or heavy at the base and covered in scales, never slim or short, never a spade, arrow, hook, blade or club at the tip. Of 100: smooth scales 31, spikes along the top 19, bony plates along the top 15, a low crest along the top 11, a flame, crystal, ice or glowing tip 11, a long eastern tail with a fur tuft 11, fins 2 (only a woman of the water).
- Wolfkin and catfolk women: vary the animals and the hair in the same spirit.

Write the cast first, one short line a story: its id, then each person as people, sex and kind. Look it over as a whole against the aim and mend it where one people or animal comes too often or not at all. Then write the pictures with that cast.

After the cast, one JSON line a story, in this order, and nothing after them:
{{"id":"...","names":{{}},"place":"...","people":[["who","people","man","build","kind"]],"behind":"nobody / a few / a crowd","others":["people",["people","kind, kind, kind"]],"tone":"...","mood":"...","hour":"...","view":"..."}}

The stories:
'''
def row(e, i):
    c = (e.get('cards') or [e])[i]; return dict(id=f"{e['id']}-{i + 1}", why='. '.join(filter(None, [e.get('row') or 'our fame has grown', e.get('thing'), e.get('needs')])), v=c.get('v'), who=c.get('who') or 'our people', title=c['title'], text=c['text'])
def everything(): return [e for f in ('four', 'one', 'fame') for e in load(T.F + f + '.jsonl')]
def save(name, out): json.dump(out, open(D + name + '-in.json', 'w'), ensure_ascii=False, indent=1); print(len(out))
def pick(name, n, seed):
    R = random.Random(seed); save(name, [row(e, R.randrange(len(e.get('cards') or [e]))) for e in R.sample(everything(), n)])
def first(name, a, b):  # the rows a to b of the first run's list
    E = {e['id']: e for e in everything()}; save(name, [row(E[x['id'].rsplit('-', 1)[0]], int(x['id'].rsplit('-', 1)[1]) - 1) for x in json.load(open(D + 'first.json'))[a:b]])
def fours(name, a, b, size=25):  # the events a to b of the first run's list that have four stories, all four of each, 25 events a table -> NAME-1, NAME-2 ..
    E = {e['id']: e for e in everything() if len(e.get('cards') or []) == 4}; ids = [i for i in (x['id'].rsplit('-', 1)[0] for x in json.load(open(D + 'first.json'))) if i in E][a:b]
    for t in range(0, len(ids), size): save(f'{name}-{t // size + 1}', [row(E[i], k) for i in ids[t:t + size] for k in range(4)])
def write(name):
    E = json.load(open(D + name + '-in.json')); t0 = time.time()
    t, tok = ask(SYS, RULES.replace('The stories:\n', (open(D + name + '-note.txt').read() if os.path.exists(D + name + '-note.txt') else '') + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | who is in it: {e['who']} | {e['title']}: {e['text']}" for e in E), 'medium', 3000, writes=False); R = lines(t)
    open(D + name + '.jsonl', 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in R) + '\n'); print(len(R), 'of', len(E), tok, 'tokens', round(time.time() - t0), 's'); assert [r['id'] for r in R] == [e['id'] for e in E]
def count(name):
    R = load(D + name + '.jsonl'); P = [p for r in R for p in r['people']]; C = lambda it: dict(collections.Counter(it).most_common(20))
    print(len(R), 'pictures', len(P), 'people'); print('tone', C(r['tone'] for r in R)); [print(s, C(p[1] for p in P if p[2] == s), C(p[3] for p in P if p[2] == s)) for s in ('man', 'woman')]
    print('kinds', *(f'{x} {g}: ' + ', '.join(p[4] for p in P if p[1] == x and p[2] == g) for x in ANIMAL for g in ('man', 'woman')), sep='\n  '); print('others', C(o if isinstance(o, str) else o[0] for r in R for o in r['others']), sum(not r['others'] for r in R), 'alone', C(r.get('behind') for r in R), *(f"{x}: " + ' / '.join(o[1] for r in R for o in r['others'] if o[0] == x) for x in ANIMAL), sep='\n  '); print('mood', C(r['mood'] for r in R)); print('hour', C(next(iter(re.findall('dawn|sunrise|morning|noon|midday|afternoon|dusk|sunset|evening|night', r['hour'].lower())), '?') for r in R))
def who_is(t, names):  # "{A}, the merc Mateo" -> "the merc Mateo"; "{A}, the merc" -> "Mateo, the merc"
    m = re.search(r'\{([AB])\}[,:]? *', t)
    if not m: return t
    n = names.get(m[1], ''); rest = t.replace(m[0], '').strip(' ,'); return rest if n in rest and rest else f'{n}, {rest}'.strip(' ,')
TIED = ['no collar or chain at all', 'a rough cord round one wrist, and no collar', 'a rawhide cord collar', 'a thin hammered iron ring around the neck', 'a broad flat iron collar', 'a plain iron collar', 'iron cuffs on both wrists', 'an iron collar and iron cuffs']  # they vary, some none, some light, few heavy (D-1103 points 1704, 1893; unit-art.md "Restraints")
def thralls(r, e):  # who is a thrall: poor, worn clothes on every one, the restraint dealt by the picture's id (2026-12-30: two of two pilot pictures showed well-dressed free people)
    T = [p[0].split(',')[0] for p in r['people'] if re.search(r'\bthrall\b', p[0]) or any(n and n in p[0] and re.search(r'\{%s\} is a thrall\b|\{%s\} is an? [^;.]*\bthrall\b' % (u, u), e['why']) for u, n in r['names'].items())]; h = int(hashlib.md5(r['id'].encode()).hexdigest(), 16)
    room = ' The others behind them are thralls too, dressed as poorly.' if T and re.search("thralls'|where the thralls", r['place']) and r.get('behind') != 'nobody' else ''
    said = re.search(r'collar|shackle|manacle|chain|cuff|stock|pillory|gagged', ' '.join([e['text'], e['why']] + [p[0] for p in r['people']]))  # the story says it itself
    return ' '.join(f"{t} is a thrall, in poor, worn, patched work clothes" + ('.' if said else f", with {TIED[(h + 3 * k) % len(TIED)]}.") for k, t in enumerate(T)) + room + ' ' if T else ''
def prompts(name, pre, ids, path='prompts/{pre}-{id}.txt'):
    S = {e['id']: e for e in json.load(open(D + name + '-in.json'))}
    import buildings; [e.update(title=buildings.show(e['title']), text=buildings.show(e['text'])) for e in S.values()]  # {arena} -> Arena
    for r in load(D + name + '.jsonl'):
        if r['id'] not in ids: continue
        e = S[r['id']]; sex = {1: 'men', 2: 'women'}.get(e['v'], 'men and women'); r['people'] = [[who_is(p[0], r['names']), *p[1:]] for p in r['people']]; look = lambda p: beast(p[1], p[2], p[4]) if p[1] in ANIMAL else 'an orc %s with green skin' % p[2] if p[1] == 'orc' else AP.SEEN[p[1]].format(g=p[2])
        who = 'The people: ' + '; '.join(f'{p[0]}: {look(p)}, {body(p)}' for p in r['people']) + '. ' + thralls(r, e) + TONES[r['tone']] + PEOPLE.format(sex=sex, others=others(r, sex)) if r['people'] else 'No people in the picture.'
        open(path.format(pre=pre, id=r['id']), 'w').write('\n\n'.join([AP.FRAME, AP.text(dict(title=re.sub(r'\{([AB])\}', lambda m: r['names'].get(m[1], m[0]), e['title']), text=e['text'], names=r['names'])), f"The place: {r['place']}.", who + ' ' + AP.look(r), AP.STYLE]) + '\n')
if __name__ == '__main__':
    a = sys.argv; {'fours': lambda: fours(a[2], int(a[3]), int(a[4])), 'first': lambda: first(a[2], int(a[3]), int(a[4])), 'pick': lambda: pick(a[2], int(a[3]), int(a[4])), 'write': lambda: write(a[2]), 'count': lambda: count(a[2]), 'prompts': lambda: prompts(a[2], a[3], a[4:])}[a[1]]()
