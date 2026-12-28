"""raw/page/index.html from page.tpl.html, the clips and the art. python3 build.py"""
import base64, json
from pathlib import Path
H = Path(__file__).resolve().parent; V = H.parents[1] / 'v5/public/sound'; b = lambda p: base64.b64encode(p.read_bytes()).decode()
clips = [dict(slot=s, l=l, note=n[0].upper() + n[1:], b=b(H / f'raw/cut/{s}-{l}.ogg')) for s, l, n, _ in json.load(open(H / 'raw/clips.json'))]
game = {k: dict(b=b(V / f)) for k, f in dict(step='v6-step-stone-1.ogg', drop='drop-1.ogg', epic='v6-loot-epic.ogg', legendary='v6-loot-legendary.ogg').items()}
t = (H / 'page.tpl.html').read_text()
for k, v in (('/*CLIPS*/[]', clips), ('/*ART*/[]', json.load(open(H / 'raw/art.json'))), ('/*GAME*/{}', game)): assert k in t; t = t.replace(k, json.dumps(v, ensure_ascii=False))
(H / 'raw/page/index.html').write_text(t); print(len(t) // 1024, 'KB', len(clips), 'clips')
