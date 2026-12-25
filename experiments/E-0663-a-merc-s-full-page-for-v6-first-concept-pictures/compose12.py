"""Round 18 (the designer: "put some kind of decorative border between the merc and the paper, the type of which depends on whether its merc/captive/thrall"): upright borders in the shields' materials (raw/pics/sy-4.png), three sets. Writes prompts/bd-*.txt and jobs12.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B = 'One upright decorative border strip for a fantasy game screen, 9:16 portrait, seen exactly from the front, painted in the style and the materials of the attached picture. The strip is a single perfectly straight vertical bar in the middle of the picture. It runs off the top edge and off the bottom edge of the picture, so that neither end is seen, and it has the same width all the way, about one tenth of the picture\'s width. The same pattern repeats evenly from top to bottom. '
E = ' Light falls from the upper left; crisp edges, rich painted detail that still reads when the strip is small.\n\nNothing else is in the picture: no shield, no figure, no words, no shadow on the ground.\n\nBackground: fully transparent.'
P = {
'merc-1': 'It is a gilded picture-frame moulding: polished warm gold with a rounded middle and a fine beaded line along both sides.',
'thrall-1': 'It is one heavy iron chain pulled tight and straight: big dark oval links, seen in turn from the front and from the side, each hooked into the next, with a dull cold shine.',
'captive-1': 'It is one thick twisted hemp rope pulled tight and straight: tan and brown strands, evenly twisted, a little frayed.',
'merc-2': 'It is a crimson lacquered band between two slim golden rails, with a small golden diamond stud set in the red at even distances.',
'thrall-2': 'It is a flat bar of dark forged iron with bevelled edges and a violet sheen, with a round iron rivet at even distances.',
'captive-2': 'It is a weathered wooden post, grey-brown with clear grain, wound with a few turns of rope at even distances.',
'merc-3': 'It is a carved golden ornament: laurel leaves winding in a flat, regular wave between two thin golden edges, dark red in the depths.',
'thrall-3': 'It is a dark iron bar with a thinner iron chain wound around it in an even spiral.',
'captive-3': 'It is a narrow weathered plank held by a broad flat iron nail head at even distances, with a thin rope running along both of its sides.',
}
for k, p in P.items(): open(f'prompts/bd-{k}.txt', 'w').write(B + p + E)
open('jobs12.txt', 'w').writelines(f'bd-{k} raw/pics/sy-4.png\n' for k in P)
