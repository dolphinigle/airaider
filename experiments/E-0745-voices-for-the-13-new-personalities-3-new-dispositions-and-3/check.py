# E-0745: checks the 36 new voice sets (text only). E-0365's check-sets.py and E-0494's check-thralls.py in one, every rule kept, with these changes:
#   - reads this working folder, never the old /home/irvan/airaider path;
#   - the names come from docs/design/archetypes.md (the new ones are not in v5's archetypes.json), and WANT lists the 36 sets of this task;
#   - a merc set's cues are held to the thrall rules on soft delivery too, and every direction and cue to the refusal words;
#   - PARTNER: a line (job, quest, thanks) that already stands in the same set's partner of the other gender is flagged, here or in E-0365's files
#     (nice guy, ice queen and cool guy have theirs there); capitals and punctuation do not count;
#   - an id that is already recorded in E-0365, a sound that holds a real word, and the archetypes doc's six example lines copied whole are flagged.
#   python3 check.py [files...]   (default: the four files in this folder)
import json, re, sys, os, glob, collections
E = os.path.dirname(os.path.abspath(__file__)) + '/'
R = os.path.normpath(E + '../..') + '/'
E365 = glob.glob(R + 'experiments/E-0365-*/')[0]
FILES = ('sets-men.json', 'sets-women.json', 'thralls-men.json', 'thralls-women.json')
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')
norm = lambda t: re.sub(r'[^a-z0-9]+', ' ', t.lower()).strip()
DOC = {}  # name in the core document -> its entry; "nice guy/girl" stands under both of its names
for b in re.split(r'\n(?=##+ )', open(R + 'docs/design/archetypes.md').read()):
    m = re.match(r'### (.+)', b)
    if m:
        n = re.sub(r'\s*\(.*\)$', '', m.group(1)).strip(); DOC[n] = b
        if n in ('nice guy/girl', 'cool guy/girl', 'ice queen/king'): DOC[n.split('/')[0]] = b
BOTH = ['country soul', 'beast friend', 'reformed villain', 'chatterbox', 'hothead', 'envious one', 'soft-hearted sellsword', 'outsider', 'empty one',
        'ancient one', 'crybaby', 'bard', 'berserker']
PAIRS = [('merc', g, n) for n in BOTH for g in ('man', 'woman')] + [('merc', 'woman', 'bimbo'), ('merc', 'woman', 'nice guy'), ('merc', 'man', 'ice queen'),
         ('merc', 'woman', 'cool guy')] + [('thrall', g, n) for n in ('Oathbound', 'Repentant', 'Seasoned') for g in ('man', 'woman')]
want = {('thrall-' if k == 'thrall' else '') + f'{slug(n)}--{g}': (k, g, n) for k, g, n in PAIRS}
assert len(want) == 36 and all(n in DOC for _, _, n in want.values()), 'a name is not in docs/design/archetypes.md'
THEATRICAL = {'Dramatic', 'Captured noble'}  # four words: none of the new ones
MEN = {'ash', 'echo', 'cedar'}; WOM = {'coral', 'marin', 'sage'}
ACC = {'cockney': 'cockney', 'southern': 'southern', 'scottish': 'scottish', 'australian': 'australian', 'russian': 'russian', 'uk': 'british|english',
       'posh-uk': 'posh|aristocratic british|upper-class british'}
WORDY = {'deep-warm': r'deep,? (and )?warm|warm,? (and )?deep', 'raspy': 'rasp', 'smoker': 'smok', 'very-deep': 'very deep', 'very-light': 'very light', 'giggly': 'giggl', 'sultry': 'sultry',
         'sleepy': 'sleep|drows', 'deadpan': 'deadpan|monoton|flat', 'nervous': 'nervous|jitter|anxious', 'haughty': 'haught|superior|disdain', 'sweet': 'sweet'}
