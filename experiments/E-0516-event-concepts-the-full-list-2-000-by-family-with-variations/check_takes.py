# E-0516: check the four picture concepts (takes/*.jsonl, or the files given) against the deals and the variety rules (point 1505).
import json, glob, sys, re, collections
SMILE = re.compile(r'smil|grin|laugh|beam|chuckl|giggl|cheer|delight|joyful|happy|gleeful|smirk', re.I)
deal = {}
for p in glob.glob('chunks/c*.jsonl'):
    for l in open(p, encoding='utf-8'): x = json.loads(l); deal[x['concept']['id']] = x
files = sys.argv[1:] or sorted(glob.glob('takes/c*.jsonl'))
probs, figs, smiles, changed, n = [], 0, 0, collections.Counter(), 0
lead_exp = collections.Counter()
for p in files:
    for ln, l in enumerate(open(p, encoding='utf-8'), 1):
        if not l.strip(): continue
        try: e = json.loads(l)
        except Exception: probs.append(f'{p}:{ln} bad json'); continue
        i = e.get('id'); d = deal.get(i); n += 1
        if not d: probs.append(f'{i}: not a dealt id'); continue
        T = e.get('takes') or []
        if len(T) != 4: probs.append(f'{i}: {len(T)} takes'); continue
        lead_smiles = 0; places = set()
        for t, dt in zip(T, d['deal']):
            for k in ('place', 'picture', 'figures'):
                if not t.get(k): probs.append(f'{i} take {t.get("take")}: no {k}')
            places.add((t.get('place') or '').lower())
            for k in ('beat', 'framing', 'light'):
                if t.get(k) != dt[k]: changed[k] += 1
            for fi, f in enumerate(t.get('figures') or []):
                figs += 1
                if not f.get('expression') or not f.get('pose'): probs.append(f'{i} take {t.get("take")}: a figure lacks expression or pose')
                s = bool(SMILE.search(f.get('expression', ''))); smiles += s
                if fi == 0: lead_smiles += s; lead_exp[re.sub(r'[^a-z ]', '', (f.get('expression') or '').lower()).split(',')[0][:30]] += 1
                df = next((x for x in dt['figures'] if x['role'] == f.get('role')), None)
                if df:
                    if f.get('people') != df.get('people'): changed['people'] += 1
                    if f.get('row') != df.get('actor', {}).get('row'): changed['actor row'] += 1
                    if not f.get('wears'): probs.append(f'{i} take {t.get("take")}: a figure lacks wears')
        if lead_smiles > 2: probs.append(f'{i}: {lead_smiles} of 4 takes lead with a smile')
        if len(places) < 4: probs.append(f'{i}: places repeat')
print(f'{n} events; {len(probs)} problems; smiling figures {smiles}/{figs} = {100*smiles/max(1,figs):.0f}%')
print('changed from the deal (fine where the concept fixes it):', dict(changed))
for x in probs[:30]: print(' ', x)
