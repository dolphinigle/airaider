"""Round 4: every decoration has something that the game can make burn, glow, fall or run (point 3775).  python3 glow.py -> prompts/glow.txt ; SIZE="Square 1:1, 1024x1024" ./draw.sh glow ; python3 cut9.py glow"""
import styles
L = [('Flame knight', 'smithy-t2', 'Smithing', "A knight's suit of polished steel armor with gold edges and a deep red cape, on a wooden stand, a bright blue flame burning inside its open helmet."),
     ('Copper tea urn', 'kitchen-t2-below', 'Cooking', 'A big polished copper tea urn with a curved spout, on a carved wooden cabinet full of small colorful jars, glowing coals under the urn.'),
     ('Star globe', 'library-t3', 'Lore', 'A big globe of dark blue glass with golden stars shining inside it, in brass rings on a tall carved walnut stand.'),
     ('Rose arch', 'farm-t2', 'Nature', 'A tall white wooden trellis in a planter box, covered in climbing pink and red roses, with three small lit lanterns hanging among them.'),
     ('Lion candle tree', 'guild-hall-t4', 'Leadership', 'A tall golden candle tree with nine lit candles, rising from the back of a white marble lion that lies on a dark blue plinth.'),
     ('Stained-glass lantern', '', '', 'A tall standing lantern of black iron with panes of red, amber and blue stained glass, a flame inside.'),
     ('Cherry tree', '', '', 'A small cherry tree with a round crown full of pink blossom, in a big blue and white painted pot.'),
     ('Marble fountain', '', '', 'A tall white marble fountain of three round bowls, clear blue water running down from bowl to bowl.'),
     ('Crystal cluster', '', '', 'A cluster of tall violet and pink crystals, shining from inside, held by silver vines on a dark stone foot.')]
if __name__ == '__main__':
    open('prompts/glow.txt', 'w').write("Nine decorations for the rooms of a fantasy game's fort, on one sheet. Square, 1024 x 1024 pixels: three rows of three, each alone in the middle of its own cell with clear empty space around it, none touching another.\n\n"+'\n'.join(f'{i+1}. {r[3]}' for i, r in enumerate(L))+"\n\nEach is beautiful and well made, something people would love to have in their own room. Each is seen straight on, whole, resting on its own base, taller than it is wide, all the same height: about four fifths of its cell.\n\nStyle: "+styles.S['a'][1]+'\n\nNothing hangs in the air around them: no sparks, smoke, steam, loose petals or halos of light. No shadows on the ground. No people. No text, letters or numbers. The background is fully transparent.\n')
