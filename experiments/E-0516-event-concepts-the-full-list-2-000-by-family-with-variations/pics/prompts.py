# E-0516 (point 1505): one picture for each of the 12 sample events, drawn from one of its four takes (rotating 1-4), to show the designer
# the picture concepts as pictures. The prompt: E-0514's frame, the take's picture and figures (people, body, expression, pose), the
# people line (hot or not), the style line without "cheerful" (point 1505: it pushed every face to a smile), the style reference.
import json, os, re
here = os.path.dirname(os.path.abspath(__file__))
ev = {}
import glob
for p in glob.glob(os.path.join(here, '..', 'list', 'p*.jsonl')):
    for l in open(p, encoding='utf-8'): e = json.loads(l); ev[e['id']] = e
import sys as _s
_TK = _s.argv[2] if len(_s.argv) > 2 else 'pilot'
T = [json.loads(l) for l in open(os.path.join(here, '..', 'takes', f'{_TK}.jsonl'), encoding='utf-8')]
# a take written before the looks were dealt (point 1507) takes its figures' looks from the deal, by role
D = {json.loads(l)['concept']['id']: json.loads(l)['deal'] for l in open(os.path.join(here, '..', 'chunks', f'{_TK}.jsonl'), encoding='utf-8')}
for e in T:
    for t, dt in zip(e['takes'], D[e['id']]):
        for f in t['figures']:
            g = next((x for x in dt['figures'] if x['role'] == f['role']), None)
            if g and g.get('look') and not f.get('look'): f['look'] = g['look']
            if g and g.get('actor'): f['actor'] = g['actor']
FRAME = "A wide landscape event illustration (3:2, wider than tall) for a fantasy mercenary-company management game, shown on the event's card: one clear moment, read at a glance, the main action in the middle third, seen from eye level a little above."
# point 1505 follow-up (the designer: "whats the difference between slice and middle? i cant tell?"): the three tones' people lines
SLICE = "Every person is an ordinary adult with an everyday face and build, not glamorised: plain work clothes, aprons and cloaks, nothing revealing. A cosy, homely or funny everyday moment."
MIDDLE = "Every person is a hot, very attractive adult like the cast of a popular modern gacha game, in an ordinary everyday moment: flattering everyday outfits that show a little skin, like short sleeves, miniskirts, shorts, fitted tops and open collars; no bare chests and no deep cleavage. The people are hot; the situation itself is ordinary slice of life, not a sexy one."  # the designer: "middle should be subtle but still hot, e.g., short sleeves, miniskirts, things linke that"; "middle is basically, hot people but ordinary slice of life situations"
PEOPLE = {'slice': SLICE, 'middle': MIDDLE}
PEOPLE_HOT = "Every person is a grown adult in their twenties or thirties, drawn hot and very attractive like the characters of a popular modern gacha game: handsome, muscular men and beautiful, curvy women, with appealing outfits that show some skin (bare chests and arms on the men, cleavage, bare shoulders and thigh slits on the women) while staying safe for work: no nudity."
STYLE = "Style: a polished, high-quality, finished game illustration with detailed rendering, crisp dark lineart, flat color blocks, soft cel shading and vivid saturated colors, like the key art of a modern anime mobile game. No text, letters or numbers anywhere."  # point 1512 (the designer: "rich scene ... its like high quality i guess?")
STYLE_REF = "The attached picture is a finished room from this game: draw in exactly its art style (the same lineart weight, flat colour blocks, cel shading and palette). Take only the style from it, none of its content, layout or light."
PEOPLES = {'wolfkin': 'a human with grey wolf ears and a wolf tail', 'catfolk': 'a human with cat ears and a cat tail', 'elf': 'an elf with long pointed ears', 'dragonkin': 'a dragonkin with small horns and a few scales on the cheeks and shoulders', 'orc': 'an orc with green skin and small tusks', 'northerner': 'a fair-skinned northerner', 'westerner': 'a westerner', 'easterner': 'an easterner', 'southerner': 'a dark-skinned southerner'}
# the art rules (E-0208 point 6; the designer: "the earlier one often draw men with ears instead of furry men"): beastfolk men are anthros
PEOPLES_MAN = {'wolfkin': 'a furry wolf anthro man: a wolf\'s head and muzzle, fur over his whole body, built and standing like a man', 'catfolk': 'a furry cat anthro man: a cat\'s head, fur over his whole body, built and standing like a man', 'dragonkin': 'a scaled dragon anthro man: a dragon\'s head with horns, scales over his whole body'}
BEAST_RULE = "Every wolfkin or cat-folk man is a furry anthro with an animal head and fur all over, never a human man with animal ears; every dragonkin man a scaled dragon anthro. The women of those peoples are human women with animal ears and a tail, or horns."

BODY = {'Hunk': 'handsome and muscular', 'Bara': 'big and heavily muscled', 'Musclegut': 'big, strong and thick-bellied', 'Bear': 'burly and hairy', 'Chubby': 'chubby', 'Lean': 'lean', 'Mature': 'mature and rugged', 'Slender': 'slender', 'Curvy': 'curvy', 'Voluptuous': 'voluptuous', 'Athletic': 'athletic', 'Thick': 'thick and strong'}
import sys
OUT = sys.argv[1] if len(sys.argv) > 1 else 'prompts'  # a folder under pics/
os.makedirs(os.path.join(here, OUT), exist_ok=True)
for n, e in enumerate(T):
    c = ev[e['id']]; t = e['takes'][n % 4]
    pic = re.sub(r'\s*\{[AB]\}(?=[\s,.;:])', '', t['picture']).replace('  ', ' ')
    if _TK not in ('pilot',) or not t.get('figures'):  # point 1508 follow-up: the writer's scene is the prompt
        scene = pic
    else:  # the first sample: the scene plus the dealt fields
        who = '; '.join(f"{'a man' if f['gender']=='man' else 'a woman'}, {(PEOPLES_MAN if f['gender']=='man' else {}).get(f['people'], PEOPLES[f['people']])}, {BODY.get(f['body'], f['body'].lower())}{', wearing ' + f['look'] if f.get('look') else ''}: {f['expression']}; {f['pose']}" for f in t['figures'])
        men = {f['gender'] for f in t['figures']}
        only = ' Only men.' if men == {'man'} else ' Only women.' if men == {'woman'} else ' Men and women.'
        scene = f"{pic} The place: {t['place']}. The light: {t['light']}. The framing: {t['framing']}. The people, each with the given look: {who}.{only}"
    scene = scene.replace('{A}', 'the first one').replace('{B}', 'the other one')
    hot = c['picture'] == 'hot'
    open(os.path.join(here, OUT, f"{e['id']}-t{t['take']}.txt"), 'w').write('\n\n'.join([FRAME, scene, BEAST_RULE, PEOPLE_HOT if hot else PEOPLE[c['picture']], STYLE, STYLE_REF]) + '\n')
print(sorted(os.listdir(os.path.join(here, OUT))))
