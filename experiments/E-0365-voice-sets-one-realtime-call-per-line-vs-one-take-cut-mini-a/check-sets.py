# E-0365 the redo: checks the rewritten voice sets against writer-brief.md.
#   python3 check-sets.py [files...]   (default: sets-men.json sets-women.json thralls-men.json thralls-women.json in this folder)
import json, re, sys, os, collections
R = '/home/irvan/airaider/'
E = os.path.dirname(os.path.abspath(__file__)) + '/'
A = json.load(open(R + 'v5/src/engine/data/archetypes.json'))['archetypes']
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')
TEMPS = ['Defiant', 'Menacing', 'Shy', 'Devoted', 'Docile', 'Obsessive', 'Captured noble', 'Unruffled', 'Cheerful survivor', 'Charmer', 'Schemer',
         'Enduring', 'Resigned', 'Earnest worker', 'Serene', 'Dramatic', 'Cold', 'Fearful', 'Resentful', 'Masochistic']
want = {}
for a in A:
    for g in (['man', 'woman'] if a['gender'] == 'any' else [a['gender']]): want[f"{slug(a['name'])}--{g}"] = ('merc', g, a['name'])
for t in TEMPS:
    for g in ('man', 'woman'): want[f"thrall-{slug(t)}--{g}"] = ('thrall', g, t)
THEATRICAL = {'chuunibyou', 'chuunibyou hero', 'chuunibyou villain', 'showman', 'braggart', 'narcissist', 'kamidere', 'himedere', 'ojou-sama', 'ojousama',
              'hot-blooded', 'drama queen', 'theatrical', 'dramatic', 'Dramatic', 'Captured noble'}
MEN = {'ash', 'echo', 'cedar'}; WOM = {'coral', 'marin', 'sage'}
ACC = {'cockney': 'cockney', 'southern': 'southern', 'scottish': 'scottish', 'australian': 'australian', 'russian': 'russian', 'uk': 'british|english',
       'posh-uk': 'posh|aristocratic british|upper-class british'}
WORDY = {'slow': 'slow', 'raspy': 'rasp', 'smoker': 'smok', 'very-deep': 'very deep', 'very-light': 'very light', 'giggly': 'giggl', 'sultry': 'sultry',
         'sleepy': 'sleep|drows', 'deadpan': 'deadpan|monoton|flat', 'nervous': 'nervous|jitter|anxious', 'haughty': 'haught|superior|disdain', 'sweet': 'sweet'}
STY = set(ACC) | set(WORDY)
BAN = (r"\b(kid|kids|kiddo|child|children|childlike|teen|teenage|loli|little girl|little boy|schoolgirl|schoolboy|underage|young|old|elderly|aged|hoarse|scream|screams"
       r"|screaming|irish|new york|french|italian|german|texan|booming|reedy|bright|husky|nasal|smoky|breathy|whisper|whispers|whispering|whispered|quiet|quietly|hush"
       r"|hushed|mumble|mumbled|mumbling|fast|rapid|rapid-fire|auctioneer|double speed|long pause|deep voice|light voice)\b")
