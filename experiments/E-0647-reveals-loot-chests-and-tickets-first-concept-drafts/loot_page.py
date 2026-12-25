# The six loot drafts still open (the covers and reveals were settled in E-0650), as raw/loot-page/. Usage: loot_page.py
import os, shutil
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/loot-page'; os.makedirs(O, exist_ok=True)
F = [('m1-find', 'Found on a quest'), ('m2-haul', 'The haul when the squad comes home'), ('m3-chests', 'The five chests, one to five stars'), ('m4-chest-waits', 'A chest, waiting'), ('m5-chest-opens', 'It opens'), ('m6-chest-inside', 'What was inside')]
for f, _ in F: shutil.copy(f'{H}/raw/page/{f}.jpg', O)
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Loot drafts</title>
<meta name="claude:search" content="Six rough concept pictures of loot in a fantasy mercenary game: a find on a quest, the haul at home, five treasure chests, and one chest waiting, opening and opened. A picture gallery on a dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#17120d;color:#f1e6cf;font:20px/1.4 Georgia,'Times New Roman',serif}main{max-width:1500px;margin:auto;padding:20px 16px 60px;display:grid;gap:34px}figure{margin:0}img{display:block;width:100%;height:auto;border-radius:6px}figcaption{padding:0 2px 8px;font-size:24px;color:#f0c566}</style></head>
<body><main>''' + ''.join(f'<figure><figcaption>{i}. {c}</figcaption><img src="{f}.jpg" alt="{c}" width="1672" height="941"></figure>' for i, (f, c) in enumerate(F, 1)) + '</main></body></html>')
