"""The table's sound column: one word a picture from the closed list of docs/design/sound.md, and how it plays. sounds(u) -> raw/sounds/<u>.json, from the pose texts alone.
  CUT=cut2 python3 -B sounds.py   the 16 of demo16.py"""
from demo16 import *
EACH = 'hammer chop pick dig nail thump heave spar blade bow gun whip drum bell dishes coins snip slice glass chain splash magic holy'.split(); BOTH = 'saw scrub scrape grind crank stir cloth paper leaves write'.split(); STEADY = 'pour fire strings horn'.split()   # how a word plays: on each blow; on each change of picture, there and back; all the while
VOICE = 'snore sob laugh sing eat drink growl sigh'.split()      # calm pictures only; no file yet
WEAPON = 'blade, knife, axe, blunt, spear, fists, claws, bite, whip, slam, bow, crossbow, gun, throw, flask, net, machine, spell, song'
HOWTO = lambda w: 'each' if w in EACH else 'both' if w in BOTH else 'steady' if w in STEADY else 'voice' if w in VOICE else 'none'
ASK = """These are the texts from which small pictures of one character in a 2D fantasy game are drawn. Say what each picture would sound like up close.

{who}
{cells}

For each picture choose one word, the main thing that is heard:
{words}
magic and holy only for a spell or a blessing that is cast; blade for a weapon that is swung, drawn or sharpened; spar for a mock fight; thump for a stamp, a slap or a heavy thing set down; heave for lifting and pushing. "quiet" when nothing much is heard: standing, posing, thinking, looking, talking. Most calm pictures are quiet. work and work-b are the two ends of one action and get the same word.
"weapon": what strikes in the attack picture, one of: {weapon}.
Answer with only JSON: {{"weapon": "...", "cells": {{"idle": "...", ...}}}}"""
def sounds(u):
    f = f'{FX}/sounds/{u}.json'
    if os.path.exists(f): return json.load(open(f))
    p, T = text(u); C = [n for n in CELLS if n not in ('windup',)]
    for _ in range(3):
        try: d = js(call([], ASK.format(who=f"The character: {p['name']}. Carries: {p['kit']}.", cells='\n'.join(f'{n}: {T[n]}' for n in C), words=', '.join(EACH + BOTH + STEADY + VOICE + ['quiet']), weapon=WEAPON), {})); assert set(d['cells']) >= set(C) - {'attack'}; break
        except Exception as e: d = None; err = e
    if not d: raise err
    d['how'] = {n: HOWTO(w) for n, w in d['cells'].items()}; json.dump(d, open(f, 'w')); return d
if __name__ == '__main__':
    os.makedirs(FX + '/sounds', exist_ok=True); from concurrent.futures import ThreadPoolExecutor as X; W = json.load(open('/mnt/work/airaider/4/v6/apps/game/sound/work.json'))
    with X(8) as ex:
        for u, d in zip(ALL, ex.map(sounds, ALL)): a, b = u.split('--', 1); print(f"{u:42} {d['weapon']:8} work {d['cells']['work']}/{d['cells']['work-b']} (before: {W.get(a, {}).get(b)})", {n: w for n, w in d['cells'].items() if w != 'quiet' and n[:4] != 'work'})
