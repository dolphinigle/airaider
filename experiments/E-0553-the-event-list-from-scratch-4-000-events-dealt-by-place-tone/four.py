"""An event with its four variants (D-1103 points 2027, 2029). ONE writer plans the whole table of about 100 events in one call: star, effect, general line and six incidents an event; then the cards are written in four calls side by side,
each with the whole plan in front of it: the best four incidents, one card each. Opus medium with the guide. python3 four.py NAME (table/p100/NAME-deal.json) -> NAME-plan.jsonl, NAME-raw.jsonl (a line a card: n, v)"""
import json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import pilot100 as P
from llm import ask, lines
from full import base, tale, VARY, SPRITES, D
def sexes(s):
    """who is in each of the four variants"""
    if ' man merc' in s['cast'] and '{B}' not in s['cast']: return ['{A} a man'] * 4
    if ' woman merc' in s['cast'] and '{B}' not in s['cast']: return ['{A} a woman'] * 4
    if '{B}' in s['cast']: return ['{A} a man, {B} a man', '{A} a woman, {B} a woman', '{A} a man, {B} a woman', '{A} a woman, {B} a man']
    return ['{A} a man', '{A} a woman', '{A} a man', '{A} a woman'] if '{A}' in s['cast'] else ['men', 'women', 'men and women', 'men and women']
WHAT = '''

An event and its four variants. Here every seed is an EVENT, and an event is told as four variants: the game shows one of them when the event comes, and another one the next time. The four share one cause, one star, one side, one effect and one general line. Everything else is different: a variant is another incident. Other things happen, for a reason of its own, in another place, and it comes to the same effect another way. The same scene with a woman for the man, or wine for the beer, is the same story again. The test: sum each of them up in six words; if one sum could stand for two of them, one of the two goes.

Because the four share the effect, choose an effect that four different stories can honestly lead to, and that follows from the cause: a personality costs somebody a day's work in many ways, but earns one certain good in only a few. Across the table the effects still differ. When a seed names a place, a building, an enemy or a faction, all the variants are about that one.'''
def plan(S, name):
    q = (base(S) + WHAT + tale(name) + '\n\nToday you only plan the table; the texts come later. For every seed: the star, the side, the effect, the general line (6 to 18 plain words that are true of all its variants and name no single incident), and SIX different incidents, each in one plain sentence of 10 to 24 words: who does what, why, and how it comes to the effect. They are all of the size of the star. ' + VARY.replace('all of these', 'all of these')
         + ' That goes for the six of one event first of all, and then for the whole table. Read the whole plan through before you answer.\n\nOne JSON line a seed and nothing else:\n{"n":seed number,"star":1-5,"side":"good or bad","needs":"what must be true for this to come up, a few words","general":"the general line","effect":"one or two from the list, a few words","i":["incident","incident","incident","incident","incident","incident"]}')
    return ask(P.SYS, q, 'medium')
def cards(S, L, name, part):
    W = {s['n']: s for s in S}; mine = [p for p in L if p['n'] in part]
    q = (base([W[p['n']] for p in mine]) + WHAT + '\n\nThe plan of the whole table, by event: its cause, the effect, and the incidents.\n' + '\n'.join(f"{p['n']}. [{p['star']}★ {p['side']}] {p['general']} [{p['effect']}]\n" + '\n'.join(f"   {'abcdef'[i]}. {x}" for i, x in enumerate(p['i'])) for p in L)
         + '\n\nToday you write the cards of these events only: ' + ', '.join(map(str, part)) + '. For each take the four incidents that make the most sense on one read and are the least like each other, and write a card for each: variant 1, 2, 3 and 4. When fewer than four are good enough, write a better one. The star, the side and the effect stay as planned, and every variant leads to exactly that effect. Who is in them is fixed, so give each incident to the variant it fits:\n'
         + '\n'.join(f"{p['n']}. " + '; '.join(f'{v}: {x}' for v, x in enumerate(sexes(W[p['n']]), 1)) for p in mine)
         + '\nWhere nobody is named, this is who our people in the picture are; the text need not say it, and never "he" for one of ours in a variant of women. ' + VARY
         + '\n\nThe text is 15 to 36 words, two or three short sentences of plain words; the last says plainly what came of it (a moment with no story may simply end). Say each step a reader needs to follow it, the cause too: every variant is read alone, by somebody who never saw the others. Vary how the four begin. Then read each card once as a player who knows nothing: would these people do this, for this reason? Is it clear what happened and what came of it?'
         + '\n\nThe sprites: small animated figures of our units stand in front of the picture, and there are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items())
         + '\n\nOne JSON line a card, four an event, in order, and nothing else:\n{"n":event number,"v":1-4,"title":"two to five words, what happened","text":"the text","concept":"the picture in one plain sentence of 10 to 20 words: which people of the story (men or women) do what, where, and the one thing to see","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} when none of ours are in it,"mood":"one word"}')
    return ask(P.SYS, q, 'medium')
def run(name, parts=4):
    S = json.load(open(f'{D}{name}-deal.json')); t0 = time.time(); w = lambda f, x: open(f'{D}{name}-{f}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in x))
    if os.path.exists(f'{D}{name}-plan.jsonl'): L = [json.loads(l) for l in open(f'{D}{name}-plan.jsonl')]
    else:
        t, k = plan(S, name); L = lines(t); print('plan', len(L), 'of', len(S), k, 'tokens', round(time.time() - t0), 's', flush=True); assert {p['n'] for p in L} == {s['n'] for s in S} and all(len(p['i']) >= 4 for p in L); w('plan', L)
    N = [s['n'] for s in S]
    with ThreadPoolExecutor(parts) as ex: R = list(ex.map(lambda i: cards(S, L, name, N[i::parts]), range(parts)))
    C = sorted((c for t, _ in R for c in lines(t)), key=lambda c: (c['n'], c['v'])); w('raw', C); print('cards', len(C), 'of', 4 * len(S), [k for _, k in R], 'tokens', round(time.time() - t0), 's'); assert {(c['n'], c['v']) for c in C} == {(n, v) for n in N for v in range(1, 5)}
if __name__ == '__main__': run(sys.argv[1])
