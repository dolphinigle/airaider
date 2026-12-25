"""Round 22 (the designer: "the separator is ugly", "next separator"): separators drawn in the same black woodcut ink as the paper's drawing, by kind: a band and a fine line with small ornaments. Writes prompts/sl-*.txt and jobs15.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
A = 'One upright ornamental border, 9:16 portrait, seen flat, printed like a fine old woodcut in one ink, pure black on pure white: no grey, no shading, no colour. It stands in the middle of the sheet, perfectly straight, runs off the top edge and off the bottom edge so that neither end is seen, and keeps the same width all the way. '
B = {'band': 'It is a slim band, about a tenth of the sheet wide, open and airy, with a thin straight line along each side. The same pattern repeats evenly from top to bottom. Between the two lines: ',
     'fine': 'It is mostly one thin straight line. At even distances, about five times over the height of the sheet, the line passes through a small ornament no wider than a twelfth of the sheet: '}
P = {'band-merc': 'laurel twigs, winding in a regular wave.', 'band-thrall': 'one chain of oval links, each hooked into the next, pulled straight.', 'band-captive': 'one twisted rope with a simple knot at even distances.',
     'fine-merc': 'a small laurel wreath with a short upright sword in it.', 'fine-thrall': 'three joined chain links.', 'fine-captive': 'a simple rope knot.'}
for k, p in P.items(): open(f'prompts/sl-{k}.txt', 'w').write(A + B[k.split('-')[0]] + p + '\n\nNothing else is on the sheet: no words, no letters, no figures. Background: pure white, opaque.')
open('jobs15.txt', 'w').writelines(f'sl-{k}\n' for k in P)
