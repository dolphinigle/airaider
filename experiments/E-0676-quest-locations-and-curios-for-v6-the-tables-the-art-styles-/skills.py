#!/usr/bin/env python3
"""E-0676, every skill on two curios and every kind of find twice, in pictures (the designer, 2026-12-26: "just images pls"): each before and after beside each other -> raw/round3/pilot/sk-<n>.webp and the page's section.
A row: (kind of find,) skill, curio, the merc's archetype if it is not the usual one. Doctor and Roguery: Talk instead of Work, for all of them have a dark second figure in the Work pictures (solo.py)."""
import glob, html, os, sys
from concurrent.futures import ProcessPoolExecutor
import stills as S
SKILLS = [
 ('Alchemy', 'caves-c5-1', None), ('Alchemy', 'p10-w4', None),
 ('Animal Handling', 't16-w6', None), ('Animal Handling', 'fest-w1', None),
 ('Artistry', 't16-w2', None), ('Artistry', 't16-w7', None),
 ('Athletics', 't16-w4', None), ('Athletics', 't16-w14', None),
 ('Cooking', 'p10-c1-2', None), ('Cooking', 't16-w16', None),
 ('Crafting', 't16-w1', None), ('Crafting', 't16-w3', None),
 ('Doctor', 'caves-c4-1', None), ('Doctor', 'doc-w1', None),
 ('Intimidation', 't16-w5', None), ('Intimidation', 'caves-w4', None),
 ('Leadership', 'caves-c2-1', None), ('Leadership', 'fest-c1-1', None),
 ('Lore', 't16-w15', None), ('Lore', 'p10-w8', None),
 ('Magic', 'fest-w3', None), ('Magic', 'caves-c4-2', 'frost'),
 ('Melee', 'p10-w1', None), ('Melee', 'p10-w2', 'polearm'),
 ('Mining', 'p10-c2-2', None), ('Mining', 'caves-w2', None),
 ('Nature', 't16-w12', None), ('Nature', 't16-w11', None),
 ('Negotiation', 't16-w10', None), ('Negotiation', 't16-w9', None),
 ('Ranged', 'caves-c5-2', None), ('Ranged', 'fest-w2', 'bow'),
 ('Roguery', 'fest-w4', None), ('Roguery', 'p10-c1-1', None),
 ('Smithing', 't16-w13', None), ('Smithing', 'p10-w5', None),
 ('Spirit', 't16-w8', None), ('Spirit', 'caves-c2-2', None),
 ('Survival', 'fest-c5-2', None), ('Survival', 'caves-c1-1', None),
 ('Tailoring', 'p10-w3', None), ('Tailoring', 'p10-w7', None)]
THINGS = [
 ('Loot box', 'Crafting', 'fest-c2-2', None), ('Loot box', 'Athletics', 'caves-c2-2', None),
 ('Gold', 'Melee', 'fest-c2-1', None), ('Gold', 'Roguery', 'caves-c1-2', None),
 ('Goods', 'Cooking', 'fest-c3-2', None), ('Goods', 'Tailoring', 'caves-c3-2', None),
 ('Material', 'Alchemy', 'fest-c3-1', None), ('Material', 'Smithing', 'caves-w2', None),
 ('Valuable item', 'Artistry', 'fest-c4-1', None), ('Valuable item', 'Crafting', 't16-w14', None),
 ('Heals the squad', 'Cooking', 'fest-c4-2', None), ('Heals the squad', 'Survival', 'caves-c4-1', None)]
ARCH = {'Magic': 'fire', 'Melee': 'two-handed-heavy', 'Ranged': 'crossbow', 'Spirit': 'holy'}
RACE = 'elf-woman orc-man easterner-woman catkin-man northerner-woman dragonkin-man southerner-woman wolfkin-man westerner-woman elf-man orc-woman easterner-man catkin-woman northerner-man dragonkin-woman southerner-man wolfkin-woman westerner-man'.split()
HAND = {'Doctor', 'Roguery'}
def rows(): return [(None, *r) for r in SKILLS] + list(THINGS)
def cast():   # stills.py's own merc when it has this skill, else a new one of the right archetype
    out, used, n = [], set(), 0
    for _, skill, id, arch in rows():
        _, s, u = S.CAST[id]
        if s != skill or arch or u in used:
            a = arch or ARCH.get(skill) or skill.lower().replace(' ', '-')
            while True:
                n += 1; c = [x for x in sorted(glob.glob(S.FX + f'data/{RACE[n % 18]}--{a}-*.json')) if os.path.basename(x)[:-5] not in used]
                if c: u = os.path.basename(c[0])[:-5]; break
        used.add(u); out.append(u)
    return out
def one(i):
    A = cast(); _, skill, id, _ = rows()[i]; q = S.CUR[id][0]; pose = next(p for s, _, p in q['skills'] if s == skill); o = f'sk-{i}'
    S.still(id, skill, A[i], [A[i // 6 * 6 + (i + n) % 6] for n in (2, 4)], 'Talk' + pose[4:] if skill in HAND and pose.startswith('Work') else pose, o); b = S.Image.new('RGB', (2420, 675), (16, 18, 20))
    for n, z in enumerate('ab'): b.paste(S.Image.open(f'raw/play/final/{o}-{z}.jpg').resize((1200, 675), S.Image.LANCZOS), (n * 1220, 0))
    b.save(f'raw/round3/pilot/{o}.webp', quality=86); return o
def section(pic):
    e = html.escape; out, last = '', None
    for i, (group, skill, id, _) in enumerate(rows()):
        q = S.CUR[id][0]; h = group or skill; t = next(t for s, t, _ in q['skills'] if s == skill)
        if group and not (last and last in {g[0] for g in THINGS}): out += '<h2>Treasure and other finds</h2>'
        if h != last: out += f'<h3>{e(h)}</h3>'; last = h
        out += f"<div class='tenx'><p><b>{e(q['name'])}.</b> {'<b>' + skill + ':</b> ' if group else ''}{e(t[0].upper() + t[1:])}. {e(q['after'])}</p>" + pic(f'sk-{i}', q['name'] + ', before and after') + '</div>'
    return out
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: print(*ex.map(one, map(int, sys.argv[1:]) if sys.argv[1:] else range(len(rows()))))
