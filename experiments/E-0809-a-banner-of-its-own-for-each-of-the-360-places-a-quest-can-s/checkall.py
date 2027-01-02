"""E-0809: checkall.py: measures every built banner (raw/titles-places.json) and lists only those out of the ordinary. Limits from the accepted 19 (check_rows.py today): they cover .33 to .72 of the band, movers are 38 to 184 px and stand out by 50 to 99.
Results are kept by row (raw/measures.json). Two at a time."""
import hashlib, json, os, sys; from multiprocessing import Pool; import check_rows as C, moves as V, rows as B
R = {r['id']: r for r in json.load(open(V.here + '/places.json'))}; F = V.here + '/raw/measures.json'
def one(a):
    i, row = a; r = R[i]; path = lambda n: f'{V.CUT}{n}.webp'; from PIL import Image; S = {}
    def size(n): return S.setdefault(n, Image.open(path(n)).size)
    m = C.measure(row, r['kind'], path, C.movers(row, i)); m['out'] = [(*k, *v) for k, v in C.bounds(row, size, r['kind'], lambda n: V.Pic(n, __import__('numpy').asarray(Image.open(path(n)).getchannel('A'))).reach).items()]; return i, m
def odd(i, m):
    o = []; k = R[i]['movement']['kind']; g = m['seen of each (share, high, area)']
    if m['covered'] < .36: o.append(f"covers only {m['covered']}")
    if m['mover'] < 50: o.append(f"what moves is {m['mover']} px")
    if m['seen'] < '4 of 5' and k not in ('flash', 'open', 'blast'): o.append('what moves is seen at ' + m['seen'])
    if m['contrast'] < 46: o.append(f"stands out by {m['contrast']}")
    for w, (s, h, a) in g.items():
        if w == 'big' and (h < 60 or a < 3800) or w in ('tall', 'mid') and (h < 40 or a < 1100) or w == 'low' and a < 900: o.append(f'{w}: {s} seen, {h} high, {a} px2')
    if m['out']: o.append(f"over a limit {m['out']}")
    return o
if __name__ == '__main__':
    K = json.load(open(F)) if os.path.exists(F) else {}; Q = B.saved(); h = lambda r: hashlib.md5(json.dumps(r).encode()).hexdigest(); todo = [(k[6:], r) for k, r in Q.items() if K.get(k[6:], {}).get('of') != h(r)]
    with Pool(2) as p:
        for i, m in p.imap_unordered(one, todo, 2): K[i] = {'of': h(Q['place/' + i]), **json.loads(json.dumps(m, default=float))}
    json.dump(K, open(F, 'w')); n = 0
    for k in Q:
        if o := odd(k[6:], K[k[6:]]): n += 1; print(k[6:], R[k[6:]]['kind'], R[k[6:]]['movement']['kind'], R[k[6:]]['movement']['where'] or '', '|', '; '.join(o))
    print(n, 'out of the ordinary of', len(Q))
