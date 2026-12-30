# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Body slide cellar": ("A whitewashed brick cellar with a smooth stone slide coming down from a hatch, and a row of canvas stretchers. Trolleys, folded sheets and iron hooks.", "hanging lanterns"),
"Morgue office": ("A small whitewashed room with a high writing desk, a wall of little wooden drawers and hundreds of name tags on hooks. Ink pots, thick account books and a stool.", "an oil lamp on the desk"),
"Long morgue hall": ("A long, low whitewashed vault with two rows of stone tables, a white sheet over the shape on each one. Name tags, water buckets and folded linen.", "iron lamps hanging from the vault"),
"White washing room": ("A white-tiled room with big stone basins, copper taps and shelves of sponges and soap. Enamel jugs, piles of towels and a long hose.", "round white glass lamps"),
"Wall of body drawers": ("A high, narrow room with iron drawers up to its ceiling, many of them pulled out and empty. A ladder on rails, brass handles and little tags.", "one hanging oil lamp"),
"Room of shoes": ("A vaulted brick room with thousands of old shoes on its shelves, each pair with a little tag. Boots, slippers, dancing shoes and a ladder.", "lanterns between the shelves"),
"Funeral flower cellar": ("A damp brick cellar full of white lilies, green wreaths and black ribbons, in rows of tin buckets. A binding table, watering cans and fallen petals.", "candles among the buckets"),
"Coffin maker's shop": ("A big cellar workshop with half-built coffins on wooden stands, stacks of boards and a wall full of saws. Brass handles, wood shavings and pots of glue.", "oil lamps over the workbench"),
"Coffin boat canal": ("A dark brick canal with flat black boats that carry coffins, and iron doors along its far side. Long poles, mooring rings and black ribbons.", "lanterns on the boats"),
"Farewell chapel": ("A small vaulted chapel with black velvet curtains and rows of empty chairs. White lilies, a low stand for a coffin and a book of prayers.", "tall white candles"),
"Round doctors' hall": ("A deep round hall with steep rings of wooden benches rising behind one white marble table. Trays of tools, a skeleton on a stand and rolled-up charts.", "a big lamp over the marble table"),
"Dome of empty tables": ("A huge white dome with rings of empty stone tables, their sheets thrown off, around a black statue of Death with a scythe. Fallen name tags and cold white mist.", "cold white lamps around the dome"),
}
C = {
"False body": ("A white sheet over a lumpy shape on an iron trolley, gold coins trickling out at its foot end.", "The white sheet lies flat on the iron trolley, and the gold is gone.", .95),
"Jammed body drawer": ("An iron cabinet with three body drawers, the second one jammed half open, a small locked box inside it.", "The second drawer of the iron cabinet stands wide open and empty.", 1.4),
"Woman with toe tag": ("An elf woman in travelling clothes, sitting barefoot on a stone table and puzzling over the name tag on her own toe.", "She sits on the table with her boots on, laughing and waving the name tag.", 1.5),
"Gravedigger with price tags": ("A sly man in a muddy gravedigger's coat, sitting on a coffin with two grey feet sticking out of it. He ties a price tag to one big toe.", "He sits on the coffin wrapped in bandages like a mummy, arms and all, only his sour face showing.", 1.3),
"Vat of blue fluid": ("A tall glass vat on iron feet, full of a glowing, sparkling blue fluid.", "The glass vat is empty, with a blue rim at the bottom.", 1.6),
"Rail of funeral suits": ("A long iron rail of fine black funeral suits with silk collars on hangers.", "Only the empty hangers are left on the rail.", 1.3),
"Vain zombie lady": ("An elegant zombie woman in a silk dress on a stool, looking sadly into a hand mirror. Sparkling diamond earrings as big as pears hang down to her shoulders.", "She smiles into the hand mirror with rosy cheeks, and the earrings are gone.", None),
"Cushioned show coffin": ("A splendid open coffin of polished wood on a low stand, lined with white silk and filled with thick, soft cushions.", "The cushions in the coffin are flat and rumpled, with a few boot prints on the white silk.", .9),
"Organ that brings sleep": ("A small funeral organ, golden light streaming from its pipes. Two zombies before it yawn and lie down in their open coffins.", "The organ stands silent without light. The two zombies lie in their coffins with closed eyes and folded hands.", 1.5),
"Basket of grey hands": ("A big wicker laundry basket, its lid propped open by a stick. Grey, clawed zombie hands leap out of it in a long stream.", "The lid of the basket is shut tight, one grey fingertip looking out.", 1.2),
"Zombie with name list": ("A zombie clerk with little glasses at a standing desk, reading loudly from a very long paper list. On a trolley beside him a dead man sits up.", "He reads on without a sound, one finger on his lips, and the dead man lies flat again.", 1.5),
"Eager zombie undertaker": ("A beaming zombie undertaker in a black top hat with a measuring tape, leaning over an open coffin and reaching out greedily with both arms.", "He sits on the edge of the coffin and planes a loose board, deep in his work.", 1.1),
"Wall of coffins": ("Heavy black coffins stacked up into a high, solid wall.", "The wall of black coffins has a wide gap in it, broken boards lying around.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman with toe tag": ('An elf man with a long copper braid and an athletic build, in travelling clothes, sitting barefoot on a stone table and puzzling over the name tag on his own toe.', 'An elf man with a long copper braid and an athletic build, in travelling clothes, sits on the stone table with his boots on, laughing and waving the name tag.', 1.5),
 "Gravedigger with price tags": ("A sly, pretty woman with a loose auburn bun, in a muddy gravedigger's coat, sitting on a coffin with two grey feet sticking out of it. She ties a price tag to one big toe.", 'A woman sits on the coffin wrapped in bandages like a mummy, arms and all, only her pretty, sour face showing.', 1.3),
}
