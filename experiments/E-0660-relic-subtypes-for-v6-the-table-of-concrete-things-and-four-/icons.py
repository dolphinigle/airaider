"""One icon for each of v6's 265 relics (D-1103 point 2614): the first of each eight in table.json, and the 2-star Painting.
python3 icons.py plan        deals them four to a sheet -> icons.json, prompts/ic-NN.txt, jobs-icons.txt (done; never dealt again)
python3 icons.py plan-rest   the same for every relic not dealt yet (the other seven of each): sheets ic-101 on, added to icons.json; prints how many. Safe to run again: it deals only what is missing
python3 icons.py todo [N]    the next N sheets not drawn yet (their numbers, for api.py, draw.sh and the two checks)
python3 icons.py final       copies every cut icon to raw/icons/final/
python3 api.py jobs-icons.txt [ic-01 ..]
python3 icons.py cut [NN ..] sheets -> raw/icons/EFFECT-STAR-N.png, and the code checks
python3 icons.py look [NN ..] Haiku names each icon blind, then compares it with its look -> raw/icons/look.json"""
import collections, json, os, random, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); import style
T = {f'{r[0]}-{r[1]}-{r[2]}': r for r in json.load(open('table.json'))['rows']}; O = 'raw/icons'; os.makedirs(O, exist_ok=True)
DEMO = ['morale-2-1', 'hp-3-1', 'intelligence-4-1', 'crafting-5-1', 'arena-2-1', 'artistry-3-1', 'farm-4-1', 'ranged-5-1', 'scribes-room-2-1', 'training-hall-3-1', 'survival-4-1', 'constitution-5-1']  # demob-0 .. 11
AGAIN = {'intelligence-4-1', 'ranged-5-1', 'constitution-5-1'}  # look changed since the demo
ALL = [i for i, r in T.items() if r[2] == 1] + ['arena-2-5']; KEEP = {i: n for n, i in enumerate(DEMO) if i not in AGAIN}
FRAME = '''Each relic is one whole object, old and used, turned so that its outline alone shows what it is and what it does. Long thin things lie slantwise. Each is drawn as one single joined piece with a clean outer edge and empty space all around it. Any writing on it is a few plain wavy lines. Only the four relics themselves, nobody holding or wearing them, no frames round them, no cast shadows on the ground. Everything around the objects is fully transparent.'''
def text(L): t = style.text('wood', L); return t[:t.index('Each relic is one whole object')] + FRAME
def low(s): return s.rstrip('.')[0].lower() + s.rstrip('.')[1:]
def deal(L, seed):  # four to a sheet: no two alike in effect, last word or kind; stars mixed
    r = random.Random(seed); word = lambda i: T[i][3].split()[-1].lower()
    clash = lambda s: len({T[i][0] for i in s}) < len(s) or len({word(i) for i in s}) < len(s) or len({T[i][7] if T[i][7] != 'Tool' else i for i in s}) < len(s)  # a quarter of all are tools, more than there are sheets
    by = collections.defaultdict(list); [by[T[i][1]].append(i) for i in L]; [r.shuffle(v) for v in by.values()]; m = max(map(len, by.values()))
    q = [i for k in zip(*[(by[s] + [None] * m)[:m] for s in (2, 3, 4, 5)]) for i in k if i]; S = [q[n:n + 4] for n in range(0, len(q), 4)]
    for a in range(len(S)):  # a clashing sheet trades one relic at a time with a sheet that stays clean
        for _ in range(20000):
            if not clash(S[a]): break
            b = r.randrange(len(S)); x, y = r.randrange(len(S[a])), r.randrange(len(S[b])); was = clash(S[b])
            S[a][x], S[b][y] = S[b][y], S[a][x]
            if b != a and clash(S[b]) and not was: S[a][x], S[b][y] = S[b][y], S[a][x]
        else: sys.exit('no deal')
    assert not any(map(clash, S)); [r.shuffle(s) for s in S]; return S
