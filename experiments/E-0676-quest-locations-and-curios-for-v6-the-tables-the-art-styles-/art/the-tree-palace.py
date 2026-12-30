# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Avenue of silver trees": "A wide avenue of tall silver-barked trees, leading to a palace whose towers are living trees. Bluebells, carved stone bowls and mossy roots.",
"Living palace gate": "A palace gate grown out of two giant living trees, with white flowers along its arch and lamps in its branches. Woven branch doors and curling roots.",
"Moss courtyard": "A round courtyard of bright green moss, with stairs of living branches winding up the giant trunks around it. Small balconies, white blossom and a root fountain.",
"Long branch hall": ("A long, high hall between two rows of living trees, their branches crossing overhead like the ribs of a church. Leaf-green banners, root benches and carved wooden screens.", "glass lamps hanging in the branches"),
"Green leaf gallery": ("A narrow gallery whose windows are giant thin green leaves. Slender living pillars, carved wooden panels and little moss seats.", "soft green light through the leaf windows"),
"Kitchen in the roots": ("A low, warm earth kitchen between thick roots, with copper pots hanging from them and a round clay hearth. Baskets of mushrooms, clay jars and wooden bowls.", "the fire in the clay hearth"),
"Leaf dress room": ("A round dressing room where dresses of leaves and petals grow on the living branches along its wall. A carved stool, little combs and garlands.", "glowing white flowers"),
"Garden of growing bows": "A walled garden with rows of low trees whose branches grow in the shape of bows. Wooden props, balls of string and climbing ivy.",
"Root cells": ("A dark earth cellar with a row of small prison cells, whose bars are living roots. Beds of straw, wooden bowls and pale mushrooms.", "one green lamp on a root"),
"Crown terrace": "An open wooden terrace on the highest branches of a tree palace, with carved railings and white blossom around it. Little tree towers and a sea of leaves.",
"Tree throne room": ("A great domed hall where two giant living trees grow together into a high throne with a crown of branches. Mossy roots, leaf banners and polished wooden steps.", "hundreds of small lamps in the branches"),
"Golden sap chamber": ("A round room in the heart of an ancient tree, with golden sap glowing in its dark red walls and filling a deep well. Rippled wood and amber drops.", "the glowing golden sap"),
}
C = {
"Unopened gift chest": ("A grand red chest with golden lions, so full that gold coins push up its lid. A potted fern stands on top of it.", "The lid stands open and the chest is empty, the potted fern beside it.", 1.2),
"Box in sap bowl": ("A wide wooden bowl on a root foot, full of thick golden sap, the lid of a small box just sticking out.", "The bowl is full of smooth golden sap, with nothing in it.", .9),
"Duellist with many gloves": ("An elf man in a white duelling shirt beside a heap of gloves, a thin sword at his side. Sadly he holds one glove out.", "He stands there beaming, his thin sword over his shoulder and one glove stuck in his belt.", None),
"Traitor with secret plans": ("A nobleman in a red coat at a small table, sneaking a look over his shoulder. He spreads out his king's big war map with its red royal seal.", "He stands there glumly, his hands roped in front of him and his own rolled-up map stuck in his mouth.", None),
"Blooming antlers": ("A pair of huge antlers on a mossy rock, glittering like pure silver, with a glowing white flower on every tip.", "The mossy rock is bare, with a few white petals on it.", 1.4),
"Rolls of moss carpet": ("A wooden barrow piled high with rolls of thick green moss carpet, little flowers growing in it.", "The wooden barrow is empty except for a few crumbs of earth.", 1.0),
"Magic bow": ("A precious white bow covered with gold and moonstones, shining softly. Two wooden hands that grow out of a tree stump hold it fast.", "The two wooden hands on the tree stump are open and empty.", 1.6),
"Cabbage soup bowl": ("A huge green soup bowl shaped like a cabbage, full of steaming soup, with a ladle and small bowls around it.", "The cabbage bowl is scraped clean, the small bowls around it empty.", .6),
"Boar in a root cage": ("A giant black boar in a cage of living roots, ripping an elf guard's leaf-green cloak to shreds with its tusks.", "The cage of roots is open. The boar stands proudly outside it, shreds of the green cloak on its tusks.", 1.4),
"Tree of knife leaves": ("A small tree with leaves of thin, sharp steel, shaking them off in a whirling storm of blades.", "The tree is bare, its steel leaves in a heap at its foot.", 2.0),
"Prophet of doom": ("A pale elf woman in a white veil, singing darkly with raised arms over a bundle of arrows. The arrows glow in an evil red.", "She hides an embarrassed smile behind her hand. The arrows beside her are plain wood.", None),
"Bow bush": ("A bush grown out of a dozen living bows, their strings drawn tight, shooting one long thorn after another.", "The bush of bows stands still, all its strings hanging down loose.", 1.4),
"Harp between two trees": ("Dozens of tight silver strings stretched between two silver-barked trees like a giant harp, close together like the bars of a cage.", "The silver strings lie in a shining coil at the foot of one tree, the gap between the two trees open.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Duellist with many gloves": ('An elf woman with short black hair, in a white duelling shirt and dark trousers beside a heap of gloves, a thin sword at her side. Sadly she holds one glove out.', 'She stands there beaming, her thin sword over her shoulder and one glove stuck in her belt.', None),
 "Traitor with secret plans": ("A human noblewoman in a red gown at a small table, sneaking a look over her shoulder. She spreads out her king's big war map with its red royal seal.", 'She stands there glumly, her hands roped in front of her and her own rolled-up map stuck in her mouth.', None),
}
