"""The envoys' talk on the Embassy's faction page: 100 lines a faction and step of favour (D-1103 point 3865). One Opus writer a faction, a step at a time, that sees all its own lines.
python3 embassy.py prompt VOICE | write [--n 100] [--steps a,b] [--out DIR] [voice ..] (resumes) | read [voice ..] (then write again fills the gaps) | sample N [seed] [--out DIR]"""
import json, os, re, sys, time, random, collections
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]; sys.argv = ['x', 'prompt', 'jarldom']
sys.path.insert(0, H + '/../' + next(d for d in os.listdir(H + '/..') if d.startswith('E-0725'))); import openings as o
def opt(k, d):
    if k not in A: return d
    i = A.index(k); x = A[i + 1]; del A[i:i + 2]; return x
N = int(opt('--n', 100)); OUT = H + '/raw/' + opt('--out', 'lines') + '/'; ONLY = opt('--steps', ''); os.makedirs(OUT, exist_ok=True)
STEPS = [  # favour, what the envoy's people think of the company there
 ('-10', 'Hostile', 'The company has wronged them badly or let them down again and again. They are close to sending raiders. The envoy still comes, because that is the duty, and does not hide what they think.'),
 ('-1', 'Cold', 'The company has let them down, and they have not forgotten. No work is offered. It can still be put right.'),
 ('0', 'Neutral', 'They hardly know the company. Nobody owes anybody anything. The envoy is new here, looks around, and does not know what to make of the place yet.'),
 ('10', 'first step', 'They have noticed the company and bring it work now. Polite or businesslike, no more: it still has everything to prove.'),
 ('20', 'second step', 'The company has done what it said it would, more than once. They trust it with work, and some at home think of joining it. The envoy is at ease here.'),
 ('40', 'third step', 'They like the company. It is spoken of at home, and small gifts come. The envoy looks forward to these visits.'),
 ('80', 'fourth step', 'A tried partner. They tell the company things that they do not tell others, and send good people.'),
 ('160', 'fifth step', 'One of the few outsiders they count on. Their ruler asks after the company. The envoy speaks as openly as this person ever would.'),
 ('320', 'sixth step', 'Their closest friends outside their own borders. What hurts the company hurts them. The envoy would take its side at home.'),
 ('640', 'seventh step', 'Honoured among them as almost no outsider has ever been. Their ruler speaks of the company with pride.'),
 ('1000', 'last step', 'The highest place an outsider has ever had: they are counted as their own people. The envoy is at home here.')]
