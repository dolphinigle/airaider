"""The style demo: one picture (wolfkin man, merc, two-handed heavy) in five amounts of detail. Only the style words differ. Writes prompts/st-*.txt and jobs-st.txt"""
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
PIC, PLANTS = 'A great wolf strides past a greatsword driven deep into the ground.', 'pine branches and thistles'
KIND = 'Laurel twigs are woven into the plants.'
STYLE = { # name: (what kind of drawing, how much detail)
'brush': ('a quick ink-brush drawing', 'Only a few long, loose brush strokes, thick and thin: the fewest that still show each thing. No fur, no texture.'),
'outline': ('a clean outline drawing', 'Smooth outlines of even thickness and only the main lines inside them. No fur, no texture.'),
'woodcut': ('a line drawing like a fine old woodcut', 'Clear confident lines, open and airy.'),
'engraving': ('a drawing like a fine old copper engraving', 'Rich in detail: the fur, the leaves and the steel are built up from many fine lines, with light and shade in fine hatching.'),
'ornament': ('an ornamental line drawing', 'Inside clean outlines the animal\'s body is filled with flowing curls, knots and leaves instead of fur.'),
}
def text(s): a, d = STYLE[s]; return f'A decoration for the background of a sheet of paper, 1:1 square, seen flat: {a}. {PIC} Around the edges grow {PLANTS}. {KIND}\n\nThe animal is very large and shown whole, toward the right of the sheet; its head is in the middle of its height, its face clear and easy to know. The things beside it are large and simple. The lowest tenth of the sheet holds only plants. The plants grow from there along the right edge, the bottom edge and up into the upper left corner, in long elegant curves; the drawing reaches all four edges.\n\n{d} Much of the sheet stays empty white, no large filled areas.\n\nThe drawing is printed with one ink, pure black, on pure white: no grey, no colour.\n\nNo words, no letters, no frame. Background: pure white, opaque.'
for s in STYLE: open(f'prompts/st-{s}.txt', 'w').write(text(s))
open('jobs-st.txt', 'w').writelines(f'st-{s}\n' for s in STYLE)
