#!/usr/bin/env python3
"""E-0676: stages, pictures and the page into raw/page/ (index.html + img/*.webp). build.py [stages]"""
from pic import PIC
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from places import PLACES
import stage
CA = '/mnt/work/airaider/1/docs/img/concept-art/'; O = 'raw/page/img/'; os.makedirs(O, exist_ok=True); os.makedirs('raw/play', exist_ok=True)
# room, curio (sheet-row), who acts, pose, everyone's pose, title, caption
S = {'necropolis': [('r2', 'c2-1', '04G', 'work', None, 'Tomb street: the lead coffin', 'Smithing melts the seal. The great tomb stands at the end of the street'), ('r2', 'c2-2', 'orcG', 'attack', None, 'Tomb street: the skeleton knight', 'Melee: smash it before it stands up'),
       ('r6', 'p6-1', '03G', 'serious', None, "Tomb-smiths' yard: the grave robber", 'Intimidation, for a captive. The man; the woman is on the sheet below'), ('r8', None, 'orcG', 'idle', None, 'The great tomb', 'The boss room')],
     'pass': [('r2', 'p2-1', '04G', 'work', None, 'The great gate: the prisoner', 'Crafting cuts the lashings, for a recruit'), ('r6', 'c6-1', '04G', 'work', None, 'The frozen lake: the chest in the ice', 'Mining breaks the ice, for gold'),
       ('r6', 'c6-2', '03G', 'rest', 'rest', "The frozen lake: the fishers' fire", 'A place to rest: everyone rests'), ('r8', None, 'orcG', 'idle', None, "The chief's hall", 'The boss room')],
     'kilns': [('r1', None, 'orcG', 'idle', None, 'Kiln street', 'The giant kiln stands above every outdoor room'), ('r4', 'c4-1', 'orcG', 'attack', None, 'Drying yard: the giant money pig', 'Melee: smash it, for gold'),
       ('r4', 'c4-2', '03G', 'rest', 'rest', "Drying yard: the potters' tea stove", 'A place to rest: everyone rests'), ('r8', None, 'orcG', 'idle', None, 'Inside the giant kiln', 'The boss room')]}
SH = {'necropolis': [('necropolis-c2', 'Lead coffin; skeleton knight on a bench'), ('necropolis-p6', 'Grave robber, man and woman')], 'pass': [('pass-c6', "Chest in the ice; fishers' fire"), ('pass-p2', 'Prisoner in a log cage, woman and man')], 'kilns': [('kilns-c4', "Giant money pig; potters' tea stove"), ('kilns-c6', 'Chest baked in clay; clay soldier')]}
Q = 'quest/'; A = [
 ('The crypt', 'The necropolis at dusk, against skeletons. Its curios are the measure for the new ones: you see at once what the thing is and what the merc does.', [('crypt/crypt-1-curio-attack-ranged', 'A curio by Ranged', 'A knight about to wake, shot from afar'), ('crypt/crypt-2-curio-work-smithing', 'A curio by Smithing', "The tomb-smiths' forge"), ('crypt/crypt-3-curio-rest', 'A place to rest', "The gravediggers' camp"), ('crypt/crypt-4-fight-melee', 'A fight: melee', ''), ('crypt/crypt-5-fight-ranged', 'A fight: ranged', ''), ('crypt/crypt-6-fight-magic-frost', 'A fight: frost', ''), ('crypt/crypt-7-fight-spirit', 'A fight: spirit', ''), ('crypt/crypt-8-boss', 'The boss', '')]),
 ("The robbers' woods", 'A forest in fog, against bandits.', [('robbers-woods/robbers-woods-1-curio-attack-melee', 'A curio by Melee', 'A barricade of felled trees'), ('robbers-woods/robbers-woods-2-curio-work-crafting', 'A curio by Crafting', "The plunder cart's wheel"), ('robbers-woods/robbers-woods-3-curio-rest', 'A place to rest', "The charcoal burners' camp"), ('robbers-woods/robbers-woods-4-fight-melee', 'A fight: melee', ''), ('robbers-woods/robbers-woods-5-merc-hit', 'A merc is hit', ''), ('robbers-woods/robbers-woods-6-fight-magic-blink-two-statuses', 'A fight: magic, two statuses', ''), ('robbers-woods/robbers-woods-7-fight-magic-fireball', 'A fight: fireball', ''), ('robbers-woods/robbers-woods-8-after-the-fight', 'After the fight', '')]),
 ('The snow wastes', "Mountains in snowfall, against beasts: a Northern Jarldom faction's quest.", [('snow-wastes/snow-wastes-1-faction-envoy', 'The envoy gives the job', ''), ('snow-wastes/snow-wastes-2-curio-spirit-blessing', 'A curio by Spirit', "The skull pole's blessing"), ('snow-wastes/snow-wastes-3-curio-doctor-recruit', 'A curio by Doctor', 'A pinned trapper, who joins'), ('snow-wastes/snow-wastes-4-curio-intimidation-capture', 'A curio by Intimidation', 'A wolf-rider taken captive'), ('snow-wastes/snow-wastes-5-curio-rest', 'A place to rest', 'A hot spring'), ('snow-wastes/snow-wastes-6-fight-melee', 'A fight: melee', ''), ('snow-wastes/snow-wastes-7-fight-ranged', 'A fight: ranged', ''), ('snow-wastes/snow-wastes-8-fight-magic-lightning', 'A fight: lightning', ''), ('snow-wastes/snow-wastes-9-reward', 'The reward', '')]),
 ('The sky isles', 'The first quest set, seven pictures from setting out to coming home.', [('sky-isles-A-chain-bridge', 'The chain bridge', ''), ('sky-isles-B-storm-rod', 'The storm rod', ''), ('sky-isles-C-first-fight', 'The first fight', ''), ('sky-isles-D-boss-entrance', 'The boss enters', ''), ('sky-isles-E-rimefall', 'A frost critical', ''), ('sky-isles-F-hoard', 'The hoard', ''), ('sky-isles-G-homecoming', 'Coming home', '')]),
 ('The quest screen', 'The same places with the interface on.', [('../screens/midquest-1-fight', 'A fight', ''), ('../screens/midquest-2-curio-check', 'A curio check', 'The roll runs right and has to pass the line'), ('../screens/midquest-3-boss-appears', 'The boss appears', ''), ('../screens/midquest-7-merc-speaks', 'A merc speaks', '')])]
