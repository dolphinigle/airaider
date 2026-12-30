# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Broken avenue gate": "A tall rusty iron gate hanging from one hinge between two stone griffins, an avenue of dead trees behind it. Dry weeds and a broken wall.",
"Street of ruined mansions": "A wide street of once grand stone mansions with broken balconies, empty windows and grass on their roofs. Bent iron railings and leaning street lamps.",
"Dry horse fountain": "A small round square with a big dry fountain of three white marble horses, weeds growing out of its basin. Crumbling house fronts and cracked stone benches.",
"Dead rose garden": "A garden of dead black rose bushes in long rows, with leaning iron arches and a small white pavilion. Broken marble statues and a low wall.",
"Old coach house": ("A brick coach house with grand old sleighs hanging from its beams on ropes, carved and painted like dragons, bears and fishes. Harnesses, spare wheels and fur blankets.", "two old coach lanterns"),
"Roofless staircase hall": "The entrance hall of a ruined mansion, open to the sky, with two curving white marble stairs that lead up to nothing. Broken columns, ivy and a fallen chandelier.",
"Burnt dining room": ("A dining room black with soot, a long table still set with plates and glasses for many guests. A melted chandelier, charred chairs and scraps of burnt curtain.", "a few candle stumps on the table"),
"Ruined library": ("A library three floors high with leaning wooden shelves, its books spilled down in heaps against the walls. Broken railings, ladders and a big globe.", "old green reading lamps"),
"Faded pink parlour": ("A once elegant pink parlour, its silk wallpaper hanging down in long strips over sagging sofas. A cold marble fireplace and a dusty piano.", "thin candles on the mantelpiece"),
"Broken attic": "A wide attic of old timber under big holes in the roof, full of old trunks, hat boxes and broken chairs. A bare dressmaker's dummy and cobwebs.",
"Ruined theatre": ("A small private theatre with a torn red curtain and a big painted moon on its stage. Golden boxes are falling off the walls over broken velvet seats.", "candles along the edge of the stage"),
"Family tomb": ("A round tomb of grey marble with coffins in niches all the way up its walls, the statue of a winged knight above them. Carved coats of arms.", "small red lamps beside the niches"),
}
C = {
"Golden coach": ("A nobleman's broken coach with one wheel off, its doors and roof covered with plates of real gold.", "The broken coach is bare grey wood, without a speck of gold.", 1.4),
"Bony butler with a tray": ("The skeleton of a butler in a black tailcoat, standing very straight, a small locked box on his silver tray.", "The bony butler stands there with one empty hand held out.", 1.0),
"Last of the family": ("A handsome elf man in a worn velvet coat full of holes, sitting sadly on a suitcase, a fine old sword on his knees.", "He sits up proudly on the suitcase, smiling, with the sword over his shoulder.", None),
"Jewel thief": ("A masked catfolk woman in dark thief's clothes, kneeling on a red carpet and stuffing diamond necklaces into a bag.", "She is rolled up tightly in the red carpet with a rope around it, only her annoyed face and her feet looking out.", None),
"Blood rose": ("A single huge rose on a thorny black bush, glowing blood-red like a lamp, shining dark drops falling from its petals.", "The rose is gone, and the black bush has only a cut stem at its top.", 1.1),
"Cupboard of fine china": ("An open wooden cupboard full of finely painted plates, cups and teapots with golden rims, shining in neat rows.", "The cupboard is empty except for a few cracked cups.", 1.2),
"Locked writing desk": ("A lady's small white writing desk, its locked drawer so full of jewels that pearl necklaces hang out of the gap.", "The desk's drawer hangs open and empty, and only a few old folded letters lie on it.", .8),
"Little herb glasshouse": ("A little iron and glass greenhouse on a stone base, full of fresh green healing herbs.", "The little glasshouse's door is open, and only short cut stems are left inside.", .8),
"Vampire caught by cape": ("A pale vampire guard with fangs, hanging by his long black cape from a tall broken iron railing and kicking his legs. His sword lies on the ground.", "He hangs from the railing like a sleeping bat, wrapped tightly in his cape from his chin to his boots.", 1.8),
"Wild rocking horse": ("A big painted wooden rocking horse, rocking so wildly by itself that it rears up, its wooden hooves kicking out.", "The rocking horse stands still, with a wooden wedge under each of its runners.", 1.3),
"Shouting front door": ("A grand old front door standing in its stone frame without a house. Its bronze knocker, an angry man's face with a ring, is shouting with its mouth wide open.", "The bronze face on the door has its eyes shut and bites quietly on its own ring.", 1.6),
"Wild violinist": ("A pale vampire woman with fangs, in a torn black silk gown, playing the violin so wildly that her long, pointed bow stabs out.", "All the strings of her violin have snapped, and she looks at it with sad eyes.", None),
"Fallen balcony": ("A crashed stone balcony, a high heap of big carved blocks with its bent iron railing on top.", "The stone blocks lie in two heaps with a clear path between them.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Last of the family": ('A beautiful elf woman with pinned-up dark hair, in a worn, long velvet gown with moth holes in its sleeves and hem, sitting sadly on a suitcase, a fine old sword on her knees.', 'A beautiful elf woman with pinned-up dark hair, in a long velvet gown, sits up proudly on a suitcase, smiling, with a fine old sword over her shoulder.', None),
 "Jewel thief": ("A masked catfolk man, lean and agile, in dark thief's clothes, kneeling on a red carpet and stuffing diamond necklaces into a bag.", 'A masked catfolk man is rolled up tightly in a red carpet with a rope around it, only his annoyed face and his feet looking out.', None),
}
