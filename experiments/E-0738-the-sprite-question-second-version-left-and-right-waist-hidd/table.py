"""What the pose table can say before anything is drawn, as proper fields; and the sprite question that is told them (WHAT from the table, WHERE from Haiku).
fields(u)  the new table fields for one person, written from the pose texts alone (raw/table/<u>.json; in the game the pose writer gives them itself)
told(u, g) the lines the question is given for the pictures g
  python3 -B table.py   the test: 15 of the trial's people, asked twice with the fields (tags -t, -tb)"""
from read import *; import read, question as Q
SHAPE = 'blade (sword, dagger, saw, scythe), haft (axe, hammer, club, pick, broom, shovel, crook, a staff swung), point (spear, rapier, needle, quill, iron bar that stabs), flexible (whip, chain, flail, rope), launcher (bow, crossbow, gun, sling), focus (staff, wand, orb, book or symbol used for magic), shield, thrown (bomb, throwing knife, star), vessel (bottle, jug, pot, cup, ladle, lantern, horn), flat (book, tray, basket, board, cloth and anything that fits no other shape), unarmed (fist, foot or open casting hand), natural (claws, jaws, horns, a breath from the mouth), companion (an animal or spirit fighting beside the person)'
CELLS = ['idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'work', 'work-b', 'windup', 'attack']
FILL = """These are the texts from which 12 small pictures of one character in a 2D fantasy game are drawn. Turn them into data for the game's effects. Use only what the texts say.

{who}
{cells}

Answer with only JSON:
- "things": each thing the character ever holds or strikes with, up to 6: {{"name": 1 to 3 words, "shape": one of {shape}, "working end": in a few words the end that hits, cuts, shoots, pours or shines, "" for a flat thing}}. Two alike are two entries ("left club", "right club"). Not clothes, not things only standing there.
- "attack": how the attack is done, one word: {how}.
- "flies": what flies through the air at the enemy in the attack, one word of: {fly}; "" when nothing leaves the character.
- "cells": an object with the {n} picture names as keys, each {{"holds": the names of the things held in it, the weapon or main tool first, [] when none, "struck": the thing that is struck, pressed, dug or worked on at that very moment, "" when none or when the tool is only raised, "flies up": the effect that fits there: {flies}; "" when none, "effects": every kind of particle effect that the picture calls for besides that one, whatever would keep moving, shining, drifting, dripping or falling by itself, from the same list (sleep over a dozing head, music from a flute, glow from a lantern), [] when none, "pours": what liquid or sand runs, "" when none, "others": every other person, animal or ghost in it, "in the air": things in the air that nobody holds}}."""
os.makedirs(FX + '/table2', exist_ok=True)
def text(u):
    p = PEOPLE[u.replace('--', '/', 1)]; a = p['art']; return p, {n: a.get({'work': 'a', 'work-b': 'b'}.get(n, n)) or '' for n in CELLS}
def fields(u):
    f = f'{FX}/table2/{u}.json'
    if os.path.exists(f): return json.load(open(f))
    p, T = text(u); q = FILL.format(who=f"The character: {p['name']}. Carries: {p['kit']}." + (f" Also there while working: {p['art']['other']}." if p['art'].get('other') else ''), cells='\n'.join(f'{n}: {t}' for n, t in T.items()), shape=SHAPE, how=Q.HOW, fly=Q.FLIES, flies=', '.join(Q.WORKFX), n=len(CELLS))
    for _ in range(3):
        try: d = js(call([], q, {})); C = d['cells']; d['cells'] = {next((c[k] for k in ('cell', 'name', 'picture', 'pose') if c.get(k) in CELLS), CELLS[i] if len(C) == len(CELLS) else None): c for i, c in enumerate(C)} if isinstance(C, list) else C; assert set(d['cells']) >= set(CELLS); json.dump(d, open(f, 'w'), ensure_ascii=False); return d
        except Exception as e: err = e
    raise err
def told(u, g):
    d = fields(u); S = {t['name']: t for t in d['things']}; L = []; al = lambda v: ', '.join(map(str, v)) if isinstance(v, list) else str(v or '')
    for n in g:
        c = d['cells'].get(n) or (d['cells']['idle'] if n[:4] == 'walk' else {}); b = ['holds ' + ('; '.join(f"{x} ({S[x]['shape']}" + (f", its far end is {S[x]['working end']}" if S[x].get('working end') else '') + ')' for x in c.get('holds') or [] if x in S) or 'nothing')]
        for k, t in (('struck', 'works on or strikes'), ('flies up', 'effect there'), ('pours', 'pours'), ('effects', 'needs effects'), ('others', 'also there'), ('in the air', 'in the air')):
            if al(c.get(k)): b.append(f'{t}: {al(c[k])}')
        L.append(f'  {n}: ' + '. '.join(b) + '.')
    return '\nWhat was ordered for each cell is below. It tells you WHAT to look for; you find WHERE it is. The drawing decides: leave out what is not in it, add what is in it and not in the list. The first thing held is "main", the second "off"; mark the end that the list names as the far end.\n' + '\n'.join(L) + (f"\n  The attack: {d['attack']}" + (f", {d['flies']} flies at the enemy" if d.get('flies') else ', nothing flies') + '.' if 'attack' in g else '')
if __name__ == '__main__':
    U = PILOT[::2]; from concurrent.futures import ThreadPoolExecutor as X
    with X(8) as ex: list(ex.map(fields, U))
    print(time.strftime('%H:%M:%S'), 'table done', flush=True)
    h0 = read.hint; read.hint = lambda u, g: h0(u, g) + told(u, g)
    def one(z):
        u, k, t = z
        try: ask(u, k, load(u)[0], t); return 1
        except Exception as e: print('ERR', z, repr(e)[:200], flush=True); return 0
    with X(9) as ex: print('read', sum(ex.map(one, [(u, k, t) for t in ('-t', '-tb') for u in U for k in range(3)])), time.strftime('%H:%M:%S'), flush=True)
