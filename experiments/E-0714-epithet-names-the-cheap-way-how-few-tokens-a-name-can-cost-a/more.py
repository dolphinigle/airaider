#!/usr/bin/env python3
"""E-0714, the 68 newer deeds (D-1103 points 3371, 3376): two names a deed and person, no skill, as each happens once a game. One call a person, as names.py.
python3 more.py show "himbo|m" | run TAG [--people "a|m;b|w"] [--lanes 12] | mend TAG (then run TAG again: only gaps are written) | prog TAG | pack TAG
python3 more.py deed "Already Friends" TAG [--calls 4]: one new deed for everybody it is for, many people in a call; into the same raw files, only gaps"""
import sys, re, json, time, collections, threading, random
from concurrent.futures import ThreadPoolExecutor
A = sys.argv; ARG = A[1:]; sys.argv = ['x', 'none']; import names as N; sys.argv = A
opt = lambda k, d=None: A[A.index(k) + 1] if k in A else d
# working name (docs/design/epithets.md), the deed as the writer is told it, who (b both, m mercs only)
D = [
 ('Nowhere to Run', 'a coward by nature, and won a terrible fight as the last one standing', 'b'),
 ('the Big Speech', 'hardly ever speaks, and talked a whole company out of trouble on a deadly quest', 'b'),
 ('Had a Thought', 'slow of wit, and solved a riddle of old lore on a deadly quest', 'b'),
 ('Wouldn’t Hurt a Fly', 'a kind soul, and struck down every single enemy of a deadly quest alone', 'b'),
 ('Not the Face', 'famous for their good looks, and struck down a great boss with a badly wounded face', 'b'),
 ('Forgot the Bag', 'struck down a great boss after the whole squad had left the potions and tools at home', 'b'),
 ('Started Badly', 'both companions were knocked out before a single enemy was, and won that fight alone', 'b'),
 ('Same Leg Again', 'healed from a terrible wound and got the very same wound again on the next quest', 'b'),
 ('Patchwork', 'struck down a great boss while carrying two terrible wounds', 'b'),
 ('Jack of All Trades', 'became very good at six different skills', 'b'),
 ('the Hard Way', 'struck down a great boss without the one thing that would have made it easy', 'b'),
 ('the Show-Off', 'humble, never asks for praise, and has earned more nicknames than anybody', 'b'),
 ('Never Sat Down', 'lazy by nature, and went on a quest every single week for a whole year', 'b'),
 ('Nothing Left to Learn', 'has learned everything they could ever learn', 'b'),
 ('the Wrong Talent', 'had one great talent, and became a master of something else first', 'b'),
 ('All Theory', 'brave, a master fighter from practice at home, and has never once been on a quest', 'b'),
 ('Raised Their Voice', 'always calm, and frightened a dangerous enemy into giving up by shouting', 'b'),
 ('Just One More', 'known for never wanting much, and drank ten strange potions that change who a person is', 'b'),
 ('Made for Them', 'carries a priceless relic that suits them in every way, as if it was made for them', 'b'),
 ('Too Much Talent', 'has five great talents, when most people never have one', 'b'),
 ('Steady Hands', 'reckless by nature, and saved a life with careful doctor’s work on a deadly quest', 'b'),
 ('Even the Dog Likes Them', 'cruel by nature, and calmed a dangerous animal that then took to them', 'b'),
 ('Only Looked at the Monster', 'can never keep their eyes off good-looking people, and won a deadly quest beside two beauties', 'b'),
 ('Trusted the Science', 'deeply devout, and saved the day with alchemy and not a single prayer', 'b'),
 ('Sang From the Heart', 'believes in nothing, and moved everybody with a song or a picture they truly meant', 'b'),
 ('Picked the Lock', 'honest to the bone, and picked a lock like a born thief', 'b'),
 ('Follow Me, I’m Honest', 'a born liar, and everybody trusted them to lead the way out of deadly danger', 'b'),
 ('Took a Step Back', 'too stubborn to ever give way, and jumped aside in time for once', 'b'),
 ('Count to Ten', 'quick to anger, and won over a famous captive with weeks of patient talking', 'm'),
 ('For Rent', 'very proud, and was lent out to work for strangers twenty times', 'm'),
] + [(k, f'{who}, and struck down the great boss of {foe}', w) for k, who, foe, w in [
 ('the Deserter', 'a former soldier', 'the enemy soldiers', 'b'), ('Once Upon a Time', 'a knight', 'the dragons', 'b'),
 ('Life Sentence', 'a former jailer', 'the bandits', 'b'), ('Same Old Gang', 'a former outlaw', 'the bandits', 'b'),
 ('Did Not Pay', 'a thief', 'the catfolk, who run the biggest market in the world', 'b'), ('Weeding Day', 'a farmer', 'the monster plants', 'b'),
 ('Nobody Hunts Better', 'a hunter', 'the wolf people, whose chief is the best hunter of them all', 'b'), ('Bad Dog', 'a beast handler', 'the wild beasts', 'b'),
 ('Sea Legs', 'a sailor', 'the mermen', 'b'), ('Mud on the Carpet', 'a laborer', 'a kingdom of castles and fine manners', 'b'),
 ('Never Again', 'once a slave', 'the slavers', 'm'), ('the Hotter Forge', 'a smith', 'the dragon people, who live in a mountain full of forges', 'b'),
 ('Found the Off Switch', 'an engineer', 'the walking machines', 'b'), ('Thanks for the Silk', 'a tailor', 'the giant spiders and insects', 'b'),
 ('Jelly for Pudding', 'a cook', 'the slimes', 'b'), ('the Butler Did It', 'a servant', 'the vampires, who are old noble families', 'b'),
 ('Read the Small Print', 'a merchant', 'the devils, who buy people with contracts', 'b'), ('Closed the Book', 'a scholar', 'the nameless horrors nobody should read about', 'b'),
 ('There Is an Explanation', 'a scientist', 'the ghosts', 'b'), ('Too Late for a Doctor', 'a healer', 'the zombies', 'b'),
 ('the Spelling Mistake', 'a wizard’s apprentice', 'the golems, who live by written words', 'b'), ('Broke the Spell', 'a wizard', 'the people under mind control', 'b'),
 ('the Witch’s Turn', 'a witch', 'the witch hunters', 'b'), ('Sorry, Heaven', 'a priest', 'the angels, heaven’s own army', 'b'),
 ('Not Even Tempted', 'a monk', 'the demons, some of them very beautiful', 'b'), ('Sorry, Grandfather', 'a shaman', 'the spirits, honoured ancestors among them', 'b'),
 ('Slept in a Tent', 'born a noble', 'the tribes who live in the wild', 'b'), ('the Right Form', 'a former official', 'an empire where nothing happens without a letter', 'b'),
 ('Stole the Show', 'an entertainer', 'the islanders famous for their feasts', 'b'), ('Everyone’s a Critic', 'an artist', 'the gargoyles, who are living statues', 'b'),
 ('Overdressed', 'a courtier', 'the elves who wear leather and live in the trees', 'b'), ('Stand Up Straight', 'a former officer', 'the goblins, the loudest and messiest army there is', 'b'),
 ('Just Business', 'a sellsword all their life', 'the orcs, who fight for pay too', 'b'), ('Won the Argument', 'a prizefighter', 'the northmen, who settle every quarrel with steel', 'b'),
 ('Took a Wrong Turn', 'a traveler', 'the fairies, who live in a hidden world', 'b'), ('One Hood Too Many', 'an assassin', 'the cultists, who hide under robes and masks', 'b'),
 ('Some Assembly Required', 'a craftsman', 'the skeletons', 'b'), ('Just Passing Through', 'a nomad', 'the tribes who drive every stranger off their land', 'b')]] + [
 ('Already Friends', 'loves company and talks to everybody, and turned a famous captive into a true comrade in one single week of lessons, as if the two had always been friends', 'm')]  # added last (v6-todo B58), so the numbers in raw/ stay
