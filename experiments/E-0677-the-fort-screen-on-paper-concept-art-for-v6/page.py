"""The page: python3 page.py IN -> raw/page/ (index.html and the six pictures)"""
import os, shutil, sys
I = os.path.abspath(sys.argv[1]) + '/'; os.chdir(os.path.dirname(os.path.abspath(__file__))); O = 'raw/page/'; [os.remove(O + f) for f in os.listdir(O)]; h = ''
for f, t in (('fort-1-busy', 'The busy fort'), ('fort-4-one-row', 'One row of people'), ('fort-3-starter', 'Week 2'), ('fort-5-data-view', 'How the rooms do'), ('fort-2-goods-expanded', 'Every good'), ('fort-6-goods-card', 'One good')):
    shutil.copy(I + f + '.jpg', O); h += f'<h2>{t}</h2><button><img src="{f}.jpg" width="1920" height="1080" alt="{t}" loading="lazy"></button>'
open(O + 'index.html', 'w').write(open('page.html').read().replace('<!--P-->', h)); print(os.listdir(O))
