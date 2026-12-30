"""The tab "What changed": who, talks, lines and voices, before (as at the ten heard voices) and after the one-by-one tropes check"""
import html, json, pathlib, collections, keywords as K
V = K.V.voices; H = pathlib.Path(__file__).resolve().parent; e = html.escape; O = json.loads((H/'texts-heard.json').read_text()); D = json.loads((H.parents[1]/'tools/pools/archetypes.json').read_text()); B = {}
for l in (H/'voices-heard.txt').read_text().splitlines():
    if l[0] != '#': k, m, w = [x.strip() for x in l.split('|')]; B[k] = (V.full(m, 'm'), V.full(w, 'w'))
A = json.loads((H/'raw/tropes2/answers.json').read_text()); C = collections.OrderedDict(); n = collections.Counter()
for k in D:
    r = [(t, O[k][f], D[k][f]) for t, f in (('Who', 'who'), ('Talks', 'talks')) if O[k][f] != D[k][f]]+[(m, O[k]['lines'][m], x) for m, x in D[k]['lines'].items() if O[k]['lines'][m] != x]+[(f'Voice, {s}', B[k][i], V.V[k][i]) for i, s in enumerate(('him', 'her')) if B[k][i] != V.V[k][i]]
    if r: C[k] = r
    for t, *_ in r: n[t if t in ('Who', 'Talks') else 'Voice' if t.startswith('Voice') else 'Line'] += 1
nm = lambda k: (lambda x: x[0].upper()+x[1:])(k.replace('thrall: ', 'Thrall, '))
why = lambda k: '' if A.get(k, ['right'])[0].startswith(('right', 'texts right', 'Texts right')) else f"<small>{e('Missing: '+A[k][0])}</small>"
rows = ''.join(f"<h2>{e(nm(k))}</h2><table class=\"v\"><thead><tr><th></th><th>Before</th><th>Now</th></tr></thead><tbody>"+''.join(f'<tr><td><b>{e(t)}</b></td><td data-l="Before">{e(a)}</td><td data-l="Now">{e(b)}</td></tr>' for t, a, b in r)+'</tbody></table>' for k, r in C.items())
R = [k for k in D if k not in C]
TAB = dict(id='changes', name='What changed', kind='design', lead=f"Every archetype was compared with its trope one by one: first who everybody pictures, written down without seeing ours, then ours beside it. {len(C)} of the 199 changed: {n['Who']} in who they are, {n['Talks']} in how they talk, {n['Line']} example lines and {n['Voice']} of the 383 voices.", html=f'<h2>Right as they were ({len(R)})</h2><p>{e(", ".join(nm(k) for k in R))}</p>'+rows)
if __name__ == '__main__': print(len(C), 'of', len(D), dict(n), 'right', len(R))
