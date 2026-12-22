"""E-0620: the sample to draw, at random, in the table's own shares of movement, attitude and quiet; no job twice, mercs half fighters and half workers, thralls no disposition twice. Left out: looks drawn before. python3 sample.py TABLE merc|thrall -> TABLE-KIND/sample.json"""
import glob, json, random
import write as w
r = random.Random(20261227); L = w.lines(); assert len(L) == len(w.ALL); out = []; J = set(); D = set(); work = lambda i: '(work skill)' in w.R[i]['job']
ok = [i for i in L if w.R[i].get('bulge') != 'large' and not glob.glob(w.S.E + f'/raw/{w.T}*/{i}.png')]
for n, kind in enumerate(['movement', 'movement', 'movement', 'movement', 'attitude', 'attitude', 'attitude', 'attitude', 'quiet', 'quiet']):
    i = r.choice([i for i in ok if L[i]['kind'] == kind and w.R[i]['group'] not in J and (work(i) == bool(n % 2) if w.KIND == 'merc' else w.R[i]['disposition'] not in D)]); J.add(w.R[i]['group']); D.add(w.R[i].get('disposition')); out.append(i)
json.dump(out, open(w.O + '/sample.json', 'w')); print(len(ok), 'to pick from')
for i in out: print(i, '|', w.R[i].get('disposition') or w.R[i]['archetypeFamily'], '|', w.R[i]['body'], '|', w.R[i]['clothingFamily'] or 'rags', '|', L[i]['kind'], '|', L[i]['pose'], '|', L[i]['place'], '|', L[i].get('res', ''), '|', L[i]['faces'])
