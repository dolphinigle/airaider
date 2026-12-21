# E-0607 round 4 (pt 1925): the quest concepts in Shaded Mini G (pts 1923, 1924).
# Q8 -> Q12 (curio), Q9 -> Q13 (melee), Q10 -> Q14 (ranged), Q11 -> Q15 (magic). Changes:
# - the style: E-0608's G sheets (03G elf woman, 04G Nordic smith; raw/ref-03G.png, raw/ref-04G.png) attached in place of F's,
#   the figure line in G's words (2.5 heads, mature faces, sharp linework, hard cel, small glossy highlights);
# - the curio: no check pose; the priestess plays her magic attack (Q11's cast) at the barricade, the check shown by its effect;
# - spacing: Q9's figures came out about 0.33-0.36 of the frame's height, Q10/Q11's 0.28 with a 0.10-0.16 gap (Haiku measure),
#   so every picture asks for a third of the height and Q9's positions with a narrow gap;
# - the skeletons in three sizes: a warrior (the women's height), a brute (1.3 x the orc, twice as broad), a lean archer.
import os
here = os.path.dirname(os.path.abspath(__file__))

REF = ("The two attached pictures are character sprite sheets from this game. They set only how every figure in the painting is drawn: "
       "super-deformed anime miniatures about 2.5 heads tall with big heads, expressive mature faces, broad compact torsos and oversized "
       "hands and feet; bold dark outlines, strongest around each figure's outer silhouette; sharp controlled linework; clean digital "
       "colouring with hard-edged cel shadows and small hard-edged glossy highlights. Draw every figure in the painting exactly in that "
       "sprite style, each painted into the street and lit by its light like the stones around it. Take only the drawing style from the "
       "sheets; the characters, outfits and poses are the ones described below.")
FIG = ("The figures on the stage: every figure drawn in the attached sheets' sprite style, all by the same hand: super-deformed anime "
       "miniatures, about 2.5 heads tall, big-headed, with expressive mature faces, broad compact torsos and oversized hands and feet; "
       "bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy "
       "highlights. Grown adults in sprite form: adult faces with defined jaws and narrow adult eyes, adult shoulders, chests, defined "
       "waists and hips.")
FOES = ("The foes on the right half, three skeletons of one kind in three sizes, facing LEFT, drawn by the same hand as the mercs, in their "
        "super-deformed miniature style: big round skulls, every bone a thick, rounded, simplified cartoon shape with the same bold dark "
        "outline as the mercs, no fine anatomical detail; old yellowed bones, dented bronze helmets with tattered crests, green grave-fire "
        "burning in their eye sockets. Listed from left to right:\n"
        "- the front skeleton, a warrior at about 57% of the width, as tall as the women, a round bronze shield and a leaf-shaped bronze blade with no crossguard;\n"
        "- the brute at about 71%, a hulking skeleton about 1.3 times the orc's height and twice as broad as a merc, huge thick bones, a great round bronze shield on one arm and a club made of one giant thigh bone in the other hand;\n"
        "- the archer at about 86%, thin and narrow-shouldered, a little shorter than the warrior, holding only a bow, a quiver on its back.\n")
WAIT_BRUTE = "the brute standing behind its great shield, its bone club hanging down at its side"
SIZES = ("the orc is the tallest and broadest, each woman about nine tenths of his height; each skeleton as tall as the women.",
         "the orc is the tallest and broadest of the mercs, each woman about nine tenths of his height; the skeletons differ in size as listed.")
SQUAD = ("the priestess at about 12% of the width, the catfolk at about 24%, the orc at about 36%; open paving from 42% to 52% between the two sides:",
         "the priestess at about 12% of the width, the catfolk at about 25%, the orc at about 39%; a narrow strip of open paving from 45% to 51% between the two sides, the two lines close:")

def build(src, dst, reps):
    s = open(f'{here}/prompts/{src}.txt').read()
    i = s.index('The two attached pictures are'); j = s.index('\n\n', i); s = s[:i] + REF + s[j:]
    i = s.index('The figures on the stage:'); j = s.index(' Every merc is a grown adult', i); s = s[:i] + FIG + s[j:]
    i = s.index('The foes on the right half') if 'The foes on the right half' in s else None
    if i is not None:
        j = s.index('archer at about 84%; old yellowed bones'); k = s.index('a quiver on its back. ', j) + len('a quiver on its back. ')
        s = s[:i] + FOES + s[k:]
    for a, b in reps:
        assert s.count(a) == 1, (dst, a, s.count(a)); s = s.replace(a, b)
    open(f'{here}/prompts/{dst}.txt', 'w').write(s)

