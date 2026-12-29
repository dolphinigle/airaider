# python3 points/build.py OUT -> the page "Character creation points": tab 1 from points.html, tab 2 the accepted clickable interface (E-0694 mock/)
import re, sys, shutil, pathlib as P
here = P.Path(__file__).resolve().parent.parent; raw = here/'raw/page'; out = P.Path(sys.argv[1]); (out/'m').mkdir(parents=True, exist_ok=True)
old = (here/'page/index.html').read_text(); css = old[old.index('<style>'):old.index('</style>')+8]
mock = old[old.index('<!--m-->')+8:old.index('<!--/m-->')].replace('data-t="Create: click it"', 'data-t="Try it"').replace('id="tmk"', 'id="try"').replace('#tmk', '#try')
mock, k = re.subn(r'<button data-has="160" aria-pressed="false">160</button>', '<button data-has="193" aria-pressed="false">193</button><button data-has="299" aria-pressed="false">299</button>', mock); assert k == 1
page = (here/'page/page.js').read_text().split('\n'); keep = [l for l in page if l.startswith(('const $ =', 'const secs', 'secs.forEach', 'const NAMES', 'const RACES'))]; assert len(keep) == 5
js = (raw/'make.js').read_text()
def sub(a, b):
    global js; assert js.count(a) == 1, a; js = js.replace(a, b)
sub('(at ? 2.6 : 3.500)', '(at ? 1.55 : 3.500)') # 93 coins must fit
sub('window.MK = {', "window.MK = { fx, budget: b => { has = b; document.querySelectorAll('[data-has]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.has === b)) },")
i = js.index("const per = L > 60"); j = js.index(".join('')", i) + 9 # the tray of coins, for up to 299
js = js[:i] + "const [per, dx, dy, cz] = L > 200 ? [31, 10.4, 15.5, 24] : L > 100 ? [24, 13.4, 17, 27] : L > 60 ? [20, 15.5, 17, 30] : [10, 31, 38, 46]; Q('.left').innerHTML = Array.from({ length: Math.max(0, L) }, (_, i) => `<i class=\"c\" style=\"width:${cz}px;height:${cz}px;left:${8 + i % per * dx}px;top:${7 + Math.floor(i / per) * dy}px\"></i>`).join('')" + js[j:]
more = '''<style>[data-t] ul{max-width:80ch;padding-left:22px}li{margin:5px 0}.bar3{position:relative;display:flex;margin:14px 0 8px;border:2px solid var(--ln);border-radius:9px}.bar3 i{font-style:normal;background:var(--go);color:#fff;padding:10px 8px;text-align:center;font-size:15px;line-height:1.25;min-width:0}.bar3 i:first-child{border-radius:7px 0 0 7px}.bar3 .g{background:#175650}.bar3 .a{background:#5b3a63;border-radius:0 7px 7px 0}.bar3 b{display:block;font-size:26px}.bar3 em{position:absolute;top:-8px;bottom:-8px;width:4px;margin-left:-2px;background:var(--ink)}:root{--go2:#8a5a0c}.bar3 i:first-child{background:#8a5a0c}.two{display:grid;grid-template-columns:6fr 5fr;gap:12px 34px}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 34px;align-items:start}.three td{padding:6px 8px 6px 0}.three td:last-child{text-align:right;white-space:nowrap}#pchar{table-layout:fixed}#pchar tr{display:inline-table;table-layout:fixed;width:calc(50% - 17px);margin-right:17px}#pchar td{padding:6px 8px 6px 0;border:0;border-bottom:1.5px solid var(--ln)}.up{color:var(--gr)}.dn{color:var(--rd)}.num th{text-align:left!important}.num td b{font-size:20px}.ex{display:grid;grid-template-columns:76px 1fr auto;gap:14px;align-items:center;border-bottom:2px solid var(--ln);padding:10px 0}.ex p{margin:2px 0}.ex .n{font-size:36px;font-weight:800;line-height:1}
@media(max-width:820px){.num td,.num th{padding:7px 3px}.num{font-size:14px}.num td b{font-size:16px}.num th{white-space:normal}.two,.three{grid-template-columns:minmax(0,1fr)}#pchar tr{width:100%;margin:0}.ex{grid-template-columns:64px 1fr}.ex .big{grid-column:2;justify-self:start}.bar3 i{font-size:13px;padding:8px 3px}.bar3 b{font-size:20px}}</style>'''
search = 'The current point system for creating your own character in a fantasy company game: where the points come from, the price of every skill star, attribute and trait, the limits, and what different totals buy. A second tab is a clickable character creator with coins. A point-buy rules sheet for a game designer.'
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Character creation points</title>
<meta name="claude:search" content="{search}">
{css}{more}</head><body><main>
<h1>Character creation points</h1><p class="so">As the rules stand on 29 December 2026.</p>
<div class="tabs" role="tablist"></div>
{(here/'points/points.html').read_text()}{mock}
</main><script src="data.js"></script><script src="roll.js"></script><script src="base.js"></script><script src="m/icons.js"></script><script src="make.js"></script><script src="points.js"></script></body></html>'''
(out/'index.html').write_text(html); (out/'base.js').write_text('\n'.join(keep)); (out/'make.js').write_text(js)
for f in ['data.js', 'mw.woff2']: shutil.copy(raw/f, out/f)
shutil.copy(here/'page/roll.js', out/'roll.js'); shutil.copy(here/'points/points.js', out/'points.js')
for f in (raw/'m').iterdir():
    if not re.match(r'p\d', f.name): shutil.copy(f, out/'m'/f.name)
