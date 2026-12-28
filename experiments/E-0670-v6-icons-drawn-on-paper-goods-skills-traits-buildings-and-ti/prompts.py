"""Writes prompts/ID.txt for the first icon sheets: python3 prompts.py"""
WAY = dict(
 a="Each is drawn by hand on paper: a dark brown ink line of medium weight, a little uneven, then coloured with soft watercolour in two or three tones that stay inside the line. Muted, earthy colours with one clear accent. A small spot of bare light on metal and glass.",
 b="Each is a small colour woodcut: bold carved dark brown lines, shadows cut as a few short strokes, and two or three flat matte inks printed under the lines.",
 c="Each is painted by hand on paper: a firm dark brown ink outline, thickest around the shape, filled with opaque matte paint in clear strong colours, one light side and one shadow side with a crisp edge between them.")
ICONS = [["a thick gold coin with a crown stamped on it", "a violet cut gem", "a round golden face with a warm smile", "an open black iron shackle on a short chain"],
 ["a smith's hammer lying on an anvil", "a frying pan with a fried egg", "two crossed swords", "a round glass flask of bubbling green liquid"],
 ["a round loaf of bread with a scored crust", "three planks tied in a bundle with rope", "a small corked bottle of red potion", "a pair of brown leather boots"],
 ["a lion's head, seen from the front", "a bare muscular arm, flexed", "an hourglass with sand running", "a wide flat paintbrush, its tip wet with green paint"]]
ORD = ["Top row", "Second row", "Third row", "Bottom row"]
END = "No lettering, no frames, no badges, no cast shadows on the ground. Everything around the objects is fully transparent."
def grid(rows): return '\n'.join(f"{o}, from the left: {'; '.join(r)}." for o, r in zip(ORD[:len(rows) - 1] + ['Bottom row'], rows))
P = {f'ic-{k}': f"""Sixteen icons for a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, four rows of four, evenly spaced, every icon the same size with wide clear gaps between them.

{w} All sixteen look made by the same hand.

{grid(ICONS)}

Each icon is one bold object with a simple shape, easy to know at the size of a fingernail. {END}""" for k, w in WAY.items()}
P['bld'] = f"""Twelve small building icons for a fantasy game whose whole interface looks like paper and ink. 4:3 landscape sheet, three rows of four, evenly spaced, every icon the same size with wide clear gaps between them.

{WAY['a']} All twelve look made by the same hand.

{grid([["a farm: a small thatched barn beside a patch of cabbages", "a smithy: a small stone house with a glowing forge under its porch", "a tavern: a small timbered house with a big mug on its sign", "a prison: a small squat stone tower with a barred window"],
 ["the inside of a farm as a tiny room with its front wall taken away: rows of cabbages in soil, a hoe against the wall", "the inside of a smithy as such a tiny room: a glowing forge and an anvil", "the inside of a tavern as such a tiny room: a bar with a barrel and mugs", "the inside of a prison as such a tiny room: a cell with an iron barred door and a bench"],
 ["a farm as one object: a wheat sheaf with a sickle", "a smithy as one object: an anvil with a glowing horseshoe on it", "a tavern as one object: a foaming wooden mug", "a prison as one object: a heavy iron padlock"]])}

Each icon has a simple bold shape, easy to know at the size of a thumbnail. {END}"""
P['tile'] = f"""Nine little work places for a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, three rows of three. Each is a square picture with soft hand-torn paper edges, filled to its edges, all the same size with even gaps between them.

{WAY['a']} All nine look made by the same hand and are seen from the same high angle, looking down.

{grid([["a farm field of carrots in dug rows", "a farm field of ripe wheat", "a farm field of flax with blue flowers"],
 ["a smithy corner with an anvil, a hammer and iron bars", "a smithy corner with a grindstone and swords waiting to be sharpened", "a smithy corner with a half-finished breastplate on a workbench"],
 ["a kitchen corner with a brick oven and loaves on a paddle", "a kitchen corner with a soup cauldron over a fire", "a kitchen corner with wheels of cheese and a press"]])}

Each has one or two large things, easy to tell apart at the size of a postage stamp. No people, no lettering. Everything outside the nine pictures is fully transparent."""
for k, t in P.items(): open(f'prompts/{k}.txt', 'w').write(t)
# four to a call from here on (D-1103 point 2554): the tiles the Farm and Smithy screens still lack
def four(what, L): return f"""Four little work places of {what} for a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, two rows of two. Each is a square picture with soft hand-torn paper edges, filled to its edges, all the same size with even gaps between them.

{WAY['a']} All four look made by the same hand and are seen from the same high angle, looking down.

Top left: {L[0]}. Top right: {L[1]}. Bottom left: {L[2]}. Bottom right: {L[3]}.

Each has one or two large things, easy to tell apart at the size of a postage stamp. No people, no lettering. Everything outside the four pictures is fully transparent."""
F = {'t4-farm': ('a farm', ["an orchard with four round apple trees full of red apples", "a field of tulips in stripes of red, pink and yellow", "a field of tobacco plants with big flat leaves", "a bare field of freshly raked furrows with a small wooden rake"]),
 't4-smithy1': ('a smithy', ["a small brick furnace pouring glowing iron into moulds, dark ingots beside it", "a stone furnace glowing white, with a stack of bright steel bars", "a long chain of big iron links coiled round an anvil", "a workbench with an iron hammer, an axe and a saw"]),
 't4-smithy2': ('a smithy', ["a workbench with a bright steel pickaxe, a wrench and tongs", "a half-built square iron cage with thick bars", "one ornate golden-hilted sword on a blue velvet cloth", "a cold empty corner of bare stone flags with an unlit hearth"])}
