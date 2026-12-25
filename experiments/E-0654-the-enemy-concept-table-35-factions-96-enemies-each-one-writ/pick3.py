"""the pilot of table 3's ideas drawn: ten of pilot-poses (splash done) -> pilot-sheets/: PILOT=pilot-sheets python3 -B pick3.py, then twenty.py art, sheets, draw sheet"""
import json, os, shutil, twenty as T
E = T.E; IDS = 'ghosts-sniper-elite-a northern-jarldom-animal-master-boss-b greenskins-monk-normal-a bandits-balanced-fighter-elite-b dragon-throne-frontline-mage-normal-b devils-shooter-boss-a skeletons-berserker-normal-a eldritch-artillerist-boss-b constructs-single-target-wizard-normal-b cultists-alchemist-boss-b'.split()
S = {f"{f[:-5]}-{r['id']}": r for f in os.listdir(T.HERE + '/sprite') for r in E.J(f'{T.HERE}/sprite/{f}')}; old = lambda k: {x['id']: x for x in E.J(f'{T.HERE}/pilot-poses/table/{k}.json')}; C, L = old('concept'), old('splash')
for k, v in (('concept', [C[i] for i in IDS]), ('splash', [L[i] for i in IDS]), ('sprite', [{**S[i], 'id': i} for i in IDS])): json.dump(v, open(f'{E.HERE}/table/{k}.json', 'w'), indent=1, ensure_ascii=False)
for i in IDS: shutil.copy2(f'/mnt/work/airaider-splash/pages/enemy2-poses/out/splash-{i}.png', f'{T.W}/out/splash-{i}.png')
