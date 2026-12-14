# E-0516, the full run (D-1103 point 1540: "do the image gen in the background and backfill them once done"): one prompt per take of
# every event the game reads (v5/src/engine/data/events-list.json; GI-142 and NE-063 were dropped), from takes/c01..c18.jsonl, in the
# round-5 form the designer accepted (points 1511-1512, prompts.py as it wrote prompts-c/): the frame, the take's scene verbatim, the
# beastfolk rule, the people line by tone, the style line, the style reference. File: prompts-all/<ID>-t<k>.txt, k = the take's index
# + 1 in events-list.json's `takes` (the engine's img/events/<ID>-t<k>.webp); the takes files keep that order (checked below).
# Also writes prompts-all/queue.txt: every prompt id: each event's first take (1★ first to 5★), then the other takes (D-1103 point 1561).
import glob, json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '..', '..', '..'))
EL = {e['id']: e for e in json.load(open(os.path.join(root, 'v5/src/engine/data/events-list.json'), encoding='utf-8'))}

# the round-5 lines, verbatim from prompts.py
FRAME = "A wide landscape event illustration (3:2, wider than tall) for a fantasy mercenary-company management game, shown on the event's card: one clear moment, read at a glance, the main action in the middle third, seen from eye level a little above."
SLICE = "Every person is an ordinary adult with an everyday face and build, not glamorised: plain work clothes, aprons and cloaks, nothing revealing. A cosy, homely or funny everyday moment."
MIDDLE = "Every person is a hot, very attractive adult like the cast of a popular modern gacha game, in an ordinary everyday moment: flattering everyday outfits that show a little skin, like short sleeves, miniskirts, shorts, fitted tops and open collars; no bare chests and no deep cleavage. The people are hot; the situation itself is ordinary slice of life, not a sexy one."
HOT = "Every person is a grown adult in their twenties or thirties, drawn hot and very attractive like the characters of a popular modern gacha game: handsome, muscular men and beautiful, curvy women, with appealing outfits that show some skin (bare chests and arms on the men, cleavage, bare shoulders and thigh slits on the women) while staying safe for work: no nudity."
PEOPLE = {'slice': SLICE, 'middle': MIDDLE, 'hot': HOT}
STYLE = "Style: a polished, high-quality, finished game illustration with detailed rendering, crisp dark lineart, flat color blocks, soft cel shading and vivid saturated colors, like the key art of a modern anime mobile game. No text, letters or numbers anywhere."
STYLE_REF = "The attached picture is a finished room from this game: draw in exactly its art style (the same lineart weight, flat colour blocks, cel shading and palette). Take only the style from it, none of its content, layout or light."
BEAST_RULE = "Every wolfkin or cat-folk man is a furry anthro with an animal head and fur all over, never a human man with animal ears; every dragonkin man a scaled dragon anthro. The women of those peoples are human women with animal ears and a tail, or horns."

# a take's gender line against the engine's take record (A, B, only), to prove the order
def fits(t, et):
    g = t['genders']; a, b = et['A'], et['B']
    if a and not re.search(r'\bA (a )?' + ('man' if a == 'm' else 'woman') + r'\b', g): return False
    if b and not re.search(r'\bB (a )?' + ('man' if b == 'm' else 'woman') + r'\b', g): return False
    if not a and not b: return g == {'m': 'men only', 'f': 'women only'}.get(et['only'], 'men and women') or g == 'men and women'
    return True

OUT = os.path.join(here, sys.argv[1] if len(sys.argv) > 1 else 'prompts-all')
os.makedirs(OUT, exist_ok=True)
T = {}
for p in sorted(glob.glob(os.path.join(here, '..', 'takes', 'c[0-9][0-9].jsonl'))):
    for l in open(p, encoding='utf-8'):
        e = json.loads(l); T[e['id']] = e
skipped = sorted(i for i in T if i not in EL)
missing = sorted(i for i in EL if i not in T)
assert not missing, f'events with no takes: {missing}'
bad, n, queue = [], 0, []
for i in sorted(EL, key=lambda i: (EL[i]['star'], i)):
    e, el = T[i], EL[i]
    assert [t['take'] for t in e['takes']] == [1, 2, 3, 4] and len(el['takes']) == 4, i
    for k, (t, et) in enumerate(zip(e['takes'], el['takes']), 1):
        if not fits(t, et): bad.append(f'{i}-t{k}: {t["genders"]} vs {et}')
        scene = re.sub(r'\s*\{[AB]\}(?=[\s,.;:])', '', t['picture']).replace('  ', ' ').replace('{A}', 'the first one').replace('{B}', 'the other one')
        pid = f'{i}-t{k}'
        open(os.path.join(OUT, pid + '.txt'), 'w', encoding='utf-8').write('\n\n'.join([FRAME, scene, BEAST_RULE, PEOPLE[el['tone']], STYLE, STYLE_REF]) + '\n')
        queue.append(pid); n += 1
# D-1103 point 1561 (the designer: "instead of generating 1*, then 2* etc, generate ONE image per event first. then once done, youc an
# genereate the remaining 3 per image"): every event's first take first (1★ to 5★), then every event's other takes (same order)
queue = [q for q in queue if q.endswith('-t1')] + [q for q in queue if not q.endswith('-t1')]
open(os.path.join(OUT, 'queue.txt'), 'w').write('\n'.join(queue) + '\n')
print(f'{n} prompts in {OUT} ({len(EL)} events; skipped, not in events-list.json: {", ".join(skipped)})')
print(f'gender lines off the engine\'s take record: {len(bad)}', *bad[:10], sep='\n  ')
