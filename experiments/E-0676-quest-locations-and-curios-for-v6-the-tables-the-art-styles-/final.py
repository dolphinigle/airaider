#!/usr/bin/env python3
"""E-0676: the FINAL rooms and curios of a location, one file each in final/*.yaml (what v6 reads). `python3 final.py [file ..]` (none: all) checks each file by the settled rules and writes final/<name>.json. A location that is not drawn yet has no `code`, `picture` and `words`."""
from pic import PIC
import yaml, os, glob, itertools, json, collections, re, sys
import concepts as C
GROUPS = {'prize': C.KEYS[:7], 'other': C.KEYS[7:]}
SKILLS = 'Melee Ranged Magic Spirit Nature Athletics Cooking Crafting Tailoring Mining Artistry Negotiation Leadership Intimidation Lore Smithing Roguery|Animal Handling|Doctor Alchemy Survival'.replace('|Animal Handling|', ' Animal_Handling ').split()
SKILLS = [s.replace('_', ' ') for s in SKILLS]
def load(f): return yaml.load(open(f), Loader=getattr(yaml, "CSafeLoader", yaml.SafeLoader))   # the C reader: ten times as fast over 360 files
def seats(curios, rooms, fights):   # can these curios and that many fights each get a room of their own?
    def go(i, used):
        if i == len(curios): return sum(r['name'] not in used and 'fight' in r['holds'] and 'boss' not in r['holds'] for r in rooms) >= fights
        return any(go(i + 1, used | {r}) for r in curios[i]['rooms'] if r not in used)
    return go(0, frozenset())
def check(d):
    R, Q = d['rooms'], d['curios']; bad = []; names = {r['name'] for r in R}; loc = {l['name']: l for l in json.load(open('locations.json'))}[d['location']]
    if (loc['enemy'], loc['land']) != (d['enemy'], d['land']): bad.append('enemy or land')
    if len(R) != 12 or sum('boss' in r['holds'] for r in R) != 2: bad.append(f'{len(R)} rooms')
    if sum('fight' in r['holds'] for r in R) < 11: bad.append('too few rooms for a fight')
    held = collections.Counter(h for q in Q for h in q['holds'])
    bad += [f'nobody holds {k}' for k in C.KEYS if not held[k]] + [f'unknown {k}' for k in held if k not in C.KEYS]
    if sum(n > 1 for n in held.values()) > 2 or max(held.values()) > 2: bad.append(f'held too often {held}')
    for q in Q:
        if len(set(q['rooms'])) < 2 or not set(q['rooms']) <= {r['name'] for r in R if 'curio' in r['holds']}: bad.append(f"{q['name']}: rooms")
        for s, how, pose in q['skills']:
            if s in ('Doctor', 'Roguery') and pose.startswith('Work'): bad.append(f"{q['name']}: {s} reaches (Reach), its Work pictures have a second person")
            if s not in SKILLS or pose not in C.POSES or q['kind'] not in C.POSES[pose] or q['kind'] not in C.ONLY.get(s, (q['kind'],)): bad.append(f"{q['name']}: {s} ({pose})")
        if len(q['concept'].split()) > 30: bad.append(f"{q['name']}: long concept")
    for x in R + Q:
        if len(x['name'].split()) > 5: bad.append(f"{x['name']}: long name")
        if x.get('classic') and not isinstance(x['classic'], str): bad.append(f"{x['name']}: classic is one text")
    for r in R:
        if set(r) - {'words', 'light', 'picture', 'tall', 'classic'} != {'name', 'concept', 'ground', 'cover', 'holds'} or r['cover'] not in ('outdoors', 'half covered', 'indoors') or sorted(r['holds']) not in (['curio', 'fight'], ['boss', 'fight'], ['curio']): bad.append(f"{r['name']}: fields, cover or holds")
        if len(r['concept'].split()) > 32: bad.append(f"{r['name']}: long concept")
    for q in Q:
        if set(q) - {'words', 'picture', 'classic', 'other'} != {'name', 'concept', 'kind', 'skills', 'holds', 'rooms', 'after'} or not 1 <= len(q['skills']) <= 3 or len(q['after'].split()) > 32: bad.append(f"{q['name']}: fields, skills or a long after")
    sk = collections.Counter(s for q in Q for s, *_ in q['skills'])
    if len(sk) < 17 or max(sk.values()) > 3: bad.append(f'skills: {len(sk)} different (17 or more), none over 3: {[k for k, v in sk.items() if v > 3]}')
    at = collections.Counter(r for q in Q for r in q['rooms']); bad += [f"{r['name']}: {at[r['name']]} curios" for r in R if 'curio' in r['holds'] and at[r['name']] < 2]
    pr = [q for q in Q if set(q['holds']) & set(GROUPS['prize'])]; ot = [q for q in Q if set(q['holds']) & set(GROUPS['other'])]
    bad += [f"no room for {[q['name'] for q in (p, *o)]}" for p in pr for o in itertools.combinations(ot, 2) if p not in o and not seats([p, *o], R, 2)]
    for t in ([x['name'] for x in R], [x['name'] for x in Q]): bad += [f'name twice {k}' for k, n in collections.Counter(t).items() if n > 1]
    print(d['location'], len(R), 'rooms,', len(Q), 'curios | skills', dict(collections.Counter(s for q in Q for s, *_ in q['skills']).most_common()), '| not used', [s for s in SKILLS if s not in {x[0] for q in Q for x in q['skills']}], '\n  poses', dict(collections.Counter(x[2] for q in Q for x in q['skills'])), '| curios a room', dict(at), '\n  WRONG', bad); return bad
