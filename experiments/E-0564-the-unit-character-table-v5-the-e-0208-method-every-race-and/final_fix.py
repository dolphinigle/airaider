"""E-0564: mend what final_read.py found (2026-12-22). One Opus medium call a table; only the wrong fields change, the person and the outfit stay. python3 final_fix.py TABLE [list]"""
import json, os, re, sys, glob
T = sys.argv[1]; LIST = 'list' in sys.argv; sys.argv = ['unit_table.py', '', T]; import unit_table as U
R = U.rows(); by = {x['id']: x for x in R}; N = {}
SKIP = {('southerner-man', 'draconic-2'), ('westerner-woman', 'thrall-intimidation-1')}  # drawn and liked; a harness is an allowed restraint
for x in json.load(open(U.D + '/final-notes.json')):
    if x['what'] == 'armour' or (T, x['id']) in SKIP or x['what'] == 'rule' and x['fields'] == ['restraint']: continue  # cloth and bit gags and muzzles are allowed (pts 1691, 1692)
    N.setdefault(x['id'], []).append(x['why'])
ONLY = {x['id'].split('/')[1] for g in ('man', 'woman') if T.endswith('-' + g) for x in json.load(open(f'{U.HERE}/tables/armour-{g}.json')) if x['id'].startswith(T.split('-')[0] + '/')} if os.path.exists(U.D + '/final-fix-1.json') else None  # a second round looks only at the outfits written since
RE = {x['id'] for f in glob.glob(U.D + '/armour-*.json') for x in json.load(open(f)) if x['rewritten']}
for x in [y for y in R if ONLY is None or y['id'] in ONLY]:  # body lines left from an outfit that is gone
    if re.search(r'\bbar(e|ed|ing)\b|\bon show\b|\bexposed\b', x['bodyText'], re.I) and (x['id'] in RE or x['clothingFamily'].startswith('armored')): N.setdefault(x['id'], []).append('the outfit is armour or was rewritten later: does "bodyText" (or "mark") call a part bare that the outfit covers? If all is true, answer with the same text')
if __name__ == '__main__':
    print(T, len(N), 'looks'); 
    if LIST or not N: sys.exit()
    F = ('id', 'name', 'twist', 'expression', 'face', 'bodyText', 'mark', 'bulge', 'lowerGarment', 'clothingFamily', 'clothingSubtype', 'clothes', 'palette', 'kit', 'work', 'transform', 'before', 'restraint', 'jobPiece', 'keepsake')
    msg = ('Finished character rows with a small mistake each. Mend only the words that are wrong and keep everything else word for word.\n'
           '- The outfit in "clothes" is right: make the other field agree with it. "bodyText" describes the body itself (build, skin, muscle), so a part the outfit covers is simply not called bare.\n'
           '- A thing hung on a belt that is not there: hang it at the hip on a cord or strap, or in the hand.\n- Main colours missing from the clothes: recolour one garment to each missing colour, the same garments and cut.\n'
           '- Modern things become a plain medieval match. Boyish becomes gentle or rugged. A leash with a collar becomes a plain overseer\'s tool.\n- "lowerGarment" stays word for word inside "clothes".\n\n'
           + '\n'.join(json.dumps({k: by[i][k] for k in F if by[i].get(k)}, ensure_ascii=False) + '\n  mistake: ' + '; '.join(w) for i, w in N.items())
           + '\n\nReply with one JSON object per row, each on ONE line: {"id", and only the fields you changed, each whole}. A row with nothing to change: {"id"}.')
    def go():
        r = U.P.lastjson(U.ask('You mend rows of a character table for a fantasy mercenary game. Everyone is a grown adult. Plain, concrete words.', msg, effort='medium')[0], len(N)); assert {x['id'] for x in r} == set(N)
        for x in r:
            assert set(x) <= set(F) - {'name'} | {'id'}, x; c = {**by[x['id']], **x}; assert c.get('bulge') != 'large' or c['clothes'].count(c['lowerGarment']) == 1, x['id']
            assert all(type(v) == type(by[x['id']].get(k)) and v for k, v in x.items()), x
        return r
    log = []
    for x in U.tries(go, f'final fix {T}'):
        o = by[x['id']]; ch = {k: [o[k], v] for k, v in x.items() if k != 'id' and o[k] != v}; o.update({k: v[1] for k, v in ch.items()}); log.append({'id': x['id'], 'why': N[x['id']], 'changed': ch})
        for k, v in ch.items(): print(x['id'], k, '|', str(v[0])[:230], '\n    ->', str(v[1])[:230])
    U.save(R); json.dump(log, open(U.D + '/final-fix.json', 'w'), indent=1, ensure_ascii=False); print('changed', sum(bool(x['changed']) for x in log), 'of', len(log))
