"""Seven splash lines with a chapel, a church or a young animal in them, mended in the tables before the redraw."""
import glob, json, re
exec(next(l for l in open('apply.py') if l.startswith('def dump')))
FIX = {'catkin-man/faith-3': ('place', 'stone chapel', 'stone prayer hall'), 'catkin-woman/dark-1': ('place', 'stone chapel', 'stone hall'), 'easterner-woman/holy-1': ('place', 'choir gallery of a cathedral', 'singing gallery of a great hall'), 'elf-woman/faith-3': ('place', 'ruined chapel', 'ruined stone arch'), 'northerner-man/artistry-3': ('place', 'choir loft of a wooden church', 'gallery of a great wooden hall'), 'northerner-man/animal-handling-2': ('pose', 'tiny kid', 'small bearded goat'), 'wolfkin-woman/draconic-1': ('pose', 'bandaged lamb', 'small bandaged sheep')}
for i, (k, a, b) in FIX.items():
    t, r = i.split('/'); n = 0
    for f in glob.glob(f'../E-0620-*/{t}-*/batches/*.json') + glob.glob('splash/*.json'):
        raw = open(f).read(); d = json.loads(raw)
        for x in (d.values() if isinstance(d, dict) else d):
            if x.get('id') in ((r,) if 'E-0620' in f else (i,)) and a in x[k]: x[k] = x[k].replace(a, b); n += 1; dump(d, f, raw)
    print(i, n)
