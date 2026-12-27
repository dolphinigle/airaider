"""Round 2: the sprite style, with stand-outs.  python3 focus.py -> prompts/<option>-t<tier>-l.txt and prompts/deco.txt
Each room names three things that stand out, the main one first (written from its concept in E-0648 rooms.txt); the options differ only in how the stand-outs are staged."""
import os, words as T; H = os.path.dirname(os.path.abspath(__file__))
OUT = {1: {   # room: the space in a few words, then its three stand-outs
 'Kitchen': ('A plank cook-room', 'a great black pot over an open fire on flat stones', 'fat strings of onions', 'a stout chopping block'),
 'Mage Tower': ('A cramped plank study with one small window', 'a great glass jar of glowing blue mana', 'a crooked desk heaped with notes', 'a chalk circle on the floor'),
 'Smithy': ('A small plank forge room', 'a round clay forge full of glowing coals', 'a big pair of bellows', 'an open hatch in the wall'),
 'Gate': ('A short passage of upright logs', 'a plank gate standing open onto the road', 'a loaded handcart', 'a rack of rough spears'),
 'Brewery': ('A cool earth cellar', 'a big wooden fruit press', 'baskets heaped with apples', 'rows of clay jugs on shelves cut from the soil'),
 'Torture Chamber': ('A dirt cellar', 'a heavy cage of tied logs', 'a smoking fire pit with irons in it', 'a ladder going up')},
 4: {
 'Kitchen': ('A grand white brick kitchen', 'a great fireplace with a whole ox turning in it', 'a tower of sweets on a long hardwood table', 'a wall of copper pans'),
 'Mage Tower': ('A many-sided white brick sanctum with high windows', 'a tall floating crystal, glowing, over a round red carpet', 'a chained spellbook on a stand', 'fire and frost in glass jars'),
 'Smithy': ('A grand white brick foundry', "a great forge of magic fire carved like a lion's open mouth", 'a geared machine', 'a finished suit of armor'),
 'Gate': ('A white brick gate hall on a red carpet', 'tall carved hardwood doors standing open onto the road', 'captured shields on the wall', 'a stand of ceremonial spears'),
 'Brewery': ('A round white brick cellar hall', 'a giant hardwood cask with a carved front', 'a hardwood tasting bar', 'shelves of crystal bottles'),
 'Torture Chamber': ('A white brick chamber with a red carpet', 'a tall iron coffin standing open', 'a copper coil spitting sparks', 'a table of blades on red cloth')}}
OPT = {   # name on the page, the staging
 'centre': ('One big thing in the middle', "Each room is built round its first stand-out. It is huge, about two thirds as tall as the room and a third of its width, standing on the floor in the very middle. The other two are smaller, off to its sides. The rest is small detail along the walls."),
 'side': ('One big thing to one side', "Each room is built round its first stand-out. It is huge, about two thirds as tall as the room and more than a third of its width, standing well to one side, on the left in some rooms and on the right in others. The other two are smaller, on the opposite side and farther back. The rest is small detail along the walls."),
 'three': ('Three big things', "In each room all three stand-outs are big, about half as tall as the room, spread across it at different depths, with quiet stretches of wall between them. The rest is small detail along the walls."),
 'light': ('Focus by light and colour', "In each room the three stand-outs are the brightest, most colourful and sharpest things, placed wherever they look best. The rest is just as detailed, in calmer, deeper and closer tones, so that the stand-outs leap forward.")}
def text(o, t, h='l'):
    R = [f'- {w}, {T.room(b, t, i > 3)[0]}: {OUT[t][b][0]}. Stand-outs: {"; ".join(OUT[t][b][1:])}.' for i, (w, b) in enumerate(zip(T.WHERE, T.FORT[h]))]; P = T.text('sprite', t, h).split('\n\n'); i = next(k for k, p in enumerate(P) if p.startswith('- Top left')); P[i] = '\n'.join(R); P.insert(i+1, OPT[o][1]); return '\n\n'.join(P)
DECO = ['a golden trophy cup on a stone pedestal', 'a dragon skull on a wooden stand', 'a marble bust of a hero on a pedestal', 'a palm in a painted pot', 'a suit of black knight armour on a stand', 'a stuffed bear standing upright', 'a tall iron candelabra with lit candles', 'a brass songbird cage on a stand']
if __name__ == '__main__':
    for o in OPT:
        for t in (1, 4): open(f'{H}/prompts/{o}-t{t}-l.txt', 'w').write(text(o, t))
    open(H + '/prompts/deco.txt', 'w').write('Eight decorations for the rooms of a fantasy game\'s fort, on one sheet. Landscape, 1536 × 1024 pixels: four in a row, two rows, each alone in the middle of its own cell with wide empty space around it, none touching another.\n\n' + '\n'.join(f'{i+1}. {d[0].upper()+d[1:]}.' for i, d in enumerate(DECO)) + '\n\nEach is seen straight on, whole, standing upright on its own base, all about the same height.\n\nStyle: ' + T.STYLES['sprite'][2].replace(' Richly detailed.', '') + '\n\nNo shadows on the ground. No people. No text, letters or numbers. The background is fully transparent.\n')
    print(text('centre', 1))
