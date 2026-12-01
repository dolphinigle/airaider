"""E-0429: the engine's deal for one merc (D-1209), seeded and code only.
DEALT (stored, not the AI's): body (from the body traits, else the race's art-table mix), bulge (D-0838, men), furry (kin men), height
(the race's range for that body, Tall/Short shift it), work trade (the top work skill).
SUGGESTED (the AI picks one or writes its own): 4 look families (archetype family + twist), 4 outfits (clothing family, subtype, line),
a list of 9 single colours with hex (the AI picks three, may add its own), 4 gear lines (the fight style's rows; a non-fighter: its trade's
tool), and 3 pose archetypes per slot (pose-archetypes.json, by the merc's temperaments and kit).
Pools: the E-0354 art table (E-0208's 540 rows with the four human races, 810 rows). Weighted toward the merc, then away from each other.
  python3 deal.py              -> deals/<id>.json for every merc in mercs.json"""
import colorsys, json, math, os, random, re, sys
from common import *

def rng(tag): return random.Random(f'e0429:{tag}')

def wpick(r, items, w):
    tot = sum(w)
    if tot <= 0: return None
    x = r.random() * tot
    for it, v in zip(items, w):
        x -= v
        if x <= 0: return it
    return items[-1]

def spread(r, pool, n, weight, same):
    """n picks from pool: weighted, and after each pick the ones too like it lose most of their weight (weighted away from each other)."""
    out, ws = [], [weight(p) for p in pool]
    for _ in range(n):
        p = wpick(r, pool, ws)
        if p is None: break
        out.append(p); i = pool.index(p); ws[i] = 0
        ws = [w * (0.0 if same(q, p) == 2 else 0.15 if same(q, p) == 1 else 1.0) for q, w in zip(pool, ws)]
    return out

BODY_SHIFT = {  # a body trait leans the art body
    'Fat': {'musclegut': 8, 'bear': 8, 'thick': 40, 'voluptuous': 2, 'slender': 0.05, 'lean': 0.05, 'athletic': 0.3, 'hunk': 0.5},
    'Skinny': {'lean': 5, 'slender': 5, 'thick': 0.05, 'voluptuous': 0.3, 'musclegut': 0.05, 'bear': 0.05, 'bara': 0.3}, 'Strong': {'hunk': 2, 'bara': 3, 'athletic': 4},
    'Weak': {'lean': 3, 'slender': 3, 'mature': 2, 'hunk': 0.5, 'bara': 0.3}, 'Tough': {'bara': 2, 'bear': 2, 'athletic': 2, 'thick': 2},
    'Nimble': {'lean': 2, 'athletic': 2, 'slender': 1.5}}

def temps(m): return sorted({TEMP.get(a, 'any') for a in (m.get('archetypes') or [])})

def kit(m):
    if not m.get('battle'): return 'tool'
    s = m['fight_style']
    if s == 'Unorthodox': return {'Melee': 'melee', 'Ranged': 'thrown', 'Magic': 'caster', 'Spirit': 'caster'}[m['battle'][0]]
    return KIT[s]

