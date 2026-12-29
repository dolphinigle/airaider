"""The tab "What changed": every voice the tropes check changed, before and after (before = as at the ten heard voices)"""
import html, pathlib, keywords as K
V = K.V.voices; H = pathlib.Path(__file__).resolve().parent; B = {}; e = html.escape
for l in (H/'voices-heard.txt').read_text().splitlines():
    if l[0] != '#': k, m, w = [x.strip() for x in l.split('|')]; B[k] = (V.full(m, 'm'), V.full(w, 'w'))
C = [(k, g, B[k][i], V.V[k][i]) for k in V.V for i, g in enumerate(('him', 'her')) if B[k][i] != V.V[k][i]]
rows = ''.join(f"<tr><td><b>{e(k.replace('thrall: ', 'Thrall, ')[0].upper()+k.replace('thrall: ', 'Thrall, ')[1:])}</b><small>{g}</small></td><td data-l=\"Before\">{e(a)}</td><td data-l=\"Now\">{e(b)}</td></tr>" for k, g, a, b in C)
TAB = dict(id='changes', name='What changed', kind='design', lead=f"Every archetype and disposition was read beside its trope page. {len(C)} of the 383 voices changed, in {len({c[0] for c in C})} of the 199 entries. Most were young women who would have sounded like a grown-up seductress, or too breathy to understand. All others are as they were.", html=f'<table class="v"><thead><tr><th>Who</th><th>Before</th><th>Now</th></tr></thead><tbody>{rows}</tbody></table>')
if __name__ == '__main__': print(len(C), len({c[0] for c in C})); [print(*c, sep=' | ') for c in C]
