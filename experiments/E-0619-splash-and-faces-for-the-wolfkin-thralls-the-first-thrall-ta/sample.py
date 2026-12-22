"""E-0619: ten to draw, at random, in the table's own shares of movement, attitude and quiet (4, 4, 2); no job twice, no disposition twice. Left out: the large-bulge men and looks drawn before. -> sample.json"""
import glob, json, random
import write as w
r = random.Random(20261225); L = w.lines(); out = []; J = set(); D = set()
ok = [i for i in L if w.R[i]['bulge'] == 'none' and i != 'thrall-smithing-2' and not glob.glob(w.H.S.E + f'/raw/wolfkin-man*/{i}.png')]
for kind in ['movement'] * 4 + ['attitude'] * 4 + ['quiet'] * 2:
    i = r.choice([i for i in ok if L[i]['kind'] == kind and w.R[i]['group'] not in J and w.R[i]['disposition'] not in D]); J.add(w.R[i]['group']); D.add(w.R[i]['disposition']); out.append(i)
json.dump(out, open(w.HERE + '/sample.json', 'w')); print(len(ok), 'to pick from')
for i in out: print(i, '|', w.R[i]['disposition'], '|', w.R[i]['body'], '|', w.R[i]['clothesKind'], '|', L[i]['kind'], '|', L[i]['pose'], '|', L[i]['res'], '|', L[i]['faces'])