BIG = [("The fighters stand about a quarter of the frame's height.", "The fighters are big on the stage: the orc stands about a third of the frame's height.")]
build('Q9', 'Q13', BIG + [SIZES,
    ("the front skeleton at about half the frame's width", "the front skeleton at about 55% of the frame's width"),
    ("the second standing behind its shield, its blade hanging down at its side", WAIT_BRUTE)])
build('Q10', 'Q14', BIG + [SIZES, SQUAD,
    ("the second standing behind its shield, its blade hanging down at its side", WAIT_BRUTE)])
build('Q11', 'Q15', BIG + [SIZES, SQUAD,
    ("The shield-bearer, the second skeleton, is caught in the priestess's spell, cowering under its raised shield, its bones lit gold;",
     "The brute, the second skeleton, is caught in the priestess's spell, hunched under its raised great shield, its bones lit gold;"),
    ("blooms around the shield-bearer, the second skeleton at about 70% of the width, rising from the paving up past its shoulders,",
     "blooms around the brute, the second skeleton at about 71% of the width, rising from the paving up past its shoulders,"),
    ("the shield-bearer's bar about half empty.", "the brute's bar about half empty.")])

# the curio: her attack pose (Q15's cast) at the barricade, from a few steps off
PRI_OLD_HEAD = "- stepped out ahead of both, her feet at about 51% of the width, her palm flat on the barricade's leftmost shield at 55%, a human woman priestess"
CAST = ("casting at the barricade in her attack pose, the same pose as her spell in a fight: feet planted, one arm raised high holding a sun charm on a chain: "
        "a round silver disc edged all round with many small short rays, like a sunflower, blazing with gold light, her other hand held open forward at "
        "chest height, her eyes on the skulls; a plain smooth unmarked ring of soft gold light glows on the paving round her feet.")
build('Q8', 'Q12', [
    ("The mercs stand about a quarter of the frame's height.", "The mercs are big on the stage: the orc stands about a third of the frame's height."),
    ("- at the left, at about a sixth of the frame's width, the tallest", "- at the left, at about 14% of the width, the tallest"),
    ("- at about a third of the width, a catfolk woman", "- at about 27% of the width, a catfolk woman"),
    (PRI_OLD_HEAD, "- stepped out ahead of both, at about 41% of the width, a few steps short of the barricade, a human woman priestess"),
    ("in long white and sky-blue robes over a fitted mail shirt, holding a sun charm on a chain: a round silver disc edged all round with many small short rays, like a sunflower.",
     "in long white and sky-blue robes over a fitted mail shirt, " + CAST),
    ("The obstacle: right of centre, from about 55% to 75% of the frame's width,", "The obstacle: right of centre, from about 50% to 74% of the frame's width,"),
])
s = open(f'{here}/prompts/Q12.txt').read()
i = s.index('The moment, her skill check'); j = s.index('\n\n', i)
s = s[:i] + ("The moment, her skill check, as the game plays it: no special pose, she casts her attack at the barricade, and the check shows by its "
             "effect where it lands: a round bloom of warm golden light over the barricade's left half, bright at its heart and soft at its rim, "
             "gold motes drifting in it; there the two left skulls' green fires have gone out, their eye sockets dark, a thin curl of green smoke "
             "and a few pale green sparks drifting up from each and fading; the middle skull's fire is guttering at the bloom's edge; the two "
             "right skulls still burn bright green. The light is the same gold as her charm, and nothing runs between her and the barricade. "
             "The orc and the catfolk watch from behind her, ready.") + s[j:]
a = "a soft round gold glow around the charm and glittering gold motes, her face lit beside it;"
assert s.count(a) == 1
s = s.replace(a, "the gold blaze of her charm and the ring at her feet, a few gold motes rising, her face lit beside it; the round gold bloom on the barricade's left half;")
open(f'{here}/prompts/Q12.txt', 'w').write(s)
print('Q12-Q15 written')

