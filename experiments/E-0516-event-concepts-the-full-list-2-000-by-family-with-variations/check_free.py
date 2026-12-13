# E-0516 round 4: check freehand takes: four per event, length, the gender line, peoples spread, smiles, the beastfolk rule.
import json, sys, re, collections
SMILE = re.compile(r'\b(smil\w*|grin\w*|laugh\w*|beam\w*|chuckl\w*|giggl\w*)', re.I)
PEO = {'northern': 'northerner', 'western': 'westerner', 'eastern': 'easterner', 'southern': 'southerner', 'wolf': 'wolfkin', 'cat': 'catfolk', 'elf': 'elf', 'elven': 'elf', 'dragon': 'dragonkin', 'orc': 'orc'}
probs, smiles, n, peo = [], 0, 0, collections.Counter()
for p in sys.argv[1:]:
    for l in open(p, encoding='utf-8'):
        if not l.strip(): continue
        e = json.loads(l); T = e.get('takes') or []; n += 1
        if len(T) != 4: probs.append(f"{e.get('id')}: {len(T)} takes")
        seen = set()
        for t in T:
            x = t.get('picture', ''); w = len(x.split())
            if not 60 <= w <= 125: probs.append(f"{e['id']} take {t.get('take')}: {w} words")
            if not re.search(r'(Only men|Only women|Men and women)\.\s*$', x): probs.append(f"{e['id']} take {t.get('take')}: no closing gender line")
            if re.search(r'\bm[ae]n with (grey |)(wolf|cat) ears', x, re.I): probs.append(f"{e['id']} take {t.get('take')}: a man with animal ears (beastfolk rule)")
            smiles += len(SMILE.findall(x))
            for k, v in PEO.items():
                if re.search(r'\b' + k, x, re.I): seen.add(v)
        peo.update(seen)
        if len(seen) < 4: probs.append(f"{e['id']}: only {len(seen)} peoples over its four takes")
print(f'{n} events; {len(probs)} problems; smile words {smiles} ({smiles / max(1, 4 * n):.2f} a take); peoples over events: {dict(peo)}')
for x in probs[:30]: print(' ', x)
