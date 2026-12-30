# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Suitors' path": "A green path winding up a steep mountainside, its edges heaped with withered bouquets and broken lutes. Crushed velvet hats, faded ribbons and grey rocks.",
"Suitors' camp": "A flat mountain meadow with a half circle of pink, gold and blue silk tents, each with another painted coat of arms. Lances, folding chairs and vases of roses.",
"Roofed gorge bridge": "A covered wooden bridge with plank walls, little windows and a long shingle roof, crossing a deep green gorge. Steep cliffs, pine trees and flower boxes under the windows.",
"Waterfall ledge": "A round hollow in a grey cliff with a thin white waterfall, the rock covered all over with scratched hearts. Ferns, wet moss and a clear pool.",
"Tower without a door": "The bottom of a huge round tower of pale stone, without any door, broken ladders of every length leaning against it. Climbing roses, snapped ropes and grappling hooks.",
"Thorny rose tunnel": "A dim tunnel through rose stems as thick as arms, with long thorns and pink roses glowing all along its walls. Torn scraps of silk and a lost helmet in the thorns.",
"Tower cellar": ("A low, round stone cellar with thick pillars and curved wooden shelves full of apples, candles and jars of jam. Barrels, baskets and strings of garlic.", "fat candles on the shelves"),
"Winding stair hall": ("The inside of a tall, hollow stone tower, a stone stair winding up its wall with a dented knight's helmet hanging over every step. Rope railings and faded little flags.", "small oil lamps along the stair"),
"Round sewing room": ("A round room with pale plaster walls, a tall wooden loom and half-finished tapestries. Baskets of coloured wool, a spinning wheel and a cushioned armchair.", "oil lamps between the wool baskets"),
"Hair washing room": ("A round room of white tiles with a giant brass tub and a tall ladder beside it. Hundreds of combs, soap bottles, brushes and piles of towels.", "round white glass lamps"),
"Princess's bedroom": ("A round pink bedroom with one high window, silk curtains and golden hooks all around for very long hair. A canopy bed, a dressing table and heaps of cushions.", "pink silk bedside lamps"),
"Princess's tower top": "The round top of a high tower, its white stone battlements full of climbing roses, with snowy mountains far below on every side. A stone bench and a brass telescope.",
}
C = {
"Suitors' fee box": ("A heart-shaped red iron box on a post, stuffed so full that gold coins stick out of its slot.", "The iron heart stands open on its post, and it is empty.", 1.3),
"Wedding dress with box": ("A white silk wedding dress on a wooden stand. The corner of a small iron box looks out from under its wide skirt.", "The wide skirt is tucked up on one side, with nothing under it but the wooden stand.", 1.6),
"Long-haired prisoner": ("A bored woman in a linen dress on a stool, her chin on her hand. She is half buried in her own golden braid, thick as an arm and coiled all around her.", "She laughs and shakes her short golden hair. The cut-off braid lies in a heap beside her.", None),
"Strict governess": ("A stern woman in a high-necked black dress, sitting very straight on a chair with three books on her head. A ring of big iron keys hangs at her belt.", "She sits stiff and sour on her chair, her hands roped behind it, the three books still on her head.", None),
"Tooth in a shield": ("A scorched iron shield leaning on a rock. A dragon's tooth as long as an arm is stuck right through it, glittering like a red jewel.", "The scorched shield leans on the rock with a big round hole in its middle.", .9),
"Basket of knotted sheets": ("A big wicker laundry basket heaped with fine, shining silk sheets, all knotted into one long rope.", "The basket is empty except for one torn sheet.", .9),
"Stone prince": ("A kneeling prince of grey stone, a bird's nest on his head. In his fingers he holds out a ring with a huge, sparkling diamond.", "The stone prince still kneels with the bird's nest on his head, his fingers empty.", 1.2),
"Soft rose bed": ("A round wooden bed carved like an open rose, with fat pink pillows for petals and a snow-white quilt turned back.", "The pillows of the rose bed are flat, and the quilt is all rumpled.", .9),
"Muzzled red dragon": ("A red dragon as big as a horse in an iron muzzle and heavy chains, a shredded blue shield under its claw. It looks up with pleading eyes.", "The dragon stands free and blows a happy little flame, one claw on the shredded shield. Muzzle and chains lie in pieces.", 1.6),
"Charging suitors": ("Two suitors in shining armour with silk ribbons, charging straight at each other on foot, their long lances levelled.", "The two suitors shake hands sadly, their long lances on the ground.", None),
"Singing suitor": ("A nobleman in pink silk, kneeling with a lute, his head thrown back and his mouth wide open in very loud song.", "He kneels with his lips pressed together, the lute on his back.", None),
"Collapsing homemade ladder": ("A tall, crooked stepladder nailed together from odd sticks, tottering to one side. Its joints burst, and broken rungs rain down from it.", "The stepladder stands firm and straight, thick rope wound around every joint.", 2.1),
"Black knight": ("A giant knight in black armour with a tiny pink ribbon on his helmet, standing between two stone pillars. His shield, as wide as a door, fills the whole gap.", "He kneels beside one pillar with his helmet off, his shield on the ground. The gap between the pillars is open.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Long-haired prisoner": ('A bored, handsome man in a linen shirt and trousers on a stool, chin on his hand. He is half buried in his own copper-red braid, thick as an arm and coiled all around him.', 'He laughs and shakes his short copper-red hair. The cut-off braid lies in a heap beside him.', None),
 "Strict governess": ('A stern, striking man, clean-shaven, in a high-necked black coat, sitting very straight on a chair with three books on his head. A ring of big iron keys hangs at his belt.', 'He sits stiff and sour on his chair, his hands roped behind it, the three books still on his head.', None),
}
