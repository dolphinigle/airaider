# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Hive doorway": "A gigantic round doorway in a wall of golden beeswax, with a wide landing ledge above an endless sea of clouds. Golden drops of honey and patterns of six-sided cells.",
"Honeycomb street": ("A street between two golden wax walls as high as towers, made of hundreds of six-sided rooms. Little wax bridges, round doorways and dripping honey.", "small amber lamps in the six-sided rooms"),
"Honey lake": ("A wide still lake of clear golden honey between smooth wax banks, with six-sided wax pillars rising out of it. Wax arches, and honey dripping from the roof in long threads.", "a golden glow out of the honey"),
"Honeyfall": ("A slow, thick fall of shining honey, pouring from high above into a round basin of golden wax. Walls of honeycomb, wax ledges and full honey jars.", "a golden glow out of the falling honey"),
"Flower store": ("A tall hall of golden honeycomb, filled with heaps of giant fresh flowers in every colour. Tulips, roses, sunflowers and bundles of green stems.", "round amber lamps on the wax walls"),
"Pollen hills": ("A bright high hall under a golden wax roof, with soft hills of yellow and orange pollen like dunes. Long wooden rakes and woven baskets full of pollen.", "bright amber lamps under the golden roof"),
"Unfinished comb wall": ("A half-built wall of fresh white wax, its thin six-sided frames climbing up into the empty space above. Wax scaffolding, stacked white wax plates and buckets of soft wax.", "small amber lamps on the scaffolding"),
"Bees' bedroom": ("A low, quiet hall with rows of six-sided beds in its golden wax walls, each filled with pink petals and soft white down. Little wax steps and petal curtains.", "dim amber night lamps between the beds"),
"Mead cellar": ("A round cellar of dark brown wax with big wax barrels of mead in two rows. Wooden taps, drinking horns and round honey jars.", "small amber lamps between the barrels"),
"Old brown comb": "A dark, forgotten part of a giant beehive, with cracked brown honeycomb, dusty empty cells and pale daylight in the cracks. Crumbled wax, dry honey and grey cobwebs.",
"Bees' dance hall": ("An enormous round dance hall under a golden dome of wax, with ring upon ring of six-sided balconies around it. Garlands of fresh flowers and slender wax pillars.", "a ring of amber lamps in the dome"),
"Queen bee's hall": ("A splendid golden hall of honeycomb, with a huge white wax throne on a heap of flowers between tall fountains of honey. Curtains of thin wax threads and silver honey bowls.", "amber lamps and the glowing honey fountains"),
}
C = {
"Singing drunk mercenary": ("A wolfkin woman in dented steel armour, sitting on the ground with a huge clay mead jug in her arms and singing to it with closed eyes.", "She stands up straight beside the mead jug, wide awake, one hand at her brow in a salute.", None),
"Honey thief": ("A masked catfolk man in dark clothes, leaning into an open cell in a tall block of golden honeycomb, a dripping sack of stolen honey on his back.", "He is stuck in the wax cell up to his chest, his hands tied, honey in his hair, looking sour.", 1.6),
"Bee with gold baskets": ("A fat, furry bee as big as a sofa, dozing on its belly, the pollen baskets on its hind legs filled with shining gold coins.", "The bee dozes on with a smile, both its leg baskets empty.", .85),
"Box in a tulip": ("A closed red tulip as tall as a person, the corner of a small iron box looking out between its petals.", "The red tulip stands wide open, with nothing in it.", 1.0),
"Glowing honeycomb": ("A block of honeycomb taller than a person, its pure wax glowing like a golden lamp.", "Only a low, crumbled foot of dull wax is left.", 1.2),
"Shelf of honey pots": ("A wooden shelf full of fat little clay honey pots shaped like beehives, each closed with a red cloth.", "The wooden shelf is empty, with sticky golden rings where the pots stood.", 1.2),
"Sword in honey": ("A knight's sword with a jewelled handle, stuck deep in a big block of old honey as hard and clear as amber.", "The amber-clear block of honey has only a narrow slit in its top. The sword is gone.", 1.0),
"Barrel of healing honey": ("An open wooden barrel full of softly shining golden honey, with a long wooden honey spoon in it and clean white bandages hung over its edge.", "The barrel is scraped clean, and the honey spoon lies across it.", .9),
"Giant bee smoker": ("A waist-high copper bee smoker, a can with a spout and leather bellows, puffing white smoke at two giant guard bees. They yawn, their eyes half shut.", "Thick white smoke pours out of the copper spout. The two giant bees lie on their backs, fast asleep.", .9),
"Ball of angry bees": ("A buzzing ball of angry bees on top of a wax pillar, bees as big as fists shooting out of it like arrows.", "The wax pillar stands there bare, without a single bee.", 1.7),
"Bee with a trumpet flower": ("A round, furry bee as big as a dog, holding a big white trumpet flower to its mouth and drawing in a deep breath.", "A lump of yellow wax fills the white flower, and the bee puffs its cheeks in vain.", .8),
"Bee on guard": ("A big stern bee, taller than a person, with a black head like a helmet, jabbing its long sting forward like a sword.", "The big bee stands politely aside, its sting pulled in and one leg raised in a greeting.", 1.2),
"Sealed wax door": ("A six-sided door of thick yellow wax in a heavy frame of brown wax, sealed shut all the way round.", "The yellow wax door has a wide hole in it, big enough to walk through.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Singing drunk mercenary": ('A broad-shouldered wolfkin man in his prime, in dented steel armour, sitting on the ground with a huge clay mead jug in his arms and singing to it with closed eyes.', 'A broad-shouldered wolfkin man in dented steel armour stands up straight beside the huge clay mead jug, wide awake, one hand at his brow in a salute.', None),
 "Honey thief": ('A masked catfolk woman in a dark jacket and trousers, leaning into an open cell in a tall block of golden honeycomb, a dripping sack of stolen honey on her back.', 'A masked catfolk woman in a dark jacket is stuck in a golden wax cell up to her chest, her hands tied in front of her, honey in her hair, looking sour.', 1.6),
}
