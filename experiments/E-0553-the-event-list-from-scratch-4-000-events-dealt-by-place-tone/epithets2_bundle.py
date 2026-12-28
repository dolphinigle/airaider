"""Packs the big run's pictures into b/NN.json (20 a file, {id: base64}) so the page needs few files; the page loads a bundle when one of its pictures comes near. python3 epithets2_bundle.py FOLDER (holds index.html and e/) IDS.."""
import base64, glob, json, os, re, sys
S, I = sys.argv[1].rstrip('/') + '/', sys.argv[2:]; os.makedirs(S + 'b', exist_ok=True); [os.remove(f) for f in glob.glob(S + 'b/*.json')]; t = open(S + 'index.html').read(); n = 0
for k in range(0, len(I), 20):
    json.dump({i: base64.b64encode(open(f'{S}e/{i}.jpg', 'rb').read()).decode() for i in I[k:k + 20]}, open(f'{S}b/{k // 20:02}.json', 'w'))
    for i in I[k:k + 20]: a = f'<img loading="lazy" src="e/{i}.jpg"'; assert t.count(a) == 1, i; t = t.replace(a, f'<img data-b="{k // 20:02}" data-i="{i}"'); n += 1
js = '''<script>{const G={},get=b=>G[b]??=fetch('b/'+b+'.json').then(r=>r.json());const O=new IntersectionObserver(E=>E.forEach(async e=>{if(!e.isIntersecting)return;const m=e.target;O.unobserve(m);try{const j=await get(m.dataset.b);m.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(j[m.dataset.i]),c=>c.charCodeAt(0))],{type:'image/jpeg'}))}catch{O.observe(m)}}),{rootMargin:'1200px'});document.querySelectorAll('img[data-b]').forEach(m=>O.observe(m))}</script></body>'''
assert t.count('</body>') == 1; t = t.replace('</body>', js).replace('</style>', 'img[data-b]{background:#8883}</style>', 1); open(S + 'index.html', 'w').write(t); print(n, 'pictures in', len(glob.glob(S + 'b/*.json')), 'bundles')