assert len(D) == 69 and len({d[0] for d in D}) == 69
SYS = N.SYS[:N.SYS.index('You are given one person')] + '''You are given one person and the deeds. For every deed, write two nicknames for this person.

A good nickname:
- is one to three plain words in Title Case, at most 22 letters, the way soldiers really nickname each other: blunt, earthy, warm or teasing
- takes its picture from the deed: the thing done, the place, the enemy or the old trade, so a reader who knows the deed smiles at once
- is understood at once, and is something people would really shout across a yard
- suits the gender given, and a medieval fantasy world: only things such people could own or have seen
- is fit for every player: teasing is fine, nothing sexual and no swear words
The first name is about the deed. The second is about this very person doing it: their own way, habit, looks or pet words, so that nobody else could have been given it. Over the whole answer use many different words and never lean on one: a title or word that suits this person (Lady, Big, Boss) may come at most four times in all.

Answer in this shape and with nothing else, one line for each deed, in the order given, none left out, starting with the deed's number: 3 First Name|Second Name
Write the answer straight away. Do not plan, draft or check anything first.'''
N.SYS = SYS
# too suggestive, or out of the world: never taken, and `mend` takes them out of a finished run
MEND = re.compile('|'.join(re.escape(x) for x in (N.H / 'mend.txt').read_text().split('\n') if x), re.I)
idx = lambda p: [i for i, d in enumerate(D) if d[2] == 'b' or not N.ENT[p.split('|')[0]]['thrall']]
def user(p, only=None):
    k, g = p.split('|'); e = N.ENT[k]
    return (f'THE PERSON: a {"man" if g == "m" else "woman"}, a {"thrall (a captive who now serves the company)" if e["thrall"] else "mercenary"}, of the kind "{k}".\nWho: {e["who"]}\nTalks: {e["talk"]}\n\nTHE DEEDS:\n'
      + '\n'.join(f'{i + 1} {D[i][1]}' for i in (only or idx(p))))
