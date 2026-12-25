"""After the relics are written: which of the designer's 34 subtypes (D-1103 point 727) each one is, as a hidden tag for events; the Type follows from it. python3 tag.py [id ..] -> raw/table/ID.tags"""
import os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); import table
TYPES = dict(Furniture='Chair, Table, Storage, Bed, Lighting', Clothing='Cape, Hat, Boots, Gloves, Clothes, Accessory', Metalwork='Melee Weapon, Ranged Weapon, Firearm, Armour, Restraints, Tool, Tableware, Contraption', Baubles='Valuables, Curio, Ingredient, Potion, Material', Literature='Scroll, Map, Book, Journal, Recipes', Artwork='Painting, Statue, Tapestry, Instruments, Trophy')
OF = {s: t for t, v in TYPES.items() for s in v.split(', ')}
def one(k):
    f = f'raw/table/{k}.tags'
    if os.path.exists(f): return
    R = list(table.rows([k])); L = '\n'.join(f'{i + 1} | {r[3]} | {r[6]}' for i, r in enumerate(R))
    p = f'''Each line below is a thing in a fantasy game: number | what it is | how it looks. A game event may say "they gave us a sword" or "there was a map in the chest", and then the game needs a thing of that kind. For each thing choose the ONE kind that a player would agree it is.

Kinds: {", ".join(OF)}.
What the less plain ones cover: Storage = anything things are kept in, also racks, cages, barrels and bags. Lighting = lamps, lanterns, candles, fires. Cape = cloaks, coats and robes. Hat = everything on the head, also crowns, masks and helmets made for show. Accessory = belts, scarves, eyeglasses, badges, bags worn on the body. Armour = shields too. Tool = anything worked with by hand. Tableware = pots, cups, bowls, cutlery, bottles for the table. Contraption = machines, clockwork, things with moving parts, big workshop fittings. Valuables = jewels, rings, money, gold things. Curio = charms, holy things, toys, games and odd small things. Ingredient = food, plants, spices. Material = cloth, ore, wood, hides, feathers. Journal = diaries, ledgers, letters. Recipes = cookbooks and formulas. Trophy = heads, horns, cups and prizes. Instruments = what makes music or a signal: bells, drums, horns.

{L}

Answer with one line for each thing and nothing else: number | kind'''
    r = subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', 'low', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--system-prompt', 'You sort things into kinds.'], input=p, capture_output=True, text=True, timeout=300, cwd='/tmp').stdout
    g = dict(re.findall(r'^(\d+) \| (.+?)\s*$', r, re.M)); o = [g.get(str(i + 1), '') for i in range(len(R))]
    if any(x not in OF for x in o): return print(k, 'BAD', [x for x in o if x not in OF])
    open(f, 'w').write('\n'.join(o) + '\n')
if __name__ == '__main__':
    with ThreadPoolExecutor(6) as ex: list(ex.map(one, sys.argv[1:] or [k for k in table.EFF if os.path.exists(f'raw/table/{k}.txt')]))
    import collections; C = collections.Counter()
    for k in table.EFF:
        if os.path.exists(f'raw/table/{k}.tags'):
            for r, t in zip(table.rows([k]), open(f'raw/table/{k}.tags').read().split('\n')): C[(t, r[1])] += 1
    print('kind: how many at 2, 3, 4, 5 stars'); [print(f'  {OF[t]} / {t}:', [C[(t, s)] for s in (2, 3, 4, 5)], '<- EMPTY' if any(not C[(t, s)] for s in (2, 3, 4, 5)) else '') for t in OF]
