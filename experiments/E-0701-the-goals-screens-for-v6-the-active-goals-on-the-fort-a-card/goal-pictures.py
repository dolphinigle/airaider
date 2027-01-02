"""The goals' own drawings: one a goal, so no two cards look alike (the designer, 2026-12-27: "we want to have the icons for all right? ... that style is good"). The first goal of each subject keeps the subject's drawing (prompts/subjects2.txt); these are the other 36. Writes prompts/goals-1..3.txt."""
S = {
'q2': 'Well prepared | A bearded man straps up a full pack on a table, with a coil of rope, a flask and a torch beside it.',
'q3': 'Three together | Three grown fighters stand shoulder to shoulder: a man with a spear, a woman with a bow, a man with a staff.',
'q4': 'Hard quests | A knight behind a big shield faces a huge horned beast that rears up.',
'q5': 'The nightmare | A great black dragon coils round a broken tower.',
'q6': 'Healing wounds | A bearded man with a bandaged arm sits in a bed, a grey-haired healer gives him a cup.',
'q7': 'Defend the fort | Two bearded archers shoot down from a wooden wall, a ladder leans against it from outside.',
'q8': 'Runaways | A bearded man climbs down from a barred window on a rope of knotted sheets.',
's2': 'More contracts | A notice board on two posts, covered with papers and red wax seals, a bearded man pins up one more.',
's3': 'Better clients | A rich lady in furs holds a full purse, a merchant unrolls a fine patterned cloth for her.',
'p2': 'More Prestige | Two bearded men pull up a big red flag on a tall pole with a rope.',
'p3': 'A name for yourself | A minstrel with a lute sings on a barrel, a man and a woman listen with raised hands.',
'p4': 'A great name | A tall stone statue of a knight on a horse, wreaths of flowers lie at its foot.',
'i2': 'Better goods | A bearded smith holds up a new shining sword over his anvil.',
'b2': 'The first upgrades | A carpenter hammers a new shelf to a wall already hung with tools.',
'b3': 'Higher tiers | A small hut, a timber house and a tall stone house stand side by side, each higher than the last.',
'w2': 'Full speed | Two horses pull a loaded cart at a gallop, the bearded driver leans forward.',
'w3': 'Gold levels | A golden anvil with a golden hammer on it, rays round it.',
'n2': 'The first winter | A storehouse deep in snow, its door open on hams, cheeses and barrels.',
'n3': 'A better life | A bearded man rests in a high chair by a fire, his feet on a stool, a cat beside him.',
'n4': 'Rising higher | A bearded man climbs a very tall ladder up to a big golden star.',
'e2': 'Looking for a skill | A grey-haired woman nails a paper with a picture of a hammer on a door, a bearded smith looks at it.',
'e3': 'A bigger company | Five mercenaries with spears march in a line behind a big flag.',
'o2': 'Five stars | An open treasure chest, five big golden stars stand in an arch over it.',
'r2': 'Better relics | A bearded jeweller at a bench sets a blue stone into a golden crown.',
'r3': 'The finest relics | A jewelled sword stands upright on a cushion under a small canopy, rays round it.',
'c2': 'The captive trade | A very tall, very broad man of about fifty with a thick grey beard stands in the middle with tied wrists, the tallest and heaviest of the three. At his left a rich buyer with a brown beard and a full purse, at his right a bearded guard with a big ring of keys; the two shake hands in front of him.',
'c3': 'A captive request | A rider on a horse hands a sealed letter to a guard before a prison door.',
't3': 'Under control | A stern overseer with a staff stands with folded arms before two bearded men who dig.',
't6': 'More Control | A tall wooden watchtower with a bell, a guard with a crossbow on top.',
't2': 'Introduction to Terror | A thick black post with hanging chains and iron hooks, a crow sits on it.',
't4': 'More Terror | An overseer ladles soup from a big cauldron into the bowls of two bearded men with iron collars.',
't5': 'Stronger thralls | A very broad bearded man with iron cuffs lifts a huge block of stone over his head.',
'f2': 'Quests for factions | A crowned lord on a chair points the way to a kneeling knight.',
'f3': 'Gifts from factions | A man in a turban leads a camel loaded with chests and carpets.',
'f4': 'Great friends | Two lords in very different dress sit arm in arm at a table and drink.',
'f5': 'Loved by all nine | Nine flags in nine different colours stand in a half circle round a little fort.'}
KEYS = list(S)
# the three of 31 December (v6-todo B58), all in a row on goals-8. goals-6 (c4 alone) and goals-7 (all three) came first: the cell looked like a castle's gate, a shield had a cross, the thrall sat chained and brooding
NEW = {
'c4': 'Changing sides | The front of a prison cell is a grid of iron bars, a straw bed lies behind it; a bearded man steps out through its open door and shakes hands with a mercenary woman with a long braid.',
'c5': 'One of us | A bearded man in mail hangs his shield on a wall beside three other shields, a bearded mercenary claps him on the shoulder. The shields are painted with plain stripes.',
't7': 'Thrall recovery | A broad bearded man, a plain iron cuff on each wrist and his hands free, sits on a tree stump and drinks from a jug; beside him his spade stands in the earth and a wheelbarrow is half full.'}
# the three of 2 January (4421): goals-10, its prompt is goals-8's with these
NEW2 = {
'q10': 'A real fighter | A woman in a helmet and mail, her long braid out behind her, strikes at a snarling wolf with a sword; at her side a bearded man in an apron lifts a frying pan to help.',
'q9': 'Battle items | A bearded man in a padded coat swings his arm back to throw a round black bomb with a smoking fuse; flasks and rolled scrolls hang all along his belt.',
'e6': 'Learning a skill | A bearded man strikes at a straw dummy on a post with a wooden sword, a grey-haired woman with a wooden sword under her arm sets his elbow right.'}
NEW3 = { # point 4435, a sheet each: goals-11, goals-12
'e7': 'More recruits | A smiling woman in an apron and a white headscarf holds open the door of a small timber inn with a hanging lantern; two travellers with packs and walking sticks step up to the door.',
'i3': 'More production | A bearded man in an apron planes a board at a workbench; beside him a woman with a long braid sets a finished stool on a stack of stools, two rough logs in front of the bench.'}
NEW4 = { # 3 January (the new goals of 2 January): goals-13 (n5, n6, p5), goals-14 (e8, e9)
'n5': 'Goods for your needs | A bearded man sets down a basket full of cabbages and carrots beside a stack of firewood and a wooden bucket brimful of water.',
'n6': 'Morale workers | A woman in a white headscarf and apron ladles soup from a big pot into the bowl of a laughing bearded man who sits at a table.',
'p5': 'A better Gate | A tall stone gate with two round towers, a red flag on each; a bearded mason on a ladder sets the last stone on top.',
'e8': 'Avatar Romance | A bearded man in a feathered hat kneels on one knee and holds up a ring to a smiling woman with a long braid, who lays a hand on her heart.',
'e9': 'A Family of Your Own | A bearded man and a woman with a long braid stand arm in arm beside a wooden cradle; a folded blanket hangs over its side.'}
if __name__ == '__main__':
    import os; os.chdir(os.path.dirname(os.path.abspath(__file__))); assert len(KEYS) == 36
    for n in range(3):
        t = [S[k].split(' | ')[1] for k in KEYS[n * 12:n * 12 + 12]]
        open(f'prompts/goals-{n + 1}.txt', 'w').write('''The attached picture shows the style: draw new small scenes as if the same medieval woodcutter had cut them on the same day, with lines of the same thickness. Take nothing else from it.

SCENE. Landscape picture, 3:2. Twelve small separate drawings on one plain white sheet, in three rows of four, all the same size, each standing free in its own quarter of the row with a wide empty white gap on every side. Every person in every drawing is a full-grown adult, thirty to fifty years old, broad and sturdy; inside a drawing all people are exactly the same height. In reading order:
''' + '\n'.join(f'Row {r + 1}: ' + ' '.join(f'({r * 4 + c + 1}) {t[r * 4 + c]}' for c in range(4)) for r in range(3)) + '''

STYLE. A late 15th century book woodcut like the Nuremberg Chronicle: sturdy figures in late Gothic dress, angular folds, bold carved dark brown outlines, short straight parallel cuts for shade on one side only, filled with a few flat matte inks: brick red, ochre yellow, leaf green, dull blue, a little violet. No gradients, no shine. Each drawing stands free on the empty ground: no picture frame, no sky. Plain white ground. No words, no letters, no numbers.
''')
    t = open('prompts/goals-5.txt').read(); st = t[t.index('STYLE.'):]; head = t[:t.index('SCENE.')]; w = {k: v.split(' | ')[1] for k, v in NEW.items()}
    open('prompts/goals-8.txt', 'w').write(head + 'SCENE. Wide picture, 3:2. Three small separate drawings side by side in one row on one plain white sheet, all the same size, each standing free in its own third with a wide empty white gap round it. Every person is a full-grown adult, about forty years old, broad and sturdy; inside a drawing all people are exactly the same height.\nLeft: ' + w['c4'] + '\nMiddle: ' + w['c5'] + '\nRight: ' + w['t7'] + '\n\n' + st)