for k, (w, L) in F.items(): open(f'prompts/{k}.txt', 'w').write(four(w, L))
# the main icon style, picked (point 2559): B, four to a call
def icons4(L): return f"""Four icons for a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, two rows of two, every icon the same size with wide clear gaps between them.

Each is a small colour woodcut: bold carved dark brown lines, shadows cut as a few short strokes, and two or three flat matte inks printed under the lines. All four look made by the same hand.

Top left: {L[0]}. Top right: {L[1]}. Bottom left: {L[2]}. Bottom right: {L[3]}.

Each icon is one bold object with a simple shape, easy to know at the size of a fingernail. {END}"""
B4 = {'w-bld': ["a wheat sheaf with a sickle", "an anvil with a glowing horseshoe lying on it", "a foaming wooden mug", "a heavy iron padlock"],
 'w-mix': ["a pair of black iron shackles joined by a short chain", "a bare muscular arm and shoulder, flexed, a leather band round the wrist", "a stack of three dark grey iron ingots", "a stack of three pale blue-white steel bars, shining"]}
B4['w-bld-s'] = B4['w-bld']
for k, L in B4.items(): open(f'prompts/{k}.txt', 'w').write(icons4(L))
# the same tiles as colour woodcuts, the icons' style
VEG, GR, FL = "a vegetable field: rows of round green cabbages and carrots with orange tops showing", "a field of ripe wheat", "a field of flax with bright blue flowers"
ARMS, ARMO = "a grindstone throwing sparks, with a broad sword on it and a red round shield beside it", "a polished breastplate on a wooden stand, a helmet beside it"
C = {'c4-farm1': ('a farm', [VEG, GR, FL, F['t4-farm'][1][0]]), 'c4-farm2': ('a farm', F['t4-farm'][1][1:] + ["a field of dark purple mandrake plants, pale roots showing in the soil"]),
 'c4-smithy1': F['t4-smithy1'], 'c4-smithy2': ('a smithy', F['t4-smithy2'][1][:2] + [ARMS, ARMO]), 'c4-smithy3': ('a smithy', F['t4-smithy2'][1][2:] + ["three big interlocking brass gears on a workbench", "a stack of leather hides beside a cutting table"])}