def plan():
    assert not os.path.exists('icons.json'), 'dealt already'; S = deal([i for i in ALL if i not in KEEP], 2614)
    json.dump({f'ic-{n + 1:02}': s for n, s in enumerate(S)}, open('icons.json', 'w'), indent=0); write()
def plan_rest():
    S = json.load(open('icons.json')); have = {i for s in S.values() for i in s} | set(KEEP); L = [i for i in T if i not in have]
    if not L: return print('every relic is dealt')
    L += ['smithy-3-1', 'smithy-4-1', 'pasture-4-1'][:-len(L) % 4]  # a full last sheet: another try at the ones that read worst
    n = max(100, *(int(k[3:]) for k in S)) + 1; new = deal(L, 2615); S.update({f'ic-{n + k}': s for k, s in enumerate(new)})
    json.dump(S, open('icons.json', 'w'), indent=0); write(); print(len(L), 'relics on', len(new), f'sheets, ic-{n} to ic-{n + len(new) - 1}')
def write():
    S = json.load(open('icons.json'))
    for k, s in S.items(): open(f'prompts/{k}.txt', 'w').write(text([low(T[i][6]) for i in s]))
    open('jobs-icons.txt', 'w').write(''.join(f'{k} 1536x1536\n' for k in S))
def cut(a):
    import numpy as np; from PIL import Image; from scipy import ndimage as N
    k, ids = a; f = f'raw/pics/{k}.png'
    if not os.path.exists(f): return f'{k} NOT DRAWN'
    A = np.asarray(Image.open(f).convert('RGBA')).copy(); al = A[..., 3]; h, W = al.shape; out = []; e = int((np.r_[al[0], al[-1], al[:, 0], al[:, -1]] > 60).sum())
    if e: out.append(f'EDGE {e}')
    if (al < 8).mean() < .3: out.append(f'clear only {(al < 8).mean():.2f}')
    l, n = N.label(N.binary_dilation(al > 40, iterations=3)); Y, X = np.indices(l.shape); quad = (Y > h / 2) * 2 + (X > W / 2); cnt = np.stack([np.bincount(l.ravel(), (quad == q).ravel(), n + 1) for q in range(4)]); own = cnt.argmax(0); tot = cnt.sum(0)
    for j in range(1, n + 1):
        if tot[j] > 3000 and cnt[own[j], j] / tot[j] < .97: out.append(f'part of {ids[own[j]]} reaches over: {cnt[own[j], j] / tot[j]:.2f}' + (' JOINED' if cnt[own[j], j] / tot[j] < .8 else ''))
    for q, i in enumerate(ids):
        js = [j for j in range(1, n + 1) if own[j] == q and tot[j] > 150]
        if not js: out.append(f'{i} EMPTY'); continue
        m = A.copy(); m[~np.isin(l, js)] = 0; p = Image.fromarray(m, 'RGBA'); p = p.crop(p.getbbox()); p.save(f'{O}/{i}.png')
        if max(p.size) < 380: out.append(f'{i} SMALL {p.size}')
        big = sorted((tot[j] for j in js), reverse=True); rest = sum(big[1:]) / sum(big)
        if len(js) > 1 and (rest > .06 or len(js) > 5): out.append(f'{i} in {len(js)} parts, {rest:.2f} apart')
    return f'{k} ' + ('ok' if not out else '; '.join(out))
def small(i):
    import base64, io; from PIL import Image; f = f'raw/style/demob-{KEEP[i]}.png' if i in KEEP else f'{O}/{i}.png'
    if not os.path.exists(f): return i, None
    p = Image.open(f).convert('RGBA'); p.thumbnail((330, 330), Image.LANCZOS); b = io.BytesIO(); p.save(b, 'webp', quality=80); return i, 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def page():  # one file an effect, {STAR-N: picture}
    M = collections.defaultdict(dict); no = []
    with ProcessPoolExecutor(3) as ex:
        for i, u in ex.map(small, T, chunksize=16):
            if u: M[T[i][0]][f'{T[i][1]}-{T[i][2]}'] = u
            else: no.append(i)
    for k, d in M.items(): json.dump(d, open(f'raw/page/icons-{k}.json', 'w'))
    print(sum(map(len, M.values())), 'pictures in', len(M), 'files,', sum(os.path.getsize(f'raw/page/icons-{k}.json') for k in M) // 10**6, 'MB; none for', len(no), no[:8])
def haiku(p, imgs):
    d = os.path.abspath(O)
    try: o = subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'haiku', '--tools', 'Read', '--allowedTools', 'Read', '--no-session-persistence', '--setting-sources', '', '--add-dir', d], input=p + '\nThe pictures, read every one: ' + ' '.join(f'{d}/{i}' for i in imgs), capture_output=True, text=True, timeout=170, cwd=d); return o.stdout
    except subprocess.TimeoutExpired: return ''  # one slow reply must not lose the batch
