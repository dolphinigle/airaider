"""The demo beside the concept picture at one size: numbers, and Haiku on why one is uglier.  python3 ugly.py"""
import numpy as np, look as L; from PIL import Image; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor
A = L.C; B = Image.open(L.H + '/raw/shots/fort.png').convert('RGB'); print('sizes', A.size, B.size)
def num(im):
    a = np.asarray(im.convert('RGB')).astype(float); h = np.asarray(im.convert('HSV')).astype(float); g = a.mean(-1); f = lambda s: g-N.gaussian_filter(g, s)
    return dict(light=round(g.mean()), dark10=round(np.percentile(g, 10)), light90=round(np.percentile(g, 90)), colour=round(h[..., 1].mean()), fine_detail=round(f(2).std(), 1), big_shapes=round(N.gaussian_filter(g, 25).std(), 1), warm=round((a[..., 0]-a[..., 2]).mean()))
# the fort alone, both scaled to one width: concept fort x 60-1960; demo fort between its corner posts
b = np.asarray(B); W = B.width; Z = min(1460/(5*1280+900), 1e9); print('demo bay px', round(1280*min(W/7300, B.height/(8*784+560))), 'of', B.size)
fa = A.crop((60, 0, 1960, A.height)); hb = round(5*1280*min(W/7300, B.height/(8*784+560))/2)+30; fb = B.crop((W//2-hb, 0, W//2+hb, B.height))
for n, im in (('concept', fa), ('demo', fb)): im = im.resize((700, round(700*im.height/im.width)), Image.LANCZOS); im.save(f'{L.H}/raw/shots/cmp-{n}.png'); print(n, im.size, num(im))
Q = 'Two pictures of a wooden fort in a game. The first is the art director\'s painting. The second was put together from separate pieces and the director calls it ugly beside the first. '
P = [Q + 'Explain why, as an art director: name the 6 causes that matter most, about composition, frame weight, colour, light, contrast, detail, scale of people and rooms, and silhouette. For each say what the first does and what the second does. No list of small placement faults.',
 Q + 'Compare only these, one line each with rough numbers read from the pictures: rooms across and storeys; share of the picture width taken by the timber between rooms; how many pieces hang or stand in front of a room; how many people a room; people\'s height against the room; are the rooms alike in brightness and colour; how much of the picture is plain earth; where the eye goes first.']
P = [Q.replace('calls it ugly beside', 'compares with')+'Does the second now have depth: are rooms set back behind the frame, is there a clear dark-to-light map, are rooms too dark to read, does colour match? What are the 3 things that still make it look worse?']; print(L.ask([fa, fb], P[0]))
