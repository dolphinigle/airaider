"""treasures.py: two treasures of its own for each place at Quest Complete (D-1103 point 4451). Trial: six places; writes E-0791 prompts/own-a..c.txt (four pieces each)."""
import glob, pathlib
T = [('crypt', 'a stone burial urn brimming with old gold coins, a skull resting on top of them', "a dead king's golden crown and jewelled sword lying on a folded dark red shroud"),
     ('pirate-cove', 'a rum barrel with its top knocked in, full of gold coins and strings of pearls, a green parrot sitting on the rim', "a ship's golden mermaid figurehead leaning on two fat sacks of coins"),
     ('frozen-fjord', 'a fishing net hauled up full of pearls, red coral and golden cups', 'a block of clear pale blue ice with a golden crown and coins frozen inside it'),
     ('robbers-woods', 'a stolen iron strongbox hacked open, the axe still stuck in its lid, silver coins pouring out', 'a hollow mossy tree stump stuffed with stolen purses, necklaces and silver candlesticks'),
     ('artificers-tower', 'a brass clockwork owl with ruby eyes sitting on a heap of golden cogs', 'a small brass cabinet with its drawers pulled out, full of gems, gold cogs and coins'),
     ('empty-abbey', 'a golden shrine box shaped like a little church, white frost on its roof', 'a big silver church bell standing upside down, filled with gold coins and candle ends')]
if __name__ == '__main__':
    src = open(glob.glob('/mnt/work/airaider/4/experiments/E-0791*/treasures.py')[0]).read(); head = src[src.index("HEAD = '''") + 10:src.index("'''\nfor key")].replace('as the treasure chest and loot sack of the attached pictures', 'as the treasures in the attached picture, but these are other treasures')
    out = pathlib.Path(glob.glob('/mnt/work/airaider/4/experiments/E-0791*')[0]) / 'prompts'
    for i, key in enumerate('abc'):
        four = [w for p in T[2 * i:2 * i + 2] for w in p[1:]]
        text = head.format(n='four', rows='Two rows of two', size='each about 480 pixels wide and nearly as high', who='\n'.join(f'{n}. {w[0].upper() + w[1:]}.' for n, w in enumerate(four, 1)))
        for d in (out, pathlib.Path(glob.glob('/mnt/work/airaider/4/experiments/E-0800*')[0]) / 'prompts'): (d / f'own-{key}.txt').write_text(text)