def lab(hx):
    r, g, b = [int(hx[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = f(r), f(g), f(b)
    x, y, z = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089
    h = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return 116 * h(y) - 16, 500 * (h(x) - h(y)), 200 * (h(y) - h(z))

def deal(m, tag=None):
    tag = tag or m['id']; r = rng(tag); g = m['gender']; rows = table_rows(m['race'], g); T = temps(m); K = kit(m)
    # ── dealt: body, bulge, furry, height, work ──
    counts = {}
    for row in rows: counts[row['body']] = counts.get(row['body'], 0) + 1
    w = dict(counts)
    for t in m['body_traits']:
        for b, f in BODY_SHIFT.get(t, {}).items():
            if b in w: w[b] *= f
    body = wpick(r, list(w), list(w.values()))
    hs = sorted(row['height_cm'] for row in rows if row['body'] == body) or sorted(row['height_cm'] for row in rows)
    lo, hi = hs[len(hs) // 10], hs[-1 - len(hs) // 10]
    if 'Tall' in m['body_traits']: lo = (lo + hi) // 2 + 2; hi = max(hs) + 4
    if 'Short' in m['body_traits']: hi = (lo + hi) // 2 - 2; lo = min(hs) - 4
    height = r.randint(lo, max(lo, hi))
    bulge = None
    if g == 'man':
        hunks = counts.get('hunk', 1)
        p = 1 / 3 if body in ('bara', 'musclegut', 'bear') else min(1, 2 / hunks) if body == 'hunk' else 0
        bulge = 'large' if r.random() < p else 'none'
    furry = None
    if m['race'] in ('wolfkin', 'catfolk') and g == 'man':
        fur = [row['furry'] for row in rows]; furry = 'furry' if r.random() < fur.count('furry') / len(fur) else 'ears'
    if m['race'] == 'dragonkin' and g == 'man': furry = 'scales'
    trade = m['work_skills'][0]
    # ── suggested: look family ──
    fam = lambda row: (row['archetype_family'], temperament(row['archetype_family']))
    looks = spread(r, rows, 4, lambda row: 4.0 if fam(row)[1] in T else 1.0,
                   lambda a, b: 2 if fam(a)[0] == fam(b)[0] else 1 if fam(a)[1] == fam(b)[1] else 0)
    look_opts = [{'family': x['archetype_family'], 'twist': x['twist'], 'from': x['name']} for x in looks]
    # ── suggested: clothes ──
    COVER = re.compile(r'\b(apron|tabard|flap|kilt|robes?|skirt|hakama|kimono|sarong|loin flap|faulds|tassets|long tunic)\b', re.I)
    crow = [x for x in rows if not (bulge == 'large' and COVER.search(x['clothing']))]  # D-0838: a large bulge needs a front nothing hangs over
    clothes = spread(r, crow, 4, lambda row: (2.0 if row['body'] == body else 1.0) * (2.0 if g == 'man' and bulge == 'large' and row.get('bulge') == 'large' else 1.0),
                     lambda a, b: 2 if a['clothing_subtype'] == b['clothing_subtype'] else 1 if a['clothing_family'] == b['clothing_family'] else 0)
    cloth_opts = [{'family': x['clothing_family'], 'subtype': x['clothing_subtype'], 'line': x['clothing'], **({'dress': x['dress']} if x.get('dress') else {})} for x in clothes]
    # ── suggested: colours, one list of single named colours with hex (the designer's refinement: a dealt list as inspiration) ──
    seen, pool = set(), []
    for row in rows:
        for c in row['colors']:
            if c[1].lower() not in seen: seen.add(c[1].lower()); pool.append((c[0], c[1].lower()))
    r.shuffle(pool); cols = [pool[0]]
    while len(cols) < 9:
        best = max(pool, key=lambda c: min(math.dist(lab(c[1]), lab(d[1])) for d in cols) * (0.75 + 0.5 * r.random()) if c not in cols else -1)
        cols.append(best)
    col_opts = [{'name': n, 'hex': h} for n, h in cols]
    # ── suggested: gear ──
    if m.get('battle'):
        style = m['fight_style']; key = STYLE_KEY.get(style) or 'unorthodox-' + {'Melee': 'melee', 'Ranged': 'ranged', 'Magic': 'magic', 'Spirit': 'spirit'}[m['battle'][0]]
    else:
        key = trade.lower().replace(' ', '-')
    gp = [x | {'_t': t} for t in os.listdir(os.path.join(E54, 'table')) for x in json.load(open(os.path.join(E54, 'table', t))) if x['key'] == key]
    me = f"{TABLE_RACE.get(m['race'], m['race'])}-{g}.json"
    gp = [x for x in gp if x['_t'].endswith(f'-{g}.json')] or gp  # the merc's own gender's lines (a woman's claws line names "her")
    gear = spread(r, gp, 4, lambda x: (3.0 if x['_t'] == me else 1.0) * (1.5 if x['_t'].endswith(f'-{g}.json') else 1.0),
                  lambda a, b: 2 if a['gear'] == b['gear'] else 0)
    gear_opts = [{'line': x['gear'], 'from': x['name']} for x in gear]
    # ── suggested: pose archetypes, 3 per slot ──
    PA = json.load(open(os.path.join(HERE, 'pose-archetypes.json')))
    poses = {}
    for slot, lst in PA.items():
        if slot.startswith('_'): continue
        if slot == 'work':
            lst = PA['work'].get(trade) or PA['work'].get(trade.capitalize()) or PA['work'].get(trade.lower().capitalize()) or []
            pick = spread(r, lst, 3, lambda a: 1.0, lambda a, b: 0)
        else:
            fits = [a for a in lst if ('any' in a.get('kits', ['any']) or K in a.get('kits', []))
                    and ('beast' not in (a['id'] + a['name']).lower() or m.get('fight_style') == 'Beast form')]  # beast-form poses only for the Beast form style
            tiers = [[a for a in fits if set(a['temperaments']) & set(T)], [a for a in fits if 'any' in a['temperaments']]]
            tiers.append([a for a in fits if a not in tiers[0] and a not in tiers[1]])
            pick = []
            for tier in tiers:  # by the merc's archetype: its temperaments' ideas first (spread apart), then neutral ones, then the rest to fill
                if len(pick) < 3: pick += spread(r, tier, 3 - len(pick), lambda a: 1.0, lambda a, b: 1 if set(a['temperaments']) == set(b['temperaments']) else 0)
        poses[slot] = [{'id': a['id'], 'name': a['name'], 'line': a['line']} for a in pick]
    return {'merc': m['id'], 'seed': f'e0429:{tag}', 'temperaments': T, 'kit': K,
            'dealt': {'body': body, 'height_cm': height, 'bulge': bulge, 'furry': furry, 'work': trade},
            'suggest': {'look': look_opts, 'clothes': cloth_opts, 'colours': col_opts, 'gear': gear_opts}, 'poses': poses}

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'deals'), exist_ok=True)
    for m in json.load(open(os.path.join(HERE, 'mercs.json'))):
        d = deal(m); json.dump(d, open(os.path.join(HERE, 'deals', m['id'] + '.json'), 'w'), indent=1)
        print(m['id'], d['dealt'], d['kit'], d['temperaments'], [x['family'] for x in d['suggest']['look']], [x['subtype'] for x in d['suggest']['clothes']], [c['name'] for c in d['suggest']['colours']], [x['line'] for x in d['suggest']['gear']])
