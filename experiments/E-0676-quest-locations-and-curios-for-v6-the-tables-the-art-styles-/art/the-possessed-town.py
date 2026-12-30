# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Road to the town": "A country road with bales of hay floating over the fields, and a small burning town behind them. Crooked fences, a scarecrow and an overturned cart.",
"Gate with red signs": "A stone town gate covered from top to bottom with dripping red signs, thick smoke behind it. Timbered gatehouse, broken wooden doors and iron lanterns.",
"Street of wandering doors": "A narrow street of crooked timbered houses whose front doors have wandered up the walls, some of them already on the roofs. Hanging shop boards and flower boxes.",
"Floating market": "A market square where wooden stalls, baskets and cabbages hang in the air at all heights. Striped awnings, tumbling apples and timbered houses with red signs on their doors.",
"Upside-down tavern": ("A tavern of dark wood where the tables, the chairs and even the burning candles stand on the ceiling. Barrels, mugs and a bar, all upside down.", "the candles burning on the ceiling"),
"Possessed bakery": ("A bakery with loaves of bread floating under its beams, and a mountain of dough swelling up out of its trough. A brick oven, flying rolling pins and clouds of flour.", "the fire in the brick oven"),
"Washing green": "A green behind timbered houses where white sheets and shirts dance in the air above their washing lines. Wooden tubs, baskets and clothes pegs.",
"Burning street": "A row of tall timbered houses with purple flames pouring down out of every window like waterfalls. Red signs on the doors, broken furniture and smoke.",
"Flying church tower": "A small white church whose bell tower has torn itself loose and floats high above the roof. Falling bricks, a dangling bell rope and crooked gravestones.",
"Haunted bedroom": ("A big bedroom with its bed floating under the ceiling, all its drawers open and red signs on the wallpaper. Flying pillows, a wardrobe and a rocking chair.", "a floating bedside lamp"),
"Bewitched town hall": ("A high council hall of carved oak with one enormous red sign on its back wall and long benches circling in the air. Tall pillars and torn town flags.", "the red glow of the enormous sign"),
"Whirlwind of houses": "A giant red whirlwind, as high as a mountain, with whole timbered houses turning around in it. Carts, trees and roof tiles fly along.",
}
C = {
"Hopping clothes dummy": ("A headless tailor's dummy in a rich merchant's coat, hopping wildly on its one wooden leg. Gold coins fall out of its pockets.", "The dummy stands still, and both its pockets hang out, empty.", 1.0),
"Flying box": ("A small locked box floating in the air like a balloon, tied to a wooden hitching post by a long rope.", "The rope hangs limp from the hitching post, and the box is gone.", 1.9),
"Possessed blacksmith": ("A frightened, strong woman in a blacksmith's apron, floating above her chair and stretching out her hands. A ghostly red demon with horns rides on her back.", "She sits on the chair with clear eyes and wild hair, laughing and rolling up her sleeves. The demon is gone.", 1.6),
"Horseshoe thief": ("A sly woman in a dark hooded dress with a small demon's mark on her cheek, stuffing iron horseshoes into a big flour sack.", "She stands in the flour sack, tied up at her neck, only her sour, floury face looking out. The horseshoes lie on the ground.", None),
"Churn of ghost slime": ("A wooden butter churn, filled to the brim with ghostly green slime that glows and glitters like melted emeralds.", "The wooden churn is empty and clean, and the green glow is gone.", .7),
"Wild beer barrel": ("A full beer barrel hopping about like a drunk, golden beer foaming out of its lid into a ring of jugs.", "The barrel stands still with an open tap, and the jugs are gone.", .9),
"Haunted tea table": ("A small round table with a shining silver teapot and silver cups floating above it, pouring tea all by themselves.", "The little table stands still, bare except for a few tea stains.", 1.2),
"Self-stirring soup pot": ("A big iron pot of steaming vegetable soup over a small fire, its wooden spoon stirring all by itself. A stack of bowls stands ready.", "The pot is empty, and the wooden spoon lies still in it.", .8),
"Exorcist's bag": ("An open black leather bag full of glowing bottles of holy water and silver bells. A horned red demon shrinks back from it with smoking fingers.", "The bag stands open and empty. The demon is gone, with only a smoking hoof print left before it.", 1.1),
"Ghost throwing furniture": ("A grinning blue ghost, hurling chairs, pots and plates through the air with both arms.", "The chairs and pots stand in one neat stack, and the ghost sits on top with folded hands.", 1.4),
"Red-eyed rooster": ("A black rooster with glowing red eyes, crowing loudly on a fence post. Two clawed red demon arms already push up out of the earth below it.", "The black rooster sits silently on the fence post with its head under its wing, and the earth below is closed again.", 1.3),
"Wardrobe with an arm": ("A big old wooden wardrobe, a long red demon arm shooting out between its doors and swiping with sharp claws.", "The wardrobe stands there quietly, both its doors shut tight.", 1.5),
"Gate with teeth": ("A wooden double gate between two posts, shut tight and gnashing two rows of long wooden teeth.", "Both halves of the gate stand wide open, each held fast by a thick beam, their teeth still.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Possessed blacksmith": ("A frightened, strong man in a shirt and blacksmith's apron, floating above his chair and stretching out his hands. A ghostly red demon with horns rides on his back.", 'He sits on the chair with clear eyes and wild hair, laughing and rolling up his sleeves. The demon is gone.', 1.6),
 "Horseshoe thief": ("A sly, handsome man in a dark hooded coat with a small demon's mark on his cheek, stuffing iron horseshoes into a big flour sack.", 'He stands in the flour sack, tied up at his neck, only his sour, floury face looking out. The horseshoes lie on the ground.', None),
}
