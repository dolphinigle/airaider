"""four_check.py for a table with fixed triggers (D-1103 points 2048, 2052): the same readers and rules, and a trigger reader on every card; an agreed card (`keep`) is never rewritten. python3 six_check.py NAME [PASSES]"""
import json, sys, collections
from concurrent.futures import ThreadPoolExecutor
import four_check as K, pilot100 as P
from full import base, tale, VARY, SPRITES
from four import sexes, WHAT
from six import RULE
from trigger_check import check
from llm import ask, lines
def triggers(C, PL):
    E = [dict(n=c['n'] * 10 + c['v'], needs=PL[c['n']]['needs'], title=c['title'], text=c['text'], effect=PL[c['n']]['effect']) for c in C]; return check(E, 5)
old_faults, LOOSE = K.faults, collections.Counter()
def faults(C, W, PL, titles):
    with ThreadPoolExecutor(1) as ex:
        y = ex.submit(triggers, C, PL); X, R = old_faults(C, W, PL, titles); T = y.result()
    for i, x in T.items():
        k = divmod(i, 10)
        if x['fault'] == 'more': X.setdefault(k, []).append(f'the story needs more than the trigger says ({x.get("what")}): the trigger stays "{PL[k[0]]["needs"]}", so tell it without that')
        else: LOOSE[k[0]] += 1; print('   loose trigger', *k, PL[k[0]]['needs'], '|', x.get('why'))
    kept = {(c['n'], c['v']) for c in C if c.get('keep')}
    for k in kept & set(X): print('   (agreed card, left alone)', *k, X[k])
    return {k: v for k, v in X.items() if k not in kept}, R
def mend(C, X, S, PL, name):
    W = {s['n']: s for s in S}; N = sorted({n for n, _ in X})
    q = (base([W[n] for n in N]) + WHAT + RULE + tale(name) + '\n\nThe whole table as it stands:\n' + '\n'.join(f"{n}. [when: {PL[n]['needs'] or 'any week'}] [{PL[n]['star']}★ {PL[n]['side']}] {PL[n]['general']} [{PL[n]['effect']}]\n" + '\n'.join(f"   {n}.{c['v']} {c['title']}: {c['text']}" for c in C if c['n'] == n) for n in PL)
         + '\n\nThese cards of it have faults:\n' + '\n'.join(f"{n}.{v} (in it: {sexes(W[n])[v - 1]}): " + '; '.join(f) for (n, v), f in sorted(X.items())) + '\n\nWrite each of them again. A small fault: mend it and keep the idea. A story that is not believable, of the wrong size, or the same as another: take a new idea, plain and natural, unlike its three sisters and the rest of the table. It keeps the trigger, the star and the effect of its event. ' + VARY
         + ' The text is 15 to 36 words, two or three short sentences; the last says plainly what came of it; it is read alone, so it says the cause too.\n\nThe sprites, only these: ' + '; '.join(f'{k} ({v})' for k, v in SPRITES.items())
         + '\n\nOne JSON line a card and nothing else:\n{"n":event number,"v":1-4,"title":"two to five words, what happened","text":"the text","concept":"the picture in one plain sentence of 10 to 20 words: which people of the story (men or women) do what, where","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} only when none of ours are in it,"mood":"one word"}')
    t, k = ask(P.SYS, q, 'medium'); M = lines(t); print('  mended', len(M), 'of', len(X), k, 'tokens', flush=True); return M
K.faults, K.mend = faults, mend
if __name__ == '__main__': K.run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 2); print('loose:', LOOSE)
