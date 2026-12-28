"""lineread.py's finds for the 31 of picks/, by hand (lines and work pictures)."""
import json,glob
LN={'easterner-man/crafting-1':{'celebrate':'He lifts the marble bear high overhead in one huge hand like a trophy, beaming.','rest':'He sits dozing with his chin on his chest, leaning back on a square marble block, mallet loose in his lap.','talk':'He speaks softly to the right, one dusty finger raised, the other hand resting on his mallet.'},
'orc-woman/crafting-3':{'angry':'She points her claw chisel straight ahead at arm\'s length, hammer lowered, staring coldly.'},
'wolfkin-woman/crafting-3':{'sad':'She holds up a small chipped marble hand, broken off, ears and tail drooping.'},
'easterner-woman/lightning-3':{'celebrate':'She plants her spear upright and gives one short, solemn nod, black feather cloak lifting, unsmiling.'},
'orc-man/negotiation-5':{'leisure':'He tastes stew from a wooden spoon over a small iron pot, eyes shut, delighted.'},
'northerner-woman/unarmed-4':{'angry':'She stands suddenly steady, wine gourd slung behind her, cracking her wrapped knuckles, grin gone.','rest':'She sleeps curled on her side on the ground, the red gourd for a pillow, smiling.'},
'dragonkin-man/single-weapon-2':{'rest':'He dozes on his feet, both hands folded on the pommel of his upright sword, chin sunk.'},
'southerner-woman/lore-2':{'angry':'She stands with a fist on her hip, holding out an open palm for payment, one eyebrow up.','rest':'She dozes sitting against her big provisions basket, one bare leg stretched out, mouth open.','celebrate':'She sways her hips and shakes two coconut halves in the air, laughing.'},
'elf-woman/negotiation-1':{'rest':'She sits upright on a small stool, asleep behind a silk fan, one pin still between her fingers.'},
'southerner-woman/artistry-1':{'surprised':'She freezes in mid-spin, one string of her coins snapped and scattering, eyes wide.'},
'northerner-man/throwing-2':{'surprised':'Cards burst out of both his sleeves in a fountain, and he snatches at them, eyes wide.'},
'orc-man/blood-4':{'leisure':'He cracks a walnut between two armoured fingers and looks at the kernel, faintly pleased.'},
'wolfkin-man/crafting-5':{'leisure':'He folds a small paper boat on his palm, ears pricked and smiling.'}}
WK={'westerner-woman/athletics-5':{'a':'She stretches up, pushing her long fire hook under a small imp clinging to the top of a short post, stubborn.','b':'She yanks the long fire hook down, the small imp popping off the short post, roaring with laughter.'},
'northerner-woman/lore-5':{'a':'She holds an upturned basket high over one chalk circle as a mouse scurries towards it, coolly certain.','b':'She drops to one knee, clapping the basket down on the chalk circle, mouse tail poking out, unsurprised.'},
'northerner-man/roguery-2':{'work':'fighting a cabbage-stealing goose','a':'He raises his jewelled sword grandly over a fat goose that eyes his polished boot, chin high, smug.','b':'He leaps back with his jewelled sword behind him as the fat goose pecks at his boot, terrified.'}}
n=0
for M,p in ((LN,'lines'),(WK,'bigwork/work')):
    for f in glob.glob(f'picks/{p}/*.json'):
        q=json.load(open(f))
        for x in q:
            for k,v in M.get(x['id'],{}).items(): assert k in x,k; x[k]=v; n+=1
        json.dump(q,open(f,'w'),indent=0,ensure_ascii=False)
print(n, sum(map(len,LN.values()))+sum(map(len,WK.values())))