W4 = "Each is a small colour woodcut: bold carved dark brown lines, shadows cut as a few short strokes, and three or four flat matte inks printed under the lines, a different leading colour for each picture."
for k, (w, L) in C.items(): open(f'prompts/{k}.txt', 'w').write(four(w, L).replace(WAY['a'], W4).replace('soft hand-torn paper edges', 'straight edges'))
# round 7 (2026-12-26): a building's icon as a hanging shop sign, and one sample from every group of icons.txt
def signs(L): return f"""Four shop signs, icons for a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, two rows of two, every sign the same size with wide clear gaps between them.

Each is a small colour woodcut: bold carved dark brown lines, shadows cut as a few short strokes, and two or three flat matte inks printed under the lines. All four look made by the same hand.

All four are the same sign: a broad wooden board with a rounded bottom, hanging by two short chains from a black iron bar. The board is pale wood, and one big object fills it almost to its edges. On the top left sign: {L[0]}. Top right: {L[1]}. Bottom left: {L[2]}. Bottom right: {L[3]}.

Each object has a simple shape, easy to know at the size of a fingernail. {END}"""
S = {'s-obj': ["a black anvil", "a black cooking pot", "two crossed pickaxes", "a foaming wooden mug"],
 's-fix': ["a brick furnace with a glowing orange fire", "a domed brick oven with a loaf of bread in its mouth", "a dark mine tunnel held up by wooden beams, rails running into it", "a big wooden barrel with a tap"]}
for k, L in S.items(): open(f'prompts/{k}.txt', 'w').write(signs(L))
# one line a sample: group of icons.txt | the icon | what is drawn
SAMPLES = [l.split(' | ') for l in """Goods | Cheese | a round yellow wheel of cheese with one wedge cut out
Skills and attributes | Mining | a miner's pickaxe
Peoples, bodies, marks | Wolfkin | a grey wolf's head, seen from the side
Personality and mood | Proud | a peacock with its tail fanned out
Backgrounds | Witch | a tall pointed black hat with a purple band and a wide brim
Fighting styles | Weapon and shield | a round red shield with a sword standing behind it
Injuries | Arm | a bent arm resting in a white cloth sling
Damage types | Lightning | a jagged yellow lightning bolt
Needs | Baths | a wooden bathtub full of white foam
Factions | Western Kingdom | a golden lion standing on its hind legs on a round blue emblem
Quest and elite mods | Vampiric | a black bat with spread wings and red eyes
Attack changes | Poisonous | a dagger dripping with green poison
Abilities | Shield Wall | three tall blue shields standing side by side, overlapping
Battle items | Shrapnel Bomb | a round black iron bomb studded with nails, its fuse burning
Prizes and items | Reroll orb | a blue glass orb with two white arrows chasing each other in a circle inside it
Relics | Squad leader | a red war banner on a pole with one big golden star on it
Moodlets | Letter from home | an open envelope with a letter peeking out, a red heart on the letter
Weather and seasons abroad | Blood Moon | a full blood-red moon with a thin dark cloud across it
Company numbers | Manpower | two soldiers' heads in steel helmets, side by side
Time | Autumn | an orange maple leaf
Menus and layers | Build | a mason's trowel with a dab of mortar on it
Parts of the build menu and tabs | Gatherers | a woven basket with a small sickle leaning on it
Buttons | Dismiss | a wooden door standing half open in its frame
What a unit is or does | Idle | a yellow crescent moon wearing a blue nightcap
States of things and buildings | Spoils | a brown rotten apple with a bite out of it and a fly on it
Upgrades of their own | Night Patrols | a lit iron lantern with a ring handle
Quest and route | Difficulty | a white skull, seen from the front
Marks in a fight | Stunned | three yellow stars circling on a swirl
Paper and events | Festival | a string of three round paper lanterns, red, yellow and blue
Bonds | Lovers | two red hearts overlapping, one arrow through both
Map | Our fort | a small round stone tower with a red flag on top
Settings, sound, saves | Music | a wooden lute""".split('\n')]
for i in range(8): open(f'prompts/k-{i}.txt', 'w').write(icons4([x[2] for x in SAMPLES[i::8]]))  # every eighth, so a sheet mixes the groups
TS = [('Goods tiles', 'Kitchen: Bread', "a kitchen's brick oven with golden loaves on a wooden paddle"), ('Embassy, empty and winter tiles', 'Embassy: Kingdom', "a wooden wagon heaped with gifts, covered in blue cloth with a golden lion on it"), ('Embassy, empty and winter tiles', 'Winter: Farm', "a farm field asleep under thick snow, the rows just showing, a snowy rake"), ('Second recipe tiles', 'Kitchen: Soup of fish', "a kitchen's black cauldron of soup over a fire, two whole fish beside it")]
open('prompts/k-tiles.txt', 'w').write(four('a fort', [x[2] for x in TS]).replace(WAY['a'], W4).replace('soft hand-torn paper edges', 'straight edges'))
# round 8 (2026-12-26): the nine factions' emblems, their marks and colours from v5's data/factions.ts, drawn as on v5's wax seals (E-0469)
FAC = [('Northern Jarldom', 'jarldom', "two crossed white battle axes, blades up, on a round slate-blue disc"), ('Western Kingdom', 'kingdom', "a whole golden lion standing on its hind legs, facing left, on a round royal blue disc"), ('Eastern Empire', 'empire', "one black paper lantern with a tassel, glowing red between its ribs, on a round crimson disc"),
 ('Southern Isles', 'isles', "a teal sun with rays rising over three teal waves, on a round saffron yellow disc"), ('Wolfkin Tribes', 'tribes', "one curved ivory fang, its point down, on a round brown-grey disc"), ('Catfolk Bazaar', 'bazaar', "one ornate golden key, upright, on a round violet disc"),
 ('Elven Woods', 'woods', "one green leaf, its tip up to the right, on a round cream white disc with a green rim"), ('Dragon Throne', 'throne', "a closed iron-bound chest with an orange ember glowing in its keyhole, on a round black disc with an orange rim"), ('Orc Horde', 'horde', "one curved red tusk, its point up, on a round charcoal black disc with a red rim")]
