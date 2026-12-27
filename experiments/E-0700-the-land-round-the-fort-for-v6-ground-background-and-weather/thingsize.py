"""python3 thingsize.py <picture> [things...]   every made thing and tree near the front edge and in the cut earth, measured in persons against rulers, three times"""
import sys, look as K, scale as S; from concurrent.futures import ThreadPoolExecutor as T
Q = 'A game landscape, seen from the side. Each red bar is exactly as high as a grown person standing on the front edge; each yellow bar is one floor of a house. List every statue, knight, gravestone, coffin, wall piece, arch, tree and weapon near the front edge or in the cut earth below it. For each: name; its height (or length if lying) in persons; how large it would really be in persons; too large / right / too small. One line each: name | seen | real | verdict'
f = sys.argv[1]; J = [(c, k) for c in ((0, 560), (380, 940), (880, 1440), (1340, 1900), (1772, 2332)) for k in range(2)]
with T(5) as e:
    for (c, k), r in zip(J, e.map(lambda j: K.L.ask([S.crop(f, *j[0])], Q), J)): print('--', c, k, '\n'+r[:900], flush=True)
