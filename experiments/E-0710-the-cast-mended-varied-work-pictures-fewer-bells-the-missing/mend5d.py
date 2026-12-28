"""The second reading's finds (lineread.py) and the last work picture, by hand."""
import json, glob, os
M = {('easterner-woman/polearm-2', 'angry'): 'She holds her scythe level across the way before her with both hands, her stare cold and steady.',
 ('easterner-woman/polearm-2', 'talk'): 'She bows politely with folded hands inside her long sleeves, scythe on her back, speaking softly.',
 ('elf-woman/two-handed-graceful-3', 'surprised'): 'She hops back on one foot, tangled in her own chain, jacket ripped, eyes wide.',
 ('wolfkin-man/weapon-and-shield-3', 'surprised'): 'He ducks behind his raised shield, spear snapped in two, cuirass torn open, ears flat, eyes wide.',
 ('easterner-man/two-handed-graceful-3', 'celebrate'): 'He applauds himself slowly, chin high, while the sabre loops through the air above him.',
 ('northerner-man/two-handed-graceful-4', 'talk'): 'He straightens his white cuff and speaks stiffly down his nose, his scythe upright beside him.',
 ('northerner-man/two-handed-graceful-4', 'angry'): 'He stands perfectly upright, tapping the shaft of his scythe with one stiff finger, lips pinched.',
 ('easterner-woman/dual-wield-3', 'leisure'): 'She admires herself in a hand mirror, holding one gilded demon horn to her head.',
 ('easterner-man/two-handed-graceful-1', 'leisure'): 'He folds a small paper crane between his fingertips, barely smiling, the sheathed sword under his arm.',
 ('wolfkin-woman/survival-1', 'surprised'): 'She jumps back from her basket as its lid flies off, boots and arms flung out, astonished.',
 ('northerner-man/elemental-4', 'sad'): 'He sits with an empty salve jar upturned in his big palm, shoulders sunken, his toad leaning against him.'}
n = 0
for f in glob.glob('more/lines/*.json'):
    q = json.load(open(f))
    for x in q:
        for (i, k), v in M.items():
            if x['id'] == i: x[k] = v; n += 1
    json.dump(q, open(f, 'w'), indent=0, ensure_ascii=False)
print(n, 'of', len(M))
have = {x['id'] for f in glob.glob('more/bigwork/work/*.json') for x in json.load(open(f))}; i = 'wolfkin-woman/survival-1'
if i not in have: json.dump([dict(id=i, where='out', work='digging up a golden goblet by its smell', other='', a='She bends low over her spade, its narrow blade sunk in a small mound of earth, sniffing eagerly.', b='She leans back and heaves the spade up, a golden goblet sitting in the earth on its blade, delighted.')], open('more/bigwork/work/hand.json', 'w'), indent=0)