X = ["a bandaged hand and forearm, white cloth wrapped from the knuckles to the elbow, a spot of red on it", "one red paper lantern with black ribs and a tassel, on a round black disc with a crimson rim", "two curved red tusks side by side, points up, on a round charcoal black disc with a red rim"]
D = [f[2] for f in FAC] + X
for i in range(3): open(f'prompts/f-{i}.txt', 'w').write(icons4(D[i * 4:i * 4 + 4]))
# the three that missed their seal's colours, and the arm with a clean end
open('prompts/f-3.txt', 'w').write(icons4(["two crossed white battle axes, blades up, on a round dark stone grey disc", "one solid black paper lantern with a black tassel, only thin red lines for its ribs, on a round crimson red disc", "a closed treasure chest of brown wood with golden bands, an orange glow in its keyhole, on a round black disc with an orange rim", X[0] + ", the bandage ending in a neat straight edge at the elbow"]))
# round 9 (2026-12-26): the 28 personality and mood icons, the pilot (concepts.txt)
CON = [l.strip().split(' | ') for l in open('concepts.txt') if ' | ' in l and l[0] != '#']
for i in range(7): open(f'prompts/p-{i}.txt', 'w').write(icons4([c[1] for c in CON[i::7]]))  # every seventh: trait n is sheet n % 7, place n // 7
# round 10 (2026-12-26): four of each group from the whole table (table.txt, four.txt)
import os, table
Q4 = [(i, g, n.split('; ')) for i, g, n in (l.strip().split(' | ') for l in open('four.txt') if l[0] != '#')]
def tiles4(L): return four('a fort', L).replace(WAY['a'], W4).replace('soft hand-torn paper edges', 'straight edges')
for i, g, N in Q4:
  if not os.path.exists(f'raw/pics/{i}.png'): open(f'prompts/{i}.txt', 'w').write((signs if g == 'Buildings' else tiles4 if 'tiles' in g else icons4)([table.T[g][n] for n in N]))
