# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Arrivals hall": ("A low brick vault with a writing desk as tall as a pulpit, a fat chained book on it, and long benches with iron rings. Shackles on hooks and heaps of confiscated boots.", "glowing coals in an iron basket"),
"Row of cells": ("A long, low stone corridor with one barred cell beside the other, a heap of old straw in each. Tin bowls, wooden buckets and rusty chains.", "smoky torches between the cells"),
"Key room": ("A small round stone room, its walls covered with thousands of iron and brass keys on hooks, from tiny ones to keys like swords. A stool and a worn table.", "one oil lamp on the table"),
"Treadwheel hall": ("A high stone vault with a wooden treadwheel as big as a house. Dripping water pipes, iron cogs and hanging chains.", "coals glowing in iron baskets"),
"Visiting room": ("A plain stone room cut in two by iron bars from wall to wall, a row of little wooden stools on each side. A heavy door and peeling whitewash.", "a caged lamp on the ceiling"),
"Ball and chain store": ("A dusty stone storeroom with hundreds of iron balls on chains, lined up on long wooden shelves by size like loaves of bread. Heaps of loose chain and a handcart.", "a lantern on a shelf"),
"Rope workshop": ("A very long brick vault where wooden cranks twist hundreds of thin cords together into one rope as thick as a tree trunk. Bales of hemp and big wooden wheels.", "oil lamps on iron hooks"),
"Standing cells": ("A curved stone wall with three floors of narrow barred niches, each just big enough for one person. Iron ladders, padlocks and hanging chains.", "coals glowing in hanging iron bowls"),
"Coal cellar": ("A black brick cellar with hills of coal up to its roof and a big iron furnace. Long iron pokers, ash buckets and sooty chains.", "the glowing iron furnace"),
"Scratched cell": ("A bare stone cell, its walls covered from top to bottom in scratched counting lines and little drawings. A straw bed, a tin cup and an iron door.", "one candle stub on the floor"),
"Torture chamber": ("A big vaulted stone hall with a stretching rack, a spiked chair, a great wooden wheel and iron baskets of glowing coals. Tongs, branding irons and chains.", "baskets of glowing coals"),
"Secret court": ("A round hall of black stone with five high seats in a row, all looking down on one small stool in a ray of light. Black curtains and iron candle stands.", "one ray of light on the stool"),
}
C = {
"Giant's wooden leg": ("A giant's wooden leg as high as a person's chest, laced shut at the top with leather. Gold coins shine through a crack in the wood.", "The wooden leg stands there open at the top, with nothing in it.", .8),
"Box on the rack": ("A little locked box, strapped tightly to a big wooden stretching rack with ropes and a turning wheel.", "The rack is empty, its straps hanging down.", 1.0),
"Executioner who quit": ("A huge orc woman in an executioner's black leather, sitting on a wooden chopping block beside her broken axe, crying and reaching out for help.", "She sits on the block with a broad grin, a packed travel bag on her knees.", None),
"False prisoner": ("A sly elf man in prisoner's rags and shiny new boots, sitting on a stool. He listens sideways and scribbles secretly in a notebook.", "He sits on the stool with a scowl, shackled hand and foot, his notebook on the ground.", None),
"Star iron shackles": ("A wooden stand with a pair of huge iron shackles, glowing deep blue and glittering like the night sky.", "The wooden stand is empty, a few loose rivets at its foot.", 1.4),
"Rope wheel": ("A big wooden wheel for twisting rope, thick coils of new rope stacked on its frame.", "The wheel and its frame stand empty, one loose thread hanging down.", 1.4),
"Ring among leeches": ("A big glass jar of fat black leeches on a small table, a sparkling diamond ring at the bottom.", "The leeches sit huddled together at the top of the jar on its table. The ring is gone.", 1.2),
"Chicken over the coals": ("A fat, golden brown chicken roasting on two branding irons over an iron basket of glowing coals.", "Only clean bones lie on the irons, over cold grey ashes.", 1.0),
"Cage over two jailers": ("An iron cage hanging on a chain from a wooden beam. Right under it two knights, men in white armour, sit at a small table, deep in a card game.", "The cage has come down. The two knights sulk behind its bars, their cards all over the ground.", 2.3),
"Slamming cell door": ("A heavy iron cell door in its own stone frame, slamming wildly by itself, stones and rusty splinters flying off it in all directions.", "The iron door stands open in its frame, a thick wooden wedge under it.", 1.9),
"Prisoner with tin bowls": ("A thin, hungry man in prisoner's rags, sitting on a crate and banging two empty tin bowls together with all his might, shouting.", "He sits on the crate quiet and smiling, both bowls in his lap.", None),
"Ogre with a nail": ("A huge, roaring ogre man in rags, a long rusty nail in his bare foot, swinging an iron ball on a chain in wild circles.", "He sits there wiggling his toes with a happy smile, the rusty nail beside him.", 1.8),
"Door with nine bolts": ("A thick wooden door in its stone frame, held shut by nine iron bolts that all end in one big lock.", "The door stands wide open in its frame, the big lock lying on the ground.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Executioner who quit": ("A huge orc man with a black topknot, in an executioner's black leather, sitting on a wooden chopping block beside his broken axe, crying and reaching out for help.", 'He sits on the wooden chopping block in his black leather with a broad grin, a packed travel bag on his knees.', None),
 "False prisoner": ("A sly elf woman with a long copper braid, in a prisoner's ragged tunic and trousers and shiny new boots, sitting on a stool. She listens sideways and scribbles secretly in a notebook.", 'She sits on the stool in ragged tunic and trousers and shiny new boots with a scowl, shackled hand and foot, her notebook on the ground.', None),
}
