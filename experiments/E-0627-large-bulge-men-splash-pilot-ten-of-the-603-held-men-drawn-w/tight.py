"""E-0627 tight trial (the designer, 2026-12-23: "pls give 10 samples of what tight would be, then compare it to what the current one is"; "also do try what happens if you say tight without specifying bulge").
Ten men already drawn, whose long lower garment does not say "tight", each drawn again twice: "tight" with the bulge line, and "tight" without it. Everything else in the prompt is the same.
  python3 -B tight.py prompts     -> /mnt/work/airaider-bulge/trial/{tight,tight-nobulge}/prompts/TABLE/ID.txt, trial.json
  python3 -B tight.py draw N      both variants, N at once"""
import hashlib, importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); T = '/mnt/work/airaider-bulge/trial'
sys.argv, A = ['x'], sys.argv; s = importlib.util.spec_from_file_location('b', HERE + '/bulge.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = A
BULGE = ' whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape'
def tight(a):
    if re.search(r'\b(snug|fitted|close-fitting|close)\b', a): return re.sub(r'\b(snug|fitted|close-fitting|close)\b', 'tight', a, count=1)
    return re.sub(r'^((?:an?|the) )?', lambda g: (g.group(1) or '') + 'tight ', a, count=1)
def prompts():
    L = json.load(open(HERE + '/lower.json')); by = {}
    for x in sorted(m.ALL, key=lambda x: hashlib.md5(('t' + x).encode()).hexdigest()):
        t = x.split('/')[0]
        if t in ('easterner-man', 'elf-man', 'northerner-man', 'orc-man') and x not in m.PILOT and os.path.exists(f'{m.D}/pics/{x}.png') and re.search(r'breeches|trousers|leggings|pants', L[x]) and not re.search(r'\btight', L[x]) and len(by.get(t, [])) < (3 if t in ('easterner-man', 'northerner-man') else 2): by.setdefault(t, []).append(x)
    pick = [x for v in by.values() for x in v]; out = {}
    for x in pick:
        p = open(f'{m.D}/prompts/{x}.txt').read(); a = L[x]; b = tight(a); assert p.count(a + BULGE) == 1, x
        v = {'tight': p.replace(a + BULGE, b + BULGE), 'tight-nobulge': p.replace(a + BULGE, b)}
        for k, q in v.items(): os.makedirs(f'{T}/{k}/prompts/{x.split("/")[0]}', exist_ok=True); open(f'{T}/{k}/prompts/{x}.txt', 'w').write(q)
        out[x] = [a, b]; print(x, '|', a, '->', b)
    json.dump(out, open(HERE + '/trial.json', 'w'), indent=1, ensure_ascii=False)
def draw(n):
    ids = list(json.load(open(HERE + '/trial.json')))
    for k in ('tight', 'tight-nobulge'): m.D = f'{T}/{k}'; m.STOP = m.D + '/STOP'; m.draw(n, ids)
if __name__ == '__main__': {'prompts': prompts, 'draw': lambda: draw(int(sys.argv[2]))}[sys.argv[1]]()