# (u-gat, drawn first: the same slice in pale wood, too like the Workshops when small)
# round 11 (2026-12-26): the sign differs by family of buildings (the designer: "make the signage different per family of buildings")
BAR = 'from a black iron bar'
FAM = [('u-pre', 'Prestige', f"a violet cloth banner with a golden fringe, its bottom edge cut into two points, hanging {BAR}. One big object, all in gold, fills the cloth almost to its edges", ['Library', 'Colosseum', 'Zoo', 'Port']),
 ('u-gat2', 'Gatherers', f"a round slice of a tree trunk with rough dark bark all round its edge, hanging by two ropes {BAR}. The cut face is painted leaf green, and one big object in light colours fills it almost to its edges", ['Farm', 'Mine', "Hunter's Lodge", 'Work Yard']),
 ('u-wrk', 'Workshops', f"a broad wooden board with a rounded bottom, hanging by two short chains {BAR}. The board is pale wood, and one big object fills it almost to its edges", ['Smithy', 'Kitchen', 'Tailor', 'Alchemy Lab']),
 ('u-mor', 'Morale', f"a wide oval board painted warm yellow with a red rim, hanging by two short chains {BAR}. One big object fills it almost to its edges", ['Tavern', 'Bathhouse', 'Dormitory', 'Infirmary']),
 ('u-cap', 'Captives', f"a square plate of dark grey iron with a big rivet in each corner, hanging by two heavy chains {BAR}. One big object in pale bone white and rust red fills it almost to its edges", ['Prison', 'Pillory Hall', 'Watchtower', 'Captive Market']),
 ('u-qst', 'Quest and other', f"a wooden board shaped like a knight's shield, painted deep blue with a pale rim, hanging by two short chains {BAR}. One big object in light colours fills it almost to its edges", ['War Room', 'Inn', 'Market', 'Embassy'])]
def famsign(d, L): t = signs(L); a = t.index('All four are the same sign: ') + 28; b = t.index(' On the top left sign'); return t[:a] + d + '.' + t[b:]
for i, g, d, N in FAM:
  if not os.path.exists(f'raw/pics/{i}.png'): open(f'prompts/{i}.txt', 'w').write(famsign(d, [table.T['Buildings'][n] for n in N]))
# Roguery is also the brewers' skill (the designer, 2026-12-26: "roguery in this game is used for brewing so do add that aspect in the icon"): four ideas
ROG = ["a small wooden beer barrel wearing a thief's black eye mask", "a foaming wooden mug in front of two crossed lockpicks", "a brown stoneware liquor jug wearing a thief's black eye mask", "a hand in a black glove holding up a foaming wooden mug"]
open('prompts/r-rog.txt', 'w').write(icons4(ROG))
# the Elf without a ring (the designer), and the three drawings that came out cut off
RE = [('Peoples, bodies, marks', 'Elf'), ('Injuries', 'Leg'), ('Quest and elite mods', 'Herculean'), ('Company numbers', 'Control')]
if not os.path.exists('raw/pics/r-elf.png'): open('prompts/r-elf.txt', 'w').write(icons4([table.T[g][n] for g, n in RE]))
# Soldier without the drum (the designer: "soldier is bad with drums, it looks like a marching band"): four ideas
SOL = ["an open steel helmet with a wide round brim and a leather chin strap", "a grown soldier's head and shoulders in a steel helmet and a red tunic, a spear upright beside him", "a tall red shield with a steel rim, a spear standing behind it", "a steel breastplate worn over a red tunic with short sleeves"]
open('prompts/r-sol.txt', 'w').write(icons4(SOL))
# Discipline in iron (the designer: "discipline should be restraints, eg collar, shackles thingsl ike that. definitely iron"): four ideas, none like Terror's one open shackle
DIS = ["a heavy black iron collar with a chain running down from it to two black iron wrist shackles", "a thick closed black iron collar with a big ring at the front", "a pair of heavy black iron wrist shackles hanging crossed from one iron ring", "a straight black iron bar with a closed iron cuff at each end"]
open('prompts/r-dis.txt', 'w').write(icons4(DIS))
# Control as chains (the designer: "control bad, probably just chains or something"): four ideas, none like the good Chains (four loose links)
CTL = ["two heavy black iron chains crossed in an X, pulled tight", "a clenched bare fist gripping a black iron chain, its ends hanging down", "a black iron chain wound tight round a wooden post", "a ring made of black iron chain links, closed with a golden padlock"]
open('prompts/r-ctl.txt', 'w').write(icons4(CTL))
# The tab Captive buildings as a cage (the designer: "captive building icon should be like a cage or something"): four ideas, none like the good Cages (square, empty)
CAG = ["a tall black iron cage with a round domed top, hanging from a chain, empty", "a tall black iron cage with a domed top, its door standing open", "an iron cage on four wooden wagon wheels, empty", "a wide black iron cage with a big golden padlock on its door"]
open('prompts/r-cag.txt', 'w').write(icons4(CAG))
# The tab Quest buildings as a notice board (the designer: "quest should be notice board with quests plastered over it"), two ideas, with its two neighbours: the menus Quests and Week plan (which was a board of notes too)
QST = [('Quest buildings A', "a wooden notice board plastered all over with overlapping paper notices, some with red seals"), ('Quest buildings B', "a wooden notice board on two posts with a small pointed roof, plastered all over with overlapping paper notices"), ('Menu: Quests', "one paper notice with a red wax seal, held by a dagger stuck through its top"), ('Menu: Week plan', "a black slate in a wooden frame with a row of seven white chalk marks, three of them ringed")]
open('prompts/r-qst.txt', 'w').write(icons4([w for _, w in QST]))
# round 13: eight that the check found at fault (three faces that looked too young, cut-off shapes, a stray mark, a tub for a cup)
FIX = [('Paper and events', 'Someone joins'), ('Buttons', 'Everyone'), ('What a unit is or does', 'Wanted by a side quest'), ('Peoples, bodies, marks', 'Tough'), ('What a unit is or does', 'On a quest'), ('Upgrades of their own', 'Own comforts'), ('Injuries', 'Leg'), ('Attack changes', 'Keen')]
for i in range(2):
  if not os.path.exists(f'raw/pics/r-fix{i}.png'): open(f'prompts/r-fix{i}.txt', 'w').write(icons4([table.T[g][n] for g, n in FIX[i * 4:i * 4 + 4]]))
