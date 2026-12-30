"""The sway look on people by chance, nothing picked or mended by hand: python3 -B swaypilot.py N SEED -> ids; then swaylook.py, swaycut.py on them"""
import sys, glob, os, random; Y = glob.glob(os.path.dirname(os.path.abspath(__file__)) + '/../E-0737-*/raw')[0]
U = sorted(os.path.basename(f)[:-7] for f in glob.glob(Y + '/raw2/*-0.json')); U = [u for u in U if os.path.exists(f'{Y}/cut2/{u}.json')]; random.Random(int(sys.argv[2])).shuffle(U); seen, o = {}, []
for u in U:
    r = u.split('--')[0]
    if seen.get(r, 0) < 2 and len(o) < int(sys.argv[1]): seen[r] = seen.get(r, 0) + 1; o.append(u)
print(' '.join(o))
