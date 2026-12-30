# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Dug-up graveyard": "An old graveyard with leaning gravestones, high heaps of fresh earth and a wooden crane over a dark pit. Rusty iron railings, shovels and bare thorn trees.",
"Hole in the crypt": "A grey stone vault with a big jagged hole in its ceiling, long wooden ladders leaning up to it. Broken blocks, hanging roots and coils of rope.",
"Hall of stone coffins": ("A wide vaulted hall with rows of stone coffins carved like sleeping lords and ladies, their lids pushed aside. Thick cobwebs and robbers' crowbars.", "robbers' lanterns on the coffins"),
"Passage of coffin lids": ("A narrow stone passage with dozens of painted wooden coffin lids leaning along its walls like doors. Low arches, dust and melted candle stubs.", "robbers' lamps between the lids"),
"Robbers' chapel camp": ("A small underground chapel where robbers sleep, with straw mats, washing lines and cooking pots around the stone altar. Worn pillars and stacked empty bottles.", "a cooking fire and altar candles"),
"Painted tomb": ("A square tomb with bright old wall paintings of dancers, horses and a feast, under a blue ceiling with golden stars. Painted vases and a carved stone bench.", "oil lamps on the floor"),
"Robbers' tunnel": ("A rough tunnel dug through bare brown earth, propped up with wooden beams, with an old brick wall broken through at the back. Shovels, buckets and hanging roots.", "lanterns on the beams"),
"Urn room": ("A round stone room with hundreds of clay urns stacked up into crooked towers. Empty wall niches, broken shards and spilled ash.", "a lantern on a hook"),
"Stone knights' hall": ("A long dark hall with two rows of giant stone knights, robbers' ladders leaning on them and their jewelled eyes already gone. Stone swords and chipped stone shields.", "a few torches between the knights"),
"Sack chamber": ("A low stone chamber piled with fat sacks of loot, golden candlesticks, silver plates and crosses sticking out of them. Iron-bound boxes and a hand cart.", "one lantern on the sacks"),
"Robbers' gold hall": ("A huge pillared stone hall with a mountain of grave gold below a broken stone angel. Golden cups, crowns, open caskets and ladders.", "a hundred lamps"),
"Old king's tomb": ("A high round dome of golden mosaic, with an enormous stone king sitting on his throne above an open coffin. Red marble pillars and bronze urns.", "fire bowls shining on the gold"),
}
C = {
"Trapped chest": ("A half-open stone chest full of shining gold, a row of poisoned darts sticking out of small holes under its lid, their tips dripping green.", "The lid is open and the stone chest is empty. The spent darts lie on the ground.", .8),
"Box on a hoist": ("Three tall wooden poles tied together at the top, a small locked box hanging high up from their jammed pulley.", "The three poles stand there with only a loose end of rope hanging from the pulley.", 2.2),
"Knight who overslept": ("An elf woman in old silver armour, sitting in an open stone coffin with cobwebs in her hair. She looks lost and stretches out a hand for help.", "She sits on the edge of the stone coffin, wide awake and smiling, her sword across her knees.", 1.0),
"Grave robber": ("A wolfkin woman in dirty robber's clothes with a shovel on her back, kneeling beside a huge open sack and stuffing silver candlesticks into it.", "She sits inside the huge sack, which is tied around her neck with rope, only her furious face looking out.", None),
"Wreath that never withers": ("A funeral wreath of fresh, softly glowing white flowers on an ancient, crumbling stone stand.", "Only a ring of bare twigs is left on the stone stand.", 1.2),
"Robbers' wheelbarrow": ("A wooden wheelbarrow loaded with good pickaxes, shovels, lamps, crowbars and coils of rope.", "The wheelbarrow is empty except for one broken shovel.", .8),
"Stone knight's golden shield": ("A grey stone statue of a knight with a real golden shield on his arm, scratches all along its edge.", "The stone knight holds out an arm without a shield.", 1.3),
"Healing spring": ("A small white marble fountain with a stone dove on top, clear water shining softly in its basin.", "The marble basin under the stone dove is dry and dull.", 1.2),
"Skeleton king and robber": ("A skeleton king with a golden crown, sitting up in his stone coffin. He holds a frightened grave robber up by the collar.", "The skeleton king stands beside his coffin, his sceptre raised like a club, the robber's hat on top of his crown.", 1.4),
"Slamming coffin lids": ("Three open stone coffins in a row, their heavy lids clapping up and down like hungry mouths, dust flying.", "All three stone coffins are shut tight and still.", 1.1),
"Robbed ghost lady": ("The pale blue ghost of a noble lady, screaming over her empty jewel box. Armed skeletons climb out of the ground around her.", "The ghost lady stands calm and dignified, her hands folded over the closed jewel box. Only old bones lie around her.", None),
"Tomb with spears": ("A long, low stone tomb with a row of sharp iron spears shooting up out of its lid.", "Only short stumps stick out of the lid of the stone tomb. The spear points lie on the ground.", 1.3),
"Stuck stone coffin": ("A huge stone coffin with a carved king on its lid, stuck upright between two stone pillars and filling the whole gap.", "The stone coffin stands beside one of the pillars, and the gap between them is open.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Knight who overslept": ('An elf man in old silver armour, sitting in an open stone coffin with cobwebs in his long pale hair. He looks lost and stretches out a hand for help.', 'He sits on the edge of the stone coffin in old silver armour, wide awake and smiling, his sword across his knees.', 1.0),
 "Grave robber": ("A wolfkin man in dirty robber's clothes with a shovel on his back, lean and strong, kneeling beside a huge open sack and stuffing silver candlesticks into it.", 'He sits inside the huge sack, which is tied around his neck with rope, only his furious face looking out.', None),
}
