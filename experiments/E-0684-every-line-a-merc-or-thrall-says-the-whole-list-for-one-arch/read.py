"""The cold reader: every line, by Opus (low), told only the person, the moment and the line; some are planted wrong to see that it notices.
python3 read.py read TAG [--voices "a;b"] [--group a,b] [--lanes 4] [--model opus]   -> raw/TAG/read/<voice>.jsonl, traps.jsonl (resumes: a line is read once)
python3 read.py drop TAG     what it failed goes out to dropped.jsonl (write.py run writes it again)
python3 read.py tally TAG"""
import json, re, sys, random, time, collections, hashlib
from concurrent.futures import ThreadPoolExecutor
import lines as L
from write import RAW, A, opt, slug, ask, voice
SIZE = 90
READER = """You read the spoken lines of a fantasy game before it is sold, as a careful player and editor would. The player leads a company of mercenaries and thralls (captives who are made to work) in a fort. A line is shown in a speech bubble over the speaker's head, alone, for a few seconds. You are told who speaks, what is true at each moment, and the lines that may be shown then. The game picks a line by chance whenever that moment comes, in thousands of different games. {n} is the name of another person of the company, put in by the game.

Fail a line only for a real fault:
- moment: it does not fit this moment, or it was clearly written for another one
- fact: it states something as so that the moment does not give and the player could see to be wrong: what was won, eaten or worn when that is not known, where a wound is, what an enemy or its leader looks like when that differs each time, what somebody did just now. (What the speaker feels, wants, plans, remembers, owns or believes is their own and never a fault; nor is a small thing they say they noticed that anybody could have.)
- sense: a player would stop and ask what it means, or no real person would say it
- crafted: it is written to be quoted: a proverb, a wise saying, a clever turn or a joke that this person would not make
- voice: it does not sound like this person at all, or it goes against who they are
- person: it gives {n}, a newcomer, a captive or an enemy's leader a sex, or treats a grown member of the company as a child
- thrall: a thrall asks for freedom or pay, or forgets that they are one
- english: a mistake that is not this person's own way of talking
Plain lines, odd worries, vanity, sulking, dry humour and strange habits that come from who is speaking are wanted: they are no fault. A line may fit other moments too, as long as it fits this one. Most lines are fine.

Answer with JSON lines only, one for each FAILED line: {"n": number, "fault": "moment|fact|sense|crafted|voice|person|thrall|english", "why": "up to 12 words"}. If none failed, answer {"n": 0}."""
WRONG = ["The bridge was out again, just as the miller warned us.", "A closed door is only a wall that listens.", "Steel remembers what the heart lets go.", "I told you the blue one would break first.", "The spoon of the morning knows my elbow.", "Give me back the letter you took on Tuesday.", "Hope is a candle that burns at both ends.", "Your sister's horse is still standing in the river.", "He who counts the rain never drinks it.", "That is why the third one had no hat.", "My left arm is broken in two places.", "We can thank the snow for that, and the two bears.", "Every road is long to the one who carries silence.", "She was a tall one with a red cloak, wasn't she?", "It is because the cheese was facing north.", "The harbour master will want his key back tonight."]
def book(v, rows):  # the lines of one batch under their moments
    out, i, cur = [], 0, None
    for k, t in rows:
        if k != cur:
            g, m = k.split('/', 1); cur = k
            own = m.split('/') if g == 'own' else None
            h = (f"{own[2].split(' | ')[0]} (a {own[1]}). {L.text(k, v)}" if own else ('A new step of the company\'s good name' if g == 'prestige' else re.sub(r'\bTorv\b', '{n}', m.split(' | ')[0])) + '. ' + L.text(k, v))
            if g in L.M and g != 'curio' and not any(x.startswith(f'== {g} ') for x in out): out.append(f'== {g} == ' + L.M[g][0].split(' The speaker talks of what')[0])
            out.append(f'MOMENT: {h}')
        i += 1; out.append(f'{i}. {t}')
    return '\n'.join(out)