# reader fixes (two zero-context Opus readers): cross risks, sizes, contradictions
def fx(names, a, b, every=True):
    for n in names:
        p = f'{here}/prompts/{n}.txt'; s = open(p).read()
        assert a in s, (n, a); s = s.replace(a, b); open(p, 'w').write(s)
ALL = ('Q12', 'Q13', 'Q14', 'Q15'); F3 = ('Q13', 'Q14', 'Q15')
fx(ALL, 'super-deformed anime miniatures', 'super-deformed anime figures')
fx(ALL, 'a few foreground pieces at the bottom corners;', 'a few low foreground pieces at the bottom corners, below knee height, clear of every figure;')
fx(ALL, "the orc stands about a third of the frame's height.", "the orc stands about a third of the frame's height. The figures are the subject; the scenery is backdrop behind them.")
fx(ALL, 'bronze doors green with age', 'plain smooth single-leaf bronze doors green with age')
fx(ALL, 'No text, letters or numbers anywhere.', 'Every glow, flash and spark is round and soft-edged, with no rays or star points.\n\nNo text, letters or numbers anywhere.')
fx(('Q12', 'Q13', 'Q15'), 'an arrow loose in her other hand', 'an arrow held down along her thigh, parallel to the bow')
fx(F3, 'twice as broad as a merc', 'half again as broad as the orc')
fx(F3, 'a round bronze shield and a leaf-shaped', 'a plain round bronze shield and a leaf-shaped')
fx(F3, 'the archer at about 86%', 'the archer at about 87%')
fx(('Q13', 'Q14'), WAIT_BRUTE, 'the brute holding its great shield before it, its feet on the same line as the others, its bone club hanging down at its side')
fx(('Q14', 'Q15'), 'waiting his turn in front of the women, his heavy two-handed axe held at rest',
   'waiting his turn ahead of the women, to their right, his heavy two-handed axe, a single broad blade on one side of the haft, held at rest')
# Q12
fx(['Q12'], 'a heavy two-handed axe resting on his shoulder', 'a heavy two-handed axe, a single broad blade on one side of the haft, resting on his shoulder')
fx(['Q12'], 'casting at the barricade in her attack pose, the same pose as her spell in a fight:', 'casting at the barricade in her casting pose:')
fx(['Q12'], 'no special pose, she casts her attack at the barricade,', 'she uses her ordinary casting pose, there is no separate check pose, aimed at the barricade,')
fx(['Q12'], 'gold motes drifting in it;', 'round soft dots of gold drifting in it;')
fx(['Q12'], 'and nothing runs between her and the barricade.', 'with clear dusk air between her open hand and the barricade.')
fx(['Q12'], 'with a thin white needle standing in the green.', 'with a small white notch inside the bar, no taller than the bar, in the green.')
fx(['Q12'], 'one thick beam resting flat on their tops like a lintel,', 'one thick beam resting flat on their tops like a lintel, ending flush with the first and last bone,')
# Q13
fx(['Q13'], "his heavy two-handed axe swung down through the front skeleton's skull and shoulder at the height of his chest.",
   "his heavy two-handed axe, a single broad blade on one side of the haft, swung down into the front skeleton's collarbone, the haft slanting down-right.")
fx(['Q13'], "an arm's length right of the orc's face", "an arm's length right of the orc's chest")
fx(['Q13'], 'each spinning on its own,', 'each spinning on its own, no two bones crossing,')
# Q14
fx(['Q14'], 'her bow arm stretched straight out toward the right,', 'her bow arm raised toward the upper right, the bow canted, its top tipped forward,')
fx(['Q14'], ", a little shorter than the arrow's path above him.", ", the arrow's streak passing a hand's width above his head.")
fx(['Q14'], "rising from her bow in a shallow arc high over the orc's head", "rising from her bow in an arc that clears the orc's head")
fx(['Q14'], 'small blue glints along it', 'small round blue dots along it')
# Q15
fx(['Q15'], 'hunched under its raised great shield, its bones lit gold;', 'standing tall under its raised great shield, its head well above the orc\'s, its bones lit gold;')
fx(['Q15'], 'golden holy light', 'golden sun-light')
fx(['Q15'], 'its sparks scattering outward in a ring,', 'the burst no wider than the brute, clear of its two neighbours, round gold dots drifting outward,')
fx(['Q15'], 'the round gold burst and its ring of sparks,', 'the round gold burst and its drifting gold dots,')
print('reader fixes applied')

