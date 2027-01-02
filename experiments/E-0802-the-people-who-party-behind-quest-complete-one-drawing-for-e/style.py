"""style.py [sheet ...]: Haiku compares each drawn sheet with the accepted one (the same that every drawing has attached) and scores how alike the hand is; raw/style.json. Skips what is scored. Four at a time."""
import json, pathlib, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; X = H.parent; REF = next(X.glob('E-0791*')) / 'raw/pics/party-2-m.png'; LOOK = next(X.glob('E-0792*')) / 'look.py'; out = H / 'raw/style.json'; (H / 'raw/style').mkdir(exist_ok=True)
seen = json.loads(out.read_text()) if out.exists() else {}
Q = 'Two sheets of paper cut-outs by, we hope, one artist: the accepted sheet above, a new one below. Judge ONLY the drawing style: thickness and darkness of the outlines, hatching, flatness and choice of inks, how faces are drawn, the cream paper border, the size of the people. Different people, clothes and poses do not matter. First line exactly: SCORE n (1 to 10, 10 = the same hand). Second line: the biggest difference in style, in under 20 words. Third line: FAULTS: any person in the lower sheet with a wrong number of arms or hands, a cut-off head, or looking like a child, by place (top left ...), or none.'
def one(s):
    a, b = (Image.open(p).convert('RGB') for p in (REF, H / f'raw/pics/{s}.png')); w = 1100; a, b = (i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in (a, b))
    t = Image.new('RGB', (w, a.height + b.height + 20), 'white'); t.paste(a, (0, 0)); t.paste(b, (0, a.height + 20)); p = H / f'raw/style/{s}.jpg'; t.save(p, quality=90)
    r = subprocess.run(['python3', str(LOOK), str(p), Q], capture_output=True, text=True).stdout.strip(); m = re.search(r'SCORE\W*(\d+)', r); return s, {'score': int(m[1]) if m else None, 'said': r}
todo = [s for s in (sys.argv[1:] or sorted(p.stem for p in (H / 'raw/pics').glob('[0-9]*.png'))) if s not in seen or sys.argv[1:]]
with ThreadPoolExecutor(4) as pool:
    for s, v in pool.map(one, todo): seen[s] = v; print(s, v['score'], '|', ' '.join(v['said'].split('\n')[1:])[:330], flush=True)
out.write_text(json.dumps(seen, indent=1)); n = [v['score'] for v in seen.values() if v['score']]; print(len(n), 'sheets, lowest', min(n, default=0), ', mean', round(sum(n) / max(1, len(n)), 1))
