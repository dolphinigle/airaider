"""Applies a review round: python3 fix.py rooms.txt upgrades.txt   rooms: v5 name|tier|new room (or tier|new name|new room); upgrades: v5 name|upgrade's name now|new sight (or |new name|new sight)"""
import sys, pathlib
def do(f, fix, up):
    p = pathlib.Path(f); L = p.read_text().split('\n')
    for r in pathlib.Path(fix).read_text().splitlines():
        if not r.strip(): continue
        b, key, *v = r.split('|'); i = next(n for n, l in enumerate(L) if l == '= '+b or l.startswith('= '+b+' > '))+1; hit = []
        while i < len(L) and not L[i].startswith('='):
            x = L[i].split(' | ')
            if (up and len(x) == 4 and (x[1] if x[2] == '=' else x[2]) == key) or (not up and L[i].startswith(key+' ')): hit.append(i)
            i += 1
        assert len(hit) == 1, (r, hit); x = L[hit[0]].split(' | ')
        if up: x[3] = v[-1] or x[3]; x[2] = v[0] if len(v) == 2 and v[0] else x[2]
        else: x[1] = v[-1] or x[1]; x[0] = f'{key} {v[0]}' if len(v) == 2 and v[0] else x[0]
        L[hit[0]] = ' | '.join(x)
    p.write_text('\n'.join(L))
do('tiers.txt', sys.argv[1], False); do('upgrades.txt', sys.argv[2], True)
