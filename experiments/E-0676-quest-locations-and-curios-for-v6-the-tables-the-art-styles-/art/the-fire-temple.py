# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Raked ash garden": "A walled garden of fine grey ash, raked in long waves around black rocks, with glowing stone lanterns. Black pines, wooden rakes and a stone bench.",
"Black temple front": "A massive temple front of black stone blocks without a single window, its one tall doorway glowing red like an oven. Stone dragons, fire bowls and broad steps.",
"Hall of small flames": ("A long hall of dark stone with hundreds of little arches in its walls, a tiny clay oil lamp burning in each of them. Black pillars, oil jars and prayer mats.", "the hundreds of tiny oil lamps"),
"Holy firewood store": ("A high storehouse with firewood stacked up to its roof beams in patterns of red, white and black wood. Ladders, chopping blocks and red ropes.", "red paper lanterns on the beams"),
"Coal carriers' corridor": ("A narrow dark brick corridor with iron bowls of glowing coals hanging on long chains, one behind the other. Iron tongs, soot and carved flames.", "the bowls of glowing coals"),
"Priests' warm beds": ("A low stone sleeping hall with two rows of stone beds, a pan of glowing coals pushed under each one. Red blankets, wooden pillows and robes on hooks.", "the glowing coals under the beds"),
"Fire dancers' court": "A round open court with rising stone seats, black rings burned into its walls and racks of torches. Big drums, red streamers and iron hoops.",
"Room of dead fires": ("A cold, silent room of blue-grey stone with rows of stone bowls full of ash. Carved dragon crests, dust and dried flowers.", "one small pale lamp"),
"Smoke tower": "The inside of a huge hollow brick chimney, grey smoke turning slowly upwards towards a round patch of daylight. Iron rungs, thick soot and old chains.",
"Claw altar room": ("A small vaulted room with an altar like a giant stone claw, a fire burning in its palm and three red windows behind it. Offering bowls and dark red pillars.", "the fire in the stone claw"),
"Hall of fire kings": ("A towering hall of black granite with a row of giant horned stone dragon kings on thrones, each with a burning bowl in his lap. Stone crowns, claws and long steps.", "the burning bowls of the kings"),
"Bowl of endless fire": ("A vast round hall with rings of steps around a deep bowl full of roaring fire, its light dancing on a black dome. Stone dragons, iron chains and red banners.", "the roaring fire in the bowl"),
}
C = {
"Limping fire dancer": ("A wolfkin woman in a red dancing skirt, sitting on a drum and blowing on her burnt bare foot.", "She stands on tiptoe beside the drum with a neat white bandage on her foot and both arms high in the air.", None),
"Praying fire priest": ("A dragonkin man in a red robe, kneeling with closed eyes before a small bowl of glowing coals, iron shackles at his belt.", "He kneels there with open eyes and a stony face, shackled hand and foot with his own iron shackles.", None),
"Kettle of melted gold": ("A black iron kettle full of glowing melted gold on a small coal fire, with a long ladle and golden drips down its side.", "The black kettle is empty and dark, with only a thin golden rim, and the fire under it is out.", 1.0),
"Box in hot coals": ("A wide iron basket of glowing coals on three legs, a small iron box lying in the middle of the heat.", "The coals in the iron basket have been pushed apart around a dark, empty hollow, and the box is gone.", .9),
"Salamander shedding its skin": ("A dog-sized red salamander on a hot stone, wriggling, its old skin hanging off it in shining rags.", "The salamander lies on its stone, bright orange and smooth, and the old skin is gone.", .8),
"Frame of dried chillies": ("A wooden frame hung with thick strings of dried red chillies.", "The wooden frame is bare, with one little red chilli lying under it.", 1.4),
"Bronze hand with ruby": ("A big bronze hand on a stone pillar, holding up a ruby as big as an egg, bright flames burning all around it.", "The bronze hand on its pillar is dark, its fingers open, and it holds up nothing at all.", 1.6),
"Weeping phoenix": ("A friendly red and golden phoenix on a black stone perch, its shining tears dripping into a silver bowl of softly glowing water.", "The phoenix sits on its perch with folded wings and dry, bright eyes, very pleased, and the silver bowl is empty.", 1.5),
"Dancing dragon flame": ("A white-golden flame on a black stone block, shaped like a small dancing dragon, two swords lying in it and shining like the sun.", "Only a tiny golden flame, no bigger than a finger, burns on the black stone block, and the swords are gone.", 1.5),
"Writhing fire snakes": ("Three snakes of living fire, as long as boats, writhing over each other and hissing sparks.", "Only three long, winding lines of black ash are left, without a spark.", 1.0),
"Woman giving fire to drink": ("A priestess with grey-painted eyelids and a red robe, holding a cup of liquid fire to a guard's lips, long flames already shooting out of his mouth.", "The cup lies on the ground, its fire gone out. The guard coughs up one last little cloud of smoke, and the priestess frowns.", None),
"Statue with burning swords": ("A bronze statue of a dragonkin man with four arms on a low block, swinging four burning swords in turn.", "The bronze statue stands still with its four arms hanging down, four broken, cold swords at its feet.", 1.9, "figure"),
"Dragon mouth door": ("A door like a giant black stone dragon head, its jaws closed tightly, a red glow between its teeth.", "The black stone jaws stand wide open like a doorway, the way leading through between the teeth.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Limping fire dancer": ('A handsome, lean wolfkin man in wide red dancing trousers and a short open waistcoat, sitting on a drum and blowing on his burnt bare foot.', 'A lean wolfkin man in wide red dancing trousers and a short open waistcoat stands on tiptoe beside a drum, a neat white bandage on his foot, both arms high in the air.', None),
 "Praying fire priest": ('A graceful dragonkin woman in a long red robe, kneeling with closed eyes before a small bowl of glowing coals, iron shackles at her belt.', 'A graceful dragonkin woman in a long red robe kneels before a small bowl of glowing coals with open eyes and a stony face, shackled hand and foot with iron shackles.', None),
}
