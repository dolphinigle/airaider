# E-0607 round 5 (pts 1926, 1927): a curio's sprite depends on the curio; no foreground pieces; a weather sample.
# Q16 (from Q12c): the same barricade by Smithing ("hammer the shield rims apart", locations.json): the orc, a smith by trade, plays
#   his work frames at it; Q17 (from Q12c): the Mourners' plaza's washing basin (a Spring, Doctor/Spirit, healing): every merc in
#   their rest frames; Q18 (from Q13c, the melee): steady rain, one of the Ruins type's weathers (locations.json types.Ruins).
import os
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda q: open(f'{here}/prompts/{q}.txt').read()
def sub(s, a, b, name):
    assert s.count(a) == 1, (name, a, s.count(a)); return s.replace(a, b)
def para(s, start, new, name):  # replace the paragraph that starts with `start`
    ps = s.split('\n\n'); k = [i for i, p in enumerate(ps) if p.startswith(start)]
    assert len(k) == 1, (name, start); ps[k[0]] = new; return '\n\n'.join(ps)
COMMON = [(" a few low foreground pieces at the bottom corners, below knee height, clear of every figure;", ""),  # pt 1927
          ("Every merc is a grown adult in their thirties:", "Every merc is a grown adult in their thirties or forties:")]

ORC = "an orc man in his thirties with green skin, short tusks, a black topknot and a fur mantle over a sleeveless hauberk of iron rings"
CAT = ("a catfolk woman in her early forties, a grizzled veteran huntress, as tall as the priestess, broad-shouldered, with a muscular athletic "
       "adult figure, a full bust and hips, and a lean, angular, weathered face: sharp cheekbones, a long pointed chin, a strong jaw, small narrow "
       "eyes with heavy lids, a thin pale scar across one cheek, faint lines at the corners of her eyes and a hard, unsmiling look; human-skinned, "
       "with tall black-and-white cat ears and a long cat tail, silver hair in a long low braid, a green hunter's coat over a fitted vest")
PRI = ("a human woman priestess in her late thirties with smooth clear cheeks, a seasoned battle priestess with a full womanly figure and a mature "
       "face with high cheekbones, a strong jaw and full lips, long black hair, in long white and sky-blue robes over a fitted mail shirt")
CHARM = "a sun charm on a chain: a round silver disc edged all round with many small short rays, like a sunflower"

# ---- Q16: the barricade by Smithing, the orc's work frames
s = rd('Q12c')
for a, b in COMMON: s = sub(s, a, b, 'Q16')
i = s.index('Three adult mercs have come up'); j = s.index('\n\nThe obstacle:')
s = s[:i] + ("Three adult mercs have come up the street from the left, facing RIGHT, on the same path line:\n"
  f"- at the left, at about 14% of the width, {PRI}, standing still and watching, her hands at rest, {CHARM}, hanging unlit against her chest;\n"
  f"- at about 27% of the width, {CAT}, standing still and watching, her longbow held lowered, its tip to the ground, an arrow held down along her thigh, parallel to the bow;\n"
  f"- stepped right up to the barricade, at about 44% of the width, the tallest and broadest, {ORC}, a blacksmith by trade, in his work pose, the same pose "
  "he takes at his forge: feet planted wide, both hands on the long handle of a heavy blacksmith's hammer swung down onto the rim of the barricade's "
  "leftmost bronze shield at about 51% of the width, his shoulders hunched into the blow, his eyes on the rim; his axe is not in his hands in this pose.") + s[j:]
s = para(s, 'The moment, her skill check', "The moment, his skill check, as the game plays it: no separate check pose, he works the barricade the way he works at his forge, "
  "and the check shows by its effect where it lands: where the hammer meets the leftmost shield's rim, a round soft burst of bright orange sparks "
  "spraying outward like a fountain of hot dots, the rim bent outward and the shield hanging loose from one peg; the shield next to it already hammered off "
  "and lying flat on the paving in front of the barricade, a dark gap in the row of shields where it hung; a little grey metal dust in the air. All five skulls "
  "on the top beam still burn bright green, uneasy flames leaning away from the blows. The priestess and the catfolk watch from behind him, ready.", 'Q16')
