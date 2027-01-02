"""E-0809: the prompt of a place's one sheet of cut-outs, made from its row in places.json in the wording of the accepted ones (place-banners-work/prompts). prompts.py ID.. prints them; `text(row)` for draw.py."""
import json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); W = '/mnt/work/airaider/airaider-data/place-banners-work/prompts/pieces-crypt.txt'
t = open(W).read(); STYLE = t[t.index('The same hand, colours'):]
def same(x): return 'the same ' + re.sub(r'^(a|an|one|the|two) ', '', x)
def drawn(m):
    k, a = m['kind'], m['things']; x = a[0]; bare = re.sub(r', (walking|running|trotting|leaping|galloping|jumping)(?=,|$)', '', x)
    if k in ('fly', 'soar'): return [f'{x}, in flight, seen from the side, flying to the right, both wings raised high', f'{same(x)}, its body at exactly the same size, flying to the right, both wings pressed straight down']
    if k == 'flag': return [f'{x} on a thin upright pole, streaming to the right, its cloth in an upward wave', 'the same flag and pole at exactly the same size, its cloth in a downward wave']
    if k == 'burn': return [x, 'another such flame of the same colours and at exactly the same size, but of a different shape']
    if k == 'bend': return [f'{x}, standing upright', f'{same(x)} at exactly the same size, all of it bent to the right by the wind']
    if k == 'hop': return [f'{x}, sitting, seen from the side, facing right', f'{same(x)} at the same size, in the middle of a long jump to the right, legs stretched out']
    if k == 'leap': return [f'{x}, seen from the side, leaping to the right, its body bent in an arc', a[1]]
    if k == 'swing': return [f'{x} pointing to the right; the post is tall, the arm is thin and sits at the very top of it; its foot flat on the ground, nothing hanging from it', f'{a[1]}, hanging straight down, by itself']
    if k in ('flap', 'open'): return [f'{x}, {a[1]}', f'{same(x)} at exactly the same size, seen in the same way, {a[2]}']
    if k in ('run', 'ride', 'tramp') and not m['where']: return [f'{x}, seen from the side, facing right']
    if k == 'volley': return [f'{x}, flying level to the right']
    if k in ('roll', 'spin', 'mill'): return [f'{x}, whole and by itself: nothing under it, nothing fixed to it']
    return list(a)
def pieces(r): return [r['pieces'][k] for k in ('big', 'tall', 'mid', 'low')] + drawn(r['movement'])
def text(r):
    P = pieces(r); a, b = P[:3], P[3:]; L = [f'{i}. {row}, {i - off} of {n} from the left{", the largest piece" if i == 1 else ""}: {p}.' for row, ps, off in (('upper row', a, 0), ('lower row', b, 3)) for n in [len(ps)] for i, p in enumerate(ps, off + 1)]
    plain = 'Every roof, spire, shrine and gravestone ends in a plain round knob or a plain round top, and shields and banners bear plain stripes or halves; there is no cross anywhere.\n\n' if re.search(r'church|chapel|cathedral|abbey|monastery|grave|coffin|tomb|spire|nun|bell tower|shrine|temple|altar|shield|pillar|priest|monk|saint|crusade|knight|tower|pagoda|gold|crown|throne|castle|palace|manor|grand house|plague', r['concept'] + ' '.join(P)) else ''
    style = STYLE; more = [w for w in ('plum', 'pink') if re.search(rf'\b{w}\b', ' '.join(P))]
    if more: style = style.replace('cream, dark brown.', f"cream, dark brown, {' and '.join(more)}.")
    c = r['concept'].rstrip('.'); c = c if re.match(r"(Rich|Old|Dark) ", c) is None else c; c = c[0].lower() + c[1:]
    return f"A sheet of {len(P)} separate paper cut-outs for a finished medieval fantasy mercenary company game, in exactly the art of the cut-out figures in the attached picture: {c}. No people.\n\n" + '\n'.join(L) + "\n\nThe two rows are clearly apart: a wide empty band runs across the middle of the sheet. Every piece is whole and seen straight and level from the side; what stands on the ground ends in a flat foot. Wide empty space lies round each; nothing touches another piece or the edge of the sheet. Every animal has one head and the right number of wings and legs.\n\n" + plain + style
if __name__ == '__main__':
    R = {r['id']: r for r in json.load(open(here + '/places.json'))}
    for id in sys.argv[1:]: print(f'=== {id}\n{text(R[id])}\n')
