# E-0607 (pt 1920): the figures in the approved sprite style. Each prompt is its earlier version with the two approved Shaded Mini F
# sheets attached (E-0586 03F, the elf woman, and 04F, the Nordic smith; copied to raw/ref-03F.png, raw/ref-04F.png) as the style of
# every figure. Q3 -> Q8 (curio), Q5 -> Q9 (melee), Q6 -> Q10 (ranged), Q7 -> Q11 (magic).
import os
here = os.path.dirname(os.path.abspath(__file__))
REF = ("The two attached pictures are character sprite sheets from this game. They set only how every figure in the painting is drawn: "
       "chunky miniature proportions about three heads tall with big heads, short sturdy limbs and oversized hands and feet; one thick, even, "
       "near-black outline around every shape; flat cel colouring in a few hard tone steps with crisp highlight bands and no soft gradients; "
       "simple bold faces with clear eyes, heavy brows and small mouths. Draw every figure in the painting exactly in that sprite style, "
       "each painted into the street and lit by its light like the stones around it. Take only the drawing style from the sheets; "
       "the characters, outfits and poses are the ones described below.\n\n")
FIG = ("The figures on the stage: every figure drawn in the attached sheets' sprite style, all by the same hand: super-deformed anime "
       "miniatures, about three heads tall, chunky, big-headed, with broad compact torsos and oversized hands and feet; one thick, even, "
       "near-black outline; flat cel colouring in hard tone steps with crisp highlights. Grown adults in sprite form: adult faces with defined "
       "jaws and narrow adult eyes, adult shoulders, chests, defined waists and hips.")
for src, dst in (('Q3', 'Q8'), ('Q5', 'Q9'), ('Q6', 'Q10'), ('Q7', 'Q11')):
    s = open(f'{here}/prompts/{src}.txt').read()
    i = s.index('The figures on the stage:'); j = s.index('\n', i)
    keep = s[i:j].split('Every merc is a grown adult', 1)[1]  # the heights sentence
    s = s[:i] + FIG + ' Every merc is a grown adult' + keep + s[j:]
    s = s.replace('Characters: Expressive anime eyes, bold simple shapes in the hair and fur.\n', 'Characters: bold simple shapes in the hair and fur.\n')
    s = s.replace('Style: Richly detailed Japanese mobile RPG anime art.', 'Style of the scenery: Richly detailed Japanese mobile RPG anime art.')
    first_nl = s.index('\n\n') + 2
    s = s[:first_nl] + REF + s[first_nl:]
    open(f'{here}/prompts/{dst}.txt', 'w').write(s)
print('Q8-Q11 written')

# reader fixes (pt 1920 round): order, arcs, column, heights, broken sentence
import re
def fix(name, rep):
    p = f'{here}/prompts/{name}.txt'; s = open(p).read()
    for a, b in rep:
        assert a in s, (name, a); s = s.replace(a, b)
    open(p, 'w').write(s)
H = ("the orc stands about 0.27 of the frame's height, each woman about 0.24, the top of her head at his chin",
     "the orc is the tallest and broadest, each woman about nine tenths of his height")
LONG = ("a long-limbed adult figure", "an athletic adult figure")
fix('Q8', [H, LONG,
    ("Its top beam stands just above the orc's head; the barricade is and outlined by a faint, even pale-green shimmer.",
     "Its top beam stands just above the orc's head, and the barricade is outlined by a faint, even pale-green shimmer."),
    ("stepped out ahead of both, at about 47% of the width, her outstretched hand touching the barricade's left edge,",
     "stepped out ahead of both, her feet at about 51% of the width, her palm flat on the barricade's leftmost shield at 55%,"),
    ("golden light rays and glittering gold motes streaming from the charm;", "a soft round gold glow around the charm and glittering gold motes, her face lit beside it;"),
    ("a small plain gauge bar,", "a small plain smooth gauge bar with no marks,"),
    ("drawn face-on to the viewer like a wall across the road,", "standing flat to the picture plane like a fence seen from the side, across the road,")])
for q in ('Q9', 'Q10', 'Q11'):
    p = f'{here}/prompts/{q}.txt'; s = open(p).read()
    s = s.replace(H[0], H[1]).replace(LONG[0], LONG[1])
    s = s.replace("and everyone else waits in their guard stance.", "and everyone else stands still, weapons lowered, waiting their turn.")
    s = s.replace("at about 33% and 77% of the frame's width", "at about 30% and 80% of the frame's width")
    # bullets in left-to-right order: priestess, catfolk, orc
    lines = s.split('\n')
    i = next(k for k, l in enumerate(lines) if l.startswith('- the orc,'))
    orc, cat, pri = lines[i], lines[i + 1], lines[i + 2]
    assert cat.startswith('- the catfolk,') and pri.startswith('- the priestess,')
    if orc.endswith(';'): pass
    pri = pri.rstrip('.') + ';'; orc = orc.rstrip(';') + '.'
    lines[i:i + 3] = [pri, cat, orc]
    open(p, 'w').write('\n'.join(lines))
fix('Q9', [("one bright white-and-orange impact flash,", "one round bright white-and-orange impact flash at the skeleton's collarbone,"),
           ("its shield lying flat on the paving; the other two", "its shield lying flat on the paving; the other two"),
           ("the front skeleton's bar almost empty.", "the front skeleton's bar empty.")])
fix('Q10', [("a small sharp white-and-blue flash,", "a small round white-and-blue flash,"),
            ("his heavy two-handed axe held at rest across his body, head down at his hip.", "his heavy two-handed axe held at rest, its blade down at his hip, a little shorter than the arrow's path above him."),
            ("running straight from her bow, above the orc's head, to the hit;", "rising from her bow in a shallow arc high over the orc's head and dropping onto the skull;")])
fix('Q11', [("his heavy two-handed axe held at rest across his body, head down at his hip.", "his heavy two-handed axe held at rest, its blade down at his hip."),
            ("a plain ring of soft gold light glows on the paving round her feet;", "a plain smooth unmarked ring of soft gold light glows on the paving round her feet;"),
            ("her other hand held open toward the right,", "her other hand held open forward at chest height,"),
            ("the column of light is the only thing meeting a skeleton.", "the gold burst is the only thing meeting a skeleton."),
            ("the golden column and its burst, gold sparks and green flecks at the target;", "the round gold burst and its ring of sparks, green flecks at the target;"),
            ("a column of golden holy light slams straight down from the sky onto the shield-bearer, as wide as the skeleton, bright white at its core and gold at its edges, ending in a round burst of gold light and dust on the paving at its feet, small gold sparks and green flecks of its grave-fire flying out sideways; the light is the same gold as her charm.", "a round burst of golden holy light blooms around the shield-bearer, the second skeleton at about 70% of the width, rising from the paving up past its shoulders, bright white at its heart and gold at its rim, its sparks scattering outward in a ring, small green flecks of its grave-fire among them; the light is the same gold as her charm, and nothing runs between her and it.")])
print('reader fixes applied')
fix('Q8', [("one thick beam resting flat on their tops like a lintel;", "one thick beam resting flat on their tops like a lintel, the posts' tops hidden under it;")])
print('Q8 lintel fix')
