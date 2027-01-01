"""The 135 events of couples of one sex, e8296 to e8430 (D-1103 points 4257 to 4285): for each of the 45 pairs of peoples the ritual in the pregnancy's place, the birth that goes on with it, and the first birthday; the 1st story for two men, the 2nd for two women. From table/family/same-*.txt, into table/final/one.jsonl. put_in() is called by finalize.py after rpg_in; python3 same_in.py puts them in as they are; nice python3 same_in.py file [quarter 0-3] files the pictures first (WebP 95 into airaider-events/pics), python3 same_in.py drawn writes them into table/art/drawn.json ('same')."""
import json, os, re, shutil, sys
F = 'table/final/one.jsonl'; D = 'table/art/drawn.json'; B = '/mnt/work/airaider-events/'; FIRST = 8296; J = lambda f: json.load(open(f))
MOOD = lambda who, by, weeks: dict(t='mood', who=who, by=by, weeks=weeks)
# the ritual's mood lasts until the birth, 9 weeks, without fading (D-1103 point 4284); the others as for every family (4029, 4030)
KINDS = {'ritual': ('A ritual for a child, two of one sex, by the two peoples', 3, [MOOD('parents', 3, 9)]),
         'birth': ('A birth, two parents of one sex, by the two peoples', 4, [MOOD('parents', 10, 16), MOOD('others', 3, 4)]),
         'birthday': ('The first birthday, two parents of one sex, by the two peoples', 3, [MOOD('parents', 10, 16)])}
def rows():  # (id, kind, pair number, the two peoples, {h, w: [title, story, poses]})
    P = J('table/family/ritual-pairs.json'); n = FIRST
    for kind in KINDS:
        T = {l.split(' | ')[0]: l.rstrip('\n').split(' | ')[1:] for l in open(f'table/family/same-{kind}s.txt') if l[0].isdigit()}; assert len(T) == 90 and all(len(t) == 3 for t in T.values())
        for k, p in enumerate(P, 1): yield f'e{n}', kind, k, p['pair'], {g: T[f'{k}{g}'] for g in 'hw'}; n += 1
def pictures():  # event picture -> the file it was drawn as; the eight first samples are named after their peoples
    S = J('table/art/ritual/samples.json'); by = {r['title']: r['id'] for r in S if r['id'][0] == 'r'}; have = {r['id'] for r in S}
    return {f'{i}-{v}': s if (s := f's{k}{g}-{kind}') in have else by[T[g][0]] for i, kind, k, _, T in rows() for v, g in enumerate('hw', 1)}
def file(q):
    from PIL import Image
    for i, s in list(pictures().items())[int(q)::4]:
        p, w = f'raw/ritual/pics/{s}.png', f'{B}pics/{i}.webp'
        if not (os.path.exists(w) and os.path.getmtime(w) > os.path.getmtime(p)):
            m = Image.open(p).convert('RGB'); m = m if m.size == (1536, 1024) else m.resize((1536, 1024), Image.LANCZOS); m.save(w + '.tmp', 'WEBP', quality=95, method=4); os.replace(w + '.tmp', w)
        if os.path.exists(t := f'raw/ritual/prompts/{s}.txt'): shutil.copy2(t, f'{B}prompts/{i}.txt')
def drawn():
    d = J(D); L = list(pictures()); assert all(os.path.exists(f'{B}pics/{i}.webp') for i in L); d.update({i: 'same' for i in L}); open(D + '.same', 'w').write(json.dumps(d, indent=1)); os.replace(D + '.same', D); print(len(L), 'pictures in drawn.json')
def put_in():
    d = J(D); N = []
    for i, kind, k, pair, T in rows():
        row, star, does = KINDS[kind]; C = []
        for v, g in enumerate('hw', 1):
            title, text, pose = T[g]; a, b = pose.split(', '); who = 'man' if g == 'h' else 'woman'; assert '{A}' in text and '{B}' in text and ('{C}' in text) == (kind != 'ritual'), (i, v)
            C.append(dict(v=v, who=f'{{A}} a {who}, {{B}} a {who}', title=title, text=text, sprites=dict(A=a, B=b), **({} if f'{i}-{v}' in d else {'new': 1})))
        N.append(dict(id=i, src=f'same/{k}-{kind}', kind='big', cat='Family', row=row, thing=', '.join(pair), star=star, does=does, cards=C, slot='queued'))
    ids = {e['id'] for e in N}; L = [e for e in map(json.loads, open(F)) if e['id'] not in ids]; assert len(ids) == 135
    at = max(n for n, e in enumerate(L) if e.get('src', '').startswith('family/')) + 1
    open(F, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L[:at] + N + L[at:]); print('events of couples of one sex:', len(N), 'stories:', sum(len(e['cards']) for e in N))
if __name__ == '__main__': {'file': file, 'drawn': drawn}[sys.argv[1]](*sys.argv[2:]) if sys.argv[1:] else put_in()