def parse(p, text, got):
    for l in text.splitlines():
        m = re.match(r'\s*(\d+)[.):]?\s+(.+)$', l)
        if not m or int(m[1]) - 1 not in idx(p): continue
        v = got.setdefault(m[1], []); old = {x.lower() for y in got.values() for x in y}
        for x in m[2].split('|')[:2]:
            x = x.strip(' "“”')
            x = re.sub(r'(?<=[a-z,] )(A|An|The|Of|In|On|To|And|At|By|For|With|Than|From)(?= )', lambda k: k[0].lower(), x)
            if x and N.fits(x) and not MEND.search(x) and x.lower() not in old and len(v) < 2: v.append(x); old.add(x.lower())
    return got
gaps = lambda p, got: [i for i in idx(p) if len(got.get(str(i + 1), [])) < 2]
def run(tag, people, lanes, model='opus'):
    T = N.RAW / tag; T.mkdir(parents=True, exist_ok=True); lock = threading.Lock(); t0 = time.time()
    def one(p):
        f = T / f'{N.slug(p)}.json'; got = json.loads(f.read_text())['names'] if f.exists() else {}
        for k in range(3):
            g = gaps(p, got)
            if not g: break
            j, s = N.ask(p, model, user(p, g if got else None)); parse(p, j['result'], got); u = j['usage']
            with lock:
                f.write_text(json.dumps(dict(person=p, names=got), ensure_ascii=False, indent=0))
                with open(T / 'calls.jsonl', 'a') as h: h.write(json.dumps(dict(p=p, out=u.get('output_tokens'), usd=j.get('total_cost_usd'), s=round(s), asked=len(g), left=len(gaps(p, got)))) + '\n')
        if gaps(p, got): print('STILL', p, gaps(p, got), flush=True)
    with ThreadPoolExecutor(lanes) as x: list(x.map(one, people))
    prog(tag); print(round(time.time() - t0), 's in all')
