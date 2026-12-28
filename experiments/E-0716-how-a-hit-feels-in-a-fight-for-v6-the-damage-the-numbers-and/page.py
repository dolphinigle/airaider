"""The page of the fight moments: python3 page.py <out folder>; one tab a picture, newest version of each"""
import os, sys, re, glob; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
T = [('crit', 'Crit 1', 'A white-hot cut. The stage drops into dusk for an instant, the enemy is thrown off its feet, and the number comes up huge.'),
     ('quiet', 'Crit 2, quiet', 'A slim gold cut, a small star, and the stage keeps its colours.'),
     ('ink', 'Crit 3, woodcut', 'For a blink the world is a woodcut print, like the paper screens. Only the two fighters keep their colour.'),
     ('slash', 'Crit 4, Persona style', 'Flat red, black and white, slanted shards, a torn strip with the attacker’s eyes, cut-out letters.'),
     ('weak', 'Weak', 'The Weak tab of the merc’s card springs up over the number, and the blast takes the element’s colour.'),
     ('resist', 'Resisted', 'Dull sparks, a small grey number, and the enemy does not move.'),
     ('break', 'An item breaks a mod', 'The coated blade shatters the enemy’s ghostly shimmer, and it stands there solid.'),
     ('envoy', 'Faction talk at the start', 'The envoy gives the job under the faction’s banner, and the squad answers.'),
     ('moon', 'Blood Moon', 'The red moon rises as the quest starts: stronger enemies, better rewards.'),
     ('fog', 'Dread Fog', 'The fog rolls over the squad and every health bar sinks to half.')]
T = [t for t in T if glob.glob(f'{H}/raw/pics/{t[0]}-*.png')]
new = lambda k: max(glob.glob(f'{H}/raw/pics/{k}-*.png'), key=lambda f: int(re.findall(r'-(\d+)\.png', f)[0]))
for k, *_ in T: Image.open(new(k)).convert('RGB').save(f'{O}/{k}.jpg', quality=93, subsampling=0); print(k, os.path.basename(new(k)))
html = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>How a hit feels</title>
<meta name="claude:search" content="Fight moments of Fort Misfits, a fantasy management game: painted concept pictures of the quest screen at a critical hit, a weak and a resisted hit, an item breaking an enemy mod, and the start of a quest.">
<style>body{margin:0;background:#1d1611;color:#f3e7cf;font:17px/1.45 system-ui,sans-serif}nav{display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px}button{font:inherit;color:inherit;background:#33271e;border:1px solid #5b4632;border-radius:8px;padding:7px 13px;cursor:pointer}button[aria-pressed=true]{background:#f0b94a;color:#20160e}p{margin:0;padding:0 14px 10px;max-width:75ch}img{display:block;margin:auto;max-width:100%;max-height:calc(100vh - 110px)}[hidden]{display:none}</style></head><body><nav>'''
html += ''.join(f'<button data-t="{i}">{t}</button>' for i, (_, t, _) in enumerate(T)) + '</nav>'
html += ''.join(f'<section><p>{d}</p><img src="{k}.jpg" alt="{t}"></section>' for k, t, d in T)
html += '''<script>const S=[...document.querySelectorAll('section')],B=[...document.querySelectorAll('button')];const go=n=>{S.forEach((s,i)=>s.hidden=i!==n);B.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))};B.forEach((b,i)=>b.onclick=()=>go(i));addEventListener('keydown',e=>{const n=B.findIndex(b=>b.getAttribute('aria-pressed')==='true');if(e.key==='ArrowRight')go(Math.min(n+1,S.length-1));if(e.key==='ArrowLeft')go(Math.max(n-1,0))});go(0)</script></body></html>'''
open(O + '/index.html', 'w').write(html)