OWN = dict(o.OWN); OWN.pop('kingdom')
OWN['throne'] = OWN['throne'].replace('The help is never thanked, welcomed or asked to please.', 'The help is never thanked, welcomed or asked to please. It never turns warm: as favour rises, the envoy finds the company less tiresome than everybody else, then worth a moment, then the only one whose work need not be checked, and says so as if it were a great concession.')
OWN['isles'] = 'A pirate captain\'s talk: "ye", "me", "be", "aye".'; OWN['horde'] = 'Simple words and bad grammar, but clear at once.'
SPAN = {v: (2, 16) for v in o.V} | {'throne': (1, 9), 'woods': (10, 22)}; AIM = {v: '5 to 11' for v in o.V} | {'throne': '2 to 5', 'woods': '14 to 18'}
def system(v): return f"""You write dialogue for a finished fantasy RPG sold on Steam. The player runs a company of mercenaries from a fort. In its Embassy the player opens the page of a faction. There stands that faction's envoy and greets them, in a speech bubble. Each time the page is opened, the game picks one of the greetings you write, by chance, from those for how much the faction likes the company at that time.

The faction: {o.NAME[v]}. {o.STORY[v]}

THE ENVOY, who speaks for the ruler but is not the ruler: {o.WHO[v]}
{OWN.get(v, '')}

Lines of this envoy that were accepted, for the voice, the length and the plainness (from quests, so the occasion is another one; never write them again):
{chr(10).join('- ' + t for _, t in list(o.old(v))[:9])}

What a line is:
- **A greeting: what this envoy says when the one who runs the company walks up to them.** Every line would do as the first words of a meeting. It may be the bare greeting ("Good to see you."), or the greeting with a few words after it: a welcome, how are you, what do you want, sit down, you again, I was hoping to see you, a word on how you look or how they themselves are today. It never goes on into a story, news from home or a topic of its own.
- **A person talking to somebody they know this well,** face to face, in everyday spoken words that anybody understands at once.
- **How much they like the company is heard in the greeting itself,** in its warmth or its coldness, never announced ("we trust you now"). The same person speaks at every step; only the footing changes. Somebody who hates the company greets it too, in their own way: with a cold nod, a "what is it", a "make it quick".
- **A hundred greetings that differ** in words, in shape and in what they say after the hello, all of them things that this person would really say. Nothing odd is brought in to be different; a plain one is good.
- **True whenever it is shown.** The line may come in any week, many times: so nothing about a certain quest, gift, visit or deed of the company, nothing that has "just" happened, no building, animal or helper that not every fort has (every fort has a gate, walls, a yard, a hall, beds, a kitchen, guards and people who fight; not every one has stables, a physician or a library), nothing that says people of this faction already serve in the company, nothing about the season, the weather or the hour, and no promise or offer that the game would have to keep. "Your people work hard" is fine; "thank you for yesterday" is not.
- **Many sides.** No trait, joke, worry or phrase becomes a habit. No joke is tacked on at the end, and nothing sounds like a proverb, a slogan or a clever quotable line.
- **Openings differ:** no hello word begins more than one line in eight, and many greetings have none ("There you are.", "Come in, sit down.", "What now?").
- **Short: {SPAN[v][0]} to {SPAN[v][1]} words, mostly {AIM[v]}.**
- They speak to the one who runs the company: "you". No name, no title, never "captain". The envoy may be a man or a woman, and so may the player and anybody in the company: no word shows which. No names of people. No other faction or people is named. No numbers in figures. No children and no animals' young. "Work" or "job", never "quest". British spelling.

Answer with the lines only, one on each line, without numbers or signs before them."""
def load(v): p = OUT + v + '.jsonl'; return [json.loads(l) for l in open(p)] if os.path.exists(p) else []
BAD = re.compile(r"Northern Jarldom|Western Kingdom|Eastern Empire|Southern Isles|Wolfkin Tribes|Catfolk Bazaar|Elven Woods|Dragon Throne|Orc Horde", re.I)
def fault(t, v):
    w = o.q.words(t)
    if (v == 'woods') != (t.count(' / ') == 1) or '/' in t and v != 'woods': return 'verse'
    if not SPAN[v][0] <= w <= SPAN[v][1]: return 'length'
    if re.search(r'\d|[{}*"“”—–]', t): return 'sign'
    if re.search(r"\bquests?\b|\bmercs?\b|Terror|Morale|perfect|\bcaptain[,.!?]", t, re.I): return 'word'
    if o.q.KID.search(t): return 'child'
    if o.SEX.search(t): return 'sex'
    m = BAD.search(t)
    if m and m.group(0).lower() != o.NAME[v].lower(): return 'other faction'
def write(v):
    k = o.V.index(v); S = STEPS[k:] + STEPS[:k]  # each faction starts at another step, so that no two write the same step at once and each sees what the others have there
    for f, name, what in S:
        if ONLY and f not in ONLY.split(','): continue
        for _ in range(6):
            rows = load(v); n = sum(r['f'] == f for r in rows)
            if n >= N: break
            want = N - n; ask = want + max(3, want // 8)
            op = collections.Counter(' '.join(o.W(r['t'])[:2]) for r in rows); worn = [x for x, k in op.most_common(20) if k >= max(4, .02 * len(rows))]
            wd = collections.Counter(x for r in rows for x in set(o.W(r['t'])) - o.STOP); lean = [x for x, k in wd.most_common(25) if len(rows) > 40 and k >= .05 * len(rows)]
            u = ('Lines you have already written for this envoy, by how much the company is liked. The new ones say other things in other ways:\n' + '\n'.join(f"- ({r['f']}) {r['t']}" for r in rows) + '\n\n' if rows else '') + (f'Openings used often enough: {"; ".join(worn)}.\n' if worn else '') + (f'Words you lean on; leave them alone in most lines: {"; ".join(lean)}.\n' if lean else '')
            other = {w: [r['t'] for r in load(w) if r['f'] == f] for w in o.V if w != v}
            if any(other.values()): u += '\nHow the envoys of other factions greet at this step. The player meets all of them, so this envoy greets in their own way, not with the same ideas in another voice:\n' + '\n'.join('- ' + t for L in other.values() for t in L) + '\n'
            u += f'\nFavour goes from -10 (hated) over 0 (strangers) to 1000 (one of their own). Now write {ask} greetings for favour {f}. {what}'
            s = time.time(); out, tok = o.q.ask(system(v), u); new, drop, seen = [], collections.Counter(), {r['t'] for r in rows}
            for l in out.splitlines():
                t = re.sub(r'\s+', ' ', re.sub(r'^\s*(?:[-*•]|\d+[.)])\s+', '', l).strip().replace("'", '’').replace('‘', '’'))
                if not t or len(new) >= want: continue
                b = fault(t, v) or ('doubled' if t in seen else 'near-copy' if o.near([dict(t=r['t']) for r in rows + new] + [dict(t=t)]).get(t) else None)
                if b: drop[b] += 1; continue
                seen.add(t); new.append(dict(f=f, t=t))
            with open(OUT + v + '.jsonl', 'a') as h: h.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in new)
            print(time.strftime('%H:%M:%S'), v, f, len(new), 'of', want, tok, 'tokens', round(time.time() - s), 's', dict(drop), flush=True)