STY = set(ACC) | set(WORDY)
BAN = (r"\b(kid|kids|kiddo|child|children|childlike|teen|teenage|loli|little girl|little boy|schoolgirl|schoolboy|underage|young|old|elderly|aged|hoarse|scream|screams"
       r"|screaming|irish|new york|french|italian|german|texan|booming|reedy|bright|husky|nasal|smoky|breathy|whisper|whispers|whispering|whispered|quiet|quietly|hush"
       r"|hushed|mumble|mumbled|mumbling|fast|rapid|rapid-fire|auctioneer|double speed|long pause|slow|slowly|slower)\b|(?<!very )\blight voice\b")
ORD = r'\b(stay|careful|keep up|behind me|follow|formation|move out|watch out|stick close|hurry|on me|eyes open|heads up|go go)\b'
RACE = r'\b(orc|orcs|elf|elves|elven|human|cat|catkin|wolf|wolfkin|dragon|dragonkin|kin|fur|furry|tail|tails|ears|scales)\b'
ADDRESS = r"\b(mistress|my lord|my lady|milord|milady|sir|ma'am|madam|captain|commander|boss|guv|chief)\b"
FIGURATIVE = r'\b(bites?|biting|bit me|stings? (?:me|you)|howls? at|whispers? to me|screams? at|sings? to me|groans? at|creaks? at)\b'
DEMAND = r"\b(unchain|untie|unlock|let me go|let me out|free me|set me free|release me|freedom|owe you|a deal|deal\?|pay me|my cut|my wage)\b"
ORDER_LEADER = r"^(\.\.\.)?(lead(?! on)|back off|don't push|don't touch|hands off|leave me|get lost|move)\b"
REFUSAL = r'\b(violence|violent|blood|bloody|gore|kill|killing|murder|torture|whip|whipped|gag|gagged|bound|tied|slave|slavery|naked|sexy|sexual)\b'
REAL = r"\b(what|well|no|yes|aye|okay|the|my|me|you|i|it|come|go|help|please|sorry|thanks)\b"
words = lambda t: len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'~-]*", t))
SOUNDS = ['base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
KEYS = ['job', 'quest', 'thanks']
quips = lambda s: [t for k in KEYS for t in s.get(k, [])]
swap = lambda i: i[:-7] + '--man' if i.endswith('--woman') else i[:-5] + '--woman'
old = {s['id']: s for f in FILES for s in json.load(open(E365 + f))}
files = sys.argv[1:] or [E + f for f in FILES]
new = [s for f in files for s in json.load(open(f))]
byid = {**old, **{s.get('id', '?'): s for s in new}}
probs = collections.defaultdict(list); seen = set(); voices = collections.Counter(); lens = collections.Counter(); acc = collections.Counter(); clips = accented = 0
for s in new:
    i = s.get('id', '?'); P = probs[i]
    if i in seen: P.append('dup id')
    seen.add(i)
    if i in old: P.append('already a set in E-0365')
    if i not in want: P.append('id is not one of the 36'); continue
    kind, g, name = want[i]
    v = s.get('voice'); voices[(kind, g, v)] += 1
    if v not in (MEN if g == 'man' else WOM): P.append(f'voice {v} for a {g}')
    d = s.get('direction', '')
    if 'adult' not in d.lower(): P.append('no "adult" in direction')
    if not 15 <= words(d) <= 35: P.append(f'direction {words(d)} words')
    if kind == 'thrall' and s.get('temperament') != name: P.append(f'temperament {s.get("temperament")!r}')
    for k in KEYS:
        L = s.get(k, [])
        if len(L) != 2: P.append(f'{k} has {len(L)}')
        for t in L:
            n = words(t); lens[min(n, 5)] += 1
            if not 1 <= n <= (4 if name in THEATRICAL else 3): P.append(f'{k} {n} words: {t!r}')
            if k in ('job', 'quest') and re.search(ORD, t, re.I): P.append(f'order? {k} {t!r}')
            if '*' in t: P.append(f'stage direction in a line {t!r}')
            for m in set(re.findall(ADDRESS, t, re.I)): P.append(f'a title {m!r} in {t!r}')
            for m in set(re.findall(FIGURATIVE, t, re.I)): P.append(f'figurative {m!r} in {t!r}')
            if kind == 'thrall':
                for m in set(re.findall(DEMAND, t, re.I)): P.append(f'not a thrall: freedom or a bargain {m!r} in {t!r}')
                if re.search(ORDER_LEADER, t, re.I): P.append(f'not a thrall: an order to the leader {t!r}')
    mine = [norm(t) for t in quips(s)]
    if len(set(mine)) < 6: P.append('lines repeat within the set')
    partner = byid.get(swap(i))
    if not partner and name != 'bimbo': P.append(f'no partner {swap(i)}')
    if partner:
        for t in quips(s):
            if norm(t) in {norm(u) for u in quips(partner)}: P.append(f'PARTNER has the same line {t!r}')
    examples = {norm(x) for x in re.findall(r'^- [^:\n]+: "(.+)"$', DOC[name], re.M)}
    for t in quips(s):
        if norm(t) in examples: P.append(f'an example line of the core document {t!r}')
    so = s.get('sounds', {})
    if list(so) != SOUNDS: P.append(f'sound keys {list(so)}')
    for k, t in so.items():
        if not re.search(r'[A-Za-z]', t): P.append(f'sound {k} is bare punctuation {t!r}')
        if t.lstrip().startswith('.'): P.append(f'sound {k} starts with a pause {t!r}')
        if words(t) > 3 or len(t) > 14: P.append(f'sound {k} long {t!r}')
        if re.search(REAL, t, re.I): P.append(f'sound {k} holds a word {t!r}')
    c = s.get('cues', []); clips += len(quips(s)) + len(so)
    if len(c) != 12: P.append(f'{len(c)} cues, want 12')
    for x in c:
        if not 4 <= words(x) <= 18: P.append(f'cue {words(x)} words: {x!r}')
        if re.search(r"\bsoft(?! smile)|\bsoftly\b|barely there", x, re.I): P.append(f'cue asks for soft delivery (heard as quiet): {x!r}')
    st = s.get('style', [])
    for t in st:
        if t not in STY: P.append(f'style {t}')
        if t == 'smoker' and g == 'woman': P.append('smoker on a woman')
        rx = ACC.get(t) or WORDY.get(t)
        if rx and not re.search(rx, d, re.I): P.append(f'{t} tagged but not in direction')
        if t in ACC: acc[t] += 1
    accented += any(t in ACC for t in st)
    if sum(t in ACC for t in st) > 1: P.append(f'two accents {st}')
    if 'very-deep' in st and 'very-light' in st: P.append('deep and light')
    for t, rx in ACC.items():
        if t not in st and re.search(rx, d, re.I) and not (t == 'uk' and 'posh-uk' in st): P.append(f'direction says {t} but no tag')
    blob = ' '.join([d] + c + quips(s))
    for m in set(re.findall(BAN, blob, re.I)): P.append(f'avoid word {m!r}')
    for m in set(re.findall(RACE, blob, re.I)): P.append(f'race word {m!r}')
    for m in set(re.findall(REFUSAL, ' '.join([d] + c), re.I)): P.append(f'refusal risk {m!r}')
print('sets', len(seen), 'clips', clips, 'missing', sorted(i for i in want if i not in seen))
print('voices', {f'{k} {g} {v}': n for (k, g, v), n in sorted(voices.items())})
print('accents', dict(acc), f'{accented} of {len(seen)} sets')
tot = sum(lens.values())
print('line words', dict(sorted(lens.items())), f'1-2 words: {100 * (lens[1] + lens[2]) / max(1, tot):.0f}% (want >= 75%)')
if lens[1] + lens[2] < 0.75 * tot: probs['ALL SETS'].append('fewer than three lines in four are 1 or 2 words')
n = 0
for i, P in probs.items():
    if P: n += 1; print(i, '|', ' ; '.join(P))
print('sets with notes', n)
