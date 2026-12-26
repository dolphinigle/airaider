"""E-0676: a trial batch (pick16.py). trial.py rooms: the rooms' picture words into final/*.yaml and the prompts; curios: the same for the curios (trial16.json); look [id ..]: cut and Haiku. Then stills.py, across_look.py, look_stills.py with the ids t16-w1 .. t16-w16"""
import json, sys, re, os, glob, final as F
P = json.load(open('raw/play/pick16.json')); T = 't16'; W = json.load(open('trial16.json')); q_ = lambda t: json.dumps(t, ensure_ascii=False)
def add(f, part, name, lines):   # the lines go to the end of the row with this name; read, change and write in one step, others are editing too
    s = open(f).read(); a = 0 if part == 'rooms' else s.index('\ncurios:'); m = next(m for m in re.finditer(r'^- name: (.*)$', s[a:], re.M) if m[1].strip('"\'').replace("''", "'") == name); e = a + m.end(); n = re.search(r'^(- name: |curios:)', s[e:], re.M); e2 = e + n.start() if n else len(s)
    body = '\n'.join(x for x in s[e:e2].rstrip('\n').split('\n') if not re.match(r'  (picture|words|light): ', x)); open(f, 'w').write(s[:e] + body.rstrip('\n') + '\n' + lines + '\n' + s[e2:])
def rooms():
    for i, p in enumerate(P, 1):
        w = W['rooms'][i - 1]; assert w[0] == p['room'], (w[0], p['room']); add(p['file'], 'rooms', p['room'], f'  picture: {T}-r{i}\n  words: {q_(w[1])}\n  light: {q_(w[2])}'); d = F.load(p['file']); r = next(r for r in d['rooms'] if r.get('picture') == f'{T}-r{i}'); open(f'prompts/{T}-r{i}.txt', 'w').write(F.room(r, d))
def curios(only=None):
    for i, p in enumerate(P, 1):
        if only and i not in only: continue
        d = F.load(p['file']); q = d['curios'][p['curio']]; w = W['curios'][i - 1]; assert w['name'] == q['name'], (w['name'], q['name']); add(p['file'], 'curios', q['name'], f'  picture: {T}-w{i}\n  words: {{' + ', '.join(f'{k}: {q_(v)}' for k, v in w.items() if k != 'name') + '}'); open(f'prompts/{T}-w{i}.txt', 'w').write(F.sheet([F.load(p['file'])['curios'][p['curio']]]))
def look(ids):
    import check_pics as K; from concurrent.futures import ThreadPoolExecutor
    D = [F.load(p['file']) for p in P]; d = dict(rooms=[r for x in D for r in x['rooms'] if r.get('picture', '').startswith(T)], curios=[q for x in D for q in x['curios'] if q.get('picture', '').startswith(T)]); os.makedirs('raw/play/check', exist_ok=True)
    with ThreadPoolExecutor(6) as ex: print(*ex.map(lambda k: K.look(k, d), ids), sep='\n')
if __name__ == '__main__': {'rooms': rooms, 'curios': curios}[sys.argv[1]]() if len(sys.argv) == 2 else look(sys.argv[2:]) if sys.argv[1] == 'look' else curios([int(x) for x in sys.argv[2:]])
