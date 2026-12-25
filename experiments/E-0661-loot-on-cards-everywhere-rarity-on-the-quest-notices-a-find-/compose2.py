"""Round 2, the finals of the quest boards with small cards (point 2386). Writes prompts/f-*.txt and jobs2.txt"""
import os
from compose import STY, END, D
A = STY['a']; P = {}
P['f-quest-1'] = (f'''Edit the first attached picture, a finished full game screen, 16:9: the weekly quest board of a fantasy mercenary company management game. Change only one small thing: on the notice "Robbers' Woods", at the top left, the green reward card with two stars. Its picture must read at once as a captive under cover: a tall upright cage with thick dark iron bars, plainly seen, a green cloth thrown over its top half only, a barely visible dark figure sitting behind the bars. The second attached picture shows this card, the green one at the right: paint its cage. The card keeps its place, its size, its green band and its two gold stars. Everything else stays exactly as it is, pixel for pixel.{END}''', ['raw/pics/n1-board-a.png', 'raw/refs/sheet2-cage.png'])
def board(rows, keep): return f'''Edit the first attached picture, a finished full game screen, 16:9: the weekly quest board of a fantasy mercenary company management game. Change only one thing: the row of rewards at the bottom of the quest notices. Everything else stays exactly as it is: the header, the notices' papers, banners, pictures, stamps, hearts, names, icons and routes, every number and word, the "Choose Squad" button, the open tooltip, the mouse pointer, everything at the right.

The second attached picture is the same board in another week, already changed: match its reward rows exactly, the size and the look of the small cards. The third attached picture is the plan of the new cards, notice by notice.

In every rewards row the gold coin with its number stays first and plain, with no frame. Every other reward is {A}. The old reward icons and their numbers are gone. The cards are as large as on the second picture, their colours the first thing the eye catches in the row. Nothing of the route above them is covered.

{rows}
{keep}{END.replace(', no mouse pointer', '')}'''
P['f-quest-3'] = (board('''- "Robbers' Woods": the coin "40"; a grey card with a sack of grain, "10".
- "Wolf Den": the coin "70"; a grey card with a bundle of hides, "4".
- "Old Barrow": the coin "110"; a green card with a relic wrapped in linen and cord, two stars.''', ''), [D + 'screens/quest-3-early-board.jpg', 'raw/pics/n1-board-a.png', 'raw/refs/sheet2-q3.png'])
P['f-quest-4'] = (board('''- "Frostfang Pass": the coin "380"; a grey card with a bundle of hides, "14"; then the bone fang emblem "+12", as it is.
- "Moonwell Grove": the coin "300"; a blue card with a relic wrapped in linen and cord, three stars; then the green leaf emblem "+12", as it is.
- "Border Skirmish": as it is, no card.
- "Ash Hollow": the coin "220"; a grey card with a small heap of grey iron ore, "6".
- "Pearl Reef": the coin "450"; a purple card with a figure wholly hidden under a long hooded cloak, the face only shadow, four stars; then the sun emblem "+12", as it is.
- "Ember Lair": the coin "900"; an amber gold card with a massive gold chest with dragons at its corners, five stars.''', '\nFavour is not a card: the round faction emblems with "+12", "+20" and "−15" keep their plain look.'), [D + 'screens/quest-4-complications.jpg', 'raw/pics/n1-board-a.png', 'raw/refs/sheet2-q4.png'])
if __name__ == '__main__':
    with open('jobs2.txt', 'w') as J:
        for i, (t, r) in P.items(): open(f'prompts/{i}.txt', 'w').write(t); J.write(' '.join([i, *r]) + '\n'); [open(x).close() for x in r]
