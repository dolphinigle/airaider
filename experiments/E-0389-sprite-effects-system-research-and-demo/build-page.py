# E-0389: page.src.html + assets.js + demo.js (+ research.html when present) -> page.html, the published artifact.
import os
src = open('page.src.html').read()
res = open('research.html').read() if os.path.exists('research.html') else ''
out = src.replace('<!--RESEARCH-->', res).replace('/*ASSETS*/', open('assets.js').read()).replace('/*DEMO*/', open('demo.js').read())
open('page.html', 'w').write(out); print(len(out) // 1024, 'KB')
