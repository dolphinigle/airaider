"""Six rooms in five other ways of drawing (D-1103: the rooms drawn "richly detailed" look ugly in the fort; it must look good zoomed out and in).
  python3 styles.py [room ...] -> prompts/st/<style>-<room>.txt and the calls still to draw. Concept lines, people and last lines are E-0648's own; only the style, the amount of things and a leading colour change."""
import os, sys, glob, shutil; H = os.path.dirname(os.path.abspath(__file__)); E = glob.glob(H + '/../E-0664-*')[0]
ROOMS = {'smithy': 'glowing orange against slate blue shadows', 'gate': 'fresh leaf green and pale wood', 'cookhouse': 'warm cream and tomato red', 'farm': 'fresh greens under open light', 'mage-s-study': 'deep blue and violet', 'brewhouse-below': 'apple red against cool teal shadows'}
FEW = 'A few big things tell what the place is; the wall behind them is plain and quiet, and darker than what stands in front of it. Everything reads at a glance, even as a very small picture.'
STYLES = {
 'bold': ('Big and bold', FEW + ' Shapes are exaggerated: oversized, chunky, simple and a little funny.', 'Style: bold Japanese mobile RPG anime art. Thick clean outlines, large flat areas of strong colour, two-tone hard cel shadows, hardly any texture.'),
 'woodcut': ('Colour woodcut', FEW, 'Style: colour woodcut. Bold carved dark brown lines, shadows cut as a few short strokes, and four or five flat matte inks printed under the lines, with strong light and dark.'),
 'gouache': ('Picture book', FEW + ' Shapes are simple and rounded.', 'Style: gouache painting for a picture book. Soft matte brush strokes, no outlines, a few clear colours, large calm areas of light and shadow.'),
 'chunky': ('Hand-painted and chunky', FEW + ' Shapes are exaggerated: thick warped timbers, oversized tools, bent and handmade.', 'Style: hand-painted fantasy game art. Broad visible brush strokes, bright painted edges, strong warm light against cool blue shadows.'),
 'film': ('Animated film', FEW, 'Style: background painting of a hand-drawn animated film. Clean soft shapes, calm flat walls, thin coloured lines, gentle glowing light, detail only around the main thing.')}
WALL = {'smithy': 'The walls are sooty and dark slate blue.', 'gate': 'The log walls are dark grey green.', 'cookhouse': 'The walls are smoky and deep wine red.', 'farm': 'The wood of the lean-to is weathered silver grey.', 'mage-s-study': 'The walls are deep indigo.', 'brewhouse-below': 'The earth walls are dark teal.'}   # away from the facade's honey brown, asked for in the prompt (the designer: "instead of you darkening them manually")
STYLES['woodcut'] = ('Colour woodcut', FEW, 'Style: a colour woodcut print, cut by hand in wood and printed on paper. Bold carved dark lines that swell and thin, shadows cut as rows of short strokes, and four or five flat matte inks with a little paper grain, strong light and dark.')
RICH = ('Rich detail (now)', 'Make it richly detailed and full of things that belong there; the things named are only a few of them.', 'Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.')
ALL = {'rich': RICH, **STYLES}
def wide(s, r):   # round 2 of the trial: 3:6, bigger people, the wall's own colour
    P = open(f'{E}/prompts/{r}.txt').read().strip().split('\n\n'); i = next(k for k, p in enumerate(P) if p.startswith('Make it richly')); j = next(k for k, p in enumerate(P) if p.startswith('Style:')); _, few, st = ALL[s]
    assert '3072 × 2048 pixels (3:2)' in P[0] and P[-1].startswith('Bright, vibrant and clearly lit. '); P[0] = P[0].replace('3072 × 2048 pixels (3:2)', 'a very wide picture, twice as wide as it is tall (2:1)')
    P[i] = f'{WALL[r]} {few}' + ('' if s == 'rich' else f' Its leading colours are {ROOMS[r]}.'); P[j] = st + '\nLight and colours match the scene\'s mood.\nNo text, letters or numbers anywhere.'
    P[-1] = P[-1].replace('Bright, vibrant and clearly lit. ', 'Colours are vibrant; the things in the place are clearly lit. '); return '\n\n'.join(P) + '\n'
def text(s, r):
    P = open(f'{E}/prompts/{r}.txt').read().strip().split('\n\n'); i = next(k for k, p in enumerate(P) if p.startswith('Make it richly')); j = next(k for k, p in enumerate(P) if p.startswith('Style:')); _, few, st = STYLES[s]
    P[i] = few + f' Its leading colours are {ROOMS[r]}.'; P[j] = st + '\nLight and colours match the scene\'s mood.\nNo text, letters or numbers anywhere.'; return '\n\n'.join(P) + '\n'
if __name__ == '__main__':
    os.makedirs(H + '/prompts/st', exist_ok=True); os.makedirs(H + '/raw/pics/st', exist_ok=True); os.makedirs(H + '/raw/plan/st', exist_ok=True)
    if sys.argv[1:2] == ['wide']:
        [os.makedirs(f'{H}/{d}/wide', exist_ok=True) for d in ('prompts', 'raw/pics')]
        for s in ALL:
            for r in ROOMS: open(f'{H}/prompts/wide/{s}-{r}.txt', 'w').write(wide(s, r)); os.path.exists(f'{H}/raw/pics/wide/{s}-{r}.png') or print(f'wide/{s}-{r}', f'raw/plan/wide/{r}.png')
        sys.exit()
    for r in sys.argv[1:] or ROOMS:
        shutil.copy(f'{E}/raw/mercs/{r}.png', f'{H}/raw/plan/st/{r}.png')
        for s in STYLES:
            open(f'{H}/prompts/st/{s}-{r}.txt', 'w').write(text(s, r))
            if not os.path.exists(f'{H}/raw/pics/st/{s}-{r}.png'): print(f'st/{s}-{r}', f'raw/plan/st/{r}.png')