V = '../../v5/src/unitart/'; I = json.load(open(V + 'illustration-style.json')); S = json.load(open(V + 'sprite-prompt.json'))['style']
low = lambda t: t[0].lower() + t[1:]
def room(r, d):   # the shared lighting line stays whole, with the light of this place after it (pt 2718)
    sky = r['cover'] != 'indoors'; tall = r.get('tall') or ('the cave is' if d['land'] == 'Caves' else 'buildings and trees are' if sky else 'the room is')
    rock = ', one broad piece of natural rock without joints, never paving' if re.search(r'\brock\b', r['ground'].lower()) else ''
    own = bool(re.search(r'painted (as a )?solid', r['words']))   # a sky that belongs to the place (a red moon, a night full of stars) is painted, not left clear for the game
    return '\n\n'.join(['Draw a 16:9 landscape background painting for a 2D fantasy game. It stands empty, ready for the game to put its small characters on it.',
     f"The place: {r['words']} Make it richly detailed: the things named are only a few of them.",
     f"The view: level and from the side, as in a side-scrolling game. The ground is {low(r['ground'])}{rock}, open, flat and level. It fills the whole bottom quarter of the picture, from the left edge to the right edge and down to the bottom edge, and both bottom corners are as bare as the middle. It runs on towards us out of the picture: no front edge, rim, step or drop is ever seen at the bottom. Everything that stands in this place is behind it, further back; no rocks, bushes or flowers in front.\nSize: a grown person standing on that ground would be nearly half of the picture's height, and {tall} far taller than that.",
     'There are no people and no animals in the picture.', '\n'.join([I['rendering'], 'Setting: Textured materials and layered depth.', I['lighting'][:-1] + ': ' + r['light'] + '.']),
     ('The open sky is left fully transparent, with crisp clean edges; the clouds that belong to the place are painted solid, and so is everything else.' if re.search(r'\bclouds?\b', r['words'].lower()) else 'The sky is left fully transparent, with crisp clean edges and no haze or clouds; everything else is fully solid.') if sky and not own else 'Background: opaque, painted edge to edge.', 'No text, letters or numbers anywhere.'])
