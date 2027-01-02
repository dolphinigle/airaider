"""page.py: every title with its own plate on one page (pictures inside), moving by titles.json: quest-plates/one.html. Player: page.js. --bare: pictures by path, for quick stills."""
import json, base64, io, os, re, sys; from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); D = '/mnt/work/airaider/airaider-data/'; Q = D + 'quest-plates/'; T = '/mnt/work/airaider/assets/v6/quest-ui/titles/'
R = json.load(open(T[:-1] + '.json')); P = json.load(open(Q + 'plates.json')); R['place/crypt'] = json.load(open(Q + 'crypt-row.json')); R.pop('faction-s-region', None)
say = lambda n, *m: [n, *m]; foe = lambda s: ['i-foe', s]; gold = lambda s: ['i-gold', s]; em = lambda k: [f'emblem-{k}', 'Extra favour']
SAYS = {'combat-start': say('Combat Start'), 'quest-complete': say('Quest Complete'), 'quest-failed': say('Quest Failed'), 'blood-moon': say('Blood Moon', foe('Enemies +40%'), gold('Rewards +40%')), 'dread-fog': say('Dread Fog', foe('Squad starts at half HP'), gold('Rewards +100%')),
 'land-in-danger': say('A Land in Danger', foe('Enemies +25%'), gold('Rewards +25%')), 'land-s-good-week': say('A Good Week', gold('Gold +40%')), 'enemy-on-the-rise': say('Trolls on the Rise', foe('Enemies +25%'), gold('Rewards +25%')), 'bounty-on-an-enemy': say('Bounty on Trolls', gold('Gold +40%')), 'plain': say('A Quiet Road'),
 **{'faction-s-region/' + k: say(n, em(k)) for k, n in {'catfolk-bazaar': 'The Catfolk Bazaar', 'dragon-throne': 'The Dragon Throne', 'eastern-empire': 'The Eastern Empire', 'elven-woods': 'The Elven Woods', 'northern-jarldom': 'The Northern Jarldom', 'orc-horde': 'The Orc Horde', 'southern-isles': 'The Southern Isles', 'western-kingdom': 'The Western Kingdom', 'wolfkin-tribes': 'The Wolfkin Tribes'}.items()},
 **{'place/' + k: say(n) for k, n in {'crypt': 'The Crypt', 'forest': "The Robbers' Woods", 'snowy-woods': 'The Snowy Pines', 'jungle': 'The Strangling Jungle', 'swamp': 'The Slime Swamp', 'hills': 'The Burial Mounds', 'mountains': 'The Hawk Cliffs', 'volcano': "The Dragon's Peak", 'desert': 'The Sandworm Desert', 'wastes': 'The Totem Plain', 'river': 'The Salmon River', 'coast': 'The Pirate Cove', 'ice': 'The Frozen Fjord', 'cave': 'The Troll Caves', 'ruins': 'The Old Aqueduct', 'temple': 'The Thunder Temple', 'town': 'The Brewery Town', 'castle': 'The Black Iron Keep', 'otherworld': 'The Moon Palace'}.items()}}
GROUPS = [('The quest', ['combat-start', 'quest-complete', 'quest-failed']), ('Its conditions', ['blood-moon', 'dread-fog', 'land-in-danger', 'land-s-good-week', 'enemy-on-the-rise', 'bounty-on-an-enemy']), ('The factions', [k for k in SAYS if k.startswith('faction')]), ('The places', [k for k in SAYS if k.startswith('place/')] + ['plain'])]
# The mock's deal: a wolfkin man, an elf woman and an orc man were there; the crypt's two treasures
party = json.load(open([*__import__('glob').glob('/mnt/work/airaider/4/experiments/E-0791*/party.json')][0])); first = lambda w: f'party-{party.index(w) + 1}'
DEAL = {**{f'party:{i}': first(w) for i, w in enumerate(['orc-man', 'southerner-woman', 'wolfkin-man', 'elf-woman', 'northerner-man', 'catkin-woman'])}, 'hoard:0': 'own-1', 'hoard:1': 'own-2'}
R = {k: {a: b for a, b in R[k].items() if a not in ('sounds', 'deals')} for k in SAYS}
for r in R.values():
    for p in r['pieces']: p['picture'] = DEAL.get(p['picture'], p['picture'])
    for t in r.get('throws', []): t['pictures'] = ['complete-6', 'complete-7', 'complete-8'] if t['pictures'][0].startswith('hoard') else t['pictures']