def read(d, v, part, no, model, POOL):
    g = random.Random(f'{v}{no}{part[0][1]}'); part = list(part); trap = {}
    for kind in g.sample(['voice', 'moment', 'wrong', 'wrong'], 3):  # each takes the place beside a real line
        at = g.randrange(len(part)); k = part[at][0]
        if kind == 'wrong': t = g.choice(WRONG)
        elif kind == 'voice': c = [t for vv, t in POOL['k'].get(k, []) if vv != v and L.thrall(vv) != L.thrall(v)] or [t for vv, t in POOL['k'].get(k, []) if vv != v]; t = c and g.choice(c)
        else: c = [t for kk, t in POOL['v'][v] if kk.split('/')[0] != k.split('/')[0] and ('{n}' in t) == ('{n}' in part[at][1])]; t = c and g.choice(c)
        if t: part.insert(at + 1, (k, t)); trap = {(i + 1 if i > at else i): x for i, x in trap.items()}; trap[at + 1] = kind
    o, tok, sec = ask(READER, voice(v, False).split('\n\nTHIS SPEAKER')[0].replace('This is the bar for voice and length; the lines and their ideas are taken, so find others:', '') + '\n\n' + book(v, part), model, 'low', True); f = {}
    for l in o.splitlines():
        try: j = json.loads(l.strip().rstrip(',')); f[int(j['n']) - 1] = j
        except Exception: pass
    with open(d / 'read' / f'{slug(v)}.jsonl', 'a') as h, open(d / 'read' / 'traps.jsonl', 'a') as h2:
        for i, (k, t) in enumerate(part):
            x = f.get(i); r = dict(k=k, t=t, fault=x and x.get('fault'), why=x and x.get('why'))
            (h2 if i in trap else h).write(json.dumps(dict(r, v=v, trap=trap[i]) if i in trap else r, ensure_ascii=False) + '\n')
    with open(d / 'read' / 'calls.log', 'a') as h: h.write(json.dumps(dict(v=v, n=len(part), tok=tok, sec=round(sec, 1), at=round(time.time()))) + '\n')
    print(time.strftime('%H:%M:%S'), v, len(part), 'lines', len(f), 'failed', f'{sum(i in f for i in trap)} of {len(trap)} planted seen', tok, 'tokens', f'{sec:.0f} s', flush=True)
def load(p): return [json.loads(l) for l in p.read_text().splitlines()] if p.exists() else []
def tally(d):
    c = collections.Counter(r['fault'] or 'ok' for v in L.SPEAK for r in load(d / 'read' / f'{slug(v)}.jsonl')); t = collections.Counter((r['trap'], bool(r['fault'])) for r in load(d / 'read' / 'traps.jsonl')); n = sum(c.values()); s = load(d / 'read' / 'calls.log')
    print(n, 'read', {k: f'{m} ({m * 100 / n:.1f}%)' for k, m in c.most_common()}); print('planted seen', {k: f"{t[k, True]} of {t[k, True] + t[k, False]}" for k in ('voice', 'moment', 'wrong')}, 'seconds a call', round(sum(x['sec'] for x in s) / max(1, len(s)), 1), 'tokens a line', round(sum(x['tok'] for x in s) / max(1, n), 1))
if __name__ == '__main__':
    d = RAW / A[2]; (d / 'read').mkdir(parents=True, exist_ok=True); V = opt('--voices'); V = V.split(';') if V else L.SPEAK; G = opt('--group'); G = G and G.split(',')
    if A[1] == 'tally': tally(d)
    if A[1] == 'drop':
        n = 0
        for v in V:
            p = d / f'{slug(v)}.jsonl'; b = {(r['k'], r['t']): r for r in load(d / 'read' / f'{slug(v)}.jsonl') if r['fault']}; rows = load(p); out = [r for r in rows if (r['k'], r['t']) in b]
            if not out: continue
            with open(d / 'dropped.jsonl', 'a') as h: h.writelines(json.dumps(dict(v=v, k=r['k'], t=r['t'], why=f"reader, {b[r['k'], r['t']]['fault']}: {b[r['k'], r['t']]['why']}"), ensure_ascii=False) + '\n' for r in out)
            q = p.with_suffix('.tmp'); q.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in rows if (r['k'], r['t']) not in b)); q.replace(p); n += len(out)
        print(n, 'put out')
    if A[1] == 'read':
        R = {v: load(d / f'{slug(v)}.jsonl') for v in L.SPEAK}; POOL = dict(k=collections.defaultdict(list), v={v: [(r['k'], r['t']) for r in x] for v, x in R.items()}); jobs = []; t = time.time()
        for v, x in R.items():
            for r in x: POOL['k'][r['k']].append((v, r['t']))
        for v in V:
            done = {(r['k'], r['t']) for r in load(d / 'read' / f'{slug(v)}.jsonl')}; order = {k: i for i, k in enumerate(L.keys(v))}
            rows = sorted(((r['k'], r['t']) for r in R[v] if (r['k'], r['t']) not in done and (not G or r['k'].split('/')[0] in G)), key=lambda x: order[x[0]])
            jobs += [(v, rows[i:i + SIZE], i) for i in range(0, len(rows), SIZE)]
        with ThreadPoolExecutor(int(opt('--lanes', 4))) as ex:
            for f in [ex.submit(read, d, v, p, i, opt('--model', 'opus'), POOL) for v, p, i in jobs]: f.result()
        print(f'{time.time() - t:.0f} s'); tally(d)
