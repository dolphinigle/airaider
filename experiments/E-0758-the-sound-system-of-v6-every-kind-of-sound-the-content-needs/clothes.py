"""What every merc and thrall wears, from the unit tables (E-0710 work_all.py) -> raw/clothes.json.  python3 -B clothes.py"""
import glob, json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(H); E = glob.glob(X + '/E-0710-*')[0]; sys.argv = ['x']; os.environ['ROUND'] = 'x'; sys.path.insert(0, E); os.chdir(E)
from work_all import R
r = {k[1]: v for k, v in R.items()}; P = json.load(open(glob.glob(X + '/E-0737-*/raw/people.json')[0]))
json.dump({k: r[k]['clothes'].split('; ')[0] + (f". In bonds: {r[k]['restraint']}" if r[k].get('restraint') else '') for k in P}, open(H + '/raw/clothes.json', 'w'), ensure_ascii=False, indent=0); print(len(P))
