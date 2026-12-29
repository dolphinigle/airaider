"""Round 2: things you would want in your room (point 3772), in the accepted style (like the people).  python3 round2.py -> prompts/room.txt, prompts/any.txt ; ./draw.sh room ; ./draw.sh any"""
import os, styles; H = os.path.dirname(os.path.abspath(__file__))
ROOM = [('Suit of armor', 'smithy-t2', 'Smithing', "A knight's suit of polished steel armor with gold edges and a deep red cape, on a wooden stand."),
        ('Spice cabinet', 'kitchen-t2-below', 'Cooking', 'A tall carved oak spice cabinet, its open shelves full of small jars in many colors, with bunches of herbs hanging on its sides.'),
        ('Great globe', 'library-t3', 'Lore', 'A big old globe in warm brown and sea blue, turning in brass rings on a tall carved walnut stand.'),
        ('Rose trellis', 'farm-t2', 'Nature', 'A tall white wooden trellis in a planter box, covered in climbing pink and red roses.'),
        ('Marble lion', 'guild-hall-t4', 'Leadership', 'A proud white marble lion sitting upright on a tall dark blue marble plinth with gold trim.')]
ANY = [('Lemon tree', 'A lemon tree with a round crown full of yellow lemons, in a big blue and white painted pot.'),
       ('Golden harp', 'A tall golden harp carved with leaves and flowers.'),
       ('Stained-glass lantern', 'A tall standing lantern of black iron with panes of red, amber and blue stained glass.'),
       ('Parrot cage', 'A tall round golden birdcage on a slim stand, with two bright blue and yellow parrots inside.'),
       ('Silk screen', 'A narrow folding screen of three panels in teal silk, embroidered with white cranes and pink blossoms, in a dark lacquered frame.')]
if __name__ == '__main__':
    for k, L in (('room', [r[3] for r in ROOM]), ('any', [r[1] for r in ANY])):
        open(f'{H}/prompts/{k}.txt', 'w').write("Five decorations for the rooms of a fantasy game's fort, on one sheet. Landscape, 2172 x 724 pixels: all five side by side in one row, each alone in the middle of its own fifth of the width with clear empty space around it, none touching another.\n\n"
          + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(L)) + "\n\nEach is beautiful and well made, something people would love to have in their own room. Each is seen straight on, whole, resting on its own base, taller than it is wide, all the same height: about four fifths of the picture.\n\nStyle: " + styles.S['a'][1] + '\n\nNo shadows on the ground. No people. No text, letters or numbers. The background is fully transparent.\n')
