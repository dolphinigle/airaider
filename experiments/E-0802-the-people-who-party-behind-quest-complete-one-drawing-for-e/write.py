"""write.py: one Opus writer, one conversation, nine turns (a people a turn): party.json, a row for each (people, gender, style) in the cast.
Row: id, people, gender, style, archetype, concept (code: who it is), artConcept (the writer's sentence). Goes on where it stopped (raw/turns)."""
import json, os, pathlib, re, subprocess, sys, uuid, collections
here = pathlib.Path(__file__).resolve().parent; root = here.parent.parent; raw = here / 'raw/turns'; raw.mkdir(parents=True, exist_ok=True)
looks = [json.loads(l) for l in open(root / 'v6/content/units/looks.jsonl')]
ORDER = ['orc', 'elf', 'dragonkin', 'wolfkin', 'catfolk', 'northerner', 'westerner', 'easterner', 'southerner']
have = collections.defaultdict(set)
for l in looks: have[l['people']].add((l['gender'], l.get('skill') or l['style']))
arch = json.load(open(root / 'v6/content/units/archetypes.json')); text = (root / 'docs/design/archetypes.md').read_text(); who = {}
for a in arch:
    key = a['key'].replace('-', '.')
    m = re.search(rf"^### {key}(?: [^\n]*)?\n(.*?)(?=^### |^## |\Z)", text, re.M | re.S)
    if m and (w := re.search(r'\*\*Who(?:, h\w+|, \w+)?:\*\* *(.*)', m[1])): who[a['key']] = w[1].strip()
SEX = {a['key']: a['genders'] for a in arch}; lost = [k for k in SEX if k not in who]; print('archetypes', len(who), 'without an entry', lost)
art = (root / 'docs/design/unit-art.md').read_text(); rules = art[art.index('### Races (D-0818'):art.index('### Bodies (D-1211')]; kit = art[art.index('### Kit'):art.index('### Work: the trade')]
sys.path.insert(0, str(next(here.parent.glob('E-0791*')))); import party as old
FIRST = f'''You plan pictures for a finished medieval fantasy mercenary company game. When the player's squad finishes a quest, a banner says "Quest Complete" and a few mercenaries of the company party behind it. They are colour woodcuts cut out of paper, each seen from the front, from the head down to the thighs, and each only a hand high on the screen. There will be one drawing for every people, gender and top skill, so that a squad with a male wolfkin archer sees a partying male wolfkin archer.

You write the table: for each row one person, in one sentence of 20 to 35 words that an illustrator draws from. You write one people at a time, and you see everything you wrote before, so that no two of the whole table look or party alike.

What makes a good row:
- It is a party. Everybody has a good time in their own way: loud or quiet, drunk, dancing, eating, singing, showing off, hugging something, being teased. One clear thing each does, big enough to read at a hand's height.
- The skill is seen at once, by the weapon, tool or magic in their hands or on them, and it is part of the fun: a smith beats time on a shield with his hammer, a crossbow shoots a cork, a frost mage freezes the beer in his mug. Nobody fights, nobody is hurt.
- The archetype gives the way they party. Choose one for each row that suits the person, from the list below. Its name never stands in the sentence; its temper is seen in the face and the doing. Spread them over the whole table, each about five times in all, and never twice in one turn for the same gender.
- The person: an adult, attractive, with skin, fur or scales, hair, and one or two pieces of clothing named with a colour. Hot and safe for work: bare chests, low necklines and revealing clothes are welcome on many of them, each in their own way.
- Say what the thing is and let the painter do the rest: no positions on the page, no light, no background, no story, no reasons. Plain words.
- The whole person and the thing make one compact figure. A long weapon or pole is carried close, over the shoulder or hugged. An animal is a grown one and stays close to the person. Magic is a small solid shape close to the hands.
- Colours are ochre, brick red, blue, green, brown, black, grey, white, cream and gold. Skip pink, purple and violet: the pictures are cut out by that colour.
- No writing, no children, no young animals, no signs of a real religion.

The skills: a key with a slash is a fighting style, the others are work skills (alchemy, animal-handling, artistry, athletics, cooking, crafting, doctor, intimidation, leadership, lore, mining, nature, negotiation, roguery, smithing, survival, tailoring). melee/beast-form is a person halfway changed into a beast who still shows their own people and face; melee/natural-weapons fights with claws, fangs, horns or tail; spirit/draconic has the spirit of a dragon with them. What the styles hold:
{kit}

How each people looks (from the game's own art rules; the shares are a guide):
{rules}

The archetypes, and for whom each is:
''' + '\n'.join(f"- {k} ({' or '.join(SEX[k])}): {who.get(k, '')}" for k in SEX) + '\n\nSamples that were liked (they had no skill yet; yours are new people):\n' + '\n'.join('- ' + w for k, w in old.WHO[6:]) + '\n'
ASK = '''Now the {p} people: {n} rows. Answer with these rows only, one line each, in this order, nothing else:
key | archetype | the sentence

The sentence begins with the person ("A broad clay-brown orc man ..."), and names the people and gender in it.
{used}
The keys:
{keys}'''
def rows_of(p): return [f'{p}-{g}/{s}' for g in ('man', 'woman') for s in sorted(x for y, x in have[p] if y == g)]
def call(prompt, sid, first):
    env = {**os.environ, 'FORCE_PROMPT_CACHING_5M': '1'}
    c = ['nice', '-n', '19', 'claude', '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', 'You write tables of picture ideas for an illustrator. Plain, warm, concrete English.', '--output-format', 'json', '--tools', '', '--setting-sources', '', '--strict-mcp-config', *(['--session-id', sid] if first else ['--resume', sid])]
    cwd = pathlib.Path('/mnt/work/airaider/airaider-data/party-writer'); cwd.mkdir(exist_ok=True)
    r = subprocess.run(c, input=prompt, capture_output=True, text=True, cwd=cwd, env=env)
    try: j = json.loads(r.stdout)
    except ValueError: sys.exit(f'no answer: {r.stdout[-400:]} {r.stderr[-400:]}')
    if j.get('is_error'): sys.exit(str(j)[:600])
    print('  cost so far', round(j['total_cost_usd'], 2), flush=True); return j['result']