# round 14 (2026-12-26): the designer's notes on all of them; and every building as a plain icon, the family's sign drawn empty, code puts them together (signs.py)
def named(L): return [table.T[g][n] for g, n in L]
G_, S_, P_ = 'Goods', 'Skills and attributes', 'Peoples, bodies, marks'
NEW = [(G_, 'Mana'), (S_, 'Crafting'), (P_, 'Elf'), ('Company numbers', 'AI credit'), (G_, 'Glassware'), (S_, 'Artistry'), (P_, 'Northerner'), ('Injuries', 'Face'), (G_, 'Elixir'), (S_, 'Strength'), ('Backgrounds', 'Artist'), (S_, 'Constitution'),
 (G_, 'Liqueur'), (S_, 'Intelligence'), ('What a unit is or does', 'On a quest'), ('Prizes and items', 'Trade attributes'), (G_, 'Spirit essence')]
ALT = [('Mana', 'a round ball of swirling bright blue light with white stars in it'), ('Strength', 'the huge bare arm of a burly bearded man, seen from the front, flexed, his thick shoulder and heavy biceps filling the picture, the fist up'), ('Elf', "a grown elf man's head, seen from the side: one pointed ear, a sharp nose and chin, short brown hair, a green pointed cap with a feather")]
L14 = named(NEW) + [w for _, w in ALT]
NT = [('Goods tiles', x) for x in ('Mage Tower: Mana', 'Alchemy Lab: Elixir', 'Brewery: Liqueur', 'Shrine: Spirit essence')]
BLD = list(table.T['Buildings']); BL = [table.T['Buildings'][n] for n in BLD] + ['a black iron furnace with a glowing mouth', 'a wooden chest with an iron lock', 'a tall stone tower with a pointed blue roof']  # 53, and three spares to fill the last sheet
SIGN = [('pre', 'a violet cloth banner with a golden fringe, its bottom edge cut into two points, hanging from a golden rod'), ('gat', 'a round slice of a tree trunk with rough dark bark all round its edge, its cut face painted leaf green, hanging by two ropes from a wooden bar'), ('wrk', 'a broad pale wooden board with a rounded bottom, hanging by two short chains from a black iron bar'), ('mor', 'a wide oval board painted warm yellow with a red rim, hanging by two short chains from a black iron bar'),
 ('cap', 'a square plate of dark grey iron with a big rivet in each corner, hanging by two heavy chains from a black iron bar'), ('qst', "a wooden board shaped like a knight's shield, painted deep blue with a pale rim, hanging by two short chains from a black iron bar"), ('alt1', 'a square sheet of cream parchment with curling corners, hanging by two strings from a wooden bar'), ('alt2', 'a round board painted dark red with a golden rim, hanging by two short chains from a black iron bar')]
