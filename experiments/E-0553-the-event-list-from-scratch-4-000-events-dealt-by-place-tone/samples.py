# E-0553 (the designer 2026-12-18: "for EVERY category of events, pls give samples, like 2-3 samples. including images", "yea just 2"):
# two written events of each source, one telling each, its picture prompt. python3 samples.py -> raw/samples/ids.txt, prompts/<id>-<k>.txt;
# then draw.sh on each id; python3 samples.py page -> raw/samples/index.html
import json, glob, os, random, sys, collections
from check import D
from prompts import prompt
here = os.path.dirname(os.path.abspath(__file__)); S = here + '/raw/samples'; os.makedirs(S, exist_ok=True)
W = {e['id']: e for f in sorted(glob.glob(here + '/written/*.jsonl')) for e in map(json.loads, open(f))}
src = lambda d: d.get('source') or ('gift' if 'gives' in d else '?')
dark = lambda d: src(d) in ('thrall', 'merc and thrall') or 'has a thrall' in str(d.get('trigger'))
if sys.argv[1:] == ['write']:  # the designer: "for the samples do write them as if they re the final, after all rewritings etc": written fresh with today's brief
    import write; from concurrent.futures import ThreadPoolExecutor
    for f in sorted(glob.glob(here + '/written/[bhpu]*.jsonl')): [write.learn(e) for e in map(json.loads, open(f)) if e['id'] not in {x.rsplit('-', 1)[0] for _, x in json.load(open(S + '/ids.json'))}]
    write.W = S + '/written'; os.makedirs(write.W, exist_ok=True); ids = [x.rsplit('-', 1)[0] for _, x in json.load(open(S + '/ids.json'))]
    with ThreadPoolExecutor(5) as ex: list(ex.map(lambda k: write.job(f's{k + 1}', ids[k * 10:k * 10 + 10]), range(5)))
    sys.exit()
MORE = [('faction firsts', 'fe-kingdom'), ('Prestige tiers', 'tier-centre'), ('openings and winter', 'fixed')]
def more():  # two of each write_more set, different tones where the frame is known (the faction frames are saved; the others not)
    FD = {x['id']: x for x in map(json.loads, open(here + '/deals-factions.jsonl'))}; out = []
    for s, n in MORE:
        f = f'{here}/written/more-{n}.jsonl'
        if not os.path.exists(f): continue
        xs = [x for x in map(json.loads, open(f))]; random.Random(1729).shuffle(xs)
        a = xs[0]; b = next((x for x in xs[1:] if FD.get(x['id'], {}).get('tone') != FD.get(a['id'], {}).get('tone')), xs[1])
        out += [(s, a, FD.get(a['id'])), (s, b, FD.get(b['id']))]
    return out
if sys.argv[1:] == ['prompts']:  # the pictures of the fresh samples
    SW = {e['id']: e for f in glob.glob(S + '/written/*.jsonl') for e in map(json.loads, open(f))}; ids = []
    for s, x in json.load(open(S + '/ids.json')):
        i, j = x.rsplit('-', 1); t = (SW.get(i) or {}).get('tellings', [None] * 9)[int(j) - 1]
        if not t: print('missing', x); continue
        d = D[i]['tellings'][int(j) - 1]; n = 's-' + x; ids.append(n)
        open(f'{here}/prompts/{n}.txt', 'w').write(prompt({**d, **({'place': t['place']} if t.get('place') else {})}, t, dark(D[i])))
    for s, e, fd in more():
        n = 's-' + e['id']; ids.append(n); open(f'{here}/prompts/{n}.txt', 'w').write(prompt(fd or {'people': [{'race': 'human'}], 'tone': 'proud'}, e, False))
    open(S + '/draw.txt', 'w').write(''.join(x + '\n' for x in ids)); print(len(ids), 'prompts'); sys.exit()
