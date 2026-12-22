"""Checks and mends a table of events with four variants. python3 four_check.py NAME [PASSES] : NAME-plan.jsonl + NAME-raw.jsonl -> NAME-cards.jsonl (a line a card), NAME-log.jsonl.
Per card: the code rules, a reader; per event: "are the four really four stories?"; the whole table: a twins reader; two blind star readers. All side by side; the writer mends the faulty cards with the table in front of it; the best version of a card is kept."""
import json, re, sys, collections, statistics as st
from concurrent.futures import ThreadPoolExecutor
import full_check as F, pilot100 as P
from full import base, tale, told, near, RUN, VARY, SPRITES, D
from four import sexes, WHAT
from llm import ask, lines
J = 'Answer only with JSON lines.'; HE, SHE = r'\b(he|him|his|himself)\b', r'\b(she|her|hers|herself)\b'
def code(c, s, p, old, seen):
    s1 = {**s, 'cast': sexes(s)[c['v'] - 1] if '{A}' in s['cast'] else 'nobody named'}; e = {**c, **{k: p[k] for k in ('star', 'side', 'needs', 'effect')}}; o = [x for x in F.code(e, s1, old) if 'effect' not in x or c['v'] == 1]
    m = re.search(r'\{A\} a (man|woman)', s1['cast'])
    if m and '{B}' not in s1['cast'] and len(re.findall(SHE if m[1] == 'man' else HE, c['text'], re.I)) and not re.search(HE if m[1] == 'man' else SHE, c['text'], re.I): o.append(f'{{A}} is a {m[1]} in this variant')
    b = re.search(r'\{B\} a (man|woman)', s1['cast'])
    if b and b[1] == m[1] and re.search(SHE if m[1] == 'man' else HE, c['text'], re.I): o.append(f'both are {"men" if m[1] == "man" else "women"} in this variant')
    if seen[c['title'].lower()] > 1: o.append('two cards here share this title')
    return o
def readers(C, W, PL):
    k = 5; ev = sorted(PL); idx = lambda c: c['n'] * 10 + c['v']; card = lambda c: f"{idx(c)}. [comes up when: {PL[c['n']]['needs']}] {c['title']}: {c['text']} Effect: {PL[c['n']]['effect']}"
    def one(i):
        q = ('You play a fantasy RPG for the first time. You run a mercenary company in a fort: mercs are its fighters and workers, thralls its captive workers (their Terror going up is good for you: they obey). An event card comes up: a title and a short text. {A} and {B} stand for names. You know nothing else.\n\nFor each card: "clear" 1-5, is it plain on one reading what happened and why; "sense" 1-5, would such people do this for this reason; "fun" 1-5, are you glad you saw it; and "fault": "" or, under 20 words, whatever makes no sense, is not said, comes from nowhere, reads as a forced joke or a clever line, or does not lead to its effect. Be honest and strict; judge each card on its own. One JSON line for every card and nothing else: {"n":11,"clear":5,"sense":5,"fun":4,"fault":""}\n\n' + '\n'.join(card(c) for c in sorted(C, key=lambda c: (c['v'], c['n']))[i::k]))
        return [r for r in lines(ask('You are a player and an honest reader. ' + J, q, 'low', writes=False)[0]) if 'n' in r and 'clear' in r and 'sense' in r and 'fun' in r]
    def four(i):
        q = ('Events of a fantasy RPG. Each event is told as four variants; a player meets one of them now, and another one months later. For each event: "same": the pairs of variants that are the same story with other props or people (the same thing done for the same reason, coming out the same way), as [[1,3]], or []; sharing the cause and the effect is meant to be, and is no fault. "off": the variants that do not fit the general line or do not lead to the effect, as [2], or []. "why": under 15 words, or "". One JSON line an event and nothing else: {"n":1,"same":[],"off":[],"why":""}\n\n'
             + '\n\n'.join(f"{n}. General line: {PL[n]['general']} Effect: {PL[n]['effect']}\n" + '\n'.join(f"  {c['v']}. {c['title']}: {c['text']}" for c in C if c['n'] == n) for n in ev[i::2]))
        return lines(ask('You are a careful editor. ' + J, q, 'low', writes=False)[0])
    def twins(old):
        q = 'Events of one game: new ones (N, by event and variant) and older ones (O). List every pair from two different events, with at least one N, that is really the same story told again: the same thing done, for the same reason, with the same outcome. A loose likeness, the same subject or the same place is no fault; leave it out. One JSON line each and nothing else: {"a":"N1.2","b":"O4","why":"under 15 words"}\n\n' + '\n'.join([f'N{c["n"]}.{c["v"]}. {c["title"]}: {c["text"]}' for c in C] + [f'O{i}. {e["title"]}: {e["text"]}' for i, e in enumerate(old, 1)])
        return lines(ask('You are a careful editor. ' + J, q, 'low', writes=False)[0])
    def sizes(i):
        L = sorted(C, key=lambda c: (c['v'], c['n']), reverse=bool(i)); q = 'These are events of a fantasy RPG about a mercenary company in a fort. What the stars mean:' + F.STARS + '\n\nGive every event below the star its story has earned, whatever it pays. Judge each on its own. One JSON line each and nothing else: {"n":11,"star":2}\n\n' + '\n'.join(f'{idx(c)}. {c["title"]}: {c["text"]}' for c in L)
        return {r['n']: int(r['star']) for r in F.ONLY(ask('You are an honest judge. ' + J, q, 'low', writes=False)[0])}
    with ThreadPoolExecutor(6) as ex:
        z = [ex.submit(sizes, i) for i in (0, 1)]; t = [ex.submit(twins, o) for o in (OLD,)]; f = [ex.submit(four, i) for i in (0, 1)]; r = [ex.submit(one, i) for i in range(k)]
        return {x['n']: x for q in r for x in q.result()}, {x['n']: x for q in f for x in q.result() if x.get('n') in PL}, [x for q in t for x in q.result()], [q.result() for q in z]
