"""Round 4: the Embassy in the buildings' paper frame (E-0675): its strip, its woodcut and its six tiers as islands -> prompts/st-embassy.txt, wc-embassy.txt, tu-embassy-<n>.txt; bash run-frame.sh draws them on Codex"""
import os, sys, glob
H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0675-*')[0]; sys.path.insert(0, X); os.chdir(X); from tiers import HEAD, WC, END, P6; os.chdir(H)
T = [('a small log and plank cabin made as neat as possible', 'a writing desk with a quill and letters, three small foreign flags, a plate of cookies'),
 ('a tidy house of rough brown stone and timber with a red clay tile roof', 'a long reception desk with sealed letters, a colourful carpet from abroad, gifts on a shelf, a stone hearth'),
 ('a dignified hall of neat grey stone blocks with a dark slate roof', 'a big round treaty table with a flag at each seat, stone pillars, a stand of fine wine bottles, a rack of sealed scrolls'),
 ('a splendid embassy of whitish brick, dark polished hardwood and blue slate', 'tall banners in many colours over a long red carpet, a huge carved wooden map of the world, precious gifts in glass cases'),
 ('a royal palace of white marble and gold', 'a grand reception hall with golden chairs around a great golden globe, busts of black granite, roses by the stairs'),
 ('a legendary palace of pale stone with emerald-green marble and pale blue silver', 'tall silver-blue magic mirrors glowing softly in a half circle around an emerald table, slender towers, a fountain of light')]
t = HEAD.format(w=WC).replace('The same farm at six steps of its growth, from a humble first plot to a legendary garden', 'The same embassy, where envoys receive the guests of foreign lands, at six steps of its growth, from a humble first office to a legendary palace') + "Each is the whole embassy as one small island of land cut out and standing free on the paper with no frame, seen from above at an angle like a beautiful model: a building whose front wall is left open, so that the room inside is seen large and clear under its roof, with a little of its garden and road and a wagon heaped with gifts by the door. The islands grow from one cabin to a tall palace.\n\nThe attached picture is a farm made the same way: take its style of drawing, its inks and its paper, and the way each island stands.\n\n" + '\n'.join(f'{p}: {a}; {b}.' for p, (a, b) in zip(P6, T)) + END.replace('No people', 'The flags and banners are plain coloured cloth. No people')
for n in (1, 2): open(f'prompts/tu-embassy-{n}.txt', 'w').write(t)
s = open(X + '/prompts/st-farm.txt').read(); i = s.index('ears of wheat with a small sickle'); j = s.index(' The colours are')
open('prompts/st-embassy.txt', 'w').write(s[:i] + 'a long ribbon winding round rolled letters, each letter closed with a round wax seal, on leaf green; olive branches with a quill in every second bend, on warm ochre; a ribbon and small gift boxes in turn, on dull barn red.' + s[j:])
w = open(X + '/prompts/wc-farm.txt').read(); i = w.index('A strong ox'); j = w.index('Clear confident')
open('prompts/wc-embassy.txt', 'w').write(w[:i] + """A big covered wagon heaped with gifts, chests, rolled carpets and jars, stands on a winding road that leads over a stone bridge to a far city with towers between hills. Around the edges grow olive branches with ribbons and rolled letters with wax seals hanging from them. Nobody is in the picture.

The wagon is large and shown whole, toward the right of the sheet; the things beside it are large and simple. The branches grow along the right edge and the bottom edge and up into the upper left corner, in long elegant curves; the drawing reaches all four edges.

""" + w[j:])