if sys.argv[1:] != ['page']:
    R = random.Random(1728); by = collections.defaultdict(list)
    for i, e in W.items():
        if i in D and not e.get('bad'): by[src(D[i])].append(i)
    ids = []
    HARD = {'menacing', 'fierce', 'tense', 'eerie'}  # the designer: "for the two do pick two different tones if it exists for the category"
    for s, xs in sorted(by.items()):
        xs.sort(); R.shuffle(xs); opts = [(i, j) for i in xs for j in range(1, len(D[i]['tellings']) + 1) if W[i]['tellings'][j - 1]]
        a = opts[0]; ta = D[a[0]]['tellings'][a[1] - 1]['tone']
        rest = [o for o in opts if o[0] != a[0] and D[o[0]]['tellings'][o[1] - 1]['tone'] != ta]
        pref = [o for o in rest if (D[o[0]]['tellings'][o[1] - 1]['tone'] in HARD) != (ta in HARD) and D[o[0]].get('side') != D[a[0]].get('side')] or [o for o in rest if (D[o[0]]['tellings'][o[1] - 1]['tone'] in HARD) != (ta in HARD)] or rest or [o for o in opts if o[0] != a[0]]
        for i, j in (a, pref[0]):
            d, t = D[i]['tellings'][j - 1], W[i]['tellings'][j - 1]
            open(f'{here}/prompts/{i}-{j}.txt', 'w').write(prompt({**d, **({'place': t['place']} if t.get('place') else {})}, t, dark(D[i]))); ids.append((s, f'{i}-{j}'))
    json.dump(ids, open(S + '/ids.json', 'w')); open(S + '/ids.txt', 'w').write(''.join(f'{x}\n' for _, x in ids))
    print(len(ids), 'samples,', len(by), 'sources; drawn already', sum(os.path.exists(f'{here}/raw/pics/{x}.png') for _, x in ids))
