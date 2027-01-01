"""E-0791: the cut-outs of each accepted title drawn apart, so that they can move. Writes prompts/pieces-<id>.txt; the accepted picture is attached."""
import pathlib
M = dict(
 failed=['upper left: the broken cart with its wheel off and the split shield leaning on it', 'upper right: the tired mercenaries walking home in a row, as one group', 'lower left: the bare thorny branch of the left half', 'lower right: the bare thorny branch of the right half'],
 moon=['upper left: the big round red moon with the stern face', 'upper middle: one flying bat with its wings spread up', 'upper right: the same bat with its wings beaten down', 'lower left: the howling wolf of the left end with its grass', 'lower right: the howling wolf of the right end with its grass'],
 fog=['upper left: the wailing ghost, whole, without the fog round it', 'upper right: the bare gnarled tree', 'lower left: the bent traveller with the lantern', 'lower middle: one long low curl of fog, rolling to the left', 'lower right: another low curl of fog of a different shape, rolling to the right'],
 complete=['upper left: the big round smiling sun with all its rays, whole and round', 'upper right: the open treasure chest full of coins', 'lower left: the cheering mercenaries with their raised cups, and the dog, as one group', 'lower middle: the trumpeter blowing a long trumpet with a pennant', 'lower right: one single thrown hat and, apart from it, a few coins in the air'])
for key, parts in M.items():
    pathlib.Path(f'prompts/pieces-{key}.txt').write_text(f'''The attached picture shows a game screen with a title made of colour woodcuts cut out of paper. Draw a sheet with its cut-outs alone, each as a separate piece for an animation, as they look there:

''' + '\n'.join(f'{i}. {p}.' for i, p in enumerate(parts, 1)) + '''

Every piece is whole, also where the strip with the words hides a part of it in the picture, about 400 to 600 pixels large, seen straight and level. Wide empty space lies round each; nothing touches another piece or the edge of the sheet.

The same hand, colours and inks as in the attached picture: a late 15th century book woodcut, bold carved dark brown outlines, short straight parallel cuts for shade on one side only, a few flat matte inks. Each is cut out closely along its own outline with a thin, even rim of cream paper. No strip, no words, no ground, no shadow, no gradients, no shine.

Background: fully transparent. 1536x1024.
''')
