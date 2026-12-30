# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Field of giant flowers": "A meadow of daisies and poppies as high as towers, with one far bigger pink flower rising behind them. Thick green stalks, broad leaves and giant grass blades.",
"Petal ramp": "A pink petal as wide as a road, leaning down like a ramp from the rim of a flower as big as a palace. Green leaves, fine petal veins and drops of dew.",
"Dewdrop terrace": "The broad edge of a pale pink petal under the open sky, with drops of dew as big as houses shining like glass balls. Curled petal rims and grains of golden pollen.",
"Between two petals": ("A tall narrow gap between two giant red petals, with light glowing through them as through curtains. Velvety folds, fine veins and drops of nectar.", "a red glow through the petals"),
"Honeycomb wall": ("A high wall of golden honeycomb built in between giant pink petals, with honey shining in it. Yellow pollen, dewdrops and curled green tendrils.", "the golden glow of the honey"),
"Golden stalk hall": "A wide hall of pink petals with golden stalks standing in it like pillars, each with a fluffy golden ball on top. Drifting golden dust and curved petal walls.",
"Fallen golden stalk": "One of the golden stalks of a giant flower, lying broken like a fallen tower, golden dust pouring out of its burst ball. Pink petal walls and heaps of pollen.",
"Nectar pool": ("A round pool of golden nectar inside a giant flower, with slow drops falling into it from the petals far above. Sugar crystals, pale green stalks and pink petal walls.", "a warm glow out of the nectar"),
"Flower ladies' dressing room": ("A small room with curtains of lilac petals, round mirrors of dew and seats shaped like buds. Petal dresses on stands, perfume bottles and combs.", "small glowing buds around the mirrors"),
"Wilted corner": ("A dim corner of a giant flower, where the petals have turned brown and hang down like torn old curtains. Dry stalks, curled petal scraps and grey dust.", "a few dim glowing pollen balls"),
"Flower queen's hall": "A round hall of giant white petals, folded at the back into a throne as high as a house. Slender golden stalks, garlands of small flowers and drops of dew.",
"Heart of the flower": "The deep middle of a giant flower, where a green pillar like a tower carries a glowing golden crown. Rings of golden stalks and high pink petals.",
}
C = {
"Ball of gold dust": ("A fluffy golden ball, as high as a person, on a short green stalk, grains of real gold sparkling on every hair.", "The fluffy ball on its stalk is pale and thin, without a single grain of gold.", 1.2),
"Box in a giant nut": ("A brown nut as high as a person's chest, a small locked box showing through a crack in its shell.", "The brown nut lies open in two halves, with nothing in it.", .8),
"Man stuck in nectar": ("A handsome elf man in travelling clothes, stuck up to his hips in a big golden lump of sticky nectar and pulling in vain.", "He stands free beside a low golden heap, licking his fingers and laughing.", 1.2),
"Flower robber": ("A sly catfolk woman in dark clothes, standing up to her waist in a big open flower and stuffing its golden threads into her bag.", "The flower is shut tightly around her, only her sour face and her roped hands looking out.", 1.3),
"Silver herb": ("A herb with silver leaves that shine like moonlight, growing alone on a waist-high heap of golden pollen.", "Only the heap of golden pollen is left, with a small hole in its top.", 1.0),
"Flower perfumes": ("An open leather travelling trunk packed full of glittering glass perfume bottles shaped like flowers.", "The leather trunk is empty except for one bottle without a stopper.", .8),
"Crown in a dewdrop": ("A drop of dew as high as a person, round and clear like glass, a small silver crown floating inside it.", "The drop of dew stands there round and clear, with nothing in it.", 1.1),
"Buttercup of nectar": ("A yellow buttercup as high as a person's chest, filled to the brim with warm, glowing nectar, a ladle and small cups hanging on its rim.", "The yellow buttercup is empty and shines clean inside.", .8),
"Flowers lulled to sleep": ("A harp of golden threads playing by itself, and in front of it two flower warriors with thorny clubs, nodding off on their feet.", "The golden harp is still. The two flower warriors lie fast asleep with closed petals, their clubs broken.", 1.3),
"Nodding giant flower": ("A giant red flower with a sleepy face, its stalk bent over, its head as heavy as a cart crashing down onto the ground.", "The red flower smiles with its head held high, its stalk tied to a thick pole with white bands.", 1.9),
"Quarrelling flower sisters": ("Two beautiful women growing out of one big yellow flower, screaming and tugging at a red hair ribbon. A flower guard with a thorny spear wakes up beside them.", "The two women in the flower sit arm in arm, smiling, one with the red ribbon in her hair. The flower guard sleeps.", 1.5),
"Bristly caterpillar": ("A fat striped caterpillar as long as a cart, rearing up and whipping its long poisonous bristles forward.", "The striped caterpillar lies rolled up in a ball, its bristles smooth and flat.", 1.1),
"Closed petals": ("Two thick pink petals, twice as high as a person, grown tightly together like a closed door.", "The two pink petals stand wide apart, with an open way between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man stuck in nectar": ('A beautiful elf woman with long dark hair, in travelling clothes, stuck up to her hips in a big golden lump of sticky nectar and pulling in vain.', 'She stands free beside a low golden heap of nectar, licking her fingers and laughing.', 1.2),
 "Flower robber": ('A sly, lean catfolk man in dark clothes, standing up to his waist in a big open flower and stuffing its golden threads into his bag. He is a grown man of about thirty: a lean face with a strong jaw and narrow eyes, broad shoulders.', 'The big flower is shut tightly around him, only his sour face and his roped hands looking out. He is a grown man of about thirty: a lean face with a strong jaw and narrow eyes.', 1.3),
}