# Haiku read of Q12-Q15: the catfolk's face read youthful in Q13-Q15 (teen in Q15); the ranged front skeleton lunged; the brute only
# 1.0-1.15 x the orc and the archer as tall as the warrior; four-point flares at the melee and ranged hits; whisker-like marks on the
# priestess's cheek. Redrawn whole (no edits) as Q12b-Q15b.
CAT_OLD = "a catfolk woman in her early thirties, a seasoned huntress with an athletic adult figure, a full bust and hips and a mature face with high cheekbones and almond eyes, human-skinned, with tall black-and-white cat ears and a long cat tail, short silver hair,"
CAT_NEW = ("a catfolk woman in her late thirties, a hardened veteran huntress, as tall as the priestess, with an athletic adult figure, a full bust and hips "
           "and a long mature face: a defined pointed chin, a strong jaw, a straight nose, narrow almond eyes under level brows, thin lips and a cool, "
           "steady look; human-skinned, with tall black-and-white cat ears and a long cat tail, silver hair in a long low braid,")
for q in ALL:
    s = open(f'{here}/prompts/{q}.txt').read()
    reps = [(CAT_OLD, CAT_NEW),
            ("a human woman priestess in her late thirties, a seasoned battle priestess", "a human woman priestess in her late thirties with smooth clear cheeks, a seasoned battle priestess")]
    if q != 'Q12':
        reps += [("about 1.3 times the orc's height", "about one and a half times the orc's height, its skull well above every other head"),
                 ("a little shorter than the warrior", "about four fifths of the warrior's height")]
    if q == 'Q13':
        reps += [("one round bright white-and-orange impact flash at the skeleton's collarbone,",
                  "one round soft ball of bright white-and-orange light at the skeleton's collarbone, like a glowing bubble with no points,")]
    if q == 'Q14':
        reps += [("a small round white-and-blue flash,", "a small round soft ball of white-and-blue light with no points,"),
                 ("The front skeleton is struck by the catfolk's arrow and rocks back, its skull knocked back, its shield still on its arm;",
                  "The front skeleton is struck by the catfolk's arrow and rocks back on its heels, its skull knocked back, its shield still on its arm, its blade hanging down at its side, not attacking;")]
    for a, b in reps:
        assert s.count(a) == 1, (q, a); s = s.replace(a, b)
    open(f'{here}/prompts/{q}b.txt', 'w').write(s)
print('Q12b-Q15b written')

# Haiku read of the b draws: the catfolk still read 16-18 in Q13b and Q15b (adult in Q14b, 18-21 in Q12b); tiny cross-topped finials
# far back in Q14b; the brute 1.2-1.4 x the orc, the archer as tall as the warrior. Redrawn whole as Q12c-Q15c.
CAT_B = CAT_NEW
CAT_C = ("a catfolk woman in her early forties, a grizzled veteran huntress, as tall as the priestess, broad-shouldered, with a muscular athletic "
         "adult figure, a full bust and hips, and a lean, angular, weathered face: sharp cheekbones, a long pointed chin, a strong jaw, small narrow "
         "eyes with heavy lids, a thin pale scar across one cheek, faint lines at the corners of her eyes and a hard, unsmiling look; human-skinned, "
         "with tall black-and-white cat ears and a long cat tail, silver hair in a long low braid,")
for q in ALL:
    s = open(f'{here}/prompts/{q}b.txt').read()
    reps = [(CAT_B, CAT_C), ("tall slender obelisks", "tall slender obelisks, each ending in a plain point,")]
    if q != 'Q12':
        reps += [("about one and a half times the orc's height, its skull well above every other head",
                  "twice the orc's height, a giant beside the others, its skull high above every other head"),
                 ("- the archer at about 87%, thin and narrow-shouldered, about four fifths of the warrior's height,",
                  "- the archer at about 87%, lanky, about one and a quarter times the warrior's height and half as broad, all long thin bones,")]
    for a, b in reps:
        assert s.count(a) == 1, (q, a); s = s.replace(a, b)
    open(f'{here}/prompts/{q}c.txt', 'w').write(s)
print('Q12c-Q15c written')
