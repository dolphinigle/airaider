"""The reader's finds in the 48 rows (more/), mended by hand."""
import json, glob
M = [('southerner-woman/two-handed-graceful-2', 'clothes', None, 'a cropped black wrapped top of fine bark cloth with long loose sleeves and a soft black hood resting over her hair, tied at the bust with a long orchid ribbon over a fitted orchid band; bare midriff; a long deep-wine wrapped island skirt printed with darker fern leaves, low on the hips and slit to mid-thigh over fitted black shorts; a string of small white shells round one ankle, bare feet'),
 ('southerner-man/single-weapon-4', 'bodyText', 'an open shirt', 'an open jacket'),
 ('westerner-man/dual-wield-1', 'face', 'deep-set grey eyes with long dark lashes, straight dark brows', 'his eyes always hidden behind a dark violet blindfold with faint silver light behind it, straight dark brows above it'),
 ('westerner-man/dual-wield-1', 'face', ', a smooth black lacquered half-mask covering the nose, mouth and jaw', ', a firm closed mouth'),
 ('westerner-man/dual-wield-1', 'clothes', 'the black lacquered half-mask hanging unfastened at his throat; ', 'a high black cloth collar; '),
 ('wolfkin-woman/single-weapon-2', 'twist', None, 'A wicked, quick-witted wolfkin red mage who scorches her rivals, pins their sleeves with her rapier and heals them so the duel can go on.'),
 ('wolfkin-woman/single-weapon-2', 'personality', 'sultry', 'fiery'), ('wolfkin-woman/single-weapon-2', 'expression', None, 'a triumphant smirk under half-lowered eyes'),
 ('wolfkin-woman/single-weapon-2', 'face', 'sharp, sensual adult face with creamy fair skin flushed deep pink across the cheeks and nose', 'sharp, beautiful adult face with creamy fair skin'),
 ('wolfkin-woman/single-weapon-2', 'bodyText', 'bare shoulders and arms', 'bare shoulders')]
n = 0
for f in glob.glob('more/rows/*.json'):
    D = json.load(open(f))
    for i, k, a, b in M:
        if i in D: assert a is None or a in D[i][k], (i, k, a, D[i][k]); D[i][k] = b if a is None else D[i][k].replace(a, b); n += 1
    json.dump(D, open(f, 'w'), indent=0, ensure_ascii=False)
print(n, 'of', len(M))
