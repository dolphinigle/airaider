"""Round 15 (the designer: "theyre too narrow. should mimic merc in term of quantity"; "same with the captive, the main bubbles should be bigger"): few, huge marks. Tall sheets, black on white. Writes prompts/bg-*.txt and jobs11.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B = 'A flat scan of ink work for a game artist, seen straight from the front, 9:16 portrait, a tall sheet: crisp pure black on pure white, bold, beautiful and confident, made by a master of ink. '
E = '\n\nEverything drawn is solid black with a little dry grain, everything else is pure even white. No figure, no picture, no words. The attached picture shows only the material, black on white; do not copy its shapes.\n\nBackground: pure white, opaque.'
W = 'huge marks of a whip and nothing else, one below another over the whole height of the sheet, none touching another, white between them: each one a single very FAT, short, heavy lash across the whole width of the sheet, slightly curved, at a slant from the upper right to the lower left, as thick in the middle as a quarter of its own length, '
D = 'The left half of the sheet is solid black from the very top to the very bottom, without any gap. Its right side breaks into huge fat drops of thrown ink: '
P = {
'whip1': 'Four ' + W + 'with torn, ragged edges, the braid of the whip printed in it as white slanting nicks, tapering fast to a split tip at both ends, a few drops beside it.',
'whip2': 'Four ' + W + 'streaked lengthwise with white lines and dry at the edges, tapering fast to a sharp tip at both ends, small splashes thrown off at the lower left.',
'whip3': 'Five ' + W + 'cut hard and clean on its upper side and torn into splinters on its lower side, tapering fast to a sharp tip at both ends.',
'whip4': 'Four ' + W + 'made by two strands of the whip that hit side by side and run together in the middle, open again at both ends, ragged edges, a few drops.',
'drop1': D + 'six big round drops one above another over the whole height, each as wide as a quarter of the sheet, some still joined to the black by a thick neck, some free, and only a few small droplets between them.',
'drop2': D + 'five very big round blots of different sizes, the largest a third of the sheet wide, bulging out of the black like bubbles, with smooth round edges and two or three free round drops further out.',
'drop3': D + 'seven big round drops of clearly different sizes, thrown to the right, each with a short tail pointing back to the black, the largest as wide as a quarter of the sheet.',
'drop4': D + 'the edge swells into big smooth round bulges, large and small in turn, with four big free round drops floating just off it and a few small ones.',
'drop5': D + 'three huge round splashes, each a third of the sheet wide with short blunt fingers all round, half sunk in the black, and four big round drops between them.',
'drop6': D + 'eight big round drops in loose pairs, a large one beside a middling one, spread evenly over the whole height, some touching the black, some free.',
}
for k, p in P.items(): open(f'prompts/bg-{k}.txt', 'w').write(B + p + E)
open('jobs11.txt', 'w').writelines(f'bg-{k} raw/pics/{"wm-whip-d5" if "whip" in k else "sp-c-e6"}.png\n' for k in P)
