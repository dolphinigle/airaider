"""python3 page.py <page folder>   the demo page: index.html and flag.js"""
import sys, os, shutil; O = sys.argv[1]; shutil.copyfile('flag.js', O+'/flag.js'); places = open('raw/fort/places.json').read()
shutil.copyfile('patterns.js', O+'/patterns.js')
G = []
for l in open('emblems.txt').read().split('\n')[1:]:
    if l.startswith('## '): G.append((l[3:], []))
    elif l: G[-1][1].append([x.strip() for x in l.split('|')])
assert sum(len(r) for _, r in G) == 100
import json, re
FILE = {'Angry goose': 'goose', 'Crossed swords': 'swords', 'Crowned skull': 'skull', 'Old oak': 'oak'}; SWAP = json.load(open('swap.json'))   # swap.json: an emblem whose second drawing was better
file = lambda n: SWAP.get(n) or FILE.get(n) or re.sub(r'[^a-z]+', '-', n.lower()).strip('-')
open(O+'/emblems.js', 'w').write('window.FLAG_EMBLEMS = '+json.dumps([[g, [[file(n.rstrip('*')), n.rstrip('*')] for n, _ in r]] for g, r in G])+';\n')
for f in os.listdir(O+'/img'):
    if f not in ('hill.webp', 'fort.webp', 'pole.webp'): os.remove(O+'/img/'+f)
for _, r in G:
    for n, _ in r: shutil.copyfile(f"raw/emblems/{file(n.rstrip('*'))}.webp", f"{O}/img/{file(n.rstrip('*'))}.webp")
