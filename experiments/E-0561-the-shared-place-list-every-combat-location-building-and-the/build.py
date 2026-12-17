# E-0561: the shared place list (D-1103 point 1693: one pool for unit splashes and event pictures).
#   python3 build.py write   -> raw/quest-*.jsonl: an Opus writer gives each of the 360 combat locations its look line, from its own text concept
#   python3 build.py build   -> docs/design/places.json + docs/design/places.md
# Sources (read only): v5 locations.json (names, rooms), E-0398 curios/input.json (230 concepts), docs/design/location-concepts (130 drafts),
# E-0553 places.jsonl (579 written places: buildings, the fort, around it, town and road, the wild), v5 worldmap.json (the nine homes),
# v6 merc-looks location-pool.mjs (the 33 old splash venues).
import json, os, sys, glob, re, collections
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
sys.path.insert(0, glob.glob(ROOT + '/experiments/E-0553-*')[0]); from llm import ask, lines
J = lambda p: json.load(open(p))
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower().replace("'", '')))

LOC = J(ROOT + '/v5/src/engine/data/locations.json')
TYPES = {k: v['weather'] for k, v in LOC['types'].items()}
OLD = J(glob.glob(ROOT + '/experiments/E-0398-*/curios/input.json')[0])
DRAFT = {(d['locationType'], d['enemy']): d for d in map(J, glob.glob(ROOT + '/docs/design/location-concepts/*/*.json'))}

def concepts():
    out = []
    for l in LOC['locations']:
        c = next((r for r in OLD.get(l['type'], []) if r['enemy'] == l['enemy']), None) or DRAFT.get((l['type'], l['enemy']))
        assert c, l['dir']
        out.append({'id': 'quest/' + l['dir'], 'type': l['type'], 'enemy': l['enemy'], 'name': l['name'], 'line': c['line'], 'signs': c['signs'],
                    'lair': c['lair'], 'biome': l['biome'], 'mapLook': l.get('mapLook', ''), 'rooms': [r['name'] for r in l['rooms']],
                    'cover': dict(collections.Counter(r.get('cover', '?') for r in l['rooms']))})
    return out

SYS = 'You design places for a dark fantasy game about a mercenary company. You answer with JSON lines only.'
def brief(rows):
    src = '\n'.join(json.dumps({k: r[k] for k in ('id', 'type', 'enemy', 'name', 'line', 'signs', 'lair', 'biome', 'rooms')}, ensure_ascii=False) for r in rows)
    return f'''These are battle locations of the game, each with its written concept: its name, a line, the signs of who holds it, its lair (the boss's room), its land and its rooms.

{src}

For each, write the one look line an illustrator gets when a picture is set there: a unit's portrait background or an event's scene.
- Base it on the concept only: its own line, signs, lair and land. Invent nothing that goes against it; add only the plain physical facts a painter needs (shape, ground, the main material and colours, two or three objects nobody else has).
- Name the place's own materials (stone, brick, tile, plaster, metal, cloth, bone, ice, sand, glass, marble, earth, rock, plants, water, salt, crystal...); with none named a picture comes out plain wood.
- The holders' signs may show (their banners, totems, cages, bones), but no people or creatures in the look: who is in the picture is set elsewhere.
- Medieval to musket: candles, torches, lanterns, braziers and fires for light; nothing that looks like a modern machine. No writing anywhere.
- 20 to 35 words, plain and concrete, no hour or weather (set elsewhere), no art style.
- Each line must be recognisable at a glance and unlike its neighbours.
One JSON line each, in the same order: {{"id":"...","material":"one word","inside":true|false,"look":"..."}}'''

def write():
    rows = concepts(); os.makedirs(HERE + '/raw', exist_ok=True)
    out = ROOT + '/docs/design/places.json'
    DONE = {p['id'] for p in J(out)['places'] if p.get('where') == 'battle'} if os.path.exists(out) else set()
    parts = [rows[i:i + 30] for i in range(0, len(rows), 30)]
    def run(i):
        path = f'{HERE}/raw/quest-{i:02d}.jsonl'
        if os.path.exists(path) and len(open(path).readlines()) == len(parts[i]): return i, 'kept'
        if all(r['id'] in DONE for r in parts[i]): return i, 'in places.json'
        t, n = ask(SYS, brief(parts[i]), effort='medium'); xs = lines(t)  # pt 1707: Opus medium for art writing
        ids = [r['id'] for r in parts[i]]; got = [x for x in xs if x.get('id') in ids]
        open(path, 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in got)); return i, f'{len(got)}/{len(ids)} {n} tok'
    with ThreadPoolExecutor(3) as ex:
        for i, msg in ex.map(run, range(len(parts))): print(i, msg, flush=True)

LETTERING = re.compile(r'\b(signs?|signboards?|sigils?|runes?|glyphs?|labell?ed|labels?|inscri\w+|letter(?:s|ing)?|writing|written|names?|notices?|placards?|price boards?|tally|tallies|ledgers?|seals?|maps?)\b', re.I)
VENUES_JS = ROOT + '/v6/tools/merc-looks/location-pool.mjs'
def venues():
    src = open(VENUES_JS).read().split('const adventurer')[0]
    return [(k, v) for k, v in re.findall(r"'?([a-z-]+)'?: '([^']+)'", src)]

