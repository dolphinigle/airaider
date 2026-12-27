"""blank.py <name>: the whole world with NOTHING standing on it (round 13): only coast, rivers, lakes, mountains and the ground of every region. -> raw/plan/<name>.png and prompts/<name>.txt. Every kingdom is then painted on its part of it."""
import json, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from whole import *
from kin import BASE
from styles import ST
import relief
N = sys.argv[1]; w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); OW, OH = 1672, 941; K = OW / 160; H, W = z['area'].shape
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def wob(s, a, seed): g = nd.zoom(nd.gaussian_filter(np.random.default_rng(seed).standard_normal((OH // 6 + 2, OW // 6 + 2)), s), 6, order=1)[:OH, :OW]; return g / g.std() * a
yy, xx = np.mgrid[0:OH, 0:OW]; sx = np.clip((xx + wob(2, 2, 1)) * W / OW, 0, W - 1).astype(int); sy = np.clip((yy + wob(2, 2, 2)) * H / OH, 0, H - 1).astype(int)
area = z['area'][sy, sx]; lakes = z['lakes'][sy, sx]; im = np.zeros((OH, OW, 3), 'uint8'); im[:] = rgb('#2c5a8c')
for i, l in enumerate(LANDS): im[area == i] = rgb(GC[BASE.get(l['key'], l['key'])])
im[lakes] = rgb('#8cc6ee'); g = area >= 0; im[nd.binary_dilation(g, iterations=2) & ~g & ~lakes] = (30, 26, 24)
im = Image.fromarray(relief.lay(im, 0, 0, K)); d = ImageDraw.Draw(im)
for r, q in [(r, 3) for r in w['streams']] + [(r, 6) for r in w['rivers']]: d.line([(x * K, y * K) for x, y in r], fill=rgb('#3d8fd0'), width=q, joint='curve')
im.save(f'raw/plan/{N}.png')
SAY = {'dead': 'grey dead grass with leafless trees', 'farms': 'golden wheat fields and hedges', 'war': 'dull trampled grass and bare brown earth', 'empire lakes': 'bamboo groves, rice terraces, misty rock towers and small lakes', 'thralls': 'lavender fields in tidy rows'}
ground = '\n'.join(f'- {n[0].upper() + n[1:]}: {SAY.get(keys, what)}.' for _, n, what, keys in GROUND); o, st = ST['sprite']
open(f'prompts/{N}.txt', 'w').write(f"""RESULT
The bare terrain of one whole fantasy world, {o}, seen from high above, 16:9 landscape, 1672 x 941 pixels, filling the picture edge to edge. It is the empty ground of a fantasy game's world map, before anybody lived there: wild nature only, rich and beautiful, with open room everywhere for the cities and landmarks that will be placed on it later.

THE ATTACHED PICTURE: THE PLAN
Keep its coast, islands, lands, lakes, rivers and mountain ranges in the same place, shape and size. Its flat colours say what the ground is:
{ground}
- Dark blue: open sea with small waves. Light blue: lakes and rivers. Grey shaded relief: mountains.
The relief is a terrain model of the mountains seen from above. Paint that same mountain country, following its crests, spurs and valleys: great joined massifs, a few giant mountains among many lower shoulders and ridges, every mountain of another width, height and outline, broad rock faces, dark gorges, snowfields on the crests, wooded foothills running out into the lands.

THE REGIONS
Every colour is one region, and the regions are what this picture is for. Each is filled from edge to edge with its own ground and its own plants, so that its shape is told at a glance. Where two regions meet, the change is clear and close along the plan's line. The rivers and mountain ranges that part the countries are broad, unbroken and easy to follow.

THE GROUND
Small in scale and even: carpets of tiny trees, grass, fields, dunes, rocks, waves. Nothing stands out by size. The whole land is uninhabited: only ground, plants, rock and water.

THE STYLE
{st.replace('every building, creature and tree', 'every tree, rock and hill')}

NOT IN THE PICTURE
Buildings, walls, bridges, roads, ruins, ships, people, creatures, statues, words, letters, numbers, labels, border lines, grid, compass, scroll, frame, panels.
""")
print(open(f'prompts/{N}.txt').read())
