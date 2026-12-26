"""Round 3: the grand picture of "increase tier" (points 2636, FT-136), three ideas, each a sheet with the farm's six tiers -> prompts/tu-<a..c>-<n>.txt, jobs4.txt. What stands in each: E-0648 tiers.txt; the materials: place-art.md, The six tiers"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
WC = 'a colour woodcut by an old master: bold carved dark brown lines, shadows cut as short strokes, four or five flat matte inks printed under the lines, rich but clear'
T = [('of logs and planks', 'rows of cabbages, a small log tool shed, a scarecrow, two baskets of vegetables'),
 ('of rough brown stone, timber and red clay tiles', 'apple and pear trees full of fruit, a round brown stone well, a cart loaded with manure, a ladder'),
 ('of neat grey stone blocks with a dark slate roof', 'a big grey stone barn, walled beds of blue flax and bright flowers, a big iron plough'),
 ('of whitish brick, dark polished hardwood and blue slate', 'a splendid white glasshouse with potted plants, tall ripe wheat, a hardwood cart, a grand fruit press'),
 ('of white marble and gold', 'tall golden wheat and rows of prize roses between white marble channels of running water, a big golden sundial'),
 ('of pale stone with emerald-green marble and pale blue silver', 'giant softly glowing blossoms, crops of all four seasons side by side, a tall silver-blue water wheel over an emerald pool')]
P6 = ['Top left', 'Top middle', 'Top right', 'Bottom left', 'Bottom middle', 'Bottom right']
HEAD = 'The same farm at six steps of its growth, from a humble first plot to a legendary garden: six pictures for the upgrade screen of a fantasy game whose whole interface looks like paper and ink. 3:2 landscape sheet, two rows of three, all six exactly the same size with even gaps of bare paper between them. Each is {w}. All six are made by the same hand, and each is plainly grander, larger and richer than the one before.\n\n'
END = '\n\nEach picture has two or three large things, easy to know at a glance when the picture is small. No people, no words, no letters, no numbers. Everything outside the six pictures is plain even cream paper, opaque.'
W = {
 'a': ('Each is a wide picture of the farm, seen from a little above, inside an arched frame that is built {m}, like a gateway; the frames grow from two rough posts and a beam to a magnificent palace arch.', lambda m, c: f'a frame {m}; through it {c}'),
 'b': ('Each is one great emblem standing alone on the paper with nothing around it: a broad shield-shaped farm sign with crossed tools behind it and a garland of its harvest around it. The emblems grow from a plank with a hoe and a rake to a magnificent crest with a crown of wheat.', lambda m, c: f'a sign made {m}, on it and around it in a rich heap {c}'),
 'c': ('Each is the whole farm as one small island of land cut out and standing free on the paper with no frame, seen from above at an angle like a beautiful model: its buildings, its fields and its ground. The islands grow from one shed and a few rows to a tall palace garden.', lambda m, c: f'buildings {m}; {c}'),
}
if __name__ != "__main__": W = {}
J = []
for k, (h, f) in W.items():
    t = HEAD.format(w=WC) + h.replace(' {m}', ' of that step\'s own material') + '\n\n' + '\n'.join(f'{p}: {f(*x)}.' for p, x in zip(P6, T)) + END
    for n in (1, 2): open(f'prompts/tu-{k}-{n}.txt', 'w').write(t); J.append(f'tu-{k}-{n} ../E-0670-v6-icons-drawn-on-paper-goods-skills-traits-buildings-and-ti/raw/pics/c4-farm1.png')
if W: open("jobs4.txt", 'w').write('\n'.join(J) + '\n')