SLANT = "The heroes come along a path from the left, and it stands right across that path, so that nobody can go on. Draw it slantwise, in three-quarter view, as a wall that runs from the back to the front: its far end is at the upper left, smaller and higher up, its near end at the lower right, bigger and lower down. It is turned far into the picture, almost straight away from us: strongly foreshortened, narrower than it is high, and its bottom edge climbs steeply, at about 45 degrees, from the near end up to the far end, whose foot is about a third of the thing's height higher up. We see the side that faces left, towards the heroes. The right picture has exactly the same slant: what still stands there stands on that same slanting line, the far part smaller and higher up, the near part bigger and lower down, with a wide open way between them, and what fell lies close beside that line."   # the designer, point 2786: "for most obstacles, it should be drawn diagonally so it obstructs the characters from advancing"
TRAP = "The heroes come along a path from the left, and this trap reaches right across that path, so that nobody can go on without being hurt. Draw it slantwise, in three-quarter view, along a line that runs from the back to the front: its far end is at the upper left, smaller and higher up, its near end at the lower right, bigger and lower down. The line runs far into the picture, almost straight away from us, so that the whole trap is narrower than it is high: it climbs steeply, at about 45 degrees, from the near end up to the far end, whose foot is about a third of the thing's height higher up. What hurts fills the whole way between the two ends. The right picture has exactly the same slant, and there the way between the two ends is free."   # point 2788: "same for traps it shoudl visibly obstruct the way from LEFT TO RIGHT"
LIVE = "The heroes come along a path from the left, and it bars that path. The living figure is drawn upright, whole and natural, never leaning, stretched or foreshortened, its face and body turned to the lower left, towards the heroes. Whatever it stands in, on or between runs past it slantwise, from the upper left at the back to the lower right at the front, at a gentle angle: the foot of the far end is only a sixth of the picture's height above the foot of the near end. In the right picture everything keeps the same size and the same gentle slant, the figure is as big as before, and the way is open."   # the designer, 2026-12-26: "the staff fighter on log looks very weird and distorted": a figure can not be laid across the road as a gate can
DOOR = ' A door or gate that is open now still hangs upright on its hinges, turned away. The right picture shows the whole gate once more and only once, as big as on the left: its far post and its near post both stand, each wing swung back against its own post, and the way between the two posts is empty.'
FIG = "The heroes come along a path from the left. The figure itself stands upright, whole and natural, never leaning, stretched or foreshortened, turned to the lower left, towards the heroes. Only what it swings, throws, spits or lets loose reaches out across that path, slantwise towards the lower right at the front, so that nobody gets past unhurt. In the right picture the figure has the same size, and the way is free."   # a trap that is a person, an animal or a living statue: TRAP would skew it as it skewed the staff fighter
def sheet(Q):   # one curio side by side, or two on a square sheet; each before and after
    two = len(Q) == 2; who = [q for q in Q if q['kind'] == 'person' or 'people' in q['words']]
    rows = [((('Top row.', 'Bottom row.')[i] if q['words'].get('noname') else f"{('Top row', 'Bottom row')[i]}, {low(q['concept'])}") if two else q['words']['title']) + f"\nLeft: {q['words']['before']}\nRight: {q['words']['after']}" for i, q in enumerate(Q)]
    return '\n\n'.join([('Draw four separate game props on one square sheet, in two rows of two. The two in a row are' if two else 'Draw two separate game props side by side on one wide sheet. They are') + ' the same thing at the same size, seen from the same side: on the left as it is found, on the right after a hero has dealt with it.', *(['The attached picture is the left one. Copy it as it is, and draw the right one to match: the same face, clothes, colours and size.'] if not two and Q[0]['words'].get('ref') else []), *rows,
     (Q[0]['words']['slant'] if 'slant' in Q[0]['words'] else ((LIVE.replace('drawn upright, whole and natural, never leaning,', 'drawn whole and natural, lying as described, never') if re.search(r'\b(lies|lying|asleep|sleeping)\b', Q[0]['words']['before']) else LIVE) if Q[0]['kind'] != 'thing' else SLANT + (DOOR if re.search(r'\b(door|gate|portcullis|doorway)\b', Q[0]['words']['after'].lower()) else '')) if any('danger: the quest ends' in q['holds'] for q in Q) else (TRAP if Q[0]['kind'] == 'thing' else FIG) if any(h in ('danger: everyone is hurt', 'danger: one injury') for q in Q for h in q['holds']) and len(Q) == 1 else 'Each is seen level and from the side, with its front turned towards the left.') + ' It rests on flat ground that is not drawn: nothing is under it, no road, paving, grass, stone or stand, unless it is named above. Things that stand side by side share no base, slab or plinth. Each picture has a clean outer edge and wide empty space all around it, and none touches another or the edge of the sheet.',
     f"Style: {S['rendering']}" + (f"\nPeople: {S['proportions']} Everyone is plainly a grown adult of thirty or more, with an adult's face and build." if who else ''), 'No text, letters or numbers anywhere.', 'Background: fully transparent, with no ground and no shadow under the props.'])
def prompts(d):
    by = collections.defaultdict(list)
    for q in d['curios']: by[re.sub(r'(-c\d+)-\d$', r'\1', q.get('picture', ''))].append(q)
    out = {r['picture']: room(r, d) for r in d['rooms'] if 'words' in r} | {k: sheet(Q) for k, Q in by.items() if k and all('words' in q for q in Q) and not ('-c' in k and len(Q) == 1)}   # one curio left on a sheet of two: it is drawn, its prompt stays
    for k, v in out.items():
        if not os.path.exists(PIC(f'raw/pics/{k}.png')): open(f'prompts/{k}.txt', 'w').write(v)   # a drawn picture keeps the prompt it was drawn with
    return sorted(out)
if __name__ == '__main__':
    n = 0; HT = json.load(open('final/heights.json'))
    for f in sys.argv[1:] or sorted(glob.glob('final/*.yaml')):
        d = load(f); n += len(check(d))
        for q in d['curios']:   # its height in mercs, and where its effects start and its skills land (points.py), both from Haiku
            if 'picture' not in q: continue
            p = f"raw/cuts/{q['picture'] if '-c' in q['picture'] else q['picture'] + '-1'}a.points.json"; q['height'] = HT.get(q['picture'])
            if os.path.exists(p): j = json.load(open(p)); q['sources'], q['hits'] = j['sources'], j['hits']
        json.dump(d, open(f[:-4] + 'json', 'w'), ensure_ascii=False, indent=1); P = prompts(d); P and print('  prompts', P)
    sys.exit(bool(n))
