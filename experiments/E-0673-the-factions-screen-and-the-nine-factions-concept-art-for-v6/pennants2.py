"""The nine pennants drawn again with the final marks (D-1103 points 3550, 3667): blank pennants in the final colours as the shape to follow, E-0691's sheet of the nine banners for the marks -> prompts/pen-closed-2.txt, pen-open-2.txt, raw/pics/ref-pen-{closed,open}.png; run-pennants2.sh"""
import glob, os, re, sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, glob.glob('../E-0675-*')[0] + '/mock'); import parts as P
ID = 'jarldom kingdom empire isles tribes bazaar woods throne horde'.split(); s = open('mock/assets.py').read()
BC = [(405, 92, 535, 197), (420, 262, 524, 381), (418, 425, 510, 558), (405, 600, 530, 706), (433, 770, 506, 880), (432, 915, 502, 1027), (422, 1072, 514, 1168), (416, 1225, 527, 1303), (426, 1367, 510, 1471)]
BO = [(68, 82, 213, 188), (78, 252, 202, 368), (86, 424, 193, 556), (66, 597, 226, 718), (99, 776, 183, 892), (98, 938, 188, 1046), (82, 1089, 194, 1192), (69, 1247, 214, 1342), (84, 1406, 184, 1510)]
CL = dict(jarldom=(158, 199, 220), kingdom=(35, 52, 104), empire=(175, 51, 40), isles=(243, 163, 16), tribes=(119, 84, 65), bazaar=(112, 64, 99), woods=(222, 235, 200), throne=(44, 40, 40), horde=(30, 74, 44)); DY = ('jarldom', 'woods', 'horde')
a = np.asarray(Image.open('raw/pics/pen-closed.png').convert('RGB')).astype(int); L, _ = nd.label(nd.binary_opening((a[..., 0] > 225) & (a[..., 1] > 195) & (a[..., 2] > 140) & (a.min(2) < 236), iterations=2)); x = np.where((a.min(2) < 241).any(0))[0]
B = [(q[1].start, q[0].start, q[1].stop, q[0].stop) for i, q in enumerate(nd.find_objects(L)) if (L[q] == i + 1).sum() > 900 and q[1].start > (x[0] + x[-1]) / 2]; assert len(B) == 18; A = a.astype(float); Y = [0] + [round((B[2 * i + 1][3] + B[2 * i + 2][1]) / 2) for i in range(8)] + [a.shape[0]]
for i, k in enumerate(ID):
    if k in DY: P.dye(A, Y[i], Y[i + 1], CL[k], CL[k], keep=B[2 * i:2 * i + 2])
    P.bare(A, BC[i], CL[k], keep=B)
Image.fromarray(A.clip(0, 255).astype('u1')).save('raw/pics/ref-pen-closed.png')
a = np.asarray(Image.open('raw/pics/pen-open.png').convert('RGB')).astype(int); L, _ = nd.label(nd.binary_opening((255 - a.min(2)) > 14, iterations=2)); S = sorted((q for q in nd.find_objects(L) if q[1].stop - q[1].start > 700), key=lambda q: q[0].start); assert len(S) == 9; A = a.astype(float)
for i, k in enumerate(ID):
    if k in DY: P.dye(A, S[i][0].start, S[i][0].stop, CL[k], CL[k])
    P.bare(A, BO[i], CL[k], side=True)
Image.fromarray(A.clip(0, 255).astype('u1')).save('raw/pics/ref-pen-open.png')
C = 'pale snow blue, deep royal blue, crimson red, saffron yellow, earth brown, plum violet, very pale light green, charcoal black, dark forest green'
M = 'white crossed axes, a golden rearing lion, a white cherry blossom with five petals, a teal sun over waves, a white howling wolf, a golden key, a dark green tree, a light red flying dragon with yellow belly, horns and claws, an ivory orc skull with a red stripe'
S = 'in exactly the hand, inks, cloth, wood and shapes of the attached first picture: colour woodcut, bold carved dark lines, a few flat matte inks. No glow, no gloss, no bevel, no shadow.'
K = f'the nine marks of the attached second picture, in its order from left to right: {M}. Keep each mark\'s own shape and its own colours; it is printed into the cloth with the same carved lines'
open('prompts/pen-closed-2.txt', 'w').write(f"""The attached first picture, drawn again with a mark on each cloth, 2:3 portrait, {S}

One slim upright dark wooden post stands straight from the top edge to the bottom edge of the picture, a little left of the middle. From it hang nine small cloth pennants to the right, one under another, all of the same size and shape, with even gaps, filling the whole height, each where it is in the first picture. Their colours from top to bottom: {C}.

On each cloth its people's mark, large and clear, as high as the free cloth between the post and the paper seal allows: {K}.

Each pennant has a round cream paper seal overlapping its upper right corner and a small cream paper tag overlapping its lower right corner, exactly as in the first picture. The seals and the tags are BLANK: no digits, no arrows, nothing on them.

No words, no letters, no digits anywhere. Background: pure white, opaque.""")
open('prompts/pen-open-2.txt', 'w').write(f"""The attached first picture, drawn again with a mark on each cloth, 2:3 portrait, {S}

Nine long cloth pennants, one under another with even gaps of white between them, all of the same size and shape, each running from near the left edge to near the right edge, level and straight, each where it is in the first picture. At the left end of each a short piece of the dark wooden post it hangs from; its right end is cut as in the first picture. Their cloth from top to bottom: {C}.

Near the left end of each stands its people's mark, as high as the cloth allows: {K}. The rest of each cloth is plain and empty: flat, even colour, nothing on it, no seal, no tag, no gauge.

No words, no letters, no digits anywhere. Background: pure white, opaque.""")