if sys.argv[1:] == ['page']:  # raw/samples/site/index.html + img/*.jpg, for publish_files
    from PIL import Image; import html
    SW = {e['id']: e for f in glob.glob(S + '/written/*.jsonl') for e in map(json.loads, open(f))}; site = S + '/site'; os.makedirs(site + '/img', exist_ok=True)
    ROWS = {int(m[0]): m[1].strip() for m in __import__('re').findall(r'^\| (\d+) \| ([^|]+)\|', open(here + '/BRIEF-WRITE.md').read(), __import__('re').M)}
    NAME = {'old': 'An old event, rewritten', 'no trigger': 'No trigger (can come any week)', 'one of each': 'A gift (one of each)', 'upkeep: a need item or a toggle': 'A need item or a toggle', 'people and the world': 'A people and the world', 'side quest': 'A side quest (the Hall)', 'training': 'A captive in training (the Hall)', 'two easy triggers': 'Two easy triggers'}
    def img(n):
        src = f'{here}/raw/pics/{n}.png'
        if not os.path.exists(src): return ''
        if not os.path.exists(f'{site}/img/{n}.jpg'): im = Image.open(src).convert('RGB'); im.thumbnail((1200, 1200)); im.save(f'{site}/img/{n}.jpg', quality=84)
        return f'<img src="img/{n}.jpg" alt="" loading="lazy">'
    V1 = {e['id']: e for f in glob.glob(S + '/v1/written/*.jsonl') + glob.glob(S + '/v1/more-*.jsonl') for e in map(json.loads, open(f))}  # the first samples, to compare
    def was(i, j):
        e = V1.get(i)
        if not e: return ''
        t = e['tellings'][j - 1] if 'tellings' in e else {'title': e.get('t', ''), 'text': e.get('l', '')}
        return f'{t["title"]}: {t["text"]}' if t else ''
    e_ = html.escape; cats = {}; TG = {}  # tags ditched (D-1103 point 1732)
    for s, x in json.load(open(S + '/ids.json')):
        i, j = x.rsplit('-', 1); e = SW.get(i)
        if not e or not e['tellings'][int(j) - 1]: continue
        t = e['tellings'][int(j) - 1]; d = D[i]; dt = d['tellings'][int(j) - 1]
        fx = ', '.join(f'{x.get("what")} {"up" if x.get("sign") == "+" else "down"} ({ROWS.get(x.get("row"), "row " + str(x.get("row")))[:40]})' for x in (e.get('effects') or d.get('effects') or []))
        cats.setdefault(NAME.get(s, s[0].upper() + s[1:]), []).append(dict(img=img('s-' + x), title=t['title'], text=t['text'], trig=d.get('trigger') or 'none', star=d.get('star', ''), side=d.get('side', ''), tone=dt.get('tone', ''), kind=dt.get('kind', ''), who=dt.get('who', ''), fx=fx, tags=TG.get((i, int(j))), bad=e.get('bad'), was=was(i, int(j))))
    for s, e, fd in more():
        cats.setdefault(s[0].upper() + s[1:], []).append(dict(img=img('s-' + e['id']), title=e.get('t', ''), text=e.get('l', ''), trig=e['id'], star=(fd or {}).get('star', ''), side='', tone=(fd or {}).get('tone', ''), kind=(fd or {}).get('kind', ''), who='', fx='', tags=TG.get((e['id'], 1)), bad=None, was=was(e['id'], 1)))
    def card(c):
        tg = c['tags'] or {}; tags = ' · '.join(f'{k.replace("_", " ")}: ' + (', '.join(v) if isinstance(v, list) else str(v)) for k, v in tg.items())
        meta = ' · '.join(x for x in [c['star'] and '★' * int(c['star']), c['side'], c['tone'], c['kind'], c['who']] if x)
        return f'''<article>{c["img"]}<div class="b"><p class="m">{e_(meta)}</p><h3>{e_(c["title"])}</h3><p>{e_(c["text"])}</p><p class="s"><b>When:</b> {e_(str(c["trig"]))}</p>{f'<p class="s"><b>Effect:</b> {e_(c["fx"])}</p>' if c["fx"] else ''}{f'<p class="s"><b>Tags:</b> {e_(tags)}</p>' if tags else ''}{f'<details class="s"><summary>The first version</summary>{e_(c["was"])}</details>' if c.get("was") else ''}{f'<p class="s w">Fault left: {e_("; ".join(c["bad"]))}</p>' if c["bad"] else ''}</div></article>'''
    nav = ''.join(f'<a href="#c{k}">{e_(n)}</a>' for k, n in enumerate(cats))
    body = ''.join(f'<section id="c{k}"><h2>{e_(n)}</h2><div class="g">{"".join(card(c) for c in cs)}</div></section>' for k, (n, cs) in enumerate(cats.items()))
    open(site + '/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event samples by category</title>
<meta name="claude:search" content="Sample events of a fantasy mercenary-company game, two per category, each with its picture, story text, trigger, effect and tags. A gallery of illustrated event cards grouped by category.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Alegreya:wght@400;700&family=Alegreya+Sans:wght@400;700&display=swap" rel="stylesheet">
<style>:root{{color-scheme:light dark;--bg:light-dark(#efe6d6,#17130f);--ink:light-dark(#22190f,#efe4d2);--card:light-dark(#fffaf1,#231c15);--mut:light-dark(#6b5a45,#b5a58e);--acc:#a3361f}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Alegreya Sans',sans-serif;overflow-x:clip}}header{{padding:28px 16px 8px;max-width:1240px;margin:auto}}
h1{{font:700 40px/1.05 Alegreya,serif;margin:0 0 8px}}header p{{margin:0;color:var(--mut)}}nav{{display:flex;flex-wrap:wrap;gap:6px 14px;max-width:1240px;margin:12px auto;padding:0 16px}}nav a{{color:var(--acc);font-size:14px}}
section{{max-width:1240px;margin:28px auto;padding:0 16px}}h2{{font:700 26px/1.1 Alegreya,serif;margin:0 0 12px}}.g{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:18px}}
article{{background:var(--card);border-radius:10px;overflow:hidden;box-shadow:0 1px 3px #0003}}img{{width:100%;aspect-ratio:3/2;object-fit:cover;display:block}}.b{{padding:12px 16px 14px}}
h3{{font:700 21px/1.15 Alegreya,serif;margin:2px 0 6px}}.b p{{margin:0 0 6px}}.m{{font-size:13px;color:var(--acc)}}.s{{font-size:14px;color:var(--mut)}}.w{{color:var(--acc)}}</style></head><body>
<header><h1>Event samples, every category</h1><p>Two of each, in two different tones where the category has them, written fresh with all of today's fixes (sensible first, the trigger said plainly, no thralls forced in, Prestige as the fame growing, a short one-action scene), as they would read in the final list. One telling of each, with its picture; under each, the first version to compare.</p></header><nav>{nav}</nav>{body}</body></html>''')
    print(sum(map(len, cats.values())), 'cards', len(cats), 'categories')
