"""The listening page: python3 page.py writes raw/listen.html (local: the YouFulca pieces may not go on a public listening page)."""
import html, json
from pathlib import Path
H = Path(__file__).parent; L = json.loads((H / 'raw/library.json').read_text())['raid']
ALT = {'bandits': [('raeuber.ogg', 'Raeuber', 'Jan125')], 'beasts': [('yf-wolf.mp3', 'The Howling Wolf', 'YouFulca')],
 'greenskins': [('raiders-march.ogg', 'Raiders March', 'Bobjt'), ('the-grumpy-goblin.ogg', 'The Grumpy Goblin', 'Tsorthan Grove')],
 'slavers': [('yf-deadly.mp3', 'Deadly Sins', 'YouFulca'), ('pt-relentless.ogg', 'Relentless (new)', 'PeriTune')],
 'soldiers': [('medieval-battle.mp3', 'Medieval: Battle', 'RandomMind'), ('little-war-march.ogg', 'Little War March', 'Alexandr Zhelanov'), ('war-humans-march.ogg', 'War: Humans March', 'Bobjt')],
 'tribesmen': [], 'northern-jarldom': [('blood-rage.wav', 'Blood Rage', 'Alexandr Zhelanov')], 'western-kingdom': [('knights-challenge.wav', "A Knight's Challenge", 'Umplix')],
 'eastern-empire': [('yf-samurai.mp3', 'SAMURAI BLADE', 'YouFulca'), ('pt-emperors-capital.ogg', "Emperor's Capital (new, calm)", 'PeriTune')], 'southern-isles': [('war-on-water-tracks.ogg', 'War on Water', 'yd')],
 'wolfkin-tribes': [('yf-wolf.mp3', 'The Howling Wolf', 'YouFulca')], 'catfolk-bazaar': [('desert-boss.mp3', 'Epic Desert Boss', 'ProjectHelmet'), ('pt-gilded-bazaar.ogg', 'Gilded Bazaar (new, playful)', 'PeriTune')],
 'elven-woods': [], 'dragon-throne': [('here-be-dragons.mp3', 'Here Be Dragons', 'Tim Kulig'), ('fire-dragon.mp3', 'The Fire Dragon', 'Umplix')], 'orc-horde': [('raeuber.ogg', 'Raeuber (Mongol-style orc horde)', 'Jan125')]}
FIRST = ['bandits', 'slavers', 'soldiers', 'tribesmen', 'beasts', 'greenskins']
e = html.escape; n = 0
def row(src, t, a, start, tag):
    global n; n += 1
    return f'<div class="r"><b>{n}</b><span>{e(t)}<small>{e(a)}{tag}</small></span><audio controls preload="none" src="{e(src)}#t={start}"></audio></div>'
def block(k):
    t = L[k]; return f'<section><h2>{k.replace("-", " ").title()}</h2>' + row(f'masters/{t["id"]}.ogg', t['title'], t['artist'], t['entry_seconds'], ' · in the game') + ''.join(row('src/' + f, x, a, 0, '') for f, x, a in ALT[k]) + '</section>'
out = '''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Raid music by raider</title><style>
body{font:17px/1.4 Georgia,serif;background:#f4ead5;color:#2b2118;max-width:900px;margin:24px auto;padding:0 16px}h1{font-size:28px;margin:0}h2{font-size:20px;margin:22px 0 6px}h3{font-size:22px;margin:34px 0 0;border-bottom:2px solid #8a3b22}
.r{display:flex;gap:12px;align-items:center;padding:6px 0;border-top:1px solid #d6c4a0}.r b{width:28px;color:#8a3b22}.r span{flex:1}small{display:block;color:#6a5743}audio{width:360px}</style><h1>Raid music by raider</h1><p>The first of each is in the game. The others are alternatives: name a number to swap.</p><h3>Raiders at the gates</h3>''' + ''.join(map(block, FIRST)) + '<h3>A faction collecting its debt</h3>' + ''.join(block(k) for k in L if k not in FIRST) + '''<script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>a!==e.target&&a.pause()),true)</script>'''
(H / 'raw/listen.html').write_text(out)
miss = [f for v in ALT.values() for f, *_ in v if not (H / 'raw/src' / f).exists()]; print(n, 'players; missing', miss, (H / 'raw/listen.html').resolve())