def look(a):
    from PIL import Image; k, ids = a; F = []; gone = [i for i in ids if not os.path.exists(f'{O}/{i}.png')]
    if gone: print(k, 'FAULTY SHEET, nothing cut for', *gone, '- move raw/pics/' + k + '.png to raw/pics/bad and draw it again'); return {}
    for q, i in enumerate(ids):  # on card paper, at a middling size
        p = Image.open(f'{O}/{i}.png'); p.thumbnail((300, 300), Image.LANCZOS); b = Image.new('RGB', (340, 340), (243, 234, 214)); b.paste(p, ((340 - p.width) // 2, (340 - p.height) // 2), p); f = f'v-{k}-{q + 1}.png'; b.save(f'{O}/{f}'); F.append(f)
    names = haiku('Each picture shows one object from a fantasy game. Say what each one is. Answer with four lines only, "1: ..." to "4: ...", each at most eight words, naming the object.', F)
    judge = haiku('Four icons of a fantasy game, each with what it should show:\n' + '\n'.join(f'{q + 1}: {T[i][3]}. {T[i][6]}' for q, i in enumerate(ids)) + '\nIs each the right object, whole and well drawn? Small missing details are fine. Look for: the wrong object, a broken or impossible shape, a part cut off, two objects run together, a stray piece of something else, readable letters or numbers, a hand or person that does not belong. Answer with four lines only: "1: ok" or "1: BAD, what is wrong in one short sentence".', F)
    g = lambda t: {int(m[1]): m[2].strip() for m in re.finditer(r'^\W*([1-4])\W+(.+)$', t, re.M)}; a, b = g(names), g(judge); return {i: [a.get(q + 1, '?'), b.get(q + 1, '?')] for q, i in enumerate(ids)}
if __name__ == '__main__':
    c, only = sys.argv[1], sys.argv[2:]
    if c == 'plan': plan()
    elif c == 'plan-rest': plan_rest()
    elif c == 'todo': print(*[k for k in json.load(open('icons.json')) if not os.path.exists(f'raw/pics/{k}.png')][:int(only[0]) if only else None])
    elif c == 'final':
        import shutil; os.makedirs(f'{O}/final', exist_ok=True); n = 0
        for i in T:
            f = f'raw/style/demob-{KEEP[i]}.png' if i in KEEP else f'{O}/{i}.png'
            if os.path.exists(f): shutil.copy(f, f'{O}/final/{i}.png'); n += 1
        print(n, 'of', len(T), 'icons in', f'{O}/final')
    elif c == 'page': page()
    else:
        S = [(k, s) for k, s in json.load(open('icons.json')).items() if not only or k[3:] in only or k in only]
        if c == 'write': write()
        if c == 'cut':
            with ProcessPoolExecutor(3) as ex: [print(o) for o in ex.map(cut, S)]
        if c == 'look':
            f = f'{O}/look.json'; D = json.load(open(f)) if os.path.exists(f) else {}
            with ThreadPoolExecutor(int(os.environ.get("LANES", 8))) as ex: [D.update(o) for o in ex.map(look, S)]
            json.dump(D, open(f, 'w'), indent=0)
            for _, s in S:
                [print(i, '|', T[i][3], '|', *D[i][:1], '|', *D[i][1:]) for i in s if i in D]
