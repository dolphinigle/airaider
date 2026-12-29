"""python3 mock/people/pack.py; python3 page.py -> airaider-splash/pages/better-screens/: this round's screens in front of E-0733's accepted ones, on the same page"""
import os, shutil, glob
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = '/mnt/work/airaider/airaider-splash/pages/better-screens/'
for f in ('people.html', 'people.css', 'people.js', 'people-data.js', 'people-art.js', 'mw.woff2'): shutil.copy('mock/play/' + f, O)
s = open(glob.glob('../E-0733-*')[0] + '/page.html').read(); a = 'const T = ['; assert s.count(a) == 1
NEW = """['p', 'People', 'NEW. One screen for mercs, thralls and captives, in place of the Roster and the captive list. Everything stands in the same place for all of them; captives have their price and training. Who is not here is stamped: AWAY, BUSY or SOLD.', 'people.html'], ['c', 'People: captives', 'NEW. The same screen on its Captives tab, with who asks for captives and who leaves this week at the bottom.', 'people.html#captive'], """
s = s.replace(a, a + NEW).replace("if (f.getAttribute('src') !== s) f.src = s;", "if (f.getAttribute('src') !== s) { f.src = 'about:blank'; setTimeout(() => f.src = s, 30); }")
s = s.replace('Concept screens of the fantasy mercenary game Fort Misfits made easier to read: ', 'Concept screens of the fantasy mercenary game Fort Misfits made easier to read: one people screen for mercs, thralls and captives with AWAY and BUSY stamps, ')
open(O + 'index.html', 'w').write(s); print(sum(os.path.getsize(O + f) for f in os.listdir(O)) / 1e6, 'MB', len(os.listdir(O)), 'files')
