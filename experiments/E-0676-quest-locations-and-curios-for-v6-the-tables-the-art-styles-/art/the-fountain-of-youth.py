# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Quiet birch road": "A straight light road through white birches, with a marble bench every few steps. Soft grass, white flowers and a few forgotten walking sticks.",
"Stair of round pools": "Round marble pools on a gentle slope, the glowing water running over from each one into the next. White birches, ferns and lilies.",
"Old pilgrims' camp": "A clearing full of small tents and rocking chairs with blankets. Kettles over little fire pits, walking sticks and rows of slippers.",
"Statues of one life": "A half circle of white marble statues of the same elf lady, bent and old at one end, tall and beautiful at the other. Clipped hedges and marble vases.",
"Birches with mirrors": "White birches with tall silver mirrors on their trunks, each in a carved frame. Little marble tables with combs and jars, and white roses.",
"House-high daisies": "A place in a birch wood with daisies and ferns grown as high as houses. Giant clover, thick green stems and small glowing puddles.",
"Bottle filling hall": ("A cool white marble hall with a row of silver taps along its wall and thousands of empty glass bottles on shelves. Baskets of corks and stone basins of glowing water.", "the glow of the water basins"),
"Curved white colonnade": "A long curved row of white marble columns under a roof, mirrored in a still round pool behind. Marble benches and climbing roses.",
"Glowing spring cave": ("A low cave of white chalk, with glowing water running down its walls in hundreds of threads. Small white dripstones, clear basins and pale ferns.", "the glowing water"),
"Dried-up fountain": "An old marble fountain, cracked and dry, among grey dead birches. Broken bowls, withered vines and cracked empty cups.",
"Moon-white fountain court": "A wide round court around a great white fountain, three marble bowls high, its water glowing like the moon. Marble benches, white birches and round pools.",
"Round water temple": "A round temple of white marble columns in a wide pool, with curtains of glowing water between them. A domed roof, water lilies and tall reeds.",
}
C = {
"Rich old lady": ("A very old lady in furs, bent on a folding chair. She holds out an empty cup, a heap of gold coins shining in her lap.", "She sits up straight with rosy cheeks, drinking from the cup, her lap empty of gold.", None),
"Basin of false teeth": ("A marble basin with a small treasure box in it, its lock of gold. A heap of old false teeth snaps wildly all around the box.", "Only the false teeth lie still in the marble basin, the box gone.", .9),
"Old champion": ("A strong old man with a white beard and a golden champion's belt, sitting bent over a full cup of glowing water. He looks at it doubtfully.", "He stands tall and laughs, his hands on his golden belt, the cup empty at his feet.", None),
"Man with false beard": ("A sly man in a doctor's coat beside a table of little bottles, holding one up for sale. His long white false beard hangs half off his chin.", "He kneels beside his table with a sour face, his wrists tied together with his own long false beard.", None),
"Crust of glowing salt": ("A broken marble bowl on a stone foot, thickly crusted with glowing blue salt crystals.", "The broken bowl is plain white marble, without any glow.", 1.0),
"Vase of walking sticks": ("A tall marble vase full of fine walking sticks with silver knobs.", "The marble vase is empty except for one broken stick.", 1.1),
"King's golden wheelchair": ("A king's wheelchair covered with plates of pure gold, a red velvet cushion on its seat.", "The wheelchair is plain brown wood, without any gold.", 1.0),
"Flower-shaped fountain": ("A small marble fountain shaped like an open flower, with glowing water running over its petals.", "The marble flower runs with plain clear water, without any glow.", 1.2),
"Very old guard": ("A very, very old elf man asleep on his feet, in green guard's armour far too big for him. His long white beard is wound around his spear.", "He lies on the ground, snoring under his long white beard as if under a blanket, without any spear.", 1.05),
"Whipping rose bush": ("A huge wild rose bush, whipping long thorny shoots through the air on all sides.", "The rose bush stands still, all its long shoots cut short, with a few red roses left.", 1.7),
"Old lion growing strong": ("An old grey lion with a carved silver collar, drinking glowing water from a silver bowl. Its front half is already golden, huge and full of teeth.", "The lion lies beside its bowl, old, grey and thin from head to tail, and yawns without a single tooth.", 1.1),
"Water woman": ("A woman of glowing water rising from a round marble basin, pounding down with two giant watery fists. She looks furious.", "The water woman rests in her marble basin with her arms on its edge and a gentle smile.", 1.9),
"Rolled marble bowl": ("A giant marble fountain bowl standing on its edge between two birch trunks, filling the whole gap.", "The marble bowl leans against the outside of one birch trunk, the gap between the two trunks open.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Old champion": ("A strong, beautiful old woman with a thick white braid, a leather tunic and a golden champion's belt, sitting bent over a full cup of glowing water. She looks at it doubtfully.", 'She stands tall in her leather tunic and laughs, her hands on her golden belt, the cup empty at her feet.', None),
 "Man with false beard": ("A sly, pretty woman with red curls in a doctor's coat beside a table of little bottles, holding one up for sale. Her long white false beard hangs half off her smooth chin.", "She kneels in her doctor's coat beside her table of little bottles with a sour face, her wrists tied together with her own long white false beard.", None),
}
