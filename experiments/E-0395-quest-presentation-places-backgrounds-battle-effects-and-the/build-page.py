# E-0395: builds page.html (the artifact) from page.src.html: inlines places.js, assets.js, today's two screenshots (shots/today-*.jpg),
# fight.json (the two real fights), plan.html and main.js.   python3 build-page.py   (from this folder; run build-assets.py first)
import base64, os
H = os.path.dirname(os.path.abspath(__file__)); r = lambda f: open(os.path.join(H, f)).read()
shot = lambda f: 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(H, 'shots', f), 'rb').read()).decode() if os.path.exists(os.path.join(H, 'shots', f)) else ''
page = r('page.src.html')
for k, v in {'/*PLACES*/': r('places.js') if os.path.exists(os.path.join(H, 'places.js')) else '', '/*ASSETS*/': r('assets.js'),
             '/*SHOTS*/': 'const SHOTS = {board: "%s", stage: "%s"};' % (shot('today-board.jpg'), shot('today-stage.jpg')),
             '/*FIGHT*/': r('fight.json'), '/*PLAN*/': r('plan.html'), '/*MAIN*/': r('main.js')}.items():
    assert k in page, k; page = page.replace(k, v, 1)
open(os.path.join(H, 'page.html'), 'w').write(page)
print('ok', round(len(page) / 1e6, 2), 'MB')