def read(t, want):
    out = {}
    for l in t.splitlines():
        b = [x.strip() for x in l.strip('`- ').split('|', 2)]
        if len(b) == 3 and b[0] in want: out[b[0]] = (b[1], b[2])
    return out
def wrong(k, a, s):
    g = k.split('/')[0].rsplit('-', 1)[1]; n = len(s.split()); w = []
    if a not in SEX or g not in SEX[a]: w.append(f'{a} is not an archetype for a {g}')
    if not 15 <= n <= 42: w.append(f'{n} words')
    if b := re.findall(r'\b(pink|purple|violet|magenta|lilac|lavender|mauve|plum|child\w*|kids?|kitten\w*|pupp\w+|cubs?|baby|babies|toddler\w*|boys?|girls?|teen\w*)\b', s, re.I): w.append('says ' + ', '.join(b))
    return w
if __name__ == '__main__':
    st = raw / 'session.txt'; sid = st.read_text() if st.exists() else str(uuid.uuid4()); first = not st.exists(); allrows = {}
    for p in ORDER:
        f = raw / f'{p}.json'; want = rows_of(p)
        if not f.exists():
            c = collections.Counter(a for a, _ in allrows.values()); rest = [k for k in SEX if c[k] == 0]; many = [k for k, v in c.items() if v >= 6]
            used = '' if not c else f"Not used yet, take many of them where they suit: {', '.join(rest) or 'none'}.\nUsed enough already: {', '.join(many) or 'none'}.\n"
            print(p, len(want), flush=True); got = read(call((FIRST if first else '') + ASK.format(p=p, n=len(want), keys='\n'.join(want), used=used), sid, first), want)
            if first: st.write_text(sid); first = False
            for _ in range(3):
                bad = {k: ['missing'] if k not in got else wrong(k, *got[k]) for k in want}; bad = {k: v for k, v in bad.items() if v}
                if not bad: break
                print('  again', len(bad), list(bad.items())[:5], flush=True)
                got |= read(call('Write these rows again, same form, only these:\n' + '\n'.join(f"{k}: {'; '.join(v)}" for k, v in bad.items()), sid, False), want)
            f.write_text(json.dumps(got, indent=1, ensure_ascii=False))
        allrows |= {k: tuple(v) for k, v in json.load(open(f)).items()}
    T = [dict(id=k, people=k.split('/')[0].rsplit('-', 1)[0], gender=k.split('/')[0].rsplit('-', 1)[1], style=k.split('/', 1)[1], archetype=a, concept=f"{k.split('/')[0].replace('-', ' ')}, {k.split('/', 1)[1]}, {a}, at the victory party", artConcept=s) for k, (a, s) in allrows.items()]
    (here / 'party.json').write_text('[\n' + ',\n'.join(json.dumps(t, ensure_ascii=False) for t in T) + '\n]\n'); c = collections.Counter(t['archetype'] for t in T)
    print('DONE rows', len(T), 'of', sum(len(rows_of(p)) for p in ORDER), 'archetypes used', len(c), 'most', c.most_common(5), 'never', [k for k in SEX if k not in c])
