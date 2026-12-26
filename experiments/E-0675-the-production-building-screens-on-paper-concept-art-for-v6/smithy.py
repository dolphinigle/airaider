"""Round 5: the smithy in the farm's frame -> prompts/tu-smithy-<n>.txt (its six tiers as islands, the pilot of an indoor building, FT-136), st-smithy.txt (strips), wc-smithy.txt (woodcut), jobs5.txt"""
import os, re
os.chdir(os.path.dirname(os.path.abspath(__file__))); from tiers import HEAD, WC, END, P6
T = [('a small open-fronted log and plank smithy on a patch of trodden earth', 'a small round clay forge with a glowing fire, a hand bellows, a stump with an anvil, a water bucket'),
 ('a sturdy smithy of rough brown stone and timber with a red clay tile roof', 'a big brown stone forge heaped with glowing coal, two pairs of bellows, iron tools and chains on hooks'),
 ('a proud steelworks of neat grey stone blocks with a dark slate roof', 'a tall furnace pouring white-hot steel, a big iron cage, a rack of blades, a water wheel driving a great hammer'),
 ('a splendid foundry of whitish brick, dark polished hardwood and blue slate', 'a wide roaring forge with magic blue and orange flames, suits of armour in a row, fine swords on red cloth, one great geared machine'),
 ('a royal foundry of white marble and gold', 'a huge golden anvil on black granite in front of a marble forge, gold-trimmed ceremonial armour, moulds filled with molten gold'),
 ('a legendary foundry of pale stone with emerald-green marble and pale blue silver', "a giant carved emerald dragon's head breathing the forge fire, silver-blue blades cooling in blue flame, softly glowing carved stones")]
t = HEAD.format(w=WC).replace('The same farm at six steps of its growth, from a humble first plot to a legendary garden', 'The same smithy at six steps of its growth, from a humble first forge to a legendary foundry') + "Each is the whole smithy as one small island of land cut out and standing free on the paper with no frame, seen from above at an angle like a beautiful model: a building whose front wall is left open, so that the forge and the work inside are seen large and clear under its roof, with a little of its yard. The islands grow from one lean-to to a tall palace of fire.\n\nThe attached picture is a farm made the same way: take its style of drawing, its inks and its paper, and the way each island stands.\n\n" + '\n'.join(f'{p}: {a}; {b}.' for p, (a, b) in zip(P6, T)) + END
for n in (1, 2): open(f'prompts/tu-smithy-{n}.txt', 'w').write(t)
s = open('prompts/st-farm.txt').read(); i = s.index('ears of wheat with a small sickle'); j = s.index(' The colours are')
open('prompts/st-smithy.txt', 'w').write(s[:i] + 'a curling flame band with a hammer in every second bend, on leaf green; a heavy chain winding round tongs and horseshoes, on warm ochre; flames and small anvils in turn, on dull barn red.' + s[j:])
w = open('prompts/wc-farm.txt').read(); i = w.index('A strong ox'); j = w.index('Clear confident')
open('prompts/wc-smithy2.txt', 'w').write(w[:i] + """A great anvil on a tree stump, a heavy hammer lying across it, in front of a stone forge with a tall chimney and a burning fire, big bellows beside it and a rack of tongs and hammers farther back. Around the edges run chains, horseshoes and curling smoke. Nobody is in the picture.

The anvil and the forge are large and shown whole, toward the right of the sheet; the things beside them are large and simple. The chains and the smoke run along the right edge and the bottom edge and up into the upper left corner, in long elegant curves; the drawing reaches all four edges.

""" + w[j:])
R = '../../docs/img/concept-art/'
open('jobs5.txt', 'w').write(f'tu-smithy-1 raw/pics/tu-c-2.png\ntu-smithy-2 raw/pics/tu-c-2.png\n'); open('jobs6.txt', 'w').write(f'st-smithy {R}merc/strips/strip-merc.webp\nwc-smithy2 raw/pics/wc-farm.png\n') # the first woodcut, a smith at work, had a broken body
