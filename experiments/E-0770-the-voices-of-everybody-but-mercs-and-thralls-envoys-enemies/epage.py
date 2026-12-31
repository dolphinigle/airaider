"""The page 'Enemy voices' -> raw/epage/index.html: four samples, the table of 58, the curio grunts."""
import base64, subprocess, json, html, pathlib, re, collections as C, etable
H = pathlib.Path(__file__).resolve().parent; T = H/'raw/mp3'; T.mkdir(exist_ok=True); R = etable.read(); e = html.escape
NAME = {'catfolk-bazaar': 'Catfolk Bazaar', 'dragon-throne': 'Dragon Throne', 'eastern-empire': 'Eastern Empire', 'elven-woods': 'Elven Woods', 'ensorcelled-thralls': 'Ensorcelled thralls', 'northern-jarldom': 'Northern Jarldom', 'orc-horde': 'Orc Horde', 'southern-isles': 'Southern Isles', 'western-kingdom': 'Western Kingdom', 'wolfkin-tribes': 'Wolfkin Tribes', 'demon-beasts': 'Demon beasts', 'brutes': 'Big brutes'}
nm = lambda t: NAME.get(t, t.capitalize())
def snd(k):
    m = T/(k.replace('/', '_') + '.mp3')
    if not m.exists(): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(H/f'raw/{k}.wav'), '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-1.5', '-ar', '24000', '-ac', '1', '-b:a', '48k', str(m)], check=True)
    return 'data:audio/mpeg;base64,' + base64.b64encode(m.read_bytes()).decode()
b = lambda k, t: f'<button data-s="{snd(k)}">{e(t)}</button>'
def card(t, g, title):
    r = R[t, g]; L = lambda k: ''.join(b(f'enemies/{t}-{g}/{k}-{i}', x) for i, x in enumerate(r[k], 1))
    return f'<article><h3>{title}</h3><p>{e(r["voice"])}</p><h4>Battle cry</h4><div class="clips">{L("cry")}</div><h4>Threat, as the boss</h4><div class="clips">{L("threat")}</div></article>'
S = card('orc-horde', 'man', 'Orc Horde, him') + card('greenskins', 'man', 'Greenskins, him') + card('demons', 'woman', 'Demons, her') + card('vampires', 'woman', 'Vampires, her')
MON = ['ghosts', 'zombies', 'demon-beasts', 'imps', 'brutes']; types = list(dict.fromkeys(t for t, _ in R))
def rows(L):
    o = ''
    for t in L:
        for g in ('man', 'woman'):
            r = R[t, g]; o += f'<tr class="{g}"><th scope="row">{nm(t)}, {"him" if g == "man" else "her"}{"<small>sample above</small>" if r["kept"] else ""}</th><td>{e(r["voice"])}</td><td>{"<br>".join(map(e, r["cry"]))}</td><td>{"<br>".join(map(e, r["threat"]))}</td></tr>'
    return '<table class="stack"><thead><tr><th>Who</th><th>How they sound</th><th>Battle cry, one of four</th><th>Threat, the boss only</th></tr></thead><tbody>' + o + '</tbody></table>'
Q = [[x.strip() for x in l.split(' | ')] for l in (H/'curios.txt').read_text().splitlines() if l[0] != '#']; N = C.Counter(tuple(v) for v in json.load(open(H/'curio-voices.json')).values())
def cur(q):
    f = lambda k, x: ''.join(b(f'curios/{q[0]}-{q[1]}/{k}-{i}', re.sub(r' \[.*', '', c)) for i, c in enumerate(x.split(' / '), 1))
    return f'<tr><th scope="row">{q[0].capitalize()}, {q[1]}<small>{N[q[0], q[1]]} people</small></th>' + ''.join(f'<td><div class="clips">{f(k, x)}</div></td>' for k, x in zip(('glad', 'calmed', 'grumble'), q[3:])) + '</tr>'
P = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Enemy voices</title>
<meta name="claude:search" content="The table of all 58 enemy voices of the game Fort Misfits: how each sounds, its four battle cries and the boss's three threats. Four of them can be played, and so can the twelve voices whose grunts the people at curios make.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grenze:wght@600;700&family=Alegreya+Sans:wght@400;500;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#17100f);--ink:light-dark(#1d1212,#f3e9e4);--soft:light-dark(#6a5350,#c3aca6);--red:#8c1c24;--gold:#f2b632;--line:light-dark(#e3d5d2,#46312e);--tint:light-dark(#f8efed,#241817)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:18px/1.45 "Alegreya Sans",Calibri,sans-serif;overflow-x:clip}}
.band{{padding:clamp(28px,4vw,52px) max(5vw,16px)}}.in{{max-width:1160px;margin:auto}}
h1,h2,h3{{font-family:Grenze,Georgia,serif;line-height:1.08;margin:0;text-wrap:balance}}h1{{font-size:clamp(34px,5vw,52px)}}h2{{font-size:clamp(28px,3.6vw,38px);margin-bottom:10px}}h3{{font-size:28px}}h4{{margin:14px 0 6px;font-size:16px;font-weight:500}}p{{max-width:68ch;margin:8px 0}}
.top{{background:var(--red);color:#fff}}.four{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:34px 44px;margin-top:28px}}.top article p{{color:#f6dcd8;min-height:2.9em}}
.clips{{display:flex;flex-wrap:wrap;gap:8px}}button{{font:inherit;font-size:17px;min-height:44px;padding:6px 14px;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:6px;cursor:pointer;text-align:left}}.top button{{background:#fff;color:#1d1212;border-color:#fff}}button:hover,button.on,.top button:hover,.top button.on{{background:var(--gold);color:#1d1212;border-color:var(--gold)}}button:focus-visible{{outline:3px solid var(--gold);outline-offset:2px}}
table{{border-collapse:collapse;width:100%;margin-top:16px;table-layout:fixed}}th,td{{text-align:left;vertical-align:top;padding:10px 16px 10px 0}}thead th{{font-size:15px;font-weight:500;color:var(--soft)}}tbody th{{font-size:19px}}tbody th small{{display:block;font-weight:400;font-size:15px;color:var(--soft)}}tr.man>*,.cur tbody tr>*{{border-top:1px solid var(--line)}}
.v th:nth-child(1){{width:19%}}.v th:nth-child(2){{width:35%}}.tint{{background:var(--tint)}}h3.g{{margin-top:34px}}
@media(max-width:760px){{.four{{grid-template-columns:minmax(0,1fr)}}.top article p{{min-height:0}}.stack thead{{display:none}}.stack tr{{display:grid;padding-block:12px;border-top:1px solid var(--line)}}.stack tbody th,.stack td{{border:0!important;padding:3px 0}}.stack td::before{{content:attr(data-l);display:block;font-size:15px;color:var(--soft)}}}}
</style></head><body>
<header class="band top"><div class="in"><h1>58 enemy voices, four to hear</h1>
<p>An enemy speaks once a fight, as it opens: one of four battle cries. In the boss’s fight the boss says one of three threats instead. Nothing here is accepted yet.</p><div class="four">{S}</div></div></header>
<section class="band"><div class="in v"><h2>The whole table</h2><p>One man’s and one woman’s voice for each enemy type. The words fit any quest, so none of them names a place or a reason.</p>
<h3 class="g">People</h3>{rows([t for t in types if t not in MON])}<h3 class="g">Monsters with a human shape</h3><p>“Demons” above are the lords and the succubi; “demon beasts” are the huge horned ones. Big brutes are ogres, trolls and the like.</p>{rows(MON)}</div></section>
<section class="band tint"><div class="in cur"><h2>People at curios: done</h2><p>Twelve voices, borrowed from mercs who sound right for it, with new grunts. Each of the 1,457 people has theirs. Glad: they join or help you. Calmed: they were a danger. Grumble: they are your captive, or the check failed.</p>
<table class="stack"><thead><tr><th>Who</th><th>Glad</th><th>Calmed</th><th>Grumble</th></tr></thead><tbody>{''.join(map(cur, Q))}</tbody></table></div></section>
<script>{{
const a=new Audio();let on;const off=()=>{{on?.classList.remove('on');on=null}};a.onended=off;
document.querySelectorAll('button[data-s]').forEach(b=>b.onclick=()=>{{const same=on===b;a.pause();off();if(same)return;a.src=b.dataset.s;on=b;b.classList.add('on');a.play().catch(off)}});
document.querySelectorAll('.stack').forEach(t=>{{const h=[...t.rows[0].cells].map(c=>c.textContent);t.querySelectorAll('td').forEach(c=>c.dataset.l=h[c.cellIndex])}});
}}</script></body></html>'''
(H/'raw/epage').mkdir(exist_ok=True); (H/'raw/epage/index.html').write_text(P); print(len(P), P.count('data-s="data'), P.count('<tr class='))
