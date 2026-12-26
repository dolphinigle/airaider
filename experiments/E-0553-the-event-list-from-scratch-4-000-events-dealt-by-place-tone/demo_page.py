"""N random pictures of the bulk run on the event art page, what was there before folded below (run once a round; it adds to OUTDIR/index.html). python3 demo_page.py OUTDIR SEED N, or OUTDIR SEED cats = two of every category"""
import collections, glob, html, json, random, re, sys
from PIL import Image
from final_pic import final
import art_lean as A
out, seed, cats = sys.argv[1], int(sys.argv[2]), sys.argv[3] == 'cats'; h = html.escape; B = '/mnt/work/airaider-events/'
s = open(out + '/index.html').read(); E = {e['id']: e for e in A.everything()}; R = random.Random(seed)
new = [i for i, v in sorted(json.load(open('table/art/drawn.json')).items()) if v == 'run' and f'run-{i}.webp' not in s]  # never one the page has
C = collections.defaultdict(list); [C[E[i.rsplit('-', 1)[0]].get('cat') or 'Our fame grows'].append(i) for i in new]
C = {c: R.sample(C[c], 2) for c in sorted(C, key=lambda c: -len(C[c]))} if cats else {'': R.sample(new, int(sys.argv[3]))}; L = [i for v in C.values() for i in v]
plan = {x['id']: x['plan'] for x in json.load(open('table/art/draw.json'))}; P = {i: next(r for r in A.load(f'{A.D}{plan[i]}.jsonl') if r['id'] == i) for i in L}
def fig(i):
    im = Image.open(final(i)).convert('RGB'); im.thumbnail((1200, 800)); im.save(f'{out}/img/run-{i}.webp', quality=82)
    e = E[i.rsplit('-', 1)[0]]; c = (e.get('cards') or [e])[int(i.rsplit('-', 1)[1]) - 1]; N = P[i]['names'] or {}; f = lambda t: h(re.sub(r'\{([AB])\}', lambda m: N.get(m[1]) or m[0], str(t)))
    facts = f'<p class="soft"><b>When:</b> {f(e.get("needs") or e.get("row") or "Our fame reaches a new step")}</p>' + (f'<p class="soft"><b>Effect:</b> {f(e["effect"])}</p>' if e.get('effect') else '')
    prompt = ''.join(f'<p>{h(x)}</p>' for x in open(f'{B}prompts/{i}.txt').read().strip().split('\n\n')).replace('\n', '<br>')
    return f'<figure><a href="img/run-{i}.webp"><img src="img/run-{i}.webp" alt="{f(c["title"])}" loading="lazy"></a><figcaption><h3>{f(c["title"])} <i>{"★" * int(e.get("star") or 0)}</i></h3><p>{f(c["text"])}</p>{facts}<details class="p"><summary>The prompt</summary>{prompt}</details></figcaption></figure>'
a, b = s.index('<header>'), s.index('</header>') + 9; k = s.index('<section><details><summary>Earlier pictures'); k = min([k] + [m.start() for m in re.finditer(r'<section><details><summary>', s)]); old = s[b:k]; was = re.search(r'<h1>(.*?)</h1>', s[a:b])[1]
top = f'<h1>Two pictures from every category</h1><p>{len(C)} categories, {len(L)} pictures, picked at random from the finished ones and none shown here before.' if cats else f'<h1>{len(L)} pictures from the drawing run</h1><p>Picked at random from the pictures drawn, one for each event, always the version with men and women.'
s = s[:a] + f'<header>{top} A tap on a picture opens it large.</p></header>' + ''.join(f'<section>{"<h2>" + h(c) + "</h2>" if c else ""}<div class="grid">{"".join(map(fig, v))}</div></section>' for c, v in C.items()) + f'<section><details><summary>{was}</summary>{old}</details></section>' + s[k:]
if 'id="big"' not in s:  # a link to the page's own picture is blocked in Chrome: it opens in a dialog
    s = s.replace('</style>', '#big{width:100vw;height:100dvh;max-width:none;max-height:none;border:0;padding:0;background:#000d}#big img{width:100%;height:100%;object-fit:contain;aspect-ratio:auto;border-radius:0}\n</style>', 1).replace('</body>', '<dialog id="big" aria-label="The picture, large"><img alt=""></dialog><script>const d=document.getElementById("big"),m=d.firstChild;document.addEventListener("click",e=>{const a=e.target.closest("figure a, article a");if(a&&a.querySelector("img")){e.preventDefault();const i=a.querySelector("img");m.src=i.src;m.alt=i.alt;d.showModal()}else if(d.open)d.close()})</script></body>', 1)
if 'claude:search' not in s: s = s.replace('</title>', '</title><meta name="claude:search" content="A gallery of fantasy event illustrations for a mercenary company game, each with its title, short story, trigger and effect. Tap a picture to see it large; earlier rounds are folded below.">', 1)
open(out + '/index.html', 'w').write(s)
for i in L: print(i, '|', re.search(r'The event: "(.*?)"', open(f'{B}prompts/{i}.txt').read())[1])
