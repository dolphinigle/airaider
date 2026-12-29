"""The Embassy with the final flags, for the designer (D-1103 point 3667): the working screen, the fort's three redrawn rooms beside their old ones, the nine wagons. python3 flags_page.py OUT (the old Factions page belongs to an account that cannot be edited any more)"""
import glob, json, os, shutil, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = sys.argv[1]; os.makedirs(O, exist_ok=True); R = glob.glob('../E-0691-*')[0] + '/raw/pics/'; I = glob.glob('../E-0670-*')[0] + '/'; W = json.load(open(I + 'where.json'))
for x in 'embassy.html art.js ups.js costs.js art-mats.js spectral.woff2'.split(): shutil.copy('mock/play/' + x, O)
ROOM = [('t4', 'Embassy, tier 4'), ('t4-below', 'Embassy, tier 4, underground'), ('t3-below', 'High Envoy’s Office, tier 3, underground')]
for k, _ in ROOM:
    for s, p in (('a', f'solo-embassy-{k}-a'), ('b', f'solo-embassy-{k}-b'), ('old', f'solo-embassy-{k}')): Image.open(f'{R}{p}.png').convert('RGB').save(f'{O}/room-{k}-{s}.jpg', quality=90)
N = [('Jarldom', 'Northern Jarldom', 1), ('Kingdom', 'Western Kingdom', 0), ('Empire', 'Eastern Empire', 1), ('Isles', 'Southern Isles', 0), ('Tribes', 'Wolfkin Tribes', 1), ('Bazaar', 'Catfolk Bazaar', 0), ('Woods', 'Elven Woods', 1), ('Throne', 'Dragon Throne', 1), ('Horde', 'Orc Horde', 1)]
for k, _, _ in N: Image.open(f'{I}raw/cut/{W["Embassy, empty and winter tiles / Embassy wagons: " + k]}.webp').save(f'{O}/wagon-{k.lower()}.webp', quality=92)
rooms = ''.join(f'<section><h3>{t}</h3>' + ''.join(f'<figure><img src="room-{k}-{v}.jpg" alt="{t}, {v}" width="1774" height="887" loading="lazy"><figcaption><b>{v.upper()}</b></figcaption></figure>' for v in 'ab') + f'<details><summary>The one you refused</summary><img src="room-{k}-old.jpg" alt="{t}, before" width="1774" height="887" loading="lazy"></details></section>' for k, t in ROOM)
wag = ''.join(f'<figure><img src="wagon-{k.lower()}.webp" alt="" width="384" height="384"><figcaption>{t}{" <i>new</i>" if n else ""}</figcaption></figure>' for k, t, n in N)
open(O + '/index.html', 'w').write(f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Embassy with the final flags</title>
<meta name="claude:search" content="The Embassy screen of a fantasy fort game with its nine factions' final flags: a clickable screen with cloth pennants, each faction's home and envoy, three castle rooms hung with the nine banners, two versions of each, and nine gift wagons as woodcut tiles. Dark wood-brown page with large pictures.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{{color-scheme:dark;margin:0;background:#17120d;color:#f1e6cf;font:18px/1.45 Georgia,serif;overflow-x:clip}}*{{box-sizing:border-box;min-width:0}}main{{max-width:1500px;margin:auto;padding:20px 16px 60px}}h1{{font-size:38px;line-height:1.05;margin:0 0 14px}}h2{{font-size:30px;margin:56px 0 14px}}h2.first{{margin-top:20px}}figure{{margin:0}}img{{display:block;width:100%;height:auto}}
iframe{{display:block;width:100%;aspect-ratio:16/9;border:0;background:#0d0a08}}button{{font:inherit;font-size:17px;color:inherit;background:#3b2a16;border:1px solid #7a5a2e;min-height:44px;padding:6px 16px;cursor:pointer}}button[aria-pressed=true]{{background:#efe3c6;color:#2a1c08}}button:focus-visible{{outline:3px solid #ffd77a;outline-offset:2px}}
.rooms section{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:14px}}.rooms h3,.rooms details{{grid-column:1/-1;margin:0;font-size:24px}}summary{{cursor:pointer;font-size:18px;min-height:44px;padding:8px 0}}.bar,.rooms figcaption{{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-bottom:10px}}.rooms{{display:grid;gap:36px}}.rooms b{{font-size:22px}}.wag{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,230px),1fr));gap:18px;background:#efe3c6;color:#2a1c08;padding:18px}}.wag figcaption{{text-align:center}}i{{color:#a01d12}}
</style></head><body><main><h1>The Embassy with the final flags</h1>
<h2 class="first">The fort’s rooms, their flags as real cloth</h2><div class="rooms">{rooms}</div>
<h2>The screen, accepted</h2><div class="bar"><span>Press a pennant to open it.</span><button id="full">Full screen</button></div><iframe src="embassy.html" title="The Embassy screen, clickable" allowfullscreen></iframe>
<h2>The gift wagons, accepted</h2><div class="wag">{wag}</div></main>
<script>{{document.getElementById('full').onclick=()=>document.querySelector('iframe').requestFullscreen?.().catch(()=>{{}})}}</script></body></html>""")
print(sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)), 'files')
