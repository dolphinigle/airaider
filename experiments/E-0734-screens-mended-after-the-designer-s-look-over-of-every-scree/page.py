"""python3 mock/lists/build.py; python3 page.py -> airaider-splash/pages/better-screens/: this round's screens in front of E-0733's accepted ones, on the same page"""
import os, shutil, glob
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = '/mnt/work/airaider/airaider-splash/pages/better-screens/'
for f in [k + e for k in ('roster', 'captives') for e in ('.html', '.css', '.js', '-art.js', '-data.js')] + ['captives-splash.js', 'mw.woff2']: shutil.copy('mock/play/' + f, O)
s = open(glob.glob('../E-0733-*')[0] + '/page.html').read(); a = 'const T = ['; assert s.count(a) == 1
NEW = """['r', 'Roster: mercs and thralls', 'The accepted Roster, unchanged. New: who is not here is stamped, AWAY or BUSY, with the reason and the weeks left under the name.', 'roster.html'], ['c', 'Captives', 'The accepted captive list, unchanged. New: the same stamps, SOLD too; Make a thrall and Win over lead to the teaching screen.', 'captives.html'], """
s = s.replace(a, a + NEW).replace("if (f.getAttribute('src') !== s) f.src = s;", "if (f.getAttribute('src') !== s) { f.src = 'about:blank'; setTimeout(() => f.src = s, 30); }")
s = s.replace('Concept screens of the fantasy mercenary game Fort Misfits made easier to read: ', 'Concept screens of the fantasy mercenary game Fort Misfits made easier to read: the roster of mercs and thralls and the captive list with AWAY, BUSY and SOLD stamps on whoever is not available, ')
open(O + 'index.html', 'w').write(s); print(sum(os.path.getsize(O + f) for f in os.listdir(O)) / 1e6, 'MB', len(os.listdir(O)), 'files')
