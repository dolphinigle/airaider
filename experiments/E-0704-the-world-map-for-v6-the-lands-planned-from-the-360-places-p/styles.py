"""styles.py: the same whole map in two more finishes (round 8), from prompts/map-3.txt: only the opening words and the style part change; the plan is the only picture (art.md section 3: styles in words). Writes prompts/map-sprite.txt, prompts/map-event.txt."""
import json, re, sys
SRC, OUT = (sys.argv[1:3] if sys.argv[0].endswith('styles.py') and len(sys.argv) > 2 else ('map-3', ''))   # styles.py map-4 -2 -> prompts/map-sprite-2.txt, map-event-2.txt
b = open('prompts/' + SRC + '.txt').read(); S = json.load(open('../../v5/src/unitart/sprite-prompt.json'))['style']; I = json.load(open('../../v5/src/unitart/illustration-style.json'))
ST = dict(
 sprite=('as a miniature world in the art of the game\'s small figures', 'Style: ' + S['rendering'] + '\nShapes: Super-deformed miniatures: every building, creature and tree short, broad and chunky with its telling parts oversized.\nInk and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes.'),
 event=('as one painted fantasy landscape seen from high above', '\n'.join([I['rendering'], I['setting'], I['lighting']]) + '\nHour and weather: a clear late morning, soft cloud shadows on the land.'))
for k, (o, s) in ST.items():
    t = b.replace('as a colour woodcut', o, 1).replace('FIRST PICTURE: THE PLAN', 'THE ATTACHED PICTURE: THE PLAN').replace('one bold simple shape seen from the side, strong black outline, few flat colours, known by its outline alone', 'one bold simple shape seen from the side, known by its outline alone')
    t, n = re.subn(r'SECOND PICTURE: THE STYLE\n.*?\n\n', lambda m: 'THE STYLE\n' + s + '\n\n', t, flags=re.S); assert n == 1 and 'woodcut' not in t and 'SECOND' not in t
    open(f'prompts/map-{k}{OUT}.txt', 'w').write(t)
