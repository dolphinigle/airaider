# The prompt of one 2x2 relic sheet. Usage: sheets4.py <id> "Name|look" x4, writes prompts/<id>.txt
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
P = '''Four separate fantasy game items on a fully transparent background, in a grid of two columns and two rows, one item in the middle of each quarter of the square. Every item is whole, fills about four fifths of its quarter, and has empty space all around it; no item touches another or the picture edge.

Style: hand-painted item art for a finished fantasy role-playing game, the same rich painterly finish as the relic in the attached picture: crisp clean silhouette with a thin dark outline, warm light from the upper left, believable materials, worn and used, real detail that still reads when the item is small. Only the painting style comes from the attached picture, none of its things.

The items:
{L}

Each item is alone: no floor, no shadow on the ground, no glow, no hands, no people holding it. No lines between the items, no frames, no words, letters or numbers anywhere.'''
def text(items): return P.format(L='\n'.join(f'- {p}: {n}, {d}.' for p, (n, d) in zip(('Top left', 'Top right', 'Bottom left', 'Bottom right'), items)))
if __name__ == '__main__': open(f'{H}/prompts/{sys.argv[1]}.txt', 'w').write(text([a.split('|') for a in sys.argv[2:6]]))
