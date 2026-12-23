"""The page of two events a category with pictures (pilot_cats.py), the older pictures folded below: python3 cats_page.py OUTDIR"""
import html, json, os, re, subprocess, sys
from PIL import Image
import art_lean as A
out = sys.argv[1]; h = html.escape; subprocess.run([sys.executable, 'prompt_page.py', out], check=True)
old = open(out + '/index.html').read(); head = old[:old.index('<header>')]; body = old[old.index('</header>') + 9:]
first, rest = body.split('<details><summary>Earlier pictures</summary>', 1)
C = json.load(open('raw/cats.json')); E = {e['id']: e for e in A.everything() + A.load('table/cut.jsonl')}; P = {r['id']: r for r in A.load(A.D + 'cats.jsonl')}; miss = []
def fig(i):
    p = f'raw/pics/aw-{i}.png'
    if not os.path.exists(p): miss.append(i); return ''
    im = Image.open(p).convert('RGB'); im.thumbnail((1200, 800)); im.save(f'{out}/img/aw-{i}.webp', quality=82)
    e = E[i.rsplit('-', 1)[0]]; c = (e.get('cards') or [e])[int(i.rsplit('-', 1)[1]) - 1]; n = P[i]['names'] or {}
    f = lambda t: h(re.sub(r'\{([AB])\}', lambda m: n.get(m[1]) or m[0], str(t)))
    why = e.get('needs') or e.get('row') or 'Our fame reaches a new step'; star = '★' * int(e['star']) if e.get('star') else ''
    facts = f'<p class="soft"><b>When:</b> {f(why)}</p>' + (f'<p class="soft"><b>Effect:</b> {f(e["effect"])}</p>' if e.get('effect') else '')
    prompt = ''.join(f'<p>{h(x)}</p>' for x in open(f'prompts/aw-{i}.txt').read().strip().split('\n\n')).replace('\n', '<br>')
    return f'<figure><a href="img/aw-{i}.webp"><img src="img/aw-{i}.webp" alt="{f(c["title"])}" loading="lazy"></a><figcaption><h3>{f(c["title"])} <i>{star}</i></h3><p>{f(c["text"])}</p>{facts}<details class="p"><summary>The prompt</summary>{prompt}</details></figcaption></figure>'
new = ''.join(f'<section><h2>{h(c)}</h2><div class="grid">{"".join(map(fig, v))}</div></section>' for c, v in C.items())
head = head.replace('</style>', 'figcaption h3{margin:4px 0 6px}figcaption p.soft{font-size:16px}details.p summary{font-size:16px;padding:8px 0;border:0;color:var(--mark)}details.p p{font-size:16px;color:var(--soft);margin:0 0 9px}\n</style>')
open(out + '/index.html', 'w').write(head + '<header><h1>Two events of every category</h1><p>Picked at random from the 6,557 pictures that will be drawn, one for each event. A tap on a picture opens it large.</p></header>' + new + '<section><details><summary>Earlier pictures</summary>' + first + rest.replace('</details>', '', 1).replace('</body></html>', '') + '</details></section></body></html>')
print(len(C), 'categories,', 'missing:', miss)
