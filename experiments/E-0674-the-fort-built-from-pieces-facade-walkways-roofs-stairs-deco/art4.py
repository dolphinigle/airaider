"""The "Concept art" tab: accepted fort pictures by letter, with a ruler, for the designer to point at.  python3 art4.py -> raw/page/art/*.webp, art4.html (build4.py puts it in)"""
import os; from PIL import Image; import plan as P
H, R = P.H, P.H + '/../..'; C, S = R + '/docs/img/concept-art/hold/', R + '/experiments/E-0603-one-room-in-four-layers-the-smithy-as-concept-art/samples/'
A = [(S+'round-3/E.jpg', 'First rooms, close up', 'A wide strip of white plaster between the rooms. You called this one the best separator.'),
 (S+'round-6/C.jpg', 'First fort, close up', 'Timber frames with white plaster between and above the rooms. You called this one the closest to what you want.'),
 (C+'final/merc-T1.jpg', 'Accepted fort, tier 1', 'Round logs, with patches of plaster wall where no room is built.'),
 (C+'final/merc-T2.jpg', 'Accepted fort, tier 2', 'Timber posts, with plaster wall above the rooms and beside the gate.'),
 (C+'final/mixed-T3.jpg', 'Accepted fort, tier 3', 'Grey stone pillars and an arch round every room.'),
 (C+'final/mixed-T4.jpg', 'Accepted fort, tier 4', ''),
 (C+'detail-1-zoom-2x3-mixed-T3.jpg', 'Tier 3, close up', 'The stone pillars and arches from near.'),
 (C+'tiers/fort-T1.jpg', 'Newer six tiers, tier 1', 'The one the pieces copy: a single wooden post between rooms, no wall.'),
 (C+'tiers/fort-T3.jpg', 'Newer six tiers, tier 3', ''), (C+'tiers/fort-T4.jpg', 'Newer six tiers, tier 4', ''),
 (H+'/raw/shots4/shape-0.png', 'Our fort now', 'Built from the pieces, as on the first tab.')]
os.makedirs(H + '/raw/page/art', exist_ok=True); f = ''
for k, (p, t, w) in zip('ABCDEFGHIJK', A):
    im = Image.open(p).convert('RGB'); im.save(f'{H}/raw/page/art/{k}.webp', quality=84, method=4)
    f += f'<figure><button class="see" data-k="{k}" aria-label="Enlarge {k}, {t}"><img loading="lazy" src="art/{k}.webp" width="{im.width}" height="{im.height}" alt="{k}: {t}"><b>{k}</b></button><figcaption><strong>{k}. {t}.</strong> {w}</figcaption></figure>'
open(H + '/art4.html', 'w').write('''<style>.art{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr));gap:20px}.art figure{margin:0}.see{position:relative;display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.see img{display:block;width:100%;height:auto;border-radius:8px}.see b{position:absolute;left:10px;top:10px;font-size:26px;line-height:1;padding:8px 13px;border-radius:8px;background:#10151e;color:#fff}.art figcaption{margin-top:6px}
#big{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#10151e;color:#fff;overflow:auto}#big button{position:fixed;right:12px;bottom:16px;font:600 16px system-ui;padding:11px 18px;border:0;border-radius:8px;background:#fff;color:#10151e;cursor:pointer;z-index:2}#big div{position:relative;width:min(100vw,calc((100dvh - 0px)*var(--r)));min-width:min(900px,240vw);margin:auto}#big img{display:block;width:100%;height:auto}#big i{position:absolute;font:700 15px/1 system-ui;padding:4px 7px;border-radius:5px;background:#10151ed9;color:#fff;transform:translate(-50%,-50%)}#big u{position:absolute;background:#ffffff59}</style>
<h2>Point at what you want</h2><p>Press a picture to enlarge it. Numbers run along the top and letters down the side, so you can say "the wall in B at 3d".</p><div class="art">'''+f+'''</div><dialog id="big"><button>Close</button><div></div></dialog>
<script>{const g=document.getElementById('big'),d=g.querySelector('div'),shut=()=>g.close();for(const b of document.querySelectorAll('.see'))b.onclick=()=>{const m=b.querySelector('img');let s='';for(let i=1;i<10;i++)s+=`<u style="left:${i*10}%;top:0;bottom:0;width:1px"></u>`;for(let i=1;i<6;i++)s+=`<u style="top:${i*100/6}%;left:0;right:0;height:1px"></u>`;for(let i=0;i<10;i++)s+=`<i style="left:${i*10+5}%;top:16px">${i+1}</i>`;for(let i=0;i<6;i++)s+=`<i style="top:${(i+.5)*100/6}%;left:16px">${'abcdef'[i]}</i>`;d.style.setProperty('--r',m.width&&m.naturalWidth?m.naturalWidth/m.naturalHeight:1.6);d.innerHTML=`<img src="${m.getAttribute('src')}" alt="${m.alt}">`+s;g.showModal();g.scrollTo(0,0)};g.querySelector('button').onclick=shut}</script>
''')
