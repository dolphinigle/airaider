"""E-0791: the ten treasures left and right of "Quest Complete" (the designer, 1 January 2027: "like 10 variations so its not boring"). 1 is the chest (complete-2), 2 the sack (sack-1).
Writes prompts/hoard-a, -b (four each: cut/hoard-3..10) and prompts/hoard-c (eight loose things they throw: cut/loot-1..8)."""
import pathlib
BIG = ['a low iron-bound strongbox with its lid up, stacked full of shining gold bars', 'a big round painted clay urn, overflowing with silver coins and strings of pearls',
 'a small wooden wheelbarrow seen from the side, heaped high with gold coins, goblets and a shield', 'an open jewellery casket of dark carved wood, necklaces, rings and a tiara spilling over its edge',
 'an old wooden barrel full of captured weapons standing upright: jewelled swords, an axe, a mace, a spear', 'a huge dented steel helmet turned upside down and heaped full of cut gems, red, green and blue',
 'a squat golden idol of a grinning toad with ruby eyes, sitting on a heap of gold coins', 'a giant open clam shell holding one huge pearl, with small pearls and gold coins round it']
SMALL = ['a gold bar', 'a silver coin', 'a big white pearl', 'a gold ring with a blue stone', 'a pearl necklace, looped', 'a small jewelled dagger', 'a blue cut sapphire', 'a small golden statue of a toad']
HEAD = '''A sheet of {n} separate paper cut-outs for a finished medieval fantasy mercenary company game, in the same colour woodcut art as the treasure chest and loot sack of the attached pictures: bold carved dark brown outlines, flat ochre, brick red, muted blue, green and cream.

{who}

{rows}, in that order, evenly spaced, {size}, with wide empty space between them: no piece touches another or the edge. Each piece is whole and cut out of paper closely along its outline with a thin cream paper border. Everything outside the borders is one flat, even, pure magenta, #FF00FF, edge to edge, also in every gap that shows through a piece: no glow, no shadow, no paper texture on it. Nothing in the pieces is pink or purple. No people, no words.
'''
for key, part, rows, size in (('a', BIG[:4], 'Two rows of two', 'each about 480 pixels wide and nearly as high'), ('b', BIG[4:], 'Two rows of two', 'each about 480 pixels wide and nearly as high'), ('c', SMALL, 'Two rows of four', 'each about 200 pixels across')):
    pathlib.Path(f'prompts/hoard-{key}.txt').write_text(HEAD.format(n={4: 'four', 8: 'eight'}[len(part)], rows=rows, size=size, who='\n'.join(f'{i}. {w[0].upper() + w[1:]}.' for i, w in enumerate(part, 1))))
