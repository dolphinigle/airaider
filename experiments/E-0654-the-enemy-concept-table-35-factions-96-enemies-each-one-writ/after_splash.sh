#!/usr/bin/env bash
# E-0654: when the splash run has ended: the refused ones once more with the same text, then drawn.json, then the sheets made ready: versions a and b by chance first, c and d last
cd "$(dirname "$0")"; W=/mnt/work/airaider-splash/pages/enemy2-rest
PILOT=pilot-rest nice python3 -B twenty.py draw splash 12 >> $W/bulk.txt 2>&1
cp -n $W/../enemy2-more/out/sheet-*.png $W/out/
nice python3 -B keep.py | tail -3; PILOT=pilot-rest nice python3 -B rest.py sheet all
python3 - <<'P'
import json, os, random
W = '/mnt/work/airaider-splash/pages/enemy2-rest'; f = W + '/sheet.json'; d = list(json.load(open(f)).items()); r = random.Random('sheets'); r.shuffle(d); d.sort(key=lambda x: x[0][-1] in 'cd'); json.dump(dict(d), open(f, 'w'), indent=1)
print(len(d), 'sheets,', sum(k[-1] in 'ab' for k, _ in d), 'of versions a and b first; splash missing for', [k for k, v in d if not all(map(os.path.exists, v))][:5])
s = json.load(open(W + '/splash.json')); print('splashes refused twice:', [k[7:] for k in s if not os.path.exists(f'{W}/out/{k}.png')])
P
