"""N random pictures of the bulk run on the event art page, what was there before folded below (run once a round; it adds to OUTDIR/index.html). python3 demo_page.py OUTDIR SEED N"""
import glob, html, json, random, re, sys
from PIL import Image
import art_lean as A
out, seed, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); h = html.escape; B = '/mnt/work/airaider-events/'
L = random.Random(seed).sample([i for i, v in json.load(open('table/art/drawn.json')).items() if v == 'run'], n); E = {e['id']: e for e in A.everything()}
plan = {x['id']: x['plan'] for x in json.load(open('table/art/draw.json'))}; P = {i: next(r for r in A.load(f'{A.D}{plan[i]}.jsonl') if r['id'] == i) for i in L}
def fig(i):
    im = Image.open(f'{B}pics/{i}.png').convert('RGB'); im.thumbnail((1200, 800)); im.save(f'{out}/img/run-{i}.webp', quality=82)
    e = E[i.rsplit('-', 1)[0]]; c = (e.get('cards') or [e])[int(i.rsplit('-', 1)[1]) - 1]; N = P[i]['names'] or {}; f = lambda t: h(re.sub(r'\{([AB])\}', lambda m: N.get(m[1]) or m[0], str(t)))
    facts = f'<p class="soft"><b>When:</b> {f(e.get("needs") or e.get("row") or "Our fame reaches a new step")}</p>' + (f'<p class="soft"><b>Effect:</b> {f(e["effect"])}</p>' if e.get('effect') else '')
    prompt = ''.join(f'<p>{h(x)}</p>' for x in open(f'{B}prompts/{i}.txt').read().strip().split('\n\n')).replace('\n', '<br>')
    return f'<figure><a href="img/run-{i}.webp"><img src="img/run-{i}.webp" alt="{f(c["title"])}" loading="lazy"></a><figcaption><h3>{f(c["title"])} <i>{"★" * int(e.get("star") or 0)}</i></h3><p>{f(c["text"])}</p>{facts}<details class="p"><summary>The prompt</summary>{prompt}</details></figcaption></figure>'
s = open(out + '/index.html').read(); a, b = s.index('<header>'), s.index('</header>') + 9; k = s.index('<section><details><summary>Earlier pictures'); old = s[b:k]; was = re.search(r'<h1>(.*?)</h1>', s[a:b])[1]
s = s[:a] + f'<header><h1>{n} pictures from the drawing run</h1><p>Picked at random from the pictures drawn so far, one for each event, always the version with men and women. A tap on a picture opens it large.</p></header><section><div class="grid">{"".join(map(fig, L))}</div></section><section><details><summary>{was}</summary>{old}</details></section>' + s[k:]
if 'claude:search' not in s: s = s.replace('</title>', '</title><meta name="claude:search" content="A gallery of fantasy event illustrations for a mercenary company game, each with its title, short story, trigger and effect. Tap a picture to see it large; earlier rounds are folded below.">', 1)
open(out + '/index.html', 'w').write(s)
for i in L: print(i, '|', re.search(r'The event: "(.*?)"', open(f'{B}prompts/{i}.txt').read())[1])
