"""The page of the fight moments: python3 page.py <out folder>; one tab a picture, newest version of each"""
import os, sys, re, glob; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
T = [('break', 'An item breaks a mod', 'The enemies are Ethereal: half ghost, blades pass through them. Hesk’s Soulbane coating makes the one he hits solid again. The mod’s icon breaks in two, and the item on his card lights up.'),
     ('envoy', 'Faction talk at the start', 'The faction’s envoy gives the job before the first stop. The faction’s emblem hangs where the quest’s mods usually are.'),
     ('moon', 'Blood Moon', 'As a fight begins, a banner says what the moon changes. The enemies glow red, and the moon stays in the sky for the whole quest.'),
     ('fog', 'Dread Fog', 'The fog drains the squad as the quest starts. Every health bar drops to half, with the lost part shown in yellow.'),
     ('weak', 'Weak', 'The number is edged in the damage type’s colour, under the same green tab as on the merc’s card. The enemy is thrown back, clearly hurt.'),
     ('resist', 'Resisted', 'The arrow snaps, the number is small and grey under the red tab, and the enemy does not move.')]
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
