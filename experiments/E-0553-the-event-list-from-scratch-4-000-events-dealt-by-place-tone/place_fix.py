"""Small mends of the picture plans of place_art.py, by code: the crocodiles' builds and colours (unit-art.md section 3: bara, now and then musclegut, any natural or strong colour), peoples behind that have no kinds. python3 place_fix.py (safe to run again)"""
import glob, json, re
KIND = {'wolfkin': 'grey wolf, husky, black wolf', 'catfolk': 'orange tiger, black panther, white tiger', 'dragonkin': 'red, black, teal'}
SCALES = ['crocodile, dark olive scales, a pale yellow belly, a heavy ridged tail', 'crocodile, black scales, a grey belly, a heavy ridged tail', 'crocodile, sandy brown scales, a cream belly, a heavy ridged tail', 'crocodile, deep green scales, a pale yellow belly, a heavy ridged tail', 'crocodile, dark red scales, a pale belly, a heavy ridged tail', 'crocodile, slate blue scales, a white belly, a heavy ridged tail', 'crocodile, grey scales, a white belly, a heavy ridged tail', 'crocodile, bone white scales, a pale belly, a heavy ridged tail']
n = 0
for f in sorted(glob.glob('table/art/places/x0?.jsonl')):
    R = [json.loads(l) for l in open(f)]
    for r in R:
        for p in r['people']:
            if p[4].startswith('crocodile'): p[4] = SCALES[n % len(SCALES)]; n += 1; p[3] = p[3] if p[3] in ('bara', 'musclegut') else 'bara'; print(r['id'], p)
            p[4] = re.sub(r'\bclub\b', 'spiked', p[4])
        o = []
        for x in r['others']:
            k = x if isinstance(x, str) else x[0]; k = 'orc' if k.startswith('orc') else k
            y = k if k not in KIND else [k, x[1] if not isinstance(x, str) else KIND[k]]
            if y not in o: o.append(y)
        if o != r['others']: print(r['id'], r['others'], '->', o); r['others'] = o
        if r['id'] == 'e4796-3': r['tone'] = 'middle'
    open(f, 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in R) + '\n')
