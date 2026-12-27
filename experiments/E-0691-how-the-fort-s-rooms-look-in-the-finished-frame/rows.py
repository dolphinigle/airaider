"""The 53 buildings' room rows, tiers 1 to 4: layouts.txt (what stands out, where, the walls, doors) joined with E-0648's agreed names, moods and small things.  python3 rows.py -> checks and counts"""
import re, os, glob, collections, subprocess; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]
WHERE = {'L': 'on the left', 'R': 'on the right', 'M': 'in the middle of the floor', 'B': 'in the middle of the back wall', 'BL': 'at the back on the left', 'BR': 'at the back on the right', 'A': 'across the whole back', 'S': 'on both sides', 'W': 'filling the back wall'}
PEOPLE = {'L': 'from the right edge inwards', 'R': 'from the left edge inwards', 'M': 'at the left and right edges', 'B': 'at the left and right edges', 'BL': 'from the right edge inwards', 'BR': 'from the left edge inwards', 'A': 'at the left and right edges', 'S': 'at the left and right edges', 'W': 'close by the gate, one on each side of the opening'}
OPEN = {'Gate': 'gate', 'Port': 'sea', **{b: 'rail' for b in ('Tournament Grounds', "Hunter's Lodge", 'Work Yard', 'Pillory Hall', 'Watchtower', 'Discipline Yard', 'Captive Yard')}}   # no wall behind the people (one_room.py behind(), backdrop())
ROOMS = ('Market', 'Captive Market', 'Embassy', 'Inn')
SIZE = {'': '', 's': 'about a quarter of the room wide', 'm': 'about a third of the room wide', 'h': 'taking up half of the room', 'w': 'taking up nearly the whole width of the room'}; TOP = 'rising out of the top of the picture'
STOP = set('a an the of and with on in at big great giant small old tall long wooden iron stone timber carved hardwood red clay brass bronze silver golden its one two to for under plank oak log open rack stand box row rows full table bench desk barrel barrels stands stand middle back left right behind whole wall room side sides takes up hangs lies runs over at before that it its them under round line cover covers high floor window windows glass white piled heap heaped stacked everything everybody'.split())
def old(want='above'):
    R = {}
    for q in open(X + '/rooms.txt').read().split('\n= '):
        h, *B = re.split(r'\n- (?=\d \|)', q); b = h.strip('= ').split(' |')[0]
        for x in B:
            m = re.match(r'(\d) \| (\w+) \| (.+)', x); f = dict(l.split(': ', 1) for l in x.split('\n')[1:] if ': ' in l); k = (b, int(m[1]))
            if m[2] == want or k not in R: R[k] = {'name': m[3], 'mood': f['mood'].rstrip('.').lower(), 'things': f['props'].split(', '), 'on': m[2]}
    return R
def rows(below=False, was=None):   # was: a commit, for the rows as they stood there
    O = old('underground' if below else 'above'); R = {}; b = None
    for l in (subprocess.check_output(['git', 'show', f"{was}:./layouts{'-below' if below else ''}.txt"], text=True, cwd=H).split('\n') if was else open(H + ('/layouts-below.txt' if below else '/layouts.txt'))):
        l = l.rstrip()
        if l.startswith('= '): b = l[2:]; continue
        if not l or l[0] == '#': continue
        t, space, big, walls, *more = [x.strip() for x in l.split(' | ')]; r = dict(O[b, int(t)]); more = dict(x.split(': ', 1) for x in more)
        B = [re.match(r'(.+) \(([A-Z]+)(?: [smhw]?\^?)?\)$', x).groups() for x in big.split(' ; ')]; z = re.search(r'\([A-Z]+ ?([smhw]?)(\^?)\)', big); w = {q.rstrip('s') for x, _ in B for q in re.findall(r'[a-z]+', x.lower())}-{q.rstrip('s') for q in STOP}
        r['dropped'] = [] if 'things' in more else [p for p in r['things'] if {q.rstrip('s') for q in re.findall(r'[a-z]+', p.lower())} & w]; r['things'] = [] if more.get('things') == 'none' else more['things'].split(', ') if 'things' in more else [p for p in r['things'] if p not in r['dropped']]
        r.update(open='' if more.get('behind') == 'wall' else more.get('behind', '') or ('rooms' if below and b in ROOMS else 'deep' if below and re.search(r'lake|chasm|gorge|shaft|canal|huge cavern', space) else '' if below else OPEN.get(b, '')) or ('' if below or not re.search(r'window|glass|shutter|hatch', space) else 'glass'), below=below, win=not below and bool(re.search(r'window|glass|shutter|hatch', space)), space=space, big=B, walls=walls, doors=more.get('doors', ''), people='along the front, before it' if z[1] == 'w' and B[0][1] != 'W' else PEOPLE[B[0][1]], size=z[1], top=bool(z[2]), how=', '.join(q for q in (SIZE[z[1]], TOP if z[2] else '') if q)); 
        fr = [q.strip() for q in more.get('front', '').split(' ; ')]; r['front'] = fr[0].split(', ', 1)[1] if fr[0].startswith('bars') else fr[3] if fr[0] else ''; r['fk'] = fr[0].split(',')[0]; r['men'] = fr[1].split() if fr[0] else []; Zs = [re.search(r'\([A-Z]+ ?([smhw]?)\^?\)$', x)[1] for x in big.split(' ; ')]; r['fz'] = Zs[int(r['fk'])-1] or 'm' if r['fk'].isdigit() else ''
        if fr[0]: r['people'] = fr[2]
        R[b, int(t)] = r
    return R
if __name__ == '__main__':
    R = rows(); print(len(R), 'rows', len({b for b, _ in R}), 'buildings', 'missing', sorted({b for b, _ in old()}-{b for b, _ in R}))
    print('main thing', collections.Counter(r['big'][0][1] for r in R.values()).most_common()); print('things left', collections.Counter(len(r['things']) for r in R.values()))
    print('size', collections.Counter(r['size'] or 'across / sides' for r in R.values()), 'past the top', sum(r['top'] for r in R.values()))
    print('in front', {f'{b} {t}': r['front'] for (b, t), r in R.items() if r['front']})
    for t in range(1, 5): print('sizes, tier', t, collections.Counter(r['size'] for (b, k), r in R.items() if k == t).most_common())
    for t in range(1, 5): print('tier', t, collections.Counter(r['big'][0][1] for (b, k), r in R.items() if k == t).most_common())
    for k, r in R.items():
        if r['dropped']: print(k, r['dropped'], '<-', [x for x, _ in r['big']])
