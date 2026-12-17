# E-0562 round 2: the zero-context reader's notes (raw/read2.txt) applied. Not applied: its filter-risk notes on the bulge phrase,
# the gag, the roped wrists and the briefs (the designer's rulings; refusals are held, never reworded around, D-1259).
import json, glob
F = [
 ('easterner-woman-cooking-1', 'pose', 'a sword blade skidding off its curved base', "an enemy's sword, reaching in from the left frame edge, skidding off its curved base"),
 ('easterner-woman-cooking-2', 'pose', 'with her bare legs in the water', 'with her bare calves dangling just above the water, toes skimming it'),
 ('easterner-woman-cooking-3', 'pose', 'hauls the brimming copper stockpot by both ring handles', 'hauls the brimming copper stockpot low at her right side by both ring handles'),
 ('easterner-woman-cooking-4', 'face', 'round soft cheeks, gentle downturned double-lidded eyes, a small upturned nose', 'high defined cheekbones, gentle downturned double-lidded eyes, a straight nose'),
 ('easterner-woman-cooking-4', 'face', 'black hair in two coiled buns', 'black hair in a single low coiled bun'),
 ('easterner-woman-cooking-4', 'setting', 'painted casket stamps cracked in the heat; sun-black pottery faces, cracked blank red seal discs', 'painted casket lids with plain geometric patterns cracked in the heat; sun-black pottery faces, smooth red discs'),
 ('easterner-woman-cooking-5', 'setting', 'pyres, gibbets, tattered banners, burned books', 'empty gibbets, pyres of burning timber, plain tattered banners, charred blank books'),
 ('orc-man-two-handed-heavy-1', 'setting', 'torn pages lie across', 'blank torn pages lie across'),
 ('orc-man-two-handed-heavy-3', 'pose', "Leaning with one forearm on the grounded great axe's haft, hip cocked, the other hand smoothing back his hair while he admires himself in the mirror-bright blade",
  "Hip cocked, holding the great axe up at chest height by its haft in one hand, the other hand smoothing back his hair while he admires himself in the mirror-bright blade, face in three-quarter view"),
 ('orc-man-two-handed-heavy-4', 'setting', 'catches the silk sheen on his coat', 'catches the shining silk skeins and the wool of his coat'),
 ('orc-man-two-handed-heavy-5', 'pose', 'to catch a descending blow', "to catch an enemy's axe coming down from the top frame edge onto the haft"),
 ('orc-man-two-handed-heavy-6', 'pose', 'head bowed toward it', 'head tipped down toward the rat, face in three-quarter view and readable'),
 ('southerner-woman-thrall-melee-1', 'clothes', 'caught at the waist by a knotted rope belt', 'caught at the waist by a knotted rope belt with a crimson silk sash'),
 ('southerner-woman-thrall-melee-1', 'setting', 'a clock with carved knight figures', 'a clock with a plain blank face and carved knight figures'),
 ('southerner-woman-thrall-melee-5', 'setting', 'a signpost with many arms', 'a signpost with many blank unlettered arms'),
 ('southerner-woman-thrall-melee-5', 'kit', 'a lead-weighted oak training club', 'a lead-weighted oak training club hung from a rope belt'),
 ('wolfkin-man-thrall-mining-3', 'kit', 'A tin miner\'s lamp with a hooked handle and a lit tallow stub', "A tin miner's lamp with a hooked handle and a lit tallow stub; a small wooden charm on a cord round his neck"),
]
FACES = {'easterner-woman-cooking-4': {2: 'brows pinched, lips pressed tight, a cross little glare at the viewer', 3: 'eyes huge, cheeks pink, mouth open in a startled gasp, shoulders jerked up to her ears'},
         'orc-man-two-handed-heavy-1': {0: 'Jaw set in a stern scowl, amber eyes on the viewer, scar paint crisp'},
         'orc-man-two-handed-heavy-3': {3: 'Jaw dropped, cheeks darkening, one hand flown to his cheek, straight at the viewer'},
         'southerner-woman-thrall-melee-3': {1: 'a wide dazzling grin, eyes sparkling, chin tipped toward her bare shoulder'}}
for f in glob.glob('rows2/*.json'):
    d = json.load(open(f))
    for u in d['rows']:
        for i, k, a, b in F:
            if u['id'] == i: assert a in u[k], (i, k, a); u[k] = u[k].replace(a, b)
        for j, t in FACES.get(u['id'], {}).items(): u['faces'][j] = t
    json.dump(d, open(f, 'w'), indent=1, ensure_ascii=False)
print('ok')
