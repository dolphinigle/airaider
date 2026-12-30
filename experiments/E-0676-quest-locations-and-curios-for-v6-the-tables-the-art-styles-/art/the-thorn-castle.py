# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Thorn thicket": "A dark thicket of black thorn branches as high as houses, with torn banners and lost shields hanging in it. A rusty helmet, a broken lance and twisted roots.",
"Thorn gate": "A closed castle gate of heavy oak and grey stone, with thorn branches as thick as a man's leg growing out of its towers and windows. Rusty chains and red roses.",
"Sleeping courtyard": "A castle courtyard where the wash tubs, a half-loaded hay wagon and a ladder still stand, all grey with dust. Cobwebs, a stone well and thorn branches on the walls.",
"Rose-grown stable": "A long stone stable with red roses climbing over its empty wooden stalls and golden saddles. Hay racks, dusty horse blankets and an old royal coach.",
"Dusty royal kitchen": ("A wide castle kitchen with plucked geese, dough and copper pots standing ready, all under a hundred years of grey dust. Cobwebs, a brick oven and rolling pins.", "low embers in the brick oven"),
"Rose corridor": ("A long castle corridor whose tall windows have been broken by thorn branches full of red roses. Dusty suits of armour, stone arches and faded blue curtains.", "candles in iron wall holders"),
"Queen's sewing room": ("A bright round room with rolls of silk cloth, embroidery frames and half-made dresses, all wrapped in thin thorns. Baskets of yarn, velvet stools and pincushions.", "candles in a silver chandelier"),
"Dusty birthday hall": ("A banquet hall dressed for a birthday, with paper garlands and wrapped presents, all under thick cobwebs. Long tables, dusty golden plates and carved chairs.", "candles on the long tables"),
"Wall above the thorns": "The top of a grey castle wall, with a sea of black thorns reaching up to it on the other side. Battlements, a small round tower and a torn royal flag.",
"Thorn stair tower": ("A round stone tower with one enormous black thorn trunk twisting up its middle, where the winding stairs used to be. Broken steps, narrow doors and fallen stones.", "torches on the round wall"),
"Throne in the thorns": ("A throne hall with a giant thorn tree breaking through its floor and holding the golden throne up under the roof. Marble pillars and torn red banners.", "candles in tall golden stands"),
"Royal bedroom": ("A huge dim bedroom with a bed like a small house, its posts and curtains covered with white roses. Dusty velvet chairs, a marble fireplace and thin thorn branches.", "a small fire in the marble fireplace"),
}
C = {
"Hundred-year birthday cake": ("A grey, dusty birthday cake with four layers, as hard as stone, gold coins shining through its cracks.", "The cake is a heap of hard grey lumps, without a single coin.", 1.1),
"Sleeping castle hound": ("A big grey hound, fast asleep under a layer of dust and cobwebs, its chin on a small locked box.", "The dusty hound sleeps on, its chin on a red cushion.", .5),
"Sleeping princess": ("An elf woman in shining armour with a princess's small crown, asleep in a tall chair, her sword on her knees, roses growing around her feet.", "She sits in the tall chair wide awake with a huge grin, her sword raised high.", 1.3),
"Thief in slippers": ("An orc man in dark clothes and soft felt slippers, sitting on a full sack with silver candlesticks sticking out, and trying on a king's long nightcap.", "He sits on the sack and pouts, the nightcap pulled down over his eyes, his wrists tied with a curtain cord.", None),
"Straw turned to gold": ("A bale of yellow straw as high as a person's waist, half of its stalks turned into shining golden thread.", "Only a loose bale of plain yellow straw is left.", .6),
"Tower of mattresses": ("A wooden bed with twelve soft mattresses in different colours piled up on it, higher than a person, a small ladder beside it.", "Only the bare wooden bedstead is left, with a single green pea on it.", 1.5),
"Rose under glass": ("A small round table with a glowing red rose under a glass dome, black thorn branches gripping it like fingers.", "The small round table is bare, cut thorn branches hanging down around it.", 1.2),
"Pot of sweet porridge": ("A black iron pot on three legs, steaming sweet porridge rising out of it and running over its edge, wooden bowls beside it.", "The iron pot stands still with its lid on, dried porridge down its sides.", .8),
"Dragon tied with thorns": ("A red dragon as big as a horse, tied down with thick thorny vines, burning at them with tiny flames and looking up pleadingly.", "The vines lie there burnt to ashes. The dragon sits up free and breathes a big, proud flame.", 1.4),
"Blackbird pie": ("A pie as big as a cartwheel on a low table, dozens of angry blackbirds bursting out of its crust, their beaks open.", "The crust of the pie on the low table is open, with nothing in it but a few black feathers.", 1.4),
"Dryad watering thorns": ("A man of dark bark with red roses for hair, holding a watering can over a thorn monster, which has already grown legs, claws and an angry grin.", "He stands there quietly, his can upside down. The thorn monster is only a small, curled-up shoot.", None),
"Cursed spinning wheel": ("A black wooden spinning wheel whirling by itself, its long, glowing needle stabbing forward like a lance.", "The black spinning wheel stands still, a silver thimble on the tip of its needle.", 1.2),
"Wall of thorns": ("A wall of black thorn branches, twice as high as a person, stuck full of rusty swords.", "The wall of black thorns has a wide gap in it, rusty swords still hanging in both halves.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Sleeping princess": ("A handsome elf man with long golden hair, in shining armour with a prince's small crown, asleep in a tall chair, his sword on his knees, roses growing around his feet.", 'He sits in the tall chair wide awake with a huge grin, his sword raised high.', 1.3),
 "Thief in slippers": ("A slim orc woman with a long black braid, in dark clothes and soft felt slippers, sitting on a full sack with silver candlesticks sticking out, and trying on a king's long nightcap.", 'She sits on the sack and pouts, the long nightcap pulled down over her eyes, her wrists tied with a curtain cord.', None),
}