def one_deed(name, tag, calls):
    i = next(n for n, d in enumerate(D) if d[0] == name); T = N.RAW / tag; F = {p: T / f'{N.slug(p)}.json' for p in N.PEOPLE if i in idx(p)}; J = {p: json.loads(f.read_text()) for p, f in F.items()}
    N.SYS = SYS[:SYS.index('You are given one person')] + 'You are given one deed and many people. Each of them did it, each in a different game. For every person, write two nicknames for that deed.\n' + SYS[SYS.index('\nA good nickname:'):SYS.index('The first name is')] + '''The first name is about the deed. The second is how this very person did the deed: their own way, habit or pet words put to work in it, so that whoever knows the deed and what kind of person this is smiles at once. A small detail from their description that has nothing to do with the deed makes no name. The two names of one person share no word. A good plain first name may come back for two or three people; a second name comes only once, and no word leads many of them.

Answer in this shape and with nothing else, one line for each person, in the order given, none left out, starting with the person's number: 3 First Name|Second Name
Write the answer straight away. Do not plan, draft or check anything first.'''
    for rnd in range(3):
        P = [p for p in F if len(J[p]['names'].get(str(i + 1), [])) < 2]
        if not P: break
        size = -(-len(F) // calls)
        for b in [P[k:k + size] for k in range(0, len(P), size)]:
            say = 'THE DEED: ' + D[i][1] + '\n\nTHE PEOPLE, all mercenaries:\n' + '\n'.join(f'{n + 1} a {"man" if p[-1] == "m" else "woman"}, {p.split("|")[0]}. {N.ENT[p.split("|")[0]]["who"]} Talks: {N.ENT[p.split("|")[0]]["talk"]}' for n, p in enumerate(b))
            j, s = N.ask(name, 'opus', say); used = collections.Counter(x.lower() for q in F for x in J[q]['names'].get(str(i + 1), []))
            for l in j['result'].splitlines():
                m = re.match(r'\s*(\d+)[.):]?\s+(.+)$', l)
                if not m or not 1 <= int(m[1]) <= len(b): continue
                p = b[int(m[1]) - 1]; g = {str(i + 1): list(J[p]['names'].get(str(i + 1), []))}; old = {x.lower() for v in J[p]['names'].values() for x in v}
                new = parse(p, f'{i + 1} {m[2]}', {}).get(str(i + 1), []); v = g[str(i + 1)]; words = lambda x: {re.sub(r"(ing|ed|er|s|'s)$", '', w) for w in re.findall(r"[a-z']+", x.lower())} - {'the', 'a', 'an', 'of', 'to', 'in', 'and', 'on', 'by', 'with', 'for', 'my', 'your', 'me', 'it'}
                for x in new:
                    if len(v) < 2 and x.lower() not in old and used[x.lower()] < 3 and not (v and words(v[0]) & words(x)): v.append(x); used[x.lower()] += 1
                J[p]['names'][str(i + 1)] = v
            for p in b: F[p].write_text(json.dumps(J[p], ensure_ascii=False, indent=0))
            print(rnd, len(b), 'people', j['usage'].get('output_tokens'), 'tokens out, $%.2f' % (j.get('total_cost_usd') or 0), round(s), 's, still without two:', sum(len(J[p]['names'].get(str(i + 1), [])) < 2 for p in b), flush=True)
    V = [x for p in F for x in J[p]['names'].get(str(i + 1), [])]; C = collections.Counter(x.lower() for x in V); W = collections.Counter(z for x in V for z in set(x.lower().split()) if len(z) > 3)
    print(len(V), 'names of', 2 * len(F), len(C), 'different; words', W.most_common(15))
def prog(tag):
    T = N.RAW / tag; F = list(T.glob('*.json')); C = [json.loads(l) for l in open(T / 'calls.jsonl')]
    print(len(F), 'of', len(N.PEOPLE), 'people', sum(len(v) for f in F for v in json.loads(f.read_text())['names'].values()), 'names, $%.2f' % sum(c['usd'] or 0 for c in C), len(C), 'calls,', sum(c['out'] for c in C), 'tokens out,', max(c['s'] for c in C), 's the longest')
def pack(tag):
    C = collections.Counter(); short = 0; out = {'mercs': {}, 'thralls': {}}; W = []
    for p in N.PEOPLE:
        n = json.loads((N.RAW / tag / f'{N.slug(p)}.json').read_text())['names']; short += sum(2 - len(n.get(str(i + 1), [])) for i in idx(p))
        out['thralls' if N.ENT[p.split('|')[0]]['thrall'] else 'mercs'][p] = {D[i][0]: '|'.join(n.get(str(i + 1), [])) for i in idx(p)}
        C.update(x.lower() for v in n.values() for x in v)
        w = collections.Counter(z for v in n.values() for x in v for z in set(x.lower().split()) if len(z) > 3 and z not in ('with', 'that', 'from', 'them', 'this', 'over')).most_common(1)
        if w[0][1] > 12: W.append((p, *w[0]))
    for k, v in out.items():
        f = N.H / 'final' / f'{k}-once.json'; f.write_text(json.dumps({'deeds': [d[0] for d in D if any(d[0] in x for x in v.values())], 'names': v}, ensure_ascii=False, indent=0, separators=(',', ':')))
        print(k, len(v), 'people', sum(len(x.split('|')) for o in v.values() for x in o.values() if x), 'names', f.stat().st_size // 1000, 'KB')
    print(sum(C.values()), 'names', len(C), 'different,', short, 'missing; most shared', C.most_common(12)); print('one word too often:', len(W), sorted(W, key=lambda x: -x[2])[:12])
def mend(tag):
    n = 0
    for f in (N.RAW / tag).glob('*.json'):
        j = json.loads(f.read_text()); g = {k: [x for x in v if not MEND.search(x)] for k, v in j['names'].items()}; d = sum(map(len, j['names'].values())) - sum(map(len, g.values()))
        if d: n += d; f.write_text(json.dumps(dict(person=j['person'], names=g), ensure_ascii=False, indent=0))
    print(n, 'names taken out')
if __name__ == '__main__':
    c = ARG[0]
    if c == 'show': print(SYS, '\n\n=====\n\n', user(ARG[1]), sep='')
    elif c == 'run': run(ARG[1], opt('--people').split(';') if '--people' in A else N.PEOPLE, int(opt('--lanes', 12)))
    elif c == 'prog': prog(ARG[1])
    elif c == 'mend': mend(ARG[1])
    elif c == 'deed': one_deed(ARG[1], ARG[2], int(opt('--calls', 4)))
    elif c == 'pack': pack(ARG[1])
