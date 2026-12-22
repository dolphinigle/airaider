"""E-0614: the sample to draw: 16 at random, half fighters and half workers, in the table's own shares of movement, attitude and quiet; no job twice. Left out: looks drawn before and the large-bulge men. -> sample.json"""
import glob, json, os, random
import write as w
r = random.Random(20261224); L = w.lines(); assert len(L) == 201
ok = [i for i in L if w.R[i]['bulge'] == 'none' and not glob.glob(w.S.E + f'/raw/wolfkin-man*/{i}.png')]; out = []; jobs = set()
for kind, nf, nw in (('quiet', 1, 1), ('movement', 4, 4), ('attitude', 3, 3)):
    for n, wk in ((nf, False), (nw, True)):
        for _ in range(n):
            i = r.choice([i for i in ok if L[i]['kind'] == kind and w.work(i) == wk and w.R[i]['group'] not in jobs]); jobs.add(w.R[i]['group']); out.append(i)
json.dump(out, open(w.HERE + '/sample.json', 'w')); print(len(ok), 'to pick from'); print(*(f"{i} | {w.R[i]['body']} | {L[i]['kind']} | {L[i]['plan']} | {w.R[i]['clothingFamily']}" for i in out), sep='\n'); print('IDS', *out)
# the draw held no blade or polearm fighter, so four more at random from those jobs: two movements, one attitude, one of either
blades = ('dual-wield', 'polearm', 'single-weapon', 'two-handed-graceful', 'two-handed-heavy', 'weapon-and-shield'); again = {'dual-wield-4'}  # being rewritten
for kind in ('movement', 'movement', 'attitude', ''):
    i = r.choice([i for i in ok if i.rsplit('-', 1)[0] in blades and kind in L[i]['kind'] and w.R[i]['group'] not in jobs and i not in again]); jobs.add(w.R[i]['group']); out.append(i); print(i, '|', w.R[i]['body'], '|', L[i]['kind'], '|', L[i]['plan'])
json.dump(out, open('sample.json', 'w'))
