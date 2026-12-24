# E-0650 round 5 (the cage with arms on its bars): three ways to show who is inside, each with the same four leans, then four star versions and the opening. Writes prompts/c5-*.txt and jobs5.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
PENS, CAGE = 'raw/refs/bg-pens.jpg', 'raw/pics/c1-cage.png'
G = "Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is the prison hall of the first attached picture, dark and calm behind.\n\n"
FIN = "The cages are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, in the finish of the second attached picture's middle cage and with its upright iron bars across the whole front."
FOUR = """Four prison cages stand side by side on the floor, evenly spaced, each whole, about three fifths of the picture tall, tall enough for a grown person to stand in. Each is plainly a cage at first glance, with thick upright bars across its whole front; its frame and roof are built in its own theme, from left to right:
1. a cook's cage: a frame of blackened kitchen iron, its roof a big round pot lid with a knob, ladles and pans hanging from its sides; green painted band.
2. a mage's cage: a frame of dark blue wood with silver stars, its roof a tall pointed wizard's hat shape, glowing blue runes along the bars.
3. a wolf people's cage: a frame of thick clawed logs, grey fur over the roof, a carved wolf's head on top; purple painted band.
4. an eastern cage: a frame of red lacquer, a curved tiled temple roof with small lanterns at its corners; amber gold tassels."""
NOB = "The shape is pure flat black with a crisp edge: no face, no eyes, no skin, no clothing detail, and nobody can tell a man from a woman or which people it is."
INS = {
 'k1-arms': "The inside of each cage is deep black darkness, and out of it come only two forearms and hands, black silhouettes with a thin rim of coloured light, a grown person's, gripping two bars at chest height, the fingers wrapped round the bars in front. Nothing else of the prisoner shows.",
 'k2-figure': "The back of each cage is filled with dim coloured light in the colour of its band, and against it stands a grown prisoner as a silhouette close behind the bars, head a little bowed, both arms raised to chest height, both hands gripping two bars, the fingers wrapped round them in front. " + NOB + " Each of the four holds the bars a little differently.",
 'k3-cloth': "A heavy worn cloth is thrown over each cage and covers its upper two thirds, so that the roof's shape stands out under its edge and the bars show only below; from under the cloth, in the dark behind the bars, one sees a grown prisoner's black silhouette from the chest down, and both arms reaching out between the bars, black too, the hands gripping them from outside. " + NOB,
}
T = {k: (G + FOUR + "\n\n" + v + "\n\n" + FIN, f'{PENS} {CAGE}') for k, v in INS.items()}
T['k-stars'] = (G + """One idea in four versions, from humble to legendary, stands side by side on the floor, evenly spaced, each whole: a mage's prison cage, plainly a cage at first glance, with thick upright bars across its whole front and a roof shaped like a tall pointed wizard's hat. From left to right they grow a little taller and much richer:
1. crooked grey wood and rusty bars, a patched cloth hat for a roof, one faint green charm on a string.
2. dark blue wood with silver stars, clean iron bars with glowing blue runes.
3. carved black wood with silver, a velvet hat roof with a crescent moon, bars of violet crystal light, small stones floating round it.
4. gold and night blue enamel with moving stars, a towering hat roof ringed by small planets, blazing amber gold runes on golden bars, floating a hand above the floor.
""" + "\n" + INS['k2-figure'].replace('its band', 'its runes') + "\n\n" + FIN, f'{PENS} {CAGE}')
T['k-opens'] = (G + """A moment of surprise: one prison cage stands in the middle of the floor, about three quarters of the picture tall, a frame of blackened iron with a hammer and anvil crest on its roof, thick upright bars across its front. Bright blue light has just flared up inside and swept the darkness away; the last black wisps of shadow fly off to the sides. Behind the bars, on the cage's floor, stands the grown man of the third attached picture, exactly his face, hair and clothes, whole from head to foot, in full colour, glaring, both hands gripping two bars. Broad blue rays and sparks burst out between the bars over the dark floor. """ + FIN.replace('The cages are', 'He and the cage are'), f'{PENS} {CAGE} raw/refs/who/radek.png')
J = []
for k, (t, r) in T.items(): open(f'{H}/prompts/c5-{k}.txt', 'w').write(t + "\n\nBackground: opaque, painted to every edge.\n"); J.append(f'c5-{k} {r}')
open(f'{H}/jobs5.txt', 'w').write('\n'.join(J) + '\n')
s = open(H + '/pack.py').read()
if 'c5-' not in s:
    s = s.replace("PIC = [(", "PIC = [('Captives: a cage, somebody at the bars (Cooking, Magic, Wolfkin, Eastern human)', [('c5-k1-arms', '1. Only the arms, out of the dark'), ('c5-k2-figure', '2. A dark figure holding the bars'), ('c5-k3-cloth', '3. Half under a cloth, arms through the bars'), ('c5-k-stars', 'Four star versions (Magic)'), ('c5-k-opens', 'It opens')]), (", 1).replace('in ("c3-", "c4-")', 'in ("c3-", "c4-", "c5-")')
    i = s.index("('Captives as silhouettes"); j = s.index("]), (", i) + 4; s = s[:i] + s[j:]
    open(H + '/pack.py', 'w').write(s)