def build():
    OUT = ROOT + '/docs/design/places.json'  # the committed list keeps the written lines; raw/ (airaider-data) is only the writer's output
    W = {p['id']: p for p in (J(OUT)['places'] if os.path.exists(OUT) else []) if p.get('where') == 'battle'}
    W.update({x['id']: x for f in sorted(glob.glob(HERE + '/raw/quest-*.jsonl')) for x in map(json.loads, open(f))})
    P = []
    for r in concepts():
        w = W[r['id']]
        P.append({'id': r['id'], 'group': r['type'], 'where': 'battle', 'name': r['name'], 'material': w['material'], 'inside': w['inside'], 'look': w['look'],
                  'holders': r['enemy'], 'biome': r['biome'], 'weather': TYPES[r['type']], 'spots': r['rooms'], 'lair': r['lair'],
                  'concept': {'line': r['line'], 'signs': r['signs']}})
    E = [json.loads(l) for l in open(glob.glob(ROOT + '/experiments/E-0553-*/places.jsonl')[0])]
    battle = {p['name'].lower() for p in P}
    for e in E:  # E-0553's written places, as they stand; its 'quest' ones are generic places of each location type
        if e['name'].lower() in battle: continue  # the same place as a combat location: the concept-based line stands
        P.append({**e, 'id': 'ev/' + e['id'], 'where': {'quest': 'battle-type'}.get(e['where'], e['where'])})
    for h in J(ROOT + '/v5/src/engine/data/worldmap.json')['homes']:
        P.append({'id': h['id'], 'group': 'Faction homes', 'where': 'world', 'name': f"The {h['people']}' home", 'material': None, 'inside': False,
                  'look': h['landmark'][0].upper() + h['landmark'][1:] + '.', 'size': h['size'], 'mapWhere': h['where'], 'biome': h['biome'], 'holders': h['faction']})  # map notes stay out of the look (E-0561 round 2 read)
    names = {p['name'].lower().removeprefix('the ') for p in P}
    for k, v in venues():
        n = k.replace('-', ' ')
        if n in names: continue
        P.append({'id': 'venue/' + k, 'group': 'Old splash venues', 'where': 'around', 'name': 'The ' + n, 'material': None, 'inside': None, 'look': v[0].upper() + v[1:] + '.'})
    ids = [p['id'] for p in P]; assert len(ids) == len(set(ids))
    for p in P:
        p['family'] = slug(p['name'].removeprefix('The ').removeprefix('the '))  # the variety checker's key: one name, one place
        # the prompt's words (D-1103 point 1713: "in general the raw concept is better"): the place's own concept where it has one, else its look
        p['words'] = f"{p['concept']['line']}; {p['concept']['signs']}" if p.get('concept') else p['look'].rstrip('.')
        hits = sorted(set(m.lower() for m in LETTERING.findall(p['words'] + ' ' + p['look'])))
        if hits: p['lettering'] = hits  # words that may draw as writing: say them as blank shapes, or leave them out
    json.dump({'source': 'experiments/E-0561 build.py (D-1103 point 1703); edit the sources or the writer, then rebuild', 'places': P},
              open(ROOT + '/docs/design/places.json', 'w'), ensure_ascii=False, indent=1)
    md(P)
    c = collections.Counter(p['where'] for p in P); print(len(P), dict(c)); print(collections.Counter(p['material'] for p in P).most_common(25))

def md(P):
    g = collections.defaultdict(list)
    for p in P: g[(p['where'], p['group'])].append(p)
    order = ['fort', 'around', 'town', 'world', 'battle', 'battle-type']
    title = {'fort': 'The fort: its buildings and rooms', 'around': 'Around the fort and the wild near it', 'town': 'Town and road', 'world': 'The world: faction homes',
             'battle': 'Battle locations (one per combat location)', 'battle-type': 'Battle land, by location type'}
    head = open(HERE + '/places-head.txt').read()
    out = [head.replace('{N}', str(len(P))).replace('{COUNTS}', ', '.join(f"{title[w].split(':')[0].split(' (')[0].lower()} {sum(len(v) for (ww, _), v in g.items() if ww == w)}" for w in order))]
    for w in order:
        out.append(f'\n## {title[w]}\n')
        for (ww, grp), ps in sorted(g.items(), key=lambda kv: kv[0][1]):
            if ww != w: continue
            out.append(f'\n### {grp} ({len(ps)})\n')
            for p in ps:
                extra = f" *Holders: {p['holders']}. Spots: {len(p['spots'])} rooms; lair: {p['lair']}.*" if p.get('spots') else ''
                words = f" *Prompt words: {p['words']}.*" if p.get('concept') else ''
                flag = f" ⚠ lettering: {', '.join(p['lettering'])}." if p.get('lettering') else ''
                out.append(f"- **{p['name']}**{' (' + p['material'] + ')' if p.get('material') else ''}: {p['look']}{words}{extra}{flag}")
    open(ROOT + '/docs/design/places.md', 'w').write('\n'.join(out) + '\n')

if __name__ == '__main__': {'write': write, 'build': build}[sys.argv[1]]()
