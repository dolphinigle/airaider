"""Round 8: the thrall's and the captive's paper, and the iron on them. Writes prompts/pp-*.txt and jobs5.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R = ' The attached picture is a finished game screen; take from it only the grain of its paper.'; N = ' No paint, no picture, no words, no lines, no border.\n\nBackground: opaque, the paper to every edge.'
P = {
'slate': 'A flat scan of one empty sheet of heavy dark slate-grey drawing paper that fills the whole picture edge to edge, seen straight from above, evenly lit, 16:9 landscape: a deep blue-grey, almost charcoal, with a soft fine tooth, a few faint lighter fibres and the faintest ghost of rubbed-out chalk near the edges, very slightly darker toward the edges.' + R + N,
'kraft': 'A flat scan of one empty sheet of rough brown wrapping paper that fills the whole picture edge to edge, seen straight from above, evenly lit, 16:9 landscape: warm light brown, coarse visible fibres, two soft fold creases that cross near the middle, a few small worn spots near the edges, light enough that dark ink reads clearly on it.' + R + N,
'iron': 'Two separate objects for a fantasy game, painted, seen straight from the front, on a pure white sheet, 16:9 landscape. At the left, large: one slim L-shaped corner fitting of hand-forged black iron, for the top left corner of a big board: two long narrow flat arms of equal length meeting in a right angle at the top left, one running to the right, one running down, each arm only about a tenth as wide as it is long, ending in a small simple spear-point, with four round rivets and worn lighter edges. At the right, small and far from it: one square-headed hand-forged iron nail, seen from straight above, so that only its head shows. Nothing else, no shadow on the sheet, no words.\n\nBackground: pure white, opaque.',
}
for k, p in P.items(): open(f'prompts/pp-{k}.txt', 'w').write(p)
open('jobs5.txt', 'w').write(''.join(f'pp-{k} raw/pics/{"st-paper" if k != "iron" else "m3-b"}.png\n' for k in P))
