# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Smashed farm gate": "The entrance of a lonely farm, its wooden fences smashed to pieces and its gate thrown into the ditch. Splintered posts, nettles and an old apple tree.",
"Farmyard": "A square yard between a thatched timber farmhouse and low sheds, with a stone well and a tipped-over hay cart. Milk cans, firewood and scattered straw.",
"Vegetable garden": "A garden with old brick walls, trampled rows of cabbages, broken bean poles and pumpkins with bites taken out of them. A tipped wheelbarrow and clay pots.",
"Pigsties": "A row of low stone pigsties with their wooden doors torn off and their feeding troughs overturned. Mossy roofs, buckets and turnip peelings.",
"Empty sheepfold": "A round fold of dry stone walls on a green hill, its wooden gate broken and tufts of wool on every stone. Hay racks and wild thistles.",
"Cornfield": "A field of yellow corn twice as high as a person, with a broad lane broken through it by something heavy. Snapped stalks, scattered cobs and poppies.",
"Farm windmill": "A white windmill on a low hill, with two of its four sails torn to rags and claw marks up its door. Flour sacks and a worn millstone.",
"Farmhouse kitchen": ("A low kitchen with dark beams, a big green tiled stove, a broken window and plates in pieces along the wall. Hanging herbs, copper pans and an overturned chair.", "the fire in the tiled stove"),
"Milk room": ("A cool white-washed stone room with a small high window, copper milk cans and stone shelves full of butter tubs. Wooden ladles and cheese cloths.", "a lantern on a stone shelf"),
"Potato cellar": ("A low cellar with an arched stone roof and wooden bins full of potatoes, turnips and onions. Woven baskets, jars of pickles and cobwebs.", "one small lantern on a hook"),
"Torn-open barn": "The inside of a big timber barn, one whole side ripped open to the fields, with hay hanging from its lofts. Broken boards, ladders and claw marks.",
"Straw mountain": "A harvested field with a mountain of yellow straw as high as a church, and a huge dark den dug into it. Pitchforks, straw bales and gnawed bones.",
}
C = {
"Butter churn with gold": ("A tall wooden butter churn with iron hoops, gold coins shining through the gaps between its boards.", "The churn has fallen apart into loose boards and iron hoops, without a single coin.", .9),
"Chicken coop": ("A wooden chicken coop on legs with four hens sitting in its straw, one of them on a small iron box.", "The four hens sit side by side in the straw of the coop, and the box is gone.", 1.3),
"Farmhand with pot helmet": ("A strong man in farm clothes with a cooking pot for a helmet, saluting with a pitchfork and a hopeful grin.", "He stands there with a huge grin and a shining steel helmet, the pitchfork over his shoulder.", None),
"Farm looter": ("An orc woman in a robber's hood tying pans and silver candlesticks into a bulging tablecloth, with a guilty grin. A big leather horse collar leans beside her.", "She sits glaring beside her bundle, the horse collar jammed down over her arms and her wrists roped together.", None),
"Fence with golden bristles": ("A broken piece of wooden fence, long tufts of a giant boar's bristles caught in its boards, shining like pure gold.", "The broken piece of fence is bare, with many small holes in its boards.", 1.0),
"Unshorn sheep": ("A sheep so thick with white wool that it looks like a giant ball, with only its face and hooves showing.", "The sheep stands there thin, bare and very surprised.", 1.0),
"Fallen golden weathercock": ("A rooster of solid gold on a bent iron pole, still fixed to a broken piece of tiled roof.", "Only the bent iron pole is left on the broken piece of roof.", 1.1),
"Abandoned breakfast": ("A wooden farm table laid for breakfast, with steaming pancakes, butter, honey and a jug of milk, all untouched.", "The plates on the farm table are empty, and the jug lies on its side.", .8),
"Scarecrow and two boars": ("A tall scarecrow with a grinning pumpkin head and spread arms. Two giant boars shrink back from it with wide eyes.", "Fire blazes in the eyes of the pumpkin head. Both boars lie flat before the scarecrow, their trotters over their eyes.", 1.7),
"Horse with a harrow": ("A frightened plough horse galloping wildly, dragging a swinging iron harrow full of long teeth behind it.", "The horse stands still in fresh green clover and eats, the harrow flat behind it.", 1.4),
"Tower of loud animals": ("A donkey with a dog on its back, a cat on the dog and a rooster on top, all with their mouths wide open to sing at once.", "The donkey, dog, cat and rooster sit side by side on the ground and chew with closed mouths.", 1.8),
"Giant rooster": ("A giant red rooster, kicking out with spurs as long as knives, its wings spread and its beak wide open.", "The giant rooster sits on the ground with a drooping comb and its head pulled in.", 1.3),
"Bull in the gateway": ("A huge black bull with a ring in its nose, standing between two wooden gateposts and filling the whole way through.", "The black bull stands calmly beside the gateposts, and the way between them is free.", 1.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Farmhand with pot helmet": ('A strong, fit woman with thick blonde braids, in farm clothes with a cooking pot for a helmet, saluting with a pitchfork and a hopeful grin.', 'She stands there with a huge grin, blonde braids under a shining steel helmet, the pitchfork over her shoulder.', None),
 "Farm looter": ("An orc man, brawny, in a robber's hood and patched vest, tying pans and silver candlesticks into a bulging tablecloth, with a guilty grin. A big leather horse collar leans beside him.", 'He sits glaring beside his bulging bundle, the horse collar jammed down over his arms and his wrists roped together.', None),
}