open(O+'/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>The company flag</title>
<meta name="claude:search" content="A demo of the flag maker for the game Fort Misfits. Pick a pattern, an emblem and three colours, or roll the die, and watch the flag wave on its pole, hang as a banner and fly over the fort. Also all 100 patterns and all 100 emblems as tiles by kind. Paper and ink look, like a heraldry or banner editor.">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700;900&display=swap">
<style>:root{color-scheme:light;--paper:#f3e8cd;--sheet:#fbf4e1;--ink:#2b1d14;--red:#8e2420;--blue:#27477e;--line:#b99f70}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 Merriweather,Georgia,serif;overflow-x:clip}
h1,h2,h3,p{margin:0}h1{font-size:clamp(28px,4vw,40px);line-height:1.05;font-weight:900}h2{font-size:clamp(22px,3vw,30px);line-height:1.15}h3{font-size:16px;margin-bottom:6px}
header{background:var(--blue);color:#fff8e6;padding:18px max(16px,calc((100vw - 1320px)/2));display:flex;gap:6px 24px;align-items:baseline;flex-wrap:wrap}main{max-width:1352px;margin:auto;padding:16px}
.make{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:18px}#big{width:100%;height:100%;min-height:520px;display:block;border:3px solid var(--ink)}
.pickers{background:var(--sheet);border:3px solid var(--ink);padding:14px 16px;display:grid;gap:12px;align-content:start}
.tiles{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}button{font:inherit;color:inherit;cursor:pointer;border:2px solid var(--ink);background:var(--sheet);padding:0;border-radius:3px}
button:focus-visible{outline:3px solid var(--blue);outline-offset:2px}button[aria-pressed=true]{box-shadow:0 0 0 2px var(--sheet),0 0 0 6px var(--red);border-color:var(--sheet)}
#patterns button{aspect-ratio:3/2;overflow:hidden}#patterns canvas{width:100%;height:100%;display:block}#emblems button{aspect-ratio:1.15;display:grid;place-items:center;background:#5b7397}#emblems img{width:86%;height:86%;object-fit:contain}
.sz{display:flex;gap:12px;align-items:center}.sz input{flex:1;accent-color:var(--red);height:32px}.sz b{width:3.2em;text-align:right}.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.chips button{font-size:13px;padding:5px 9px;border-width:1px}.chips button[aria-pressed=true]{background:var(--ink);color:var(--sheet);box-shadow:none}[hidden]{display:none!important}#patterns{align-content:start;min-height:210px}h3 b{color:var(--red)}.em i{display:grid;place-items:center;aspect-ratio:1.1;background:#5b7397;border:2px solid var(--ink);margin-bottom:4px}.em i,#emblems button{position:relative}.em img,#emblems button img{position:absolute;inset:8%;width:84%;height:84%;object-fit:contain}#emblems{align-content:start;min-height:220px}#all h3,#every h3{margin:20px 0 8px}.wall{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:14px 12px}.wall button{border:0;background:none;font-size:13px;line-height:1.3}.wall canvas{width:100%;display:block;border:2px solid var(--ink);margin-bottom:4px}.list{columns:3 280px;column-gap:32px;margin-top:14px}.list div{break-inside:avoid-column;margin-bottom:22px}ul{list-style:none;margin:0;padding:0}li{padding:5px 0;border-bottom:1px solid var(--line);font-size:14px;min-height:32px;overflow:hidden}li img{float:right;width:44px;height:40px;object-fit:contain;background:#5b7397;border-radius:3px;padding:3px;margin-left:8px}
.sw{display:grid;grid-template-columns:7.2em minmax(0,1fr);gap:8px 10px;align-items:center;font-size:14px}.sw div{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:4px}.sw button{aspect-ratio:1;border-radius:50%}.sw button[aria-pressed=true]{box-shadow:0 0 0 2px var(--sheet),0 0 0 6px var(--red);transform:scale(1.12);z-index:1}
.go{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.act{background:var(--red);color:#fff6e2;padding:10px 20px;font-weight:700;min-height:44px}#said{font-size:14px;flex:1 1 200px}
section{padding-top:36px}.row{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;margin-bottom:12px}#dealt{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}#dealt button{border:0;background:none}#dealt canvas{width:100%;display:block}
#fort{width:100%;aspect-ratio:2760/1210;display:block;border:3px solid var(--ink)}.two{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:14px}table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;padding:7px 10px 7px 0;border-bottom:1px solid var(--line);vertical-align:top}th{width:40%}.n{font-weight:700;color:var(--red);font-size:16px}
@media(max-width:820px){.make,.two{grid-template-columns:minmax(0,1fr)}#big{height:auto;min-height:0;aspect-ratio:1000/780}.sw{grid-template-columns:minmax(0,1fr);gap:4px}.sw div{grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;margin-bottom:8px}.sw button{aspect-ratio:auto;height:36px;border-radius:18px}#dealt{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:820px){.wall{grid-template-columns:repeat(5,minmax(0,1fr))}}@media(max-width:480px){.wall{grid-template-columns:repeat(3,minmax(0,1fr))}.tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}</style></head><body>
<header><h1>The company flag</h1><p>All 100 patterns and all 100 emblems, to put together as the player will.</p></header><main>
<div class="make"><canvas id="big" role="img" aria-label="The flag waving on its pole, and hanging as a banner"></canvas><div class="pickers">
<div><h3>Pattern</h3><div class="chips" id="groups"></div><div class="tiles" id="patterns"></div></div><div><h3>Emblem</h3><div class="chips" id="kinds"></div><div class="tiles" id="emblems"></div></div>
<div class="sw"><span>Cloth</span><div id="c1"></div><span>Pattern</span><div id="c2"></div><span>Emblem</span><div id="c3"></div><label for="size">Emblem size</label><p class="sz"><input type="range" id="size" step="5"><b id="sized"></b></p></div>
<div class="go"><button class="act" id="die">Roll the die</button><p id="said" aria-live="polite"></p></div></div></div>
<section><div class="row"><h2>On the fort, as small as in the game</h2></div><canvas id="fort" role="img" aria-label="The fort at tier 1 with the flag on its poles and hanging from its wall"></canvas></section>
<section><div class="row"><h2>Ten flags from the die</h2><button class="act" id="again">Roll ten more</button></div><div id="dealt"></div></section>
<section><h2>All 100 emblems</h2><p>Press one to put it on the flag.</p><div id="every"></div></section>
<section><h2>All 100 patterns</h2><p>In the colours picked above.</p><div id="all"></div></section>
</main><script>window.FLAG_PLACES='''+places+'''</script><script src="patterns.js"></script><script src="emblems.js"></script><script src="flag.js"></script></body></html>''')