def stars(C, W, PL, Z, log=print):
    """the event's star: the middle of the writer's and what the blind readers gave its four stories; -> the cards far from it"""
    bad = {}
    for n, p in PL.items():
        L = [(c, [z.get(n * 10 + c['v'], p['star']) for z in Z]) for c in C if c['n'] == n]; pick = W[n].get('pick', ''); m = round(st.median([x for _, z in L for x in z]))
        if pick == 'any star' and m != p['star']: log(f"   star {p['star']} -> {m} {p['general']} {[z for _, z in L]}"); p['star'] = m
        elif pick and pick != 'any star': p['star'] = min(5, max(4, m))
        if W[n]['kind'] != 'drawn': continue
        for c, z in L:
            if max(z) < p['star'] - 1 or min(z) > p['star'] + 1 or p['star'] >= 4 and max(z) < 4: bad[n, c['v']] = f"the event is {p['star']}★, but this story is only the size of {max(z)}★" if max(z) < p['star'] else f"the event is {p['star']}★, but this story is as big as {min(z)}★"
    return bad
def faults(C, W, PL, titles):
    R, Q, T, Z = readers(C, W, PL); seen = collections.Counter(c['title'].lower() for c in C); X = collections.defaultdict(list, {k: [v] for k, v in stars(C, W, PL, Z).items()}); name = {(c['n'], c['v']): c['title'] for c in C}
    for c in C:
        k = (c['n'], c['v']); X[k] += code(c, W[c['n']], PL[c['n']], titles, seen); r = R.get(c['n'] * 10 + c['v'])
        if r and min(r['clear'], r['sense']) < 4: X[k].append('a reader: ' + (r['fault'] or 'not plain, or not believable'))
    for n, q in Q.items():
        for a in q.get('same') or []:
            if len(a) >= 2 and all((n, v) in name for v in a): X[n, max(a)].append(f'the same story as variant {min(a)} of this event, "{name[n, min(a)]}": {q["why"]}')
        for v in q.get('off') or []:
            if (n, v) in name: X[n, v].append(f'it does not fit the general line or the effect: {q["why"]}')
    key = lambda s: tuple(map(int, s[1:].split('.'))) if re.fullmatch(r'N\d+\.\d', s or '') else None
    for t in T:
        a, b = key(t.get('a')), key(t.get('b')); m = max(x for x in (a, b) if x) if a or b else None
        if not m or m not in name or a and b and a[0] == b[0]: continue
        o = (t['b'] if m == a else t['a']); X[m].append(f'the same story as "{name.get(key(o)) or (OLD[int(o[1:]) - 1]["title"] if re.fullmatch("O[0-9]+", o) and int(o[1:]) <= len(OLD) else o)}": {t["why"]}')
    return {k: v for k, v in X.items() if v}, R
