"""The land's layers at the fort's own size (point 3076): a slice of the real fort with its people stands at the left of every plan, so the painter sees how big a leaf is; it is cut off afterwards.
  python3 scale.py plan           -> raw/earth/plan-{ground,near,mid}.png
  python3 scale.py cut <season>   -> raw/pics/sc-<layer>-<season>.png from raw/pics/<layer>-<season>-raw.png
All 2172x724. ground: 1250 x 417 of the page's units, the line 125 down. near, mid: 2790 x 930, the line at the bottom."""
import sys, os, numpy as np, words as W; from PIL import Image
LINE = 700; X = (842, 1132); V = {'ground': (1250, 125), 'near': (2790, 930), 'mid': (2790, 930)}   # units wide, units above the line
if sys.argv[1] == 'plan':
    B = Image.open('raw/bare/big-t2.png').convert('RGB')
    for k, (w, up) in V.items():
        z = 2172/w; P = Image.new('RGB', (2172, 724), (255, 0, 255)); up2 = min(up, LINE); S = B.crop((2*X[0], 2*(LINE-up2), 2*X[1], 2*LINE)); S = S.resize((round((X[1]-X[0])*z), round(up2*z)), Image.LANCZOS); y = round(up*z)
        if k == 'ground': P.paste((122, 82, 48), (0, y, 2172, 724))
        P.paste(S, (0, y-S.height)); P.save(f'raw/earth/plan-{k}.png'); print(k, S.size, f'a person about {50*z:.0f} px')
    r = W.L['Forest']; ST = 'Style: Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows. Vibrant colors. No other buildings, no people outside, no animals, no writing.'
    SIZE = 'At the left stands a slice of a fort, five floors high, with people in its rooms. It shows how big everything is.'
    KEEP = 'The fort slice stays exactly as it is. The rest stays flat pure magenta (#FF00FF), where the game puts its own sky and other layers, with a crisp edge: no sky, cloud, mist or glow. No magenta or pink in the land.'
    T = {'ground': f"""The attached plan is a piece of a side-on game. {SIZE.replace(', five floors high,', '')} The flat brown area is the ground, cut straight through and seen from the side. Paint only the flat brown area.

Along the brown's top line, level with the fort's foot, lies the surface: SURF. Everything has the size it has for those people: grass reaches their ankles, a leaf is a dot. The surface is a thin level edge that runs to the right end of the picture.

Right under it is the solid earth, down to the bottom: black earth with a few thin roots and small round stones, one calm dark mass in large simple shapes, that darkens a little with depth.

{KEEP} {ST}
""", 'near': f"""The attached plan is one layer of a side-on game's background. {SIZE} Paint the land right behind the fort, over the whole width to the right of the slice: a meadow in the woods with low ferns, bluebells, bushes, mossy stones, and a few old oaks. A forest country in summer, deep green, at midday, in even light.

Everything has the size it has for those people: grass reaches their ankles, ferns their knees, bushes their chests, and an old oak is as high as three floors of the fort, its leaves too small to tell apart, drawn as masses. The meadow fills the lowest eighth of the picture down to the bottom edge. The oaks stand in the last fifth at the right and just right of the slice, within a fifth of the width; between them only the low plants.

{KEEP} {ST}
""", 'mid': f"""The attached plan is one layer of a side-on game's background. {SIZE} Paint the land some way behind the fort, over the whole width to the right of the slice: rolling meadow with groups of oaks and beeches, a small lake right of the middle, a stream. A forest country in summer, deep green, at midday, in even light.

It lies a few hundred steps away, so everything is smaller than at the fort: a whole tree is about as high as one and a half floors, its crown a simple round mass, single leaves, flowers and grass blades too small to see. The meadow rises gently and fills the lowest third of the picture down to the bottom edge; the trees' crowns make its top line, at different heights, with open gaps. Medium outlines, colours a little softer than close by.

{KEEP} {ST}
"""}
    G = {'summer': 'short deep green grass and moss with a few tiny white flowers', 'spring': 'short fresh light green grass with a few tiny bluebells', 'autumn': 'short yellowing grass with tiny orange and brown fallen leaves in it', 'winter': 'a thin smooth layer of clean snow'}
    SE = {'spring': r['spring'] + '; fresh light green grass', 'autumn': r['autumn'] + '; tiny fallen leaves on the ground', 'winter': r['winter'] + '; clean snow on the ground, water frozen pale blue, and the trees have lost their leaves'}
    for k, t in T.items():
        open(f'prompts/{k}-summer-raw.txt', 'w').write(t.replace('SURF', G['summer']))
        for s in ('spring', 'autumn', 'winter'):
            ch = f'Change only the thin surface along the top of the ground: {G[s]}. It keeps its place, its thinness and its small size; the earth below stays exactly as it is.' if k == 'ground' else f'Paint the same land in {s}: {SE[s]}. Every tree, bush, stone and shoreline keeps its exact place, size and outline; only the season changes.'
            open(f'prompts/{k}-{s}-raw.txt', 'w').write(f'The attached picture is one layer of a side-on game, a forest country in summer. {ch}\n\n{KEEP} The light stays even, as at midday. The same style.\n')
else:
    for k, (w, up) in V.items():
        f = f'raw/pics/{k}-{sys.argv[2]}-raw.png'
        if os.path.exists(f): P = Image.open(f).convert('RGB').resize((2172, 724)); P.crop((round((X[1]-X[0]+14)*2172/w), 0, 2172, 724)).save(f'raw/pics/sc-{k}-{sys.argv[2]}.png')
