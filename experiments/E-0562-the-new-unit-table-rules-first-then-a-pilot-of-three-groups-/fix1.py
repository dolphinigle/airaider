# E-0562: the zero-context reader's notes (raw/read.txt) applied to the written rows, as the builder's fix step would.
# The reader's "filter risk" on the bulge phrase is not applied: the phrase is the designer's rule (unit-art.md section 3).
import json, glob
F = [  # id, field, old, new (old '' = append)
 ('easterner-woman-cooking-1', 'pose', 'rain hissing through the flames', 'rain streaking through the flames'),
 ('easterner-woman-cooking-1', 'pose', 'like a bow to an audience', 'in a showy flourish'),
 ('easterner-woman-cooking-2', 'clothes', 'a body-hugging wolfkin-style hunting dress of soft grey wolf hide', 'a body-hugging fitted hunting dress of soft grey wolf hide'),
 ('easterner-woman-cooking-3', 'pose', 'Reclined on one hip, she holds a half-peeled salt-baked egg up to her eye and jabs it with silver chopsticks, glaring for a tarnish; her lacquer box sits locked under her other hand.',
  'Sitting sideways on the lounger, she holds a half-peeled salt-baked egg up to her eye in one hand and jabs it with silver chopsticks in the other, glaring closely at the chopstick tips, the lacquer box pinned under her elbow.'),
 ('easterner-woman-cooking-3', 'face', 'narrow wary black eyes that dart sideways', 'narrow wary black eyes'),
 ('easterner-woman-cooking-3', 'clothes', ', damp and clinging in the heat', ''),
 ('easterner-woman-cooking-4', 'kit', 'tucked in her sash', "tucked into her shorts' waistband"),
 ('easterner-woman-cooking-4', 'setting', 'in a gusting sandstorm', 'in a light gusting haze of pink sand'),
 ('easterner-woman-cooking-4', 'setting', 'through the blowing pink sand', 'through the drifting pink sand'),
 ('easterner-woman-cooking-4', 'pose', 'both cleavers raised and swinging down', 'both cleavers swinging down'),
 ('easterner-woman-cooking-5', 'pose', 'eyes half-closed mid-yawn, a lazy grin, cracking a pun at no one', 'eyes half-closed, a lazy lopsided grin'),
 ('easterner-woman-cooking-5', 'setting', 'singing in a chapel with no one in it', 'an empty chapel'),
 ('easterner-woman-cooking-5', 'clothes', 'side slits to the hip', 'side slits to mid-thigh'),
 ('orc-man-two-handed-heavy-1', 'pose', "the warhammer's spiked head an arm's length from smashing a locked grille, sparks off the bars", "the warhammer's spiked head smashing into a locked grille, sparks off the bars"),
 ('orc-man-two-handed-heavy-2', 'pose', 'at the thunder', 'at a lightning flash'),
 ('orc-man-two-handed-heavy-6', 'setting', 'pyres, gibbets, holy banners, burned books', 'empty gibbets, holy banners, blank charred pages'),
 ('orc-man-two-handed-heavy-6', 'setting', 'Smouldering pyres behind him, burned pages scattered at his knees', 'Cold smouldering pyres of wood behind him, blank charred pages scattered at his knees'),
 ('orc-man-two-handed-heavy-6', 'pose', 'humming with a dreamy smile, one boot tapping', 'a dreamy smile'),
 ('orc-man-two-handed-heavy-6', 'face', 'soft round face', 'a broad face with a strong heavy jaw and light stubble'),
 ('wolfkin-man-thrall-mining-1', 'pose', 'his ears turn up toward the sound of the censer, eyes half-closed, lips moving in a quiet hum', 'his ears turned toward the swinging censer, eyes half-closed, lips softly parted'),
 ('wolfkin-man-thrall-mining-1', 'setting', 'ringing emptiness', 'vast emptiness'),
 ('wolfkin-man-thrall-mining-2', 'pose', 'his head is thrown back with a long-suffering howl of a sigh, eyes rolled skyward', 'his head tipped back slightly in a long-suffering sigh, eyes rolled upward, face toward the viewer'),
 ('wolfkin-man-thrall-mining-3', 'pose', 'the short chain pulled taut between his wrists across his straining chest', 'the short chain pulled taut between his raised wrists above his head, chest straining'),
 ('wolfkin-man-thrall-mining-3', 'setting', 'an empty camp, the fire still warm; an empty camp, claw marks, mist, things half-seen', 'an empty camp with a smoking fire pit, claw-marked trees, shadowy shapes in the mist'),
 ('wolfkin-man-thrall-mining-4', 'setting', 'A big flat baking stone split by the wedge', 'A big flat baking stone cracked by the wedge'),
 ('wolfkin-man-thrall-mining-5', 'clothes', '', '; a faded red woollen scarf knotted at his throat'),
 ('wolfkin-man-thrall-mining-5', 'setting', 'weathered warning plaques', 'blank weathered plaques'),
]
FACES = {  # face lines the reader flagged: outside a chest-up crop, eyes off the viewer, or not drawable
 'easterner-woman-cooking-3': (0, 'eyes narrowed in suspicion at the viewer, mouth a small doubtful pout'),
 'orc-man-two-handed-heavy-2': (0, 'Polite fixed smile, eyes very still'),
 'orc-man-two-handed-heavy-4': (1, 'Thin pleased smirk, eyes half-closed in admiration'),
 'orc-man-two-handed-heavy-6': (3, 'Bright flush, eyes huge, hands over mouth, caught out, mortified'),
 'wolfkin-man-thrall-mining-1': (3, 'Ears shot straight up, eyes wide, cheeks flushed pink under the fur, mouth open'),
 'wolfkin-man-thrall-mining-3': (3, 'Ears blown back, eyes huge, a startled yelp with his neck ruff bristled'),
 'wolfkin-man-thrall-mining-4': (3, "Eyes popped wide, ears up, a small lizard clamped on his ear, mouth open in a slow 'oh'"),
}
for f in glob.glob('rows/*.json'):
    rows = json.load(open(f))
    for u in rows:
        for i, k, a, b in F:
            if u['id'] != i: continue
            if a == '': u[k] = u[k].rstrip('.') + b
            else: assert a in u[k], (i, k, a); u[k] = u[k].replace(a, b)
        if u['id'] in FACES: j, t = FACES[u['id']]; u['faces'][j] = t
    json.dump(rows, open(f, 'w'), indent=1, ensure_ascii=False)
print('ok')