s = para(s, 'The particle effects,', "The particle effects, painted in as the game plays them: the round spray of orange sparks at the hammer's head, a few sparks "
  "bouncing on the paving; a faint orange glow on the orc's face and arms from the hot metal; a little grey metal dust; flickering green flames in all five "
  "skulls' eyes; the faint pale-green shimmer around the barricade; pale mist drifting low along the paving, below the ankles; a few dry leaves blowing across "
  "the street. Each effect stays light enough that every face and the barricade read clearly.", 'Q16')
s = sub(s, "above the priestess's health bar a small plain smooth gauge bar", "above the orc's health bar a small plain smooth gauge bar", 'Q16')
s = sub(s, "warm gold from the charm, green from the grave-fire.", "warm orange from the sparks, green from the grave-fire.", 'Q16')
s = sub(s, "the orc is the tallest and broadest, each woman", "the orc is the tallest and broadest, each woman", 'Q16')
open(f'{here}/prompts/Q16.txt', 'w').write(s)

# ---- Q17: the Mourners' basin (a Spring), every merc in their rest frames
s = rd('Q12c')
for a, b in COMMON: s = sub(s, a, b, 'Q17')
s = s.replace("quest screen: one instant of play", "quest screen: one instant of play, a quiet moment between fights")
s = para(s, 'The place:', "The place: a necropolis, a city of the dead on a wide plain, at dusk. Its Mourners' plaza: a small open square of worn paving among "
  "old stone mausoleums with domed roofs, each dome ending in a plain stone ball, and plain smooth single-leaf bronze doors green with age; dark cypress trees, "
  "weathered statues of veiled mourners with empty hands, stone urns with trailing ivy, round-topped headstones, every headstone face, door and lintel blank, "
  "plain smooth stone; far behind, more domes and tall slender obelisks, each ending in a plain point, fading into a purple and orange dusk sky with a pale moon. "
  "Low mist drifts along the ground below ankle height.", 'Q17')
i = s.index('Three adult mercs have come up'); j = s.index('\n\nThe obstacle:')
s = s[:i] + ("The three adult mercs have stopped to rest at the basin, each in their own resting pose, the pose they take when resting at home; "
  "all three sit on the paving to the left of the basin, facing RIGHT toward it, drawn at the same size as when they stand (standing, the orc would be about a third of the frame's height):\n"
  f"- at about 16% of the width, {ORC}, sitting on the paving with his legs stretched out and his back against a low box tomb, his head tipped back, "
  "eyes half closed, his axe lying flat on the paving beside him;\n"
  f"- at about 30% of the width, {CAT}, sitting on the paving with one knee drawn up and her forearm resting on it, her longbow lying flat on the paving beside her, "
  "her tail curled round her boots;\n"
  f"- nearest the basin, at about 44% of the width, {PRI}, sitting on the basin's low step with her legs folded to one side, one hand trailing in the water, "
  f"her other hand holding {CHARM}, resting in her lap, her eyes closed, calm.") + s[j:]
s = para(s, 'The obstacle:', "The curio: right of centre, from about 50% to 68% of the frame's width, the mourners' washing basin: a wide round stone basin "
  "on a thick round pedestal and a low round step, its rim at the orc's chest height if he stood, worn smooth by many hands, filled to the brim with still clear water, "
  "a few white lilies floating on it, small stone cups set on its rim. Beyond it, open paving runs on to the right edge.", 'Q17')
s = para(s, 'The moment, her skill check', "The moment, as the game plays it: a rest place, so every merc plays their own rest frames; her Spirit check "
  "blesses the water, and it shows by its effect: the water in the basin glows a soft pale gold-white from within, a gentle round glow over the basin, and soft "
  "round motes of pale green-white light rise from the water and drift to each of the three mercs, gathering round them as a faint pale green glow; a few small "
  "round motes rise from each merc as their wounds close.", 'Q17')
s = para(s, 'The particle effects,', "The particle effects, painted in as the game plays them: the soft gold-white glow of the water and its gentle ripples; "
  "round pale green-white motes drifting from the basin to each merc and rising round them; the faint green glow on each merc; pale mist drifting low along the "
  "paving; a few dry leaves blowing across the square. Each effect stays light enough that every face reads clearly.", 'Q17')
s = para(s, 'On-screen feedback', "On-screen feedback, with no lettering: a slim health bar above each merc, its left part solid green and a brighter pale-green "
  "segment growing on its right where the healing fills it; above the priestess's health bar a small plain smooth gauge bar with no marks, solid red on its left "
  "third and solid green on its right two thirds, with a small white notch inside the bar, no taller than the bar, in the green.", 'Q17')
