"""The five paintings' prompts -> prompts/NAME.txt (attached: raw/plan/NAME.png, raw/pics/question-1.png, raw/plan/strip-CARVING.png)."""
RED, GOLD, BLUE = 'deep red', 'warm golden brown', 'dull blue'; FORT = "the player's fort with its rooms, cards and menus"
S = dict(
 criers='the heads of bearded old town criers in plumed hats, calling out, wound round with a ribbon scroll', trumpets="crossed heralds' trumpets wound round with a ribbon scroll", magpies='large magpies with open beaks wound round with a ribbon scroll', hands='large cuffed pointing hands wound round with a ribbon', leaves='large curling gothic leaves with round buds')
B = dict(
 gold=('asks one question', FORT, 'trumpets', GOLD, 'the question in large bold dark letters', 'BELOW IT at the left the portrait of the merc in a painted blue frame, the same grown woman as in the plan; beside it one line of text.\n\nAT THE FOOT two wide buttons side by side: the left one cream with a dark outline and dark letters, the right one leaf green with cream letters.'),
 load=('lists the saved games', "the game's title screen, exactly as in the plan", 'magpies', BLUE, 'the one word "Load" in large bold dark letters, and at the right a round dark cross to close', 'BELOW IT five saved games, one under the other, each a card of lighter paper with a dark outline: at the left a small painted picture of a fort of open rooms, as in the plan; beside it the name in bold (the first two with a small brown tag "Autosave"), the day and time under it, then the week, a gold coin with a number and a small merc figure with a number; at the right a green button "Load", and on the last three a small square button with a bin. At the far right a slim brown scroll bar.'),
 options=("holds the game's options", FORT, 'hands', BLUE, 'the one word "Options" in large bold dark letters, and at the right a round dark cross to close', 'BELOW IT eight or so lines with a fine rule between them, exactly those of the plan: the name in bold at the left, its control at the right: three sliders, green up to a round cream knob, each with its number; two round-ended switches, green, their cream knob at the right; the language between two small arrow buttons; "Hard" with a cream button "Lower"; the company\'s name with a cream button "Rename".'),
 menu=("is the game's menu", FORT, 'leaves', BLUE, "the company's name in large bold dark letters, and at the right a round dark cross to close", 'BELOW IT five wide buttons, one under the other: the first leaf green with cream letters, the other four cream with a dark outline and dark letters.'))
for k, (what, back, strip, col, top, rest) in B.items():
    open(f'prompts/{k}.txt', 'w').write(f'''Concept art of one whole screen of a finished, FULL-COLOUR fantasy management game, 16:9: a box that opens in the middle and {what}.

The FIRST attached picture is the plan of this very screen: every part, its place, its size, every word and number come from it exactly. The SECOND attached picture is an accepted painting of another box of the same game: take from it the hand, the paper, the shadow, the buttons and the lettering, and none of its content. The THIRD attached picture is the carved strip of this box, enlarged. Paint the entire page as the beautiful finished game.

BEHIND, darkened: {back}.

IN FRONT the box, the same place and size as in the plan: a sheet of smooth clean cream handmade paper with a thin dark rim and a deep soft shadow. Down its left edge and down its right edge runs the narrow carved strip of the third picture, whole from top to bottom: {S[strip]}, cream on a {col} ground, as narrow and as often repeated as in the plan; the right one is the mirror image of the left. At the top, centred, {top}.

{rest}

The paper is plain and empty but for these things: no drawing, no garland, no ornament on it. All text crisp, horizontal and easy to read, spelled exactly as in the plan. Nothing overlaps and nothing is cut off. Every person is a grown adult.
''')
open('prompts/question.txt', 'w').write(f'''Edit the FIRST attached picture, a finished game screen, 16:9, 1672 x 941. Change one thing only: the two narrow carved strips at the left and right edge of the paper box. They become the strip of the THIRD attached picture: {S['criers']}, cream on a {RED} ground, as narrow and as often repeated as in the SECOND attached picture, which shows them in place; the right one is the mirror image of the left. Same width, same place, whole from top to bottom.

Everything else stays exactly as it is: the paper, the words, the portrait, the buttons, the darkened fort behind.
''')