ORD = r'\b(stay|careful|keep up|behind me|follow|formation|move out|watch out|stick close|hurry|on me|eyes open|heads up|go go)\b'
RACE = r'\b(orc|orcs|elf|elves|elven|human|cat|catkin|wolf|wolfkin|dragon|dragonkin|kin|fur|furry|tail|tails|ears|scales)\b'
words = lambda t: len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'~-]*", t))
SOUNDS = ['base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
files = sys.argv[1:] or [E + f for f in ('sets-men.json', 'sets-women.json', 'thralls-men.json', 'thralls-women.json') if os.path.exists(E + f)]
probs = collections.defaultdict(list); seen = set(); voices = collections.Counter(); lens = collections.Counter(); acc = collections.Counter()
for f in files:
    for s in json.load(open(f)):
        i = s.get('id', '?'); P = probs[i]
        if i in seen: P.append('dup id')
        seen.add(i)
        if i not in want: P.append('id is not an archetype or temperament pair'); continue
        kind, g, name = want[i]
        v = s.get('voice'); voices[(kind, g, v)] += 1
        if v not in (MEN if g == 'man' else WOM): P.append(f'voice {v} for a {g}')
        d = s.get('direction', '')
        if 'adult' not in d.lower(): P.append('no "adult" in direction')
        if not 15 <= words(d) <= 35: P.append(f'direction {words(d)} words')
        if kind == 'thrall' and s.get('temperament') != name: P.append(f'temperament {s.get("temperament")!r}')
        keys = ['job', 'thanks'] if kind == 'thrall' else ['job', 'quest', 'thanks']
        if kind == 'thrall' and 'quest' in s: P.append('thrall set has quest')
        for k in keys:
            L = s.get(k, [])
            if len(L) != 2: P.append(f'{k} has {len(L)}')
            if len(set(L)) < len(L): P.append(f'{k} lines repeat')
            for t in L:
                n = words(t); lens[min(n, 5)] += 1
                cap = 4 if name in THEATRICAL else 3
                if not 1 <= n <= cap: P.append(f'{k} {n} words: {t!r}')
                if k in ('job', 'quest') and re.search(ORD, t, re.I): P.append(f'order? {k} {t!r}')
        so = s.get('sounds', {})
        if list(so) != SOUNDS: P.append(f'sound keys {list(so)}')
        for k, t in so.items():
            if not re.search(r'[A-Za-z]', t): P.append(f'sound {k} is bare punctuation {t!r}')
            if t.lstrip().startswith('.'): P.append(f'sound {k} starts with a pause {t!r}')
            if words(t) > 3 or len(t) > 14: P.append(f'sound {k} long {t!r}')
        c = s.get('cues', [])
        if len(c) != 2 * len(keys) + 6: P.append(f'{len(c)} cues, want {2 * len(keys) + 6}')
        for x in c:
            if not 4 <= words(x) <= 18: P.append(f'cue {words(x)} words: {x!r}')
        st = s.get('style', [])
        for t in st:
            if t not in STY: P.append(f'style {t}')
            if t == 'smoker' and g == 'woman': P.append('smoker on a woman')
            rx = ACC.get(t) or WORDY.get(t)
            if rx and not re.search(rx, d, re.I): P.append(f'{t} tagged but not in direction')
        if sum(t in ACC for t in st) > 1: P.append(f'two accents {st}')
        if 'very-deep' in st and 'very-light' in st: P.append('deep and light')
        for t in st:
            if t in ACC: acc[t] += 1
        for t, rx in ACC.items():
            if t not in st and re.search(rx, d, re.I) and not (t == 'uk' and 'posh-uk' in st): P.append(f'direction says {t} but no tag')
        blob = ' '.join([d] + c + sum((s.get(k, []) for k in keys), []))
        for m in set(re.findall(BAN, blob, re.I)): P.append(f'avoid word {m!r}')
        for m in set(re.findall(RACE, blob, re.I)): P.append(f'race word {m!r}')
kinds = {k for k in (want[i][0] for i in seen if i in want)}
gs = {want[i][1] for i in seen if i in want}
missing = sorted(i for i, (k, g, _) in want.items() if k in kinds and g in gs and i not in seen)
print('sets', len(seen), 'missing', missing)
print('voices', {f'{k} {g} {v}': n for (k, g, v), n in sorted(voices.items())})
print('accents', dict(acc))
tot = sum(lens.values())
print('line words', dict(sorted(lens.items())), f'1-2 words: {100 * (lens[1] + lens[2]) / max(1, tot):.0f}% (want >= 75%)')
n = 0
for i, P in probs.items():
    if P: n += 1; print(i, '|', ' ; '.join(P))
print('sets with notes', n)