def empty(L): t = icons4(L); a = 'Each icon is one bold object'; return t.replace('Four icons for', 'Four empty hanging signs for').replace('every icon the same size', 'every sign the same size').replace(t[t.index(a):t.index('No lettering')], 'Every sign is blank: its face is one plain flat surface with nothing on it, and as large as it can be; the bar and chains above it are short. ')
def once(i, w):
    if not os.path.exists(f'raw/pics/{i}.png'): open(f'prompts/{i}.txt', 'w').write(w)
for i in range(5): once(f'n-{i}', icons4(L14[i::5]))
once('n-t', tiles4(named(NT)))
for i in range(14): once(f'b-{i:02}', icons4(BL[i::14]))
for i in range(2): once(f'sg-{i}', empty([w for _, w in SIGN[i * 4:i * 4 + 4]]))
# round 15: Strength again (the first new arm was only fairly muscular and badly cut off): four ideas
STR = ["the bare arm of a huge muscular man, flexed at a right angle, seen from the side: an enormous round biceps, a bulging triceps, a hairy forearm as thick as a leg, a big closed fist, and a full round shoulder where the arm ends", "a huge bearded bare-chested man flexing both arms, from the waist up, his arms enormous and hairy", "an enormous hairy forearm and closed fist standing upright on its elbow", "two enormous hairy arms, hands gripped together, in an arm wrestling match"]
once('r-str', icons4(STR))
# round 16: pale faces like the Workshops', the family's colour only in the border (the designer: "maybe just the border color?")
SIGN2 = [('pre', 'a pale cream cloth banner with a thick violet border all round and a golden fringe, its bottom edge cut into two points, hanging from a golden rod'), ('gat', 'a round slice of a tree trunk, its cut face pale wood, with a thick leaf green ring painted round its edge, hanging by two ropes from a wooden bar'),
 ('mor', 'a wide oval board of pale cream wood with a thick warm orange-yellow border, hanging by two short chains from a black iron bar'), ('cap', 'a square board of pale grey wood in a thick black iron frame with a big rivet in each corner, hanging by two heavy chains from a black iron bar'),
 ('qst', "a board of pale cream wood shaped like a knight's shield, with a thick deep blue border, hanging by two short chains from a black iron bar"), ('alt1', 'a square sheet of cream parchment with curling corners, hanging by two strings from a wooden bar'), ('alt2', 'a round board of pale cream wood with a thick dark red border, hanging by two short chains from a black iron bar'), ('alt3', 'a wide six-sided board of pale cream wood with a thick teal border, hanging by two short chains from a black iron bar')]
for i in range(2): once(f'sg-{i + 2}', empty([w for _, w in SIGN2[i * 4:i * 4 + 4]]).replace('No lettering, no frames, no badges', 'No lettering, no badges').replace('its face is one plain', 'inside the border its face is one plain pale'))
# round 17 (Codex): two that were hard to see on a pale board; two ideas each, the first in use
PAL = ['one red shirt and one blue shirt pegged on a short washing line', 'a black slate board with a brown wooden frame, five big thick white chalk tally strokes on it', 'a wooden washtub with a blue shirt over its rim and white soap suds', 'a black slate with a brown wooden frame and one big white chalk letter A on it, a short iron chain hanging from its corner']
once('r-pal', icons4(PAL))
# the two orbs for relics (D-1103 point 3262's answer; the Inventory, E-0711): idea A on top, idea B below. draw-codex.sh orb-0
open('prompts/orb-0.txt', 'w').write(icons4(["a blue glass orb with two white arrows chasing each other in a circle inside it", "a golden glass orb with one thick white plus sign inside it", "a blue glass orb with a white die inside it", "a golden glass orb with short golden rays shining out all around it"]))
