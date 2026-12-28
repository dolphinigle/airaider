"""the drawn enemies, one file a type in drawn/ (one drawn.json went over git's 10 MB): from drawn import load, save"""
import glob, json, os
H = os.path.dirname(os.path.abspath(__file__))
def load(): return {i: x for f in sorted(glob.glob(H + '/drawn/*.json')) for i, x in json.load(open(f)).items()}
def save(R):
    T = sorted((os.path.basename(f)[:-5] for f in glob.glob(H + '/table/*.json')), key=len, reverse=True); G = {}
    for i, x in R.items(): G.setdefault(next(t for t in T if i.startswith(t + '-')), {})[i] = x
    for t, d in G.items(): json.dump(d, open(f'{H}/drawn/{t}.json', 'w'), indent=1, ensure_ascii=False)
