"""The final concept pictures (point 3080), from views.txt and Clean Cel B.
  python3 final.py plan <Country> ...   -> raw/earth/f-<country>.png (the real fort on magenta, the ground below its foot flat brown), prompts/f-<country>-<a|b>.txt
  then ./draw.sh f-<country>-a 1672x941 raw/earth/f-<country>.png
  python3 final.py lay <country>-<a|b> ...   -> raw/pics/<id>r.png: the real rooms laid back in"""
import sys, json, numpy as np, earth as E; from PIL import Image; H = E.H
K = ['name', 'fort', 'far', 'middle', 'near', 'ground', 'earth', 'light']; V = {r['name']: r for r in (dict(zip(K, [c.strip() for c in l.split(' | ')])) for l in open(H + '/views.txt') if l[0] != '#')}
ST = json.load(open(H + '/../../v5/src/unitart/illustration-style.json'))['rendering']
def text(r): return f"""A breathtaking landscape for a fantasy game, wide, 16:9, on a clear summer day, with a mercenary company's fort standing in the middle of it. The fort is seen straight from the side and cut open like a doll's house.

The attached plan holds the finished fort. Keep it exactly as it is, every room, person, wall, roof and fence in its place and size. Paint the flat magenta as land and sky, and the flat brown as the ground cut straight through.

The land, seen from the fort's height, one wide view that leads the eye into the distance:
- Far: {r['far']}.
- Middle: {r['middle']}.
- Near, right behind the fences: {r['near']}.
Colours: {r['light']}. The far land is pale and soft, the near land clear and strong. The fort stays the brightest and sharpest thing.

Size: the people in the fort are the measure. Grass reaches their ankles, flowers and ferns their knees, bushes their chests. Flowers are small dots of colour, no leaf is bigger than a person's hand, and bushes and rocks stay lower than the fences. The nearest trees are about three floors high, their leaves drawn as masses.

The ground: along the brown's top line, level with the foot of the fences, lies only a thin edge of {r['ground']}. Right under it, against the walls of both cellar floors and down to the bottom of the picture, is solid earth: {r['earth']}. It is one calm mass in large simple shapes, darker and plainer than the rooms.

{ST} Textured materials, layered depth. No animals, birds, ships or people in the land, no lone building, no smoke, no beams of light. No writing, no buildings close to the fort. No magenta and no flat brown is left.
"""
ROCK = ('Mountains', 'Waterside', 'Desert', 'Volcanic')
EXTRA = {'Plains': 'a few old roots, a buried clay pot', 'Forest': 'winding roots of the big trees, round mossy stones', 'Jungle': 'hanging roots, drops of water, a carved stone face half hidden', 'Riverlands': 'bands of smooth river pebbles, a few shells', 'Savanna': 'termite tunnels, old bleached bones', 'Hills': 'white chalk with dark flints in rows', 'Mountains': 'big blocks of granite, a few small pale crystals', 'Waterside': 'thick ledges of rock with old spiral shells', 'Marsh': 'sunken black logs, thin threads of water', 'Taiga': 'big rounded boulders, thin roots', 'Tundra': 'wedges of clear blue ice, a mammoth tusk', 'Desert': 'curving bands of coloured sandstone, old bones', 'Volcanic': 'columns of black basalt, thin glowing cracks low down'}
def soil(r): return f"""The attached game picture is finished except for the flat brown area at the bottom. Paint only that area; everything else stays exactly as it is: the fort, its rooms and people, the fences, the land and the sky.

It is the ground under the fort, cut open and seen from the side, as beautifully painted as the landscape above it: {r['earth']}. In it lie {EXTRA[r['name']]}.

- The top: level with the foot of the fences lies {r['ground']}, in small tufts of uneven length that hang over the cut edge, with fine roots under them and a soft dark shadow below. Only that thin edge is surface.
- {'The rock: it is solid rock, not soil; its' if r['name'] in ROCK else 'The earth: its'} layers bend and swell gently, thicker here and thinner there, light and warm near the top and darker with depth. Large shapes with a few beautiful details, never busy, quieter than the rooms.
- The cellars: both floors of rooms are dug into this earth. It is packed against their walls, a few stones and roots touch them, and a soft shadow lies round them, so they sit deep in the ground.

{ST} No writing, no rooms, tunnels or people in the earth, no sky or open land beside the cellars. No flat brown is left.
"""
if __name__ == '__main__':
    if sys.argv[1] == 'soil':   # <country>-<a|b> ... -> raw/earth/<id>.png and prompts/<id>s.txt, then draw.sh f-<id>s, then: python3 final.py set <id> ...
        for i in sys.argv[2:]:
            n = i[:-2].capitalize(); r = V[n]; m, g = E.region(r['fort']); A = np.asarray(Image.open(f'{H}/raw/pics/f-{i}r.png').convert('RGB')).copy(); A[m] = E.BROWN; Image.fromarray(A).save(f'{H}/raw/earth/f-{i}s.png'); open(f'{H}/prompts/f-{i}s.txt', 'w').write(soil(r))
    if sys.argv[1] == 'set':
        from PIL import ImageFilter
        for i in sys.argv[2:]:
            r = V[i[:-2].capitalize()]; m, g = E.region(r['fort']); A, N = (np.asarray(Image.open(f'{H}/raw/pics/f-{i}{t}.png').convert('RGB').resize((1672, 941), Image.LANCZOS), float) for t in 'rs'); B = np.asarray(Image.open(f"{H}/raw/bare/{r['fort']}.png").convert('RGB'), int); q = m.copy(); up = np.zeros_like(q); up[g-6:g+2] = 1; q |= up & (B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90)
            s = np.asarray(Image.fromarray((q*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)), float)[..., None]/255; o = A*(1-s)+N*s; Image.fromarray(o.clip(0, 255).astype('uint8')).save(f'{H}/raw/pics/f-{i}f.png'); print(i, f'brown left {(np.abs(o-np.array(E.BROWN)).max(2) < 6).mean():.2%}')
    if sys.argv[1] == 'plan':
        for n in sys.argv[2:]:
            r = V[n]; m, g = E.region(r['fort']); A = np.asarray(Image.open(f"{H}/raw/bare/{r['fort']}.png").convert('RGB')).copy(); A[m] = E.BROWN; k = n.lower(); Image.fromarray(A).save(f'{H}/raw/earth/f-{k}.png')
            for t in 'ab': open(f'{H}/prompts/f-{k}-{t}.txt', 'w').write(text(r))
            print(n, r['fort'], len(text(r).split()), 'words, line', g)
