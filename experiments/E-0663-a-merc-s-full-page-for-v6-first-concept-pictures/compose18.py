"""Round 25 (the designer: "woodblock print is best yes"): the woodblock strip for each kind in all five unit rarities, thrall and captive further apart. Writes prompts/wb-*.txt and jobs18.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
A = 'A design sheet of five upright border strips for a fantasy game, 16:9, in the style of the attached sheet: bands printed from a carved woodblock, the ornament left in cream paper on a coloured ground, with thin ink lines along both sides, cut by the hand of an old master. All five strips have the same ornament: '
P = {'merc': 'a laurel vine with leaves and berries, winding up freely in a regular wave, like the first two strips of the attached sheet.',
     'thrall': 'one chain of big oval links, each hooked into the next, running straight up the middle, with small leaves in the gaps beside it. The links are large and plain, so that the chain is known at once.',
     'captive': 'two upright prison bars side by side with rivets, and a thick twisted rope tied across both in a big knot at even distances. The bars are straight and bare, so that a cage is known at once; there are no leaves and no chain.'}
L = '\n\nThe five strips stand side by side, far apart, all perfectly straight, upright, seen flat from the front and equally wide, each about a fifteenth of the sheet wide. Each runs off the top edge and off the bottom edge, so that no end is seen, and its pattern repeats evenly all the way. Their grounds, from left to right: warm grey, leaf green, clear blue, purple, amber gold. The amber one is the rarest: its thin lines and the finest details are real gold leaf. The colours are matte printing ink, a little uneven as in a hand print.\n\nNothing else is on the sheet: no words, no figures, no labels, no shadows. Background: fully transparent.'
for k, p in P.items(): open(f'prompts/wb-{k}.txt', 'w').write(A + p + L)
open('jobs18.txt', 'w').writelines(f'wb-{k} raw/pics/sp-d.png\n' for k in P)
