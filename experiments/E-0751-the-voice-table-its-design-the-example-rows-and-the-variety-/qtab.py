"""The tab "Which words work": one row a word, three clips him, three her"""
import json, qualities as Q
def said(x):  # what code measured against the plain voice, in words; the bounds are Claude's
    if not x: return ''
    p = x['pitch']; o = []
    if p is not None and abs(p) >= 1.5: o.append(('much ' if abs(p) >= 5 else '')+('higher' if p > 0 else 'lower'))
    if x['clean'] <= -2: o.append('rougher')
    if x['clean'] >= 2: o.append('cleaner')
    if x['bright'] >= 1.25: o.append('brighter')
    if x['bright'] <= .8: o.append('duller')
    if x['length'] >= 1.15: o.append('slower')
    if x['length'] <= .87: o.append('faster')
    return ', '.join(o) or 'almost no change'
def rows(secs, more=False):
    M = json.loads((Q.O/'measure.json').read_text()); R = {}
    for k, (w, g, d, L) in Q.V.items():
        if w != 'Plain' and (w in Q.MORE) != more: continue
        R.setdefault(w, []).append((k, g, d, L))
    out = []
    for w, V in R.items():
        own = any(w == c[0] for c in Q.CH); s = {'man': 'Him', 'woman': 'Her'}
        n = f'Asked for: "{V[0][2]}"' if own else 'No word at all: compare the others with this one.' if w == 'Plain' else (f'Asked for: "{V[0][2]}" ' if w in ('Full-voiced', 'Vocal fry') else '')+'Measured: '+'; '.join(f"{s[g].lower()} {said(M.get(k))}" for k, g, _, _ in V)
        out.append(dict(name=w, note=n, c=[dict(id=f'{k}_{i+1}', label=s[g], text=t, dir=x, s=secs(f'{k}_{i+1}')) for k, g, _, L in V for i, (t, x) in enumerate(L)]))
    return out