s = sub(s, "Cool dusk light over the street, warm gold from the charm, green from the grave-fire.", "Cool dusk light over the square, a soft gold-white glow from the basin, pale green from the healing motes.", 'Q17')
s = para(s, 'Every grave marker', "Every grave marker is a round-topped slab, an obelisk, an urn or a box tomb; every weapon lies flat on the paving, apart from the others.", 'Q17')
open(f'{here}/prompts/Q17.txt', 'w').write(s)

# ---- Q18: the melee in steady rain
s = rd('Q13c')
for a, b in COMMON: s = sub(s, a, b, 'Q18')
s = sub(s, "with the game's particle effects painted in.", "with the game's particle effects painted in, in the quest's weather: steady rain.", 'Q18')
s = sub(s, "at late dusk.", "at late dusk, in steady rain under low grey rain clouds.", 'Q18')
s = sub(s, "against a deep violet sky with the last orange glow on the horizon and a pale moon.", "softened grey-blue by the rain against a low, dark grey-violet sky of rain clouds.", 'Q18')
s = sub(s, "Low mist drifts along the ground below ankle height, so every foot shows on the paving.",
  "The paving is wet and shining, with shallow puddles between the stones reflecting the braziers' orange light; every foot shows on the paving.", 'Q18')
s = sub(s, "dust kicked up from the paving under the orc's boots; pale mist drifting low.",
  "water splashed up from the puddle under the orc's boots. The weather, over the whole stage: thin pale rain streaks falling across the whole frame, in front of "
  "and behind the figures, every streak slanting the same way, down and a little to the left, all parallel; small round splashes where the drops hit the paving, "
  "the puddles and the bronze helmets; a wet sheen on bones, armour, hair and fur; water dripping from the cat ears, the orc's topknot and the skeletons' shields; "
  "the braziers sputtering, a few white puffs of steam rising where rain hits their fire; a faint grey haze of rain softening the far domes.", 'Q18')
s = sub(s, "Cool violet dusk over the street,", "Cool, dim grey-violet rainy dusk over the street,", 'Q18')
open(f'{here}/prompts/Q18.txt', 'w').write(s)
print('Q16-Q18 written')

# reader fixes (two zero-context Opus readers)
def fx(names, a, b):
    for n in names:
        p = f'{here}/prompts/{n}.txt'; s = open(p).read(); s = sub(s, a, b, n); open(p, 'w').write(s)
R5 = ('Q16', 'Q17', 'Q18')
fx(R5, "in her late thirties with smooth clear cheeks,", "in her late thirties with a mature woman's face, faint lines at the corners of her eyes,")
fx(R5, "each painted into the street and lit by its light", "each painted into the scene and lit by its light")
fx(R5, " and small props that tell whose place this is.", ".")
fx(('Q18',), "in their super-deformed miniature style", "in their super-deformed style")
fx(('Q16',), "Its Tomb street:", "Its tomb street:")
fx(('Q17',), "Its Mourners' plaza:", "Its mourners' plaza:")
fx(('Q18',), "Its Mausoleum row:", "Its mausoleum row:")
# Q16
fx(('Q16',), ", a blacksmith by trade, in his work pose, the same pose he takes at his forge: feet planted wide, both hands on the long handle of a heavy blacksmith's hammer swung down onto the rim of the barricade's leftmost bronze shield at about 51% of the width, his shoulders hunched into the blow, his eyes on the rim; his axe is not in his hands in this pose.",
   ", in his smithing pose: feet planted wide, both hands on the handle of a heavy blacksmith's hammer, the handle slanting down-right, its head striking the left rim of the barricade's second bronze shield from the left, below the beam and clear of the bone posts, his shoulders hunched into the blow, his eyes on the rim; his axe hangs at his hip, head down.")
fx(('Q16',), "no separate check pose, he works the barricade the way he works at his forge,", "no separate check pose, he plays his smithing pose at the barricade,")
fx(('Q16',), "where the hammer meets the leftmost shield's rim, a round soft burst of bright orange sparks spraying outward like a fountain of hot dots, the rim bent outward and the shield hanging loose from one peg; the shield next to it already hammered off and lying flat on the paving in front of the barricade, a dark gap in the row of shields where it hung;",
   "where the hammer meets the second shield's rim, a round soft spray of bright orange sparks, small round hot dots, the rim bent outward and the shield hanging loose from one peg; the leftmost shield already hammered off and lying flat on the paving in front of the barricade, a bare patch of bone posts where it hung;")
