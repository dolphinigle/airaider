"""holes.py <pic ids>: background seen through a roof picture (raw/pics): enclosed patches of magenta, biggest first, as % of the width"""
import sys, numpy as np, pieces3 as Q; from scipy import ndimage as N
for i in sys.argv[1:]:
    a = np.asarray(Q.load(i))[..., 3] > 128; h, w = a.shape; lab, n = N.label(~a); e = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
    print(i, sorted(((int((lab[o] == k).sum()), f'x{o[1].start*100//w}-{o[1].stop*100//w} y{o[0].start*100//h}-{o[0].stop*100//h}') for k, o in enumerate(N.find_objects(lab), 1) if k not in e), reverse=True)[:3])