def mend(C, X, S, PL, name):
    N = sorted({n for n, _ in X}); W = {s['n']: s for s in S}
    q = (base([W[n] for n in N]) + WHAT + tale(name) + '\n\nThe whole table as it stands:\n' + '\n'.join(f"{n}. [{PL[n]['star']}★ {PL[n]['side']}] {PL[n]['general']} [{PL[n]['effect']}]\n" + '\n'.join(f"   {n}.{c['v']} {c['title']}: {c['text']}" for c in C if c['n'] == n) for n in PL)
         + '\n\nThese cards of it have faults:\n' + '\n'.join(f"{n}.{v} (in it: {sexes(W[n])[v - 1]}): " + '; '.join(f) for (n, v), f in sorted(X.items())) + '\n\nWrite each of them again. A small fault: mend it and keep the idea. A story that is not believable, of the wrong size, or the same as another: take a new idea, plain and natural, unlike its three sisters and the rest of the table. It keeps the cause, the star and the effect of its event. ' + VARY
         + ' The text is 15 to 36 words, two or three short sentences; the last says plainly what came of it; it is read alone, so it says the cause too.\n\nThe sprites, only these: ' + '; '.join(f'{k} ({v})' for k, v in SPRITES.items())
         + '\n\nOne JSON line a card and nothing else:\n{"n":event number,"v":1-4,"title":"two to five words, what happened","text":"the text","concept":"the picture in one plain sentence of 10 to 20 words: which people of the story (men or women) do what, where","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} only when none of ours are in it,"mood":"one word"}')
    t, k = ask(P.SYS, q, 'medium'); M = lines(t); print('  mended', len(M), 'of', len(X), k, 'tokens', flush=True); return M
OLD = []
def run(name, passes=2):
    global OLD
    rd = lambda f: [json.loads(l) for l in open(f'{D}{name}-{f}.jsonl')]; S = json.load(open(f'{D}{name}-deal.json')); W = {s['n']: s for s in S}; PL = {p['n']: p for p in rd('plan')}; E = {(c['n'], c['v']): c for c in rd('raw')}; a, b = ([], []) if RUN else told(name); OLD = a + b; titles = {e['title'].lower() for e in OLD}; log = []; best = {}
    for i in range(passes + 1):
        C = [E[k] for k in sorted(E)]; OLD = near(name, C) if RUN else OLD; X, R = faults(C, W, PL, titles)
        for c in C:
            k = (c['n'], c['v']); r = R.get(k[0] * 10 + k[1], {}); sc = (len(X.get(k, [])), -sum(r.get(q, 3) for q in ('clear', 'sense', 'fun')))
            if k not in best or best[k][1] is not c and sc < best[k][0]: best[k] = (sc, c, r, X.get(k, []))
        print(f'pass {i}: {len(X)} of {len(C)} with faults;', ' '.join(f"{k}>=4 {sum(r[k] >= 4 for r in R.values())}" for k in ('clear', 'sense', 'fun')), flush=True)
        for k, f in sorted(X.items()): print('  ', *k, E[k]['title'], '|', '; '.join(f)); log.append(dict(p=i, n=k[0], v=k[1], faults=f, card=E[k]))
        if not X or i == passes: break
        for m in mend(C, X, S, PL, name):
            if (k := (m.get('n'), m.get('v'))) in X: E[k] = {q: m.get(q, E[k].get(q)) for q in ('n', 'v', 'title', 'text', 'sprites')}
    out = [{**c, 'read': [r.get(q) for q in ('clear', 'sense', 'fun')], 'left': f} for _, (_, c, r, f) in sorted(best.items())]; w = lambda f, x: open(f'{D}{name}-{f}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in x))
    w('cards', out); w('events', [{**{k: PL[n][k] for k in ('n', 'star', 'side', 'needs', 'general', 'effect')}, **{k: W[n].get(k, '') for k in ('kind', 'cat', 'row', 'pick')}} for n in sorted(PL)]); w('log', log); print(len(out), 'kept,', sum(bool(e['left']) for e in out), 'with a fault left')
if __name__ == '__main__': run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 2)