fx(('Q16',), "The priestess and the catfolk watch from behind him, ready.", "The priestess and the catfolk watch from behind him, calm, weapons lowered.")
# Q17
fx(('Q17',), "The mercs are big on the stage: the orc stands about a third of the frame's height.", "The mercs are big on the stage: standing, the orc would be about a third of the frame's height.")
fx(('Q17',), "each in their own resting pose, the pose they take when resting at home; all three sit on the paving to the left of the basin, facing RIGHT toward it, drawn at the same size as when they stand (standing, the orc would be about a third of the frame's height):",
   "each in their own usual resting pose; the orc and the catfolk sit on the paving to the left of the basin and the priestess on its step, all facing RIGHT toward it, drawn at full size: seated, the top of the orc's head is about a quarter of the frame's height above the paving:")
fx(('Q17',), "his back against a low box tomb,", "his back against a low box tomb at about 10% of the width,")
fx(('Q17',), "sitting on the paving with one knee drawn up and her forearm resting on it, her longbow lying flat on the paving beside her, her tail curled round her boots;",
   "sitting on the paving with her long legs stretched out and crossed at the ankles, leaning back on one hand, her longbow lying flat on the paving beside her, her tail lying straight along the paving;")
fx(('Q17',), "sitting on the basin's low step with her legs folded to one side, one hand trailing in the water, her other hand holding",
   "sitting tall on the basin's low step, broad shoulders back, her mail shirt showing, one boot flat on the paving, a grown woman at ease, one hand resting in the water at the rim beside her, her other hand holding")
fx(('Q17',), ", resting in her lap, her eyes closed, calm.", ", resting on her knee, her eyes half-lidded, her jaw set, calm.")
fx(('Q17',), "its rim at the orc's chest height if he stood,", "its rim at the height of her shoulder as she sits on its step,")
fx(('Q17',), "a rest place, so every merc plays their own rest frames; her Spirit check blesses the water,", "a rest place, so every merc takes their own rest pose; the priestess's blessing makes the water heal,")
# Q18
fx(('Q18',), "every weapon and bone lies apart from the others;", "no two weapons or bones overlap;")
fx(('Q18',), "thin pale rain streaks falling across the whole frame, in front of and behind the figures, every streak slanting the same way, down and a little to the left, all parallel;",
   "thin pale rain streaks falling across the whole frame, every streak slanting the same way, down and a little to the right, all parallel, close to the slant of the orc's axe handle; behind the figures the rain is thick, in front of them the streaks are few and faint, none across a face;")
fx(('Q18',), "a faint grey haze of rain softening the far domes.", "a faint grey haze of rain softening the far domes. The figures stay clearly lit by the braziers and a cool rim light, and the health bars are drawn crisp over the rain.")
print('reader fixes applied')

# Haiku read: Q16 drew stone blocks at both bottom corners (foreground pieces, pt 1927); Q18's axe blade lay across the skeleton's spine
# and a few flying bone bits made small X shapes. Redrawn whole as Q16b, Q18b.
BARE = ("running on unbroken to the bottom edge;", "running on unbroken to the bottom edge, bare paving all the way to both bottom corners with nothing standing in front of the figures;")
for src, dst, extra in (('Q16', 'Q16b', []), ('Q18', 'Q18b', [
        ("swung down into the front skeleton's collarbone, the haft slanting down-right.",
         "chopping down from above into the top of the front skeleton's shoulder, the haft slanting down-right, the blade's edge sunk in the shoulder and its flat clear of the spine."),
        ("its ribcage, arm and skull flying apart in separate pieces up and to the right",
         "its ribcage drawn as one rounded cage, its arm and skull flying off in a few big separate pieces up and to the right, far apart from each other"),
        ("broken bones flying apart to the right as short single pieces, each spinning on its own, no two bones crossing,",
         "a few big broken bones flying off to the right, each alone with open air round it,")])):
    s = rd(src); s = sub(s, *BARE, dst)
    for a, b in extra: s = sub(s, a, b, dst)
    open(f'{here}/prompts/{dst}.txt', 'w').write(s)
print('Q16b, Q18b written')