def path(n):
    for f in (f'{Q}{n}.webp', f'{T}{n}.webp', f'{D}place-banners/{n}.webp', f'{D}quest-banners-page/five/{n}.webp', glob_own(n)):
        if os.path.exists(f): return f
    raise SystemExit('missing ' + n)
def glob_own(n): import glob; return (glob.glob(f'/mnt/work/airaider/4/experiments/E-0791*/cut/{n}.webp') or ['-'])[0]
def size(n):
    w = [p.get('wide') or (p['most'][0] * 1.2 if p.get('most') else 0) or 200 for r in R.values() for p in r['pieces'] if n in (p['picture'], p.get('or'))]
    return max(w) * 1.25 if w else 120
names = {'stage-moon'} | {m[0] for s in SAYS.values() for m in s[1:]} | {p[k] for r in R.values() for p in r['pieces'] for k in ('picture', 'or') if p.get(k)} | {n for r in R.values() for t in r.get('throws', []) for n in t['pictures']} | {'plate-' + P[k]['plate'] for k in SAYS if k in P}
if missing := [k for k in SAYS if k not in P]: print('no plate yet:', missing); P.update({k: P['plain'] for k in missing})
pics, full = {}, {}
for n in sorted(names):
    im = Image.open(path(n)); full[n] = im.width; w = 1600 if n == 'stage-moon' else 1100 if n.startswith('plate-') else min(im.width, size(n))
    if n == 'stage-moon': im = im.convert('RGB')
    if w < im.width: im = im.resize((round(w), round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=84, method=3); pics[n] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
title = lambda k: {'plain': 'Plain', 'combat-start': 'Combat Start', 'quest-complete': 'Quest Complete', 'quest-failed': 'Quest Failed', 'land-in-danger': 'Land in danger', 'land-s-good-week': 'Good week', 'enemy-on-the-rise': 'Enemy on the rise', 'bounty-on-an-enemy': 'Bounty', 'blood-moon': 'Blood Moon', 'dread-fog': 'Dread Fog'}.get(k) or k.split('/')[1].replace('-', ' ').capitalize()
nav = ''.join(f'<section><h2>{g}</h2><div>' + ''.join(f'<button data-k="{k}">{title(k)}</button>' for k in ks) + '</div></section>' for g, ks in GROUPS)
from importlib.machinery import SourceFileLoader as SL
NAMES = {'crypt': 'The Crypt', 'pirate-cove': 'The Pirate Cove', 'frozen-fjord': 'The Frozen Fjord', 'robbers-woods': "The Robbers' Woods", 'artificers-tower': "The Artificer's Tower", 'empty-abbey': 'The Empty Abbey'}; won = ''
for i, (k, *two) in enumerate(SL('tr', here + '/treasures.py').load_module().T):
    won += f'<article><h3>{NAMES[k]}</h3><div>'
    for j, w in enumerate(two):
        im = Image.open(glob_own(f'own-{2 * i + j + 1}')); im.thumbnail((360, 360), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=86); won += f'<img alt="{w}" src="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}">'
    won += '</div></article>'
html = open(here + '/page.html').read().replace('{{NAV}}', nav).replace('{{WON}}', won).replace('{{DATA}}', 'const ROWS=' + json.dumps(R) + ',SAYS=' + json.dumps(SAYS) + ',PLATES=' + json.dumps(P) + ',FULL=' + json.dumps(full) + ',PICS=' + json.dumps(pics) + ';')
open(Q + 'one.html', 'w').write(html); print(round(len(html) / 1e6, 1), 'MB', len(pics), 'pictures')
