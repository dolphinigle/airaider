"""The writer of the second four-variant pilot (D-1103 points 2048, 2052). One call plans the table: trigger, star, side, effect, general line, six incidents an event (an approved event keeps the first four and gets only new incidents beside its card);
then the cards in five calls side by side. python3 six.py NAME (table/p100/NAME-deal.json, from six_deal.py) -> NAME-plan.jsonl, NAME-raw.jsonl (a line a card)"""
import fcntl, json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor
import pilot100 as P
from llm import ask, lines
from full import base, tale, VARY, SPRITES, D, join
from four import sexes, WHAT
RULE = ''' The trigger too is one for all four, word for word: every variant follows from it as its reason, says it in its own words, and needs nothing of ours beyond it.'''
def kept(S): return '\n\nThese events are agreed already. The trigger, the star, the side and the effect stay exactly as they are here, and the card you see is one of the four variants, finished:\n' + '\n'.join(f"{s['n']}. [when: {s['keep']['needs'] or 'any week'}] [{s['star']}★ {s['side']}] [{s['keep']['effect']}] variant {s['keep']['v']} = {s['keep']['title']}: {s['keep']['text']}" for s in S if s.get('keep'))
def plan(S, name):
    q = (base(S) + WHAT + RULE + tale(name) + kept(S) + '\n\nToday you only plan the table; the texts come later. For every seed: the trigger, the star, the side, the effect, the general line (6 to 18 plain words that are true of all its variants and name no single incident), and SIX different incidents, each in one plain sentence of 10 to 26 words: who does what, why, and how it comes to the effect. They are all of the size of the star. For an agreed event the six are new ones, each another story than its finished card; repeat its trigger, star, side and effect unchanged. '
         + VARY + ' That goes for the six of one event first of all (and its finished card), and then for the whole table. Read the whole plan through before you answer, and ask of every incident: would these people really do this, for this reason, and does it honestly lead to that effect?'
         + '\n\nOne JSON line a seed and nothing else:\n{"n":seed number,"star":1-5,"side":"good or bad","needs":["the trigger: one to three conditions, a few words each"],"general":"the general line","effect":"one or two from the list, a good or gold as \\"+ rope\\" or \\"- gold\\"","i":["incident","incident","incident","incident","incident","incident"]}')
    return ask(P.SYS, q, 'medium')
def cards(S, L, part):
    W = {s['n']: s for s in S}; mine = [p for p in L if p['n'] in part]; slots = lambda n: [v for v in range(1, 5) if v != W[n].get('keep', {}).get('v')]
    q = (base([W[p['n']] for p in mine]) + WHAT + RULE + '\n\nThe plan of the whole table, by event: its trigger, the effect, and the incidents.\n' + '\n'.join(f"{p['n']}. [when: {p['needs'] or 'any week'}] [{p['star']}★ {p['side']}] {p['general']} [{p['effect']}]\n" + (f"   finished: {k['title']}: {k['text']}\n" if (k := W[p['n']].get('keep')) else '') + '\n'.join(f"   {'abcdef'[i]}. {x}" for i, x in enumerate(p['i'])) for p in L)
         + '\n\nToday you write the cards of these events only: ' + ', '.join(map(str, part)) + '. For each take the incidents that make the most sense on one read and are the least like each other and the finished card, and write one card for each variant named below. When too few are good enough, write a better one. The trigger, the star, the side and the effect stay as planned, and every variant leads to exactly that effect. Who is in them is fixed, so give each incident to the variant it fits:\n'
         + '\n'.join(f"{p['n']}. " + '; '.join(f'{v}: {sexes(W[p["n"]])[v - 1]}' for v in slots(p['n'])) for p in mine)
         + '\nWhere nobody is named, this is who our people in the picture are; the text need not say it, and never "he" for one of ours in a variant of women. ' + VARY
         + '\n\nThe text is 15 to 36 words, two or three short sentences of plain words; the last says plainly what came of it (a moment with no story may simply end). Say each step a reader needs to follow it, the cause too: every variant is read alone, by somebody who never saw the others. Vary how the four begin. Then read each card once as a player who knows nothing: would these people do this, for this reason? Is it clear what happened and what came of it?'
         + '\n\nThe sprites: small animated figures of our units stand in front of the picture, and there are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items())
         + '\n\nOne JSON line a card, in order, and nothing else:\n{"n":event number,"v":1-4,"title":"two to five words, what happened","text":"the text","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} when none of ours are in it}')
    return ask(P.SYS, q, 'medium')
def run(name, parts=5):
    S = json.load(open(f'{D}{name}-deal.json')); W = {s['n']: s for s in S}; t0 = time.time(); w = lambda f, x: open(f'{D}{name}-{f}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in x))
    if os.path.exists(f'{D}{name}-plan.jsonl'): L = [json.loads(l) for l in open(f'{D}{name}-plan.jsonl')]
    else:
        lock = open(f'{D}.plan-lock', 'w'); fcntl.flock(lock, fcntl.LOCK_EX); t0 = time.time()  # one plan at a time, so that each sees the plans before it
        for again in range(3):
            t, k = plan(S, name); L = list({p['n']: p for p in lines(t) if p.get('n') in W and len(p.get('i') or []) >= 4 and all(p.get(q) for q in ('star', 'side', 'general', 'effect'))}.values()); print('plan', len(L), 'of', len(S), k, 'tokens', round(time.time() - t0), 's', flush=True)
            if len(L) == len(S): break
        else: raise SystemExit(f'{name}: the plan is not whole')
        for p in L:
            p['needs'] = re.sub(r'\b(?:wo)?man merc\b', 'merc', join(p.get('needs')))  # man or woman is never a trigger
            if b := W[p['n']].get('keep'): p.update(needs=b['needs'], effect=b['effect'], star=W[p['n']]['star'], side=W[p['n']]['side'])  # the agreed ones, word for word
        w('plan', L); lock.close()
    N = list(W); C, K, todo = {}, [], N
    for again in range(3):  # cards that a call left out are asked for again
        q = parts if again == 0 else 1
        with ThreadPoolExecutor(q) as ex: R = list(ex.map(lambda i: cards(S, L, todo[i::q]), range(q)))
        for t, k in R:
            K.append(k)
            for c in lines(t):
                if c.get('n') in W and c.get('v') in (1, 2, 3, 4) and c.get('title') and c.get('text'): c.setdefault('sprites', {}); C[c['n'], c['v']] = c
        for s in S:
            if b := s.get('keep'): C[s['n'], b['v']] = {'n': s['n'], 'v': b['v'], **{k: b[k] for k in ('title', 'text', 'sprites')}, 'keep': 1}
        todo = sorted({n for n in N for v in range(1, 5) if (n, v) not in C})
        if not todo: break
    else: raise SystemExit(f'{name}: cards missing for {todo}')
    w('raw', [C[k] for k in sorted(C)]); print('cards', len(C), 'of', 4 * len(S), K, 'tokens', round(time.time() - t0), 's', flush=True)
if __name__ == '__main__': run(sys.argv[1])
