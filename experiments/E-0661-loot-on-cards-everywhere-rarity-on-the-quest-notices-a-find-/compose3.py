"""Round 2, the loot corner of the mid-quest pictures and the prize of the two week screens as small cards (point 2386). Writes prompts/f-mid-*.txt, f-week-*.txt and jobs3.txt; merge3.py puts only the changed corners into the accepted pictures"""
import os
from compose import STY, END, D
A = STY['a']; P = {}
M = {1: '1-fight', 2: '2-curio-check', 3: '3-boss-appears', 4: '4-boss-impact-freeze', 5: '5-boss-held-frame', 6: '6-move-cut-in', 7: '7-merc-speaks'}
BOOK, BOX = 'a green card with a green book with a sword on its cover and two gold stars', 'a blue card with a closed chest of dark wood with blue enamel panels and steel corners and three gold stars'
for n, f in M.items():
    won = n in (1, 3, 4, 5, 6)
    cards = f'first {BOX}; then {BOOK}' if n != 7 else 'first a grey card with a sack of grain and "20"; then a green card with a tall cage of iron bars half draped with a green cloth and two gold stars'
    st = 'The blue card is won: full bright colours. The green card is not won yet: faded and dim, but still plain to read.' if won else 'Neither is won yet: both are faded and dim, but still plain to read.'
    stake = f' 2. In the see-through band across the sky, at its right end under the words "At stake", the bronze blade is replaced by one small upright card, as tall as the band allows: {BOX}, bright.' if n == 2 else ''
    P[f'f-mid-{n}'] = (f'''Edit the first attached picture, a finished full game screen, 16:9: a quest being played in a fantasy mercenary company management game. Change only {"two spots" if stake else "one spot"}; everything else stays exactly as it is, pixel for pixel.

{"1. " if stake else ""}In the strip along the bottom, at its right, between the gold coin "184" and the round "Win" gauge, the three small square slots (a blade, a pouch, a faded thing) are gone. In their place stand exactly two small upright loot cards side by side, as tall as the strip allows: {cards}. Each is {A}. {st}{stake}

The second attached picture shows this very corner with such cards on a later picture: match their size, place and look. The third attached picture is the plan of the two cards: take their pictures and colours from it. The word "Loot", the coin with "184", the gauge and the merc cards stay as they are.{END}''', [D + f'screens/midquest-{f}.jpg', 'raw/refs/find-corner.png', 'raw/refs/sheet3-woods.png' if n == 7 else 'raw/refs/sheet2-crypt.png'])
for n, f, g, c in ((1, '1-merc-company', '690', BOX), (2, '2-thrall-company', '610', 'a purple card with a closed chest of purple lacquer with silver mounts and claw feet and four gold stars')):
    P[f'f-week-{n}'] = (f'''Edit the first attached picture, a finished full game screen, 16:9: the end of a week in a fantasy mercenary company management game. Change only one spot; everything else stays exactly as it is, pixel for pixel.

In the quest's panel at the top right, right beside the gold "{g}", the small treasure chest is replaced by one small upright loot card, clearly larger than the old chest, as tall as the free space there allows without covering anything: {c}. It is {A}. The second attached picture is the plan of the card: take its picture, colour and stars from it.{END}''', [D + f'screens/week-{f}.jpg', f'raw/refs/sheet3-week{n}.png'])
if __name__ == '__main__':
    with open('jobs3.txt', 'w') as J:
        for i, (t, r) in P.items(): open(f'prompts/{i}.txt', 'w').write(t); J.write(' '.join([i, *r]) + '\n'); [open(x).close() for x in r]