RS = '''You read the greetings of one character in a fantasy RPG for the first time, as a careful player and editor would. The envoy of {name} stands in the Embassy of the player, who runs a company of mercenaries. Each time the player comes, the game shows one of these lines, picked by chance; the number before a line is how much this faction likes the company at that time, from -10 (hated) over 0 (strangers) to 1000 (one of their own).

The envoy: {who} {own}

Fail a line only for a real fault:
- greeting: it would not do as the first words when somebody walks up
- sense: a player would stop and ask "what does that mean?", or nobody would say it
- untrue: it states something that may well be false when it is shown: a wound or blood on the player, new clothes, a certain deed, gift, time of day, weather or season, something that just happened. A look ("you look tired", "you look well"), a question and what the envoy says of themself are fine
- step: it is plainly too warm or too cold for its number
- person: it shows that the envoy, the player or somebody of the company is a man or a woman; or a child is in it
- english: a mistake that is not part of how this envoy talks{verse}
Most lines are fine. Answer with JSON lines only, one for each FAILED line: {{"n": number, "fault": "greeting|sense|untrue|step|person|english", "why": "up to 10 words"}}. If none failed, answer {{"n": 0}}.'''
def read(v):  # reads what was not read yet; failed lines go to dropped.jsonl, and write fills their places
    f = OUT + 'read-' + v + '.txt'; done = set(open(f).read().split('\n')) if os.path.exists(f) else set(); R = [r for r in load(v) if r['t'] not in done]; tot = collections.Counter(read=len(R))
    s = RS.format(name=o.NAME[v], who=o.WHO[v], own=OWN.get(v, ''), verse='; or its two lines do not rhyme fully, or it stumbles when read aloud' if v == 'woods' else ''); gone = {}
    for a in range(0, len(R), 370):
        part = R[a:a + 370]; out, tok = o.q.ask(s, '\n'.join(f"{k + 1}. ({r['f']}) {r['t']}" for k, r in enumerate(part)), 'low')
        for l in out.splitlines():
            try: d = json.loads(l.strip().rstrip(',')); k = int(d['n']) - 1
            except Exception: continue
            if 0 <= k < len(part): gone[part[k]['t']] = d; tot[d.get('fault')] += 1
    A2 = load(v); open(OUT + v + '.tmp', 'w').writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in A2 if r['t'] not in gone); os.replace(OUT + v + '.tmp', OUT + v + '.jsonl')
    with open(OUT + 'dropped.jsonl', 'a') as h: h.writelines(json.dumps(r | dict(v=v, **{k: gone[r['t']].get(k) for k in ('fault', 'why')}), ensure_ascii=False) + '\n' for r in A2 if r['t'] in gone)
    with open(f, 'a') as h: h.writelines(r['t'] + '\n' for r in R if r['t'] not in gone)
    print(time.strftime('%H:%M:%S'), v, dict(tot), flush=True)
if __name__ == '__main__':
    c = A.pop(0)
    if c == 'prompt': print(system(A[0]))
    if c == 'write':
        with ThreadPoolExecutor(int(os.environ.get('LANES', 5))) as ex: [x.result() for x in [ex.submit(write, v) for v in ([a for a in A if a in o.V] or o.V)]]
    if c == 'read':
        with ThreadPoolExecutor(int(os.environ.get('LANES', 4))) as ex: [x.result() for x in [ex.submit(read, v) for v in ([a for a in A if a in o.V] or o.V)]]
    if c == 'sample':
        g = random.Random(A[1] if len(A) > 1 else 1)
        for v in o.V:
            R = load(v); print('\n' + o.NAME[v])
            for f, *_ in STEPS:
                S = [r['t'] for r in R if r['f'] == f]
                for t in g.sample(S, min(int(A[0]), len(S))): print(f'  {f:>5} {t}')
