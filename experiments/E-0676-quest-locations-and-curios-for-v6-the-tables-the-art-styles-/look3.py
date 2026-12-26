#!/usr/bin/env python3
"""E-0676, the skills demo: Haiku looks at the four moments of each scene (raw/play/tools/shot3.cjs). look3.py [scene ids]"""
import json, re, sys
from concurrent.futures import ThreadPoolExecutor
from look import ask
J = json.loads(re.search(r'id="demo3-data">(.*?)</script>', open('raw/round3/index.html').read(), re.S)[1]); S = J['scenes']
def one(k):
    o = S[k]; won = 'coins' if o.get('gold') else 'an item in a glow above it' if o.get('icon') else 'green healing lights on the squad' if o.get('heal') else 'nothing to take'
    t = f"""Four moments of one short scene from a side-view fantasy game, in reading order: top left the hero acts, top right just before it is done, bottom left just done, bottom right a moment later. Three heroes stand on the left; the front one (the right-most of the three) deals with the thing on the right: {o['name']}. What the front hero does ({o['skill']}): {o['text']}. Afterwards: {o['after']} Then the last picture shows {won}.
Answer in short lines. 1) FRONT HERO: is he or she whole, on the ground, facing the thing, not covering much of it and not standing inside it? 2) EFFECT: what flies or glows in the top pictures, and does it come from the hero's hand or tool, or land on the thing at a sensible spot, not in empty air? 3) Does a stranger get the idea of the act from it? 4) Anything clearly broken: something cut off by the edge, floating, a huge ugly patch, a hero missing, text cut off? Last line: OK, or FIX: and the one most important thing."""
    r = ask(t, f'raw/play/d3/{k}.jpg'); open(f'raw/play/d3/{k}.txt', 'w').write(r); return f"{k} {o['skill']}, {o['name']} [{o['kit']}]: {[l for l in r.splitlines() if l.strip()][-1][:330]}"
if __name__ == '__main__':
    with ThreadPoolExecutor(14) as ex:
        for l in ex.map(one, sys.argv[1:] or S): print(l, flush=True)