def webp(a):
    s, d, w, q = a; t = O + d + '.webp'
    if os.path.exists(t) and os.path.getmtime(t) > os.path.getmtime(s): return
    i = Image.open(s); i = i if i.mode == 'RGBA' else i.convert('RGB'); i.thumbnail((w, w), Image.LANCZOS); i.save(t, quality=q)
def st(a):
    pid, n, (r, c, act, pose, al, *_ ) = a; kw = dict(pose=pose, act=act, all_=al)
    if c and c.startswith('p'): kw['ch'] = .52 if c == 'p2-1' else .34
    for k in ('ab' if c else 'a'):
        kk = dict(kw);
        if k == 'b' and not al: kk['pose'] = 'idle'
        stage.play(f'{pid}-{r}', f'{pid}-{c}{k}' if c else None, f'{pid}-s{n}{k}', **kk)
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex:
        [stage.cut(s) for v in SH.values() for s, _ in v]
        list(ex.map(st, [(p, n, s) for p, v in S.items() for n, s in enumerate(v)]))
        J = [(f'raw/play/{f}', f[:-4], 1500, 84) for f in os.listdir('raw/play') if '-s' in f] + [(PIC(f'raw/pics/{s}.png'), s, 1100, 86) for v in SH.values() for s, _ in v]
        J += [(CA + Q + f + '.jpg', os.path.basename(f), 1500, 80) for g in A for f, *_ in g[2]]
        list(ex.map(webp, J))
    b = stage.sky(1600, 853).convert('RGBA'); r = Image.open(PIC('raw/pics/necropolis-r2.png')).convert('RGBA').resize((1600, 853), Image.LANCZOS); b.alpha_composite(r); b.convert('RGB').save(O + 'necropolis-r2.webp', quality=84)
    P = [dict(p, stages=[dict(a=f"{p['id']}-s{n}a", b=f"{p['id']}-s{n}b" if s[1] else '', t=s[5], c=s[6] + '.') for n, s in enumerate(S[p['id']])], sheets=SH[p['id']]) for p in PLACES]
    import table
    D = dict(places=P, lands=table.LANDS, enemies=table.ENEMIES, changes=table.CHANGES, ideas=table.IDEAS, art=[(t, d, [(os.path.basename(f), b, c) for f, b, c in g]) for t, d, g in A], prompts=open('prompts/necropolis-r2.txt').read() + '\n\n\n' + '- ' * 20 + '\n\n\n' + open('prompts/kilns-c4.txt').read(),
      use=[('robbers-woods-4-fight-melee', 'A fight', "The robbers' woods, accepted concept art"), ('robbers-woods-2-curio-work-crafting', 'A curio', "Crafting on the plunder cart's wheel"), ('crypt-8-boss', 'The boss', "In the place's own peak, the great tomb")])
    open('raw/page/index.html', 'w').write(open('page.html').read().replace('/*DATA*/null', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')))
    import base64
    N = lambda f: f[:-5]; files = {N(f): f for f in os.listdir(O)}; pk = {'proposal': ['necropolis-r2', 'kilns-c4'] + [u[0] for u in D['use']], 'samples': [n for n in files if n[:4] in ('necr', 'pass', 'kiln') and n != 'necropolis-r2']}
    for k, g in zip(('crypt', 'woods', 'snow', 'isles', 'screen'), A): pk[k] = [os.path.basename(f) for f, *_ in g[2]]
    for k, v in pk.items(): json.dump({n: 'data:image/webp;base64,' + base64.b64encode(open(O + files[n], 'rb').read()).decode() for n in v}, open(f'raw/page/pics-{k}.json', 'w'))
    print(len(os.listdir(O)), 'pictures', sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB')
