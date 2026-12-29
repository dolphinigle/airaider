"""Round 1: the same four decorations in five art styles, one sheet a style.  python3 styles.py -> prompts/style-<k>.txt ; then ./draw.sh style-a ..."""
import os; H = os.path.dirname(os.path.abspath(__file__))
THINGS = ['A golden frying pan, standing upright on a marble pedestal.', 'The skull of a huge horned monster on a dark wooden stand.', 'A man-eating plant with one big red toothed flower in a painted clay pot.', 'An open giant clam with a glowing pearl, on a stand of pink coral.']   # Frying Pan, The nightmare, Weeding Day, Sea Legs
S = {
 'a': ('Like the people', 'Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Vibrant colors.'),
 'b': ('Like the rooms', 'Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Richly detailed. Vibrant colors.'),
 'c': ('Big and simple', 'Chunky toy-like cartoon art: big rounded simple shapes, few details, very thick dark outlines, two or three strong colors on each thing, one hard-edged shadow and one highlight.'),
 'd': ('Painted', 'Hand-painted fantasy art: no outlines, visible brushstrokes, forms shaped by warm light and deep soft shadow. Rich colors.'),
 'e': ('Figurine', 'Each thing is a glazed porcelain figurine: smooth shiny enamel in bright colors, thin gold trim along the edges, soft reflections, no drawn outlines.'),
}
if __name__ == '__main__':
    for k, (n, s) in S.items():
        open(f'{H}/prompts/style-{k}.txt', 'w').write("Four decorations for the rooms of a fantasy game's fort, on one sheet. Landscape, 1536 x 1024 pixels: all four side by side in one row, each alone in the middle of its own quarter of the width with clear empty space around it, none touching another.\n\n"
          + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(THINGS)) + f'\n\nEach is seen straight on, whole, resting on its own base, all the same height: about two thirds of the picture.\n\nStyle: {s}\n\nNo shadows on the ground. No people. No text, letters or numbers. The background is fully transparent.\n')
