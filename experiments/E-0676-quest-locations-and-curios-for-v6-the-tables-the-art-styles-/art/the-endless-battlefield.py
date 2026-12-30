# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Edge of the smoke": "A flat brown battlefield plain that ends at a high wall of thick grey smoke. Torn flags stick out of the smoke, with broken spears and shields in the mud.",
"Endless trench": "A deep trench with walls of rough planks and short ladders, running on and on until it is lost in smoke. Sandbags, tin buckets and leaning spears.",
"Forest of siege towers": "Dozens of burnt, leaning wooden siege towers, standing close together like the trees of a dead forest. Charred beams, hanging ropes and drifting ash.",
"Field of hanging arrows": "A muddy field under thousands of arrows that hang quite still in the air, all pointing down. Abandoned shields, helmets and a broken cart.",
"Flooded craters": "A muddy field of round craters full of still water, each one reflecting a different sky, one blue, one starry, one fiery red. Broken wheels and bent pikes.",
"Candlelit dugout": ("A low underground room of thick logs with narrow bunks. Tally marks scratched all over the beams, tin mugs, a small stove and hanging blue coats.", "candles in bottles"),
"Inside a giant's helmet": ("The inside of a giant's rusty iron helmet, turned into a room with wooden bunks and a small stove. Two huge eye holes, rivets and torn leather straps.", "daylight through the two eye holes"),
"Hill of unread letters": "A high white hill made of thousands of unopened letters, with one crooked red postbox on its top. Mail sacks, and envelopes sliding down like snow.",
"Warship in the mud": "A huge wooden warship with three masts, standing upright in a dry sea of cracked mud. Rope ladders on its side, torn sails and rows of cannons.",
"Old poppy battlefield": "A quiet green meadow where red poppies grow over rusty helmets, broken wheels and sunken cannons. A grassy old trench and a leaning wooden fence.",
"Hill of torn flags": "A bare brown hill covered from foot to top with the torn flags of a thousand armies, no two alike. Bent poles, broken drums and rusty swords.",
"Two generals' thrones": "Two giant iron thrones facing each other over a muddy field, with black and white chess pieces as high as towers standing in the mud between them. Torn banners.",
}
C = {
"Golden cannonballs": ("A small pyramid of muddy cannonballs, pure gold shining through wherever the mud has been washed off.", "Only three plain iron cannonballs are left on the muddy ground.", .7),
"Giant's torn boot": ("A giant's old leather boot, as high as a person, a small iron box showing through the hole in its toe.", "The toe of the giant's boot gapes wide open, dark and empty.", 1.0),
"Deserter with white flag": ("A tired dragonkin woman in a torn blue coat, sitting on her helmet. She waves a white handkerchief on a stick and smiles hopefully.", "She sits there grinning, the stick over her shoulder, the handkerchief tied to its end as a travel bundle.", None),
"Proud flag bearer": ("A proud woman in an officer's blue coat, sitting on a drum with a huge army flag in her fist and shouting orders.", "She sits on the drum, rolled up in her own flag from neck to knees and tied with its cord, red with anger.", None),
"Stopped explosion": ("An explosion that has stopped halfway, standing there like a tree of hard, glowing orange glass, with stones and sparks caught in it.", "A low black stump of burnt earth, without any glow.", 1.7),
"Crate of knitted scarves": ("A big wooden crate bursting open with hundreds of colourful knitted woollen scarves.", "The big crate is empty, with one thread of red wool hanging over its edge.", .8),
"Waiting victory statue": ("A white plaster statue of a winged woman on a low block, holding out a wreath of real gold.", "The white winged woman on her block holds out an empty hand.", 1.5),
"Truce table": ("A long table with a white cloth, a white flag on a pole behind it, laid with roast goose, bread and wine for two.", "Goose bones, crumbs and empty glasses lie on the table under the white flag.", 1.5),
"Catapult full of mud": ("A big wooden catapult with a huge ball of wet mud in its basket, aimed at a straw dummy in a soldier's blue coat.", "The arm of the catapult stands straight up, its basket empty. Two straw hands stick out of a hill of mud before it.", 1.6),
"Rain of arrows": ("A dense rain of arrows, pouring down without end on an old handcart that is already stuck as full of them as a hedgehog.", "A strong roof of planks on posts stands over the old handcart, its top stuck full of arrows.", 2.1),
"Sleeping drummer": ("An orc man in a faded blue coat, sitting on a crate with his eyes shut and beating a big army drum hard in his sleep.", "He sleeps soundly with his arms and head on the drum, the drumsticks on the ground.", None),
"Knight in backwards helmet": ("A man in old knight's armour, his helmet stuck on back to front, hitting out blindly all around him with a blunt sword.", "He leans on his sword and looks out of his open helmet with a very red face.", None),
"Thicket of pikes": ("Hundreds of long pikes and broken shields, stuck into each other as densely as a high thorn hedge.", "A wide way leads through the thicket of pikes and shields.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Deserter with white flag": ('A tired, strongly built dragonkin man in a torn blue coat, sitting on his helmet. He waves a white handkerchief on a stick and smiles hopefully.', 'He sits there grinning, the stick over his shoulder, the handkerchief tied to its end as a travel bundle.', None),
 "Proud flag bearer": ("A proud human man with a square jaw and a curled black moustache, in an officer's blue coat, sitting on a drum with a huge army flag in his fist and shouting orders.", 'He sits on the drum, rolled up in his own flag from neck to knees and tied with its cord, red with anger.', None),
}
