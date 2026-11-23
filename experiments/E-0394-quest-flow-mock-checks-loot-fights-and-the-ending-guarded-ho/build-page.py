# E-0394: builds page.html (gitignored) from page.src.html and assets.js.   python3 build-page.py
import os
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'page.src.html')).read()
out = src.replace('/*ASSETS*/', open(os.path.join(here, 'assets.js')).read()).replace('/*PROMPTS*/', 'const PR = ' + open(os.path.join(here, 'prompts.json')).read() + ';')
open(os.path.join(here, 'page.html'), 'w').write(out); print('ok', round(len(out) / 1e6, 2), 'MB')
