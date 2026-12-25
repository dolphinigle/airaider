"""Round 11: the thrall's torn paper with burn marks (six edges, white paper so that the page can tint it; transparent), and five sets of drawn symbols for merc, thrall and captive (transparent). Writes prompts/tp-*.txt, sy-*.txt and jobs8.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
T = 'A cut-out for a game artist, seen straight from the front, evenly lit, 16:9 landscape: one big sheet of heavy plain white paper that fills the left half of the picture from the very top to the very bottom. The attached picture shows only the layout: the black part is the paper, the white part is empty. '
Z = ' The paper itself is clean, plain, almost pure white, with the faintest grain; only the torn edge and the burn marks have colour. The right half of the picture is empty.\n\nNo shadow, no writing, no other object.\n\nBackground: fully transparent.'
P = {
'tp-1': 'Its right side is torn by hand from top to bottom, a rough irregular line with large bays and capes and a thin lip of torn fibres, and the torn edge is scorched: a narrow charred black rim that fades through dark brown to amber into the white paper.',
'tp-2': 'Its right side is torn into five long uneven tongues that point to the right, each with a rough fibrous edge, the tips burnt black and curling, with brown scorching behind them.',
'tp-3': 'Its right side is torn in a steep, jagged line, and three round holes are burnt through the paper close to the edge, each with a charred black rim and a brown halo; the torn edge is singed here and there, not everywhere.',
'tp-4': 'Its right side is ragged, eaten back by fire in deep round bays between rough torn points, with a crisp thin black rim, and a warm brown scorch behind it, a few hair-thin cracks running into the paper.',
'tp-5': 'Its right side is torn in long slanting rips, two strips almost torn off and hanging by a corner, their fibrous edges lightly singed brown, black only at the tips.',
'tp-6': 'Its right side is torn into many small irregular teeth and a few big ones, the whole edge toasted dark brown with small black burns, and some brown scorch spots of different sizes scattered near the edge.',
}
# after the first look: tears that keep near one line, so that they need no squeezing
C = 'Its right side is torn by hand from top to bottom and stays close to one straight line all the way down, wandering only a little left and right in slow, soft bays, with a thin lip of torn white fibres; '
P |= {'tp-7': C + 'the edge is lightly singed amber and brown, with three separate places burnt black.', 'tp-8': C + 'a narrow charred black rim runs along all of it, fading softly through brown into the white paper, with a few brown scorch spots behind it.', 'tp-9': C + 'two shallow round bites are burnt out of the edge, each with a black rim and a wide warm brown halo; between them the paper is only torn.'}
S = 'Three symbols for a dark, serious fantasy game, side by side in one row with wide empty space between them, equally large, all in one style. They stand beside a character\'s level number and tell at a glance what a person is: a hired mercenary, a thrall, a captive. Each must be read at once even when it is only as large as a thumbnail: one bold simple shape, a strong outline, few details, big contrast. The attached picture is a finished screen of the game; match its painted finish. '
SZ = '\n\nExactly three symbols, nothing else: no words, no letters, no numbers, no ground, no shadow below them.\n\nBackground: fully transparent.'
Y = {
'sy-1': 'Each is a round, thick medal of cast metal with a raised rim. Left, bright gold: two crossed swords in high relief. Middle, black iron: a heavy open neck collar with a short thick chain hanging from it. Right, pale worn steel: a pair of wrist shackles joined by a short chain.',
'sy-2': 'Each is a single painted object without any frame. Left: two crossed steel swords with golden hilts over a small round red shield. Middle: a massive black iron neck collar, closed, seen from the front, with one thick ring and a chain link in front. Right: a small iron cage with a domed top, its door shut.',
'sy-3': 'Each is a thick wax seal with an uneven poured edge and a deep pressed picture. Left, deep red wax: crossed swords. Middle, black wax: a heavy neck collar with a ring. Right, grey-blue wax: two hands bound at the wrists with rope.',
'sy-4': 'Each is a small heater shield with a thick metal border. Left, a crimson field with a golden border: two crossed golden swords. Middle, a dark violet field with a black iron border: one thick iron chain running across it from corner to corner. Right, a plain weathered wood field with a rope border: a big iron padlock.',
'sy-5': 'Each is a single painted hand and forearm, cut off below the elbow, upright. Left: a fist in a steel gauntlet holding a sword upright. Middle: a bare fist with a broad black iron band round the wrist, one thick broken-off chain link hanging from it. Right: two bare hands bound together at the wrists with thick rope.',
}
J = []
for k, p in P.items(): open(f'prompts/{k}.txt', 'w').write(T + p + Z); J.append(f'{k} raw/pics/st-edge.png\n')
for k, p in Y.items(): open(f'prompts/{k}.txt', 'w').write(S + p + SZ); J.append(f'{k} raw/pics/m3-b.png\n')
open('jobs8.txt', 'w').writelines(J)
