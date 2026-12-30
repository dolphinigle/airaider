# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Foggy avenue": "A long avenue of bent, bare lime trees, their branches meeting over the road like a roof, grey fog between the trunks. Mossy stone posts and a rusty iron fence.",
"Wild garden": "A big garden run wild, nettles and thistles growing up to the chins of its broken marble statues. Overgrown hedges, tangled roses and a dry fountain.",
"Rotten summerhouse": "A round white wooden summerhouse with a half-fallen roof, leaning over the edge of a black pond. Peeling paint, climbing ivy and dead reeds.",
"Family graveyard": "A small walled graveyard with crooked, mossy gravestones and a little stone tomb house whose iron door stands open. Bare thorn bushes, stone urns and thin fog.",
"Manor porch": "The front of a tall, crooked wooden manor with a deep porch and broken windows, a single lit window high in its tower. Dead ivy, loose shutters and a rocking bench.",
"Cold manor kitchen": ("A big grey stone kitchen with a wide brick hearth, pans full of cobwebs and a long row of little brass bells on the wall. A heavy table and a rusty stove.", "a few candles on the table"),
"Dust sheet parlour": ("A wide, pale parlour where everything stands under white dust sheets, from the chairs to the tall harp. Faded wallpaper, a marble fireplace and heavy curtains.", "candles on the marble fireplace"),
"Portrait gallery": ("A long gallery panelled in dark wood, hung with family portraits in golden frames. The eyes of every painted face glow pale blue. Velvet benches and cobwebs.", "the pale blue glow of the eyes"),
"Old music room": ("A high round room with a giant pipe organ, dusty music stands and torn white curtains at its tall windows. Dark carved panels and a covered cello.", "candles on the pipe organ"),
"Dusty attic": ("A long attic under bare roof beams, crammed with trunks, birdcages and dress dummies, with one round window. Hat boxes, a broken rocking chair and cobwebs.", "an old lantern on a trunk"),
"Foggy stair hall": ("A high entrance hall with a wide double staircase of dark wood, white fog creeping down its steps. Carved banisters, antlers and a dusty chandelier.", "candles along the carved banisters"),
"Ghost calling room": ("A round tower room with a huge round table, a ring of empty chairs and hundreds of candles burning on its shelves. Black velvet curtains and dripped wax.", "hundreds of candles"),
}
C = {
"Torn armchair": ("A fat old velvet armchair with a burst seat, gold coins shining between the stuffing and the springs.", "The armchair stands there with its stuffing hanging out. Not one coin is left in it.", 1.0),
"Haunted umbrella stand": ("A tall brass umbrella stand full of black umbrellas, opening and snapping shut by themselves. A small locked box is stuck in the middle of them.", "All the umbrellas in the stand are shut and quiet. The box is gone.", 1.3),
"Watchman under a sheet": ("A big wolfkin man in a watchman's coat, sitting huddled and trembling under a white bed sheet, only his frightened face peeping out.", "He sits up straight and grins, a lantern held high, the sheet around his shoulders like a cape.", None),
"Ghost caller": ("A proud woman in black lace with a very long pearl necklace, kneeling at a low table. She calls pale mist with a ghostly face out of a crystal ball.", "She kneels at the table with an offended face, her arms and wrists wound up tightly in her own long pearl necklace.", 1.1),
"Ghost orchid": ("An orchid as tall as a person in a cracked stone pot, its see-through flowers glittering like silver stars.", "Only bare green stems are left in the cracked pot.", 1.0),
"Shelf of old jam": ("A wooden kitchen shelf on four feet, crammed with dusty glass jars of jam, pickles and honey.", "Only three jars are left on the shelf, green fur growing in them.", 1.4),
"Haunted music box": ("A silver music box on a small round table. A tiny see-through dancer, a ghost lady, turns on its open lid.", "The small round table is bare.", 1.1),
"Stool with ghostly hands": ("A soft round piano stool. Two friendly see-through hands float above it, holding a warm, steaming towel and a bottle of oil.", "The two see-through hands rest folded on the seat of the stool.", 1.1),
"Great-grandmother's ghost": ("A tiny, very old ghost lady in a lace cap and a wheeled chair, see-through, scolding with raised stick. A huge ghost knight kneels before her with drooping head.", "She sits up very straight, her stick raised. The huge ghost knight hides behind her chair.", 1.1),
"Galloping dining chairs": ("Six old wooden dining chairs, galloping like wild horses, bucking and kicking out with their hard legs.", "The six chairs stand quite still in a row, tied together with rope.", 1.3),
"Spirit board": ("A small round table painted with letters, a glass sliding over them by itself. Two angry ghosts, see-through men with claws, rise out of the table top.", "The glass lies on its side on the table. The ghosts are gone.", 1.7),
"Haunted painting": ("A painting of a sneering swordsman in a golden frame on an easel. His long, see-through sword arm reaches far out of it and slashes wildly.", "The swordsman is back inside his picture on the easel, smelling a bunch of painted flowers with a silly smile.", 1.6),
"Ghost butler at the gate": ("A stiff, see-through ghost butler in a black tailcoat before a closed iron garden gate, holding out an empty silver tray with a stern look.", "The iron gate stands wide open. He bows beside it, his silver tray under his arm.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Watchman under a sheet": ("A tall, strong wolfkin woman in a watchman's coat, sitting huddled and trembling under a white bed sheet, only her frightened face peeping out. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.", "A tall, strong wolfkin woman in a watchman's coat sits up straight and grins, a lantern held high, a white bed sheet around her shoulders like a cape. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.", None),
 "Ghost caller": ('A proud, handsome human man with slick black hair, in black velvet with lace cuffs and a very long pearl necklace, kneeling at a low table. He calls pale mist with a ghostly face out of a crystal ball.', 'A handsome human man with slick black hair, in black velvet with lace cuffs, kneels at a low table with an offended face, his arms and wrists wound up tightly in his own long pearl necklace.', 1.1),
}
