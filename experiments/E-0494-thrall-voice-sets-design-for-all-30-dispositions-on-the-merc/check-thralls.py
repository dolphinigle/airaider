# E-0494: checks thrall voice sets. E-0365's check-sets.py, every rule kept, with these changes:
#   - the folder's own root (check-sets.py read the old /home/irvan/airaider/v5 path), so it runs in any working folder;
#   - the dispositions read from the engine (archetypes.ts: each archetype's temperament + CAPTIVITY_DISPOSITIONS; 30 since D-1103 point 1383),
#     and GAGGED from the same file, never a hard-coded list;
#   - gagged sets (GAGGED): EVERY item, the six lines too, is a muffle: letters m n h f p g r only, no vowel (a word would be speech),
#     and every cue begins "lips shut";
#   - "master" is allowed (the designer, 2026-12-11, verbatim: "i think master is fine then. master still kinda work for mistress"); a title
#     that names one leader's gender or rank is flagged: "mistress", the SOP's ADDRESS list (tools/pools.mts: sir, ma'am, captain, boss...),
#     guv and chief (the clips are recorded once and shared by every company);
#   - a thrall knows it is a thrall (the designer, 2026-12-11, verbatim: "\"unchain me\" should not be there. the dialgoues should be such that
#     the thralls knows theyre thralls"): a line demanding or bargaining for freedom (unchain, untie, let me go, free me, freedom, owe you,
#     a deal), ordering the leader ("Lead.", "Don't push.", "Don't touch me."), or a hired merc's employee talk (guv, chief, boss) is flagged;
#   - the SOP's FIGURATIVE words (tools/pools.mts: "bites" and the like) in a line;
#   - refusal-trip words in a direction or cue (E-0365: "thrilled by violence" with a gore word was refused twice): Claude's list.
#   python3 check-thralls.py [files...]   (default: E-0365's thralls-men.json and thralls-women.json, all 60 sets since E-0494's pass)
import json, re, sys, os, glob, collections
E = os.path.dirname(os.path.abspath(__file__)) + '/'
R = os.path.normpath(E + '../..') + '/'
A = json.load(open(R + 'v5/src/engine/data/archetypes.json'))['archetypes']
ts = open(R + 'v5/src/engine/roster/archetypes.ts').read()
cap_block = re.search(r'CAPTIVITY_DISPOSITIONS[^=]*=\s*\{(.*?)\n\};', ts, re.S).group(1)
CAPTIVITY = re.findall(r"^\s*'?([A-Z][A-Za-z ]+?)'?:\s*'", cap_block, re.M)
GAGGED = set(re.findall(r"'([^']+)'", re.search(r'GAGGED[^=]*=\s*new Set\(\[(.*?)\]\)', ts, re.S).group(1)))
TEMPS = sorted({a['temperament'] for a in A} | set(CAPTIVITY))
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')
want = {f'thrall-{slug(t)}--{g}': ('thrall', g, t) for t in TEMPS for g in ('man', 'woman')}
THEATRICAL = {'Dramatic', 'Captured noble'}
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
MUFFLE = r"^[MmNnHhFfPpGgRr~?!.,\- ]+$"
words = lambda t: len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'~-]*", t))
SOUNDS = ['base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
E365 = glob.glob(R + 'experiments/E-0365-*/')[0]
files = sys.argv[1:] or [E365 + 'thralls-men.json', E365 + 'thralls-women.json']
probs = collections.defaultdict(list); seen = set(); voices = collections.Counter(); lens = collections.Counter(); acc = collections.Counter()
for f in files:
    for s in json.load(open(f)):
        i = s.get('id', '?'); P = probs[i]
        if i in seen: P.append('dup id')
        seen.add(i)
        if i not in want: P.append('id is not a disposition pair'); continue
        kind, g, name = want[i]; gag = name in GAGGED
        v = s.get('voice'); voices[(g, v)] += 1
        if v not in (MEN if g == 'man' else WOM): P.append(f'voice {v} for a {g}')
        d = s.get('direction', '')
        if 'adult' not in d.lower(): P.append('no "adult" in direction')
        if not 15 <= words(d) <= 35: P.append(f'direction {words(d)} words')
        if s.get('temperament') != name: P.append(f'temperament {s.get("temperament")!r}')
        if gag and not re.search(r'lips (pressed |sealed )?shut|mouth (closed|shut)', d): P.append('gagged: the direction never says the mouth stays shut')
        lines = []
        for k in ['job', 'quest', 'thanks']:
            L = s.get(k, []); lines += L
            if len(L) != 2: P.append(f'{k} has {len(L)}')
            if len(set(L)) < len(L): P.append(f'{k} lines repeat')
            for t in L:
                n = words(t); lens[min(n, 5)] += 1
                if not 1 <= n <= (4 if name in THEATRICAL else 3): P.append(f'{k} {n} words: {t!r}')
                if k in ('job', 'quest') and re.search(ORD, t, re.I): P.append(f'order? {k} {t!r}')
                for m in set(re.findall(ADDRESS, t, re.I)): P.append(f'not a thrall: a title or employee talk {m!r} in {t!r}')
                for m in set(re.findall(FIGURATIVE, t, re.I)): P.append(f'figurative {m!r} in {t!r}')
                for m in set(re.findall(DEMAND, t, re.I)): P.append(f'not a thrall: freedom or a bargain {m!r} in {t!r}')
                if re.search(ORDER_LEADER, t, re.I): P.append(f'not a thrall: an order to the leader {t!r}')
        so = s.get('sounds', {})
        if list(so) != SOUNDS: P.append(f'sound keys {list(so)}')
        for k, t in so.items():
            if not re.search(r'[A-Za-z]', t): P.append(f'sound {k} is bare punctuation {t!r}')
            if t.lstrip().startswith('.'): P.append(f'sound {k} starts with a pause {t!r}')
            if words(t) > 3 or len(t) > 14: P.append(f'sound {k} long {t!r}')
        if gag:
            for t in lines + list(so.values()):
                if not re.match(MUFFLE, t): P.append(f'gagged: {t!r} is not a muffle')
        c = s.get('cues', [])
        if len(c) != 12: P.append(f'{len(c)} cues, want 12')
        for x in c:
            if not 4 <= words(x) <= 18: P.append(f'cue {words(x)} words: {x!r}')
            if re.search(r"\bsoft(?! smile)|\bsoftly\b|barely there", x, re.I): P.append(f'cue asks for soft delivery (heard as quiet): {x!r}')
            if gag and not x.startswith('lips shut'): P.append(f'gagged cue without "lips shut": {x!r}')
        st = s.get('style', [])
        for t in st:
            if t not in STY: P.append(f'style {t}')
            if t == 'smoker' and g == 'woman': P.append('smoker on a woman')
            rx = ACC.get(t) or WORDY.get(t)
            if rx and not re.search(rx, d, re.I): P.append(f'{t} tagged but not in direction')
            if t in ACC: acc[t] += 1
        if sum(t in ACC for t in st) > 1: P.append(f'two accents {st}')
        for t, rx in ACC.items():
            if t not in st and re.search(rx, d, re.I) and not (t == 'uk' and 'posh-uk' in st): P.append(f'direction says {t} but no tag')
        blob = ' '.join([d] + c + lines)
        for m in set(re.findall(BAN, blob, re.I)): P.append(f'avoid word {m!r}')
        for m in set(re.findall(RACE, blob, re.I)): P.append(f'race word {m!r}')
        for m in set(re.findall(REFUSAL, ' '.join([d] + c), re.I)): P.append(f'refusal risk {m!r}')
missing = sorted(i for i in want if i not in seen)
print('dispositions', len(TEMPS), '(captivity', len(CAPTIVITY), ', gagged', sorted(GAGGED), ')')
print('sets', len(seen), 'missing', missing)
print('voices', {f'{g} {v}': n for (g, v), n in sorted(voices.items())})
print('accents', dict(acc))
tot = sum(lens.values())
print('line words', dict(sorted(lens.items())), f'1-2 words: {100 * (lens[1] + lens[2]) / max(1, tot):.0f}% (want >= 75%)')
n = 0
for i, P in probs.items():
    if P: n += 1; print(i, '|', ' ; '.join(P))
print('sets with notes', n)
