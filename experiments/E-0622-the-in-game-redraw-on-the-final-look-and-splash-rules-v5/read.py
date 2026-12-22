"""E-0622: counts over a run's answers. python3 read.py RUN.."""
import collections, glob, json, re, sys
C = collections.Counter; tot = C(); hours = C(); rows = 0
G = lambda s, n: {tuple(w[i:i + n]) for w in [re.findall(r"[a-z']+", s.lower())] for i in range(len(w) - n + 1)}
STOCK = G('his face turned to the viewer, eyes on the viewer her face turned to the viewer, eyes on the viewer', 4)
for run in sys.argv[1:]:
    for d in sorted(glob.glob(f'{run}/*/')):
        try: a = json.load(open(d + 'answer.json')); p = open(d + 'splash.txt').read()
        except FileNotFoundError: continue
        i = json.load(open(d + 'input.json')); rows += 1; pose = a['splash']; left = p.split('\n')[1]
        copy = max((len((G(pose, 4) - STOCK) & G(x['line'], 4)) / max(1, len(G(pose, 4) - STOCK)) for x in i['inspirations']), default=0)
        n = len(pose.split()); tot[a['kind']] += 1; hours[' '.join(re.findall(r'\b(dawn|dusk|noon|midnight|night|morning|evening|afternoon|sunset|sunrise|midday)\b', a['vignette'].lower())[:1]) or '-'] += 1
        bad = [k for k, v in dict(longpose=n > 26, shortpose=n < 10, noviewer='viewer' not in pose, copied=copy > .25, earlength=bool(re.search(r'\b(long|slender|very)[^,;]{0,12} ears?\b', left)), feet=bool(re.search(r'\b(foot|feet|fingers?|eyebrows?)\b', pose)),
            wound=bool(re.search(r'\b(blood|bleed\w*|wound\w*|bruis\w*|torn arm)\b', pose + left.split('He wears')[-1])), hexcode='#' in left, old=bool(re.search(r'undefined|\.\.', left)), nores=bool(i['input'].get('thrall')) and i.get('restraint') != 'none' and 'Restraints:' not in left).items() if v]
        print(d.split('/')[-2].ljust(26), a['kind'].ljust(9), 'saw', '/'.join(x['name'][:3] for x in i['inspirations']), f'| pose {n} words, prompt {len(p.split())}, copy {copy:.2f} |', a.get('cover'), '|', i.get('worn', ''), i.get('restraint', ''), '|', ' '.join(bad) or 'ok')
print(rows, 'units', dict(tot), 'hours', dict(hours))
