# E-0607 round 6 (the designer on round 5): each curio says at a glance what it is; the trade curio fits the trade (a forge for
# Smithing), the rest curio is a camp; a second quest in another place and weather. Seven prompts, Q19-Q25, from round 4-5's
# proven blocks (G sheets attached, no foreground pieces, adults' face cues, round effects, no lettering).
#   Crypt (the necropolis, clear dusk, the same squad): Q19 attack frames (a rusted knight lurker shot by the catfolk), Q20 work
#   frames (the tomb-smiths' forge, the orc), Q21 rest frames on all (a gravediggers' camp).
#   Woods (locations.json "The robbers' woods", Wilderness x Bandits, fog; a new squad): Q22 attack (the felled-tree barricade,
#   the wolfkin), Q23 work (the plunder cart's wheel, the carpenter), Q24 rest (the charcoal burner's camp), Q25 a fight (fire magic).
import os
here = os.path.dirname(os.path.abspath(__file__))

HEAD = "Draw one 1920 × 1080 landscape concept painting of a finished 2D fantasy strategy game's {kind}: one instant of play, with the game's particle effects painted in{wx}."
REF = ("The two attached pictures are character sprite sheets from this game. They set only how every figure in the painting is drawn: "
       "super-deformed anime figures about 2.5 heads tall with big heads, expressive mature faces, broad compact torsos and oversized "
       "hands and feet; bold dark outlines, strongest around each figure's outer silhouette; sharp controlled linework; clean digital "
       "colouring with hard-edged cel shadows and small hard-edged glossy highlights. Draw every figure in the painting exactly in that "
       "sprite style, each painted into the scene and lit by its light like the ground around it. Take only the drawing style from the "
       "sheets; the characters, outfits and poses are the ones described below.")
STAGE = ("Side-on 2D view, level with the figures, like a side-scrolling RPG. A wide stage: a level walking path of {ground} across the lower "
         "third of the frame, running on unbroken to the bottom edge, bare {ground} all the way to both bottom corners with nothing standing "
         "in front of the figures; layered midground and far scenery behind. Full bodies, every foot on the path. The figures are big on the "
         "stage: {size} The figures are the subject; the scenery is backdrop behind them.")
STYLE = ("Style of the scenery: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.\n"
         "Characters: bold simple shapes in the hair and fur.\n"
         "Setting: Textured materials, lived-in surfaces, layered depth.\n"
         "Lighting: Layered light and shadow, clear rim lighting. {light}\n"
         "The figures on the stage: every figure drawn in the attached sheets' sprite style, all by the same hand: super-deformed anime "
         "figures, about 2.5 heads tall, big-headed, with expressive mature faces, broad compact torsos and oversized hands and feet; bold dark "
         "outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Grown "
         "adults in sprite form: adult faces with defined jaws and narrow adult eyes, adult shoulders, chests, defined waists and hips. {heights}")
TAIL = "{safe}\n\nEvery glow, flash and spark is round and soft-edged, with no rays or star points.\n\nNo text, letters or numbers anywhere.\n\nBackground: opaque, painted edge to edge."

def compose(name, kind, wx, ground, size, place, squad, curio, moment, fx, feedback, light, heights, safe):
    parts = [HEAD.format(kind=kind, wx=wx), REF, STAGE.format(ground=ground, size=size), place, squad]
    if curio: parts.append(curio)
    parts += [moment, fx, feedback, STYLE.format(light=light, heights=heights), TAIL.format(safe=safe)]
    open(f'{here}/prompts/{name}.txt', 'w').write('\n\n'.join(parts) + '\n')

# ---------------- the crypt quest: the necropolis, clear dusk, round 4's squad
ORC = "an orc man in his thirties with green skin, short tusks, a black topknot and a fur mantle over a sleeveless hauberk of iron rings"
CAT = ("a catfolk woman in her early forties, a grizzled veteran huntress, as tall as the priestess, broad-shouldered, with a muscular athletic "
       "adult figure, a full bust and hips, and a lean, angular, weathered face: sharp cheekbones, a long pointed chin, a strong jaw, small narrow "
       "eyes with heavy lids, a thin pale scar across one cheek, faint lines at the corners of her eyes and a hard, unsmiling look; human-skinned, "
       "with tall black-and-white cat ears and a long cat tail, silver hair in a long low braid, a green hunter's coat over a fitted vest")
PRI = ("a human woman priestess in her late thirties with a mature woman's face, faint lines at the corners of her eyes, a seasoned battle priestess "
       "with a full womanly figure, high cheekbones, a strong jaw and full lips, long black hair, in long white and sky-blue robes over a fitted mail shirt")
CHARM = "a sun charm on a chain: a round silver disc edged all round with many small short rays, like a sunflower, hanging unlit against her chest"
AXE = "a heavy two-handed axe, a single broad blade on one side of the haft"
C_PLACE = ("The place: a necropolis, a city of the dead on a wide plain, at dusk, clear weather. {room} Around it, old stone mausoleums with domed roofs, each dome "
           "ending in a plain stone ball, and plain smooth single-leaf bronze doors green with age; dark cypress trees, weathered statues of veiled "
           "mourners with empty hands, stone urns, round-topped headstones and low box tombs, every headstone face, door and lintel blank, plain smooth "
           "stone; far behind, more domes and tall slender obelisks, each ending in a plain point, fading into a purple and orange dusk sky with a pale moon. "
           "Low mist drifts along the ground below ankle height, so every foot shows.")
C_SIZE = "the orc stands about a third of the frame's height."
C_H = "Every merc is a grown adult in their thirties or forties: the orc is the tallest and broadest, each woman about nine tenths of his height."
C_SAFE = "Every grave marker is a round-topped slab, an obelisk, an urn or a box tomb; no two weapons or tools overlap."

compose('Q19', 'quest screen', '', 'worn paving', C_SIZE,
  C_PLACE.format(room="Its tomb street: a paved street between the tombs."),
  "Three adult mercs have come up the street from the left, facing RIGHT, on the same path line:\n"
  f"- at the left, at about 12% of the width, {PRI}, standing still, her hands at rest, {CHARM};\n"
  f"- at about 25% of the width, {ORC}, standing still, {AXE} held at rest, its blade down at his hip;\n"
  f"- stepped out ahead of both, at about 38% of the width, {CAT}, loosing her shot in her attack pose: feet planted wide, her bow arm raised toward the "
  "upper right, the bow canted, its top tipped forward, the string hand just released beside her cheek, her eyes on the target.",
  "The curio: at about 70% of the width, beside the dark doorway of a mausoleum, a lurker: a long stone bench, and slumped on it a dead knight in "
  "rusted plate armour, a skeleton inside it, its round-topped helmet with two round eye holes, a round rusted shield leaning against the bench, a "
  "heavy flanged mace in its gauntlet resting across its knees, cobwebs on its shoulders. It has just begun to stir: its head lifting, its free gauntlet "
  "gripping the bench's edge to rise, green grave-fire kindling in its eye holes.",
  "The moment, her skill check, as the game plays it: no separate check pose, she plays her ordinary attack at the curio, and the check shows by "
  "its effect where it lands: her arrow has just struck the knight's left eye hole; a thin streak of pale blue light marks its flight, rising from her "
  "bow in an arc and dropping onto the helmet; at the hit a small round soft ball of white-and-blue light, the green fire in that eye blown out into a "
  "puff of green smoke, the other eye's fire guttering, the knight's head knocked back against the tomb wall. The priestess and the orc watch, calm, weapons lowered.",
  "The particle effects, painted in as the game plays them: the arrow's pale blue streak with a few small round blue dots along it; the round "
  "white-and-blue flash at the hit; the puff of green smoke and a few round green sparks from the blown-out eye; the guttering green flame in the "
  "other eye; a little rust dust shaken off the armour; pale mist drifting low. Each effect stays light enough that every face and the knight read clearly.",
  "On-screen feedback, with no lettering: a slim green health bar above each merc; above the catfolk's health bar a small plain smooth gauge bar with no "
  "marks, solid red on its left third and solid green on its right two thirds, with a small white notch inside the bar, no taller than the bar, in the green.",
  "Cool dusk light over the street, cold blue from the arrow, green from the grave-fire.", C_H, C_SAFE)

compose('Q20', 'quest screen', '', 'worn paving', C_SIZE,
  C_PLACE.format(room="Its tomb-smiths' yard: a paved yard between the tombs where the grave goods were once made, an open-fronted stone smithy at the right."),
  "Three adult mercs, facing RIGHT, on the same path line:\n"
  f"- at the left, at about 12% of the width, {PRI}, standing still and watching, her hands at rest, {CHARM};\n"
  f"- at about 25% of the width, {CAT}, standing still and watching, her longbow held lowered, its tip to the ground, an arrow held down along her thigh, parallel to the bow;\n"
  f"- at the anvil, at about 52% of the width, the tallest and broadest, {ORC}, in his smithing pose: feet planted wide, a heavy blacksmith's hammer raised "
  "in one hand at the top of its swing, the other hand holding a pair of long tongs that grip the blade on the anvil, his eyes on the blade; his axe leans "
  "against the anvil's block, head down.",
  "The curio: the tomb-smiths' forge, at about 55% to 80% of the width: a squat stone forge with a big wooden bellows and a hood of "
  "blackened stone, its coals glowing orange again; in front of it a heavy iron anvil on a squat wooden block, and on the anvil a half-finished "
  "leaf-shaped bronze blade, with no crossguard and no hilt yet, only a bare tang, glowing orange at its edge where he works it; a stone quench "
  "trough of dark water; a rack of finished bronze grave-goods on the wall: round shields, helmets, bowls.",
  "The moment, his skill check, as the game plays it: no separate check pose, he plays his own work pose at the curio, and the check shows by its "
  "effect where it lands: the hammer about to fall on the glowing blade, a round soft spray of bright orange sparks still flying from the last blow, "
  "the blade's edge brighter where it has been beaten out, a wisp of steam rising from the quench trough.",
  "The particle effects, painted in as the game plays them: the round spray of orange sparks at the anvil, a few bouncing on the paving; orange "
  "embers rising from the forge's coals and a soft orange glow over the orc's face and arms; a wisp of white steam from the trough; a little grey smoke "
  "curling from the forge hood; pale mist drifting low. Each effect stays light enough that every face reads clearly.",
  "On-screen feedback, with no lettering: a slim green health bar above each merc; above the orc's health bar a small plain smooth gauge bar with no "
  "marks, solid red on its left third and solid green on its right two thirds, with a small white notch inside the bar, no taller than the bar, in the green.",
  "Cool dusk light over the yard, warm orange from the forge and the sparks.", C_H, C_SAFE)

compose('Q21', 'quest screen', ', a quiet moment between fights', 'worn paving and packed earth', "seated, the top of the orc's head is about a quarter of the frame's height above the ground; standing, he would be a third.",
  C_PLACE.format(room="Its gravediggers' camp: a corner of packed earth between the tombs where the gravediggers once camped."),
  "The three adult mercs have made camp, each in their own usual resting pose, all facing RIGHT or toward the fire, drawn at full size:\n"
  f"- at about 18% of the width, {ORC}, sitting on a rolled-out bedroll with his back against a low box tomb, legs stretched out, his head tipped back, "
  "eyes half closed, his axe lying flat on the ground beside him;\n"
  f"- at about 34% of the width, {CAT}, sitting on a bedroll with her long legs stretched out toward the fire and crossed at the ankles, leaning back on "
  "one hand, a tin cup in the other, her longbow lying flat on the ground beside her, her tail lying straight along the ground;\n"
  f"- at about 66% of the width, on the far side of the fire, facing LEFT toward the others, {PRI}, sitting tall on a folded blanket, broad shoulders "
  "back, her mail shirt showing, one boot flat on the ground, a grown woman at ease, holding a wooden bowl of stew, her eyes half-lidded, calm.",
  "The curio, a rest place: at about 50% of the width, the gravediggers' camp: a small campfire burning in a ring of stones, a black iron pot set on "
  "the stones at its edge with stew steaming in it, two rolled-out bedrolls and a folded blanket round it, a low canvas lean-to pitched against a "
  "tomb wall behind, two shovels laid flat on the ground under it, a lantern hanging from the lean-to's front pole.",
  "The moment, as the game plays it: a rest place, so every merc takes their own rest pose; the camp heals them, and it shows by its effect: "
  "warm firelight over all three and soft round motes of pale green light rising from each merc as their wounds close.",
  "The particle effects, painted in as the game plays them: the campfire's flickering flames and orange embers rising and fading; white steam curling "
  "from the stew pot; a soft warm glow from the lantern; round pale green motes rising from each merc and a faint green glow round them; pale mist "
  "drifting low at the edges of the camp. Each effect stays light enough that every face reads clearly.",
  "On-screen feedback, with no lettering: a slim health bar above each merc, its left part solid green and a brighter pale-green segment growing on "
  "its right where the healing fills it.",
  "Cool dusk light over the tombs, warm orange firelight over the camp.", C_H,
  "Every grave marker is a round-topped slab, an obelisk, an urn or a box tomb; the shovels lie flat and apart, every weapon flat on the ground.")

# ---------------- the woods quest: the robbers' woods, fog, a new squad
WOLF = ("a wolfkin man in his thirties, a big furry anthro warrior: a wolf's head with a long muzzle, slate-grey fur with a lighter cream muzzle and "
        "chest, a broad muscular furry build, amber eyes, a scarred ear; a dented steel breastplate over a red sash, fur-trimmed boots")
GLAIVE = "a long glaive: a single curved blade on the end of a long wooden pole"
ELF = ("an elf woman fire mage in her late thirties with long pointed ears and a mature woman's face: high cheekbones, a strong jaw, narrow eyes with "
       "heavy lids, faint lines at the corners of her eyes and a calm, stern look; tall, a full womanly figure; copper-red hair in a high bun; "
       "long deep-red and black robes over a fitted dark bodice, gold cuffs on her wrists")
CARP = ("a Southern human man in his forties with tanned olive skin, a short black beard, thick forearms and a stocky, broad build, a carpenter by "
        "trade and a shield-fighter: a brown work vest over a rolled-sleeve linen shirt, a round wooden shield slung on his back, a short war-hammer at his belt")
W_PLACE = ("The place: an old forest of oaks and beeches, the robbers' woods, in the morning, in thick fog. {room} Mossy roots, ferns and brambles, "
           "fallen leaves on the ground; the nearest trees clear and detailed, the trees behind them softer and paler, the far trees only faint grey "
           "silhouettes in the fog, the fog lying in slow pale bands between the trunks. The figures and the curio stand clear and crisp in front of the fog.")
W_SIZE = "the wolfkin stands about a third of the frame's height."
W_H = ("Every merc is a grown adult in their thirties or forties: the wolfkin is the tallest and broadest, the carpenter about nine tenths of his height, "
       "the elf as tall as the carpenter.")
W_FOG = ("The weather, over the whole stage: thick grey-white morning fog, slow drifting banks of it across the path and between the trunks, "
         "thickest behind the figures and only a thin haze in front of them, never over a face; tiny round drops of moisture beading on leaves, fur and steel.")
W_SAFE = "Every tree trunk and branch stands or lies apart from the others, none crossing another; no two weapons or tools overlap."

compose('Q22', 'quest screen', ', in the quest\'s weather: fog', 'a muddy forest track', W_SIZE,
  W_PLACE.format(room="Its forest track: a muddy track running left to right between the trunks."),
  "Three adult mercs have come down the track from the left and stopped, facing RIGHT, on the same path line:\n"
  f"- at the left, at about 12% of the width, {ELF}, standing still, her hands at rest;\n"
  f"- at about 25% of the width, {CARP}, standing still, his hands at rest;\n"
  f"- stepped out ahead of both, at about 42% of the width, {WOLF}, in his attack pose: lunging right, {GLAIVE}, swung down and right in both hands, "
  "its blade biting into the branches of the barricade.",
  "The curio, a barrier: from about 48% to 75% of the width, blocking the track, a felled-tree barricade the robbers dragged across it: three "
  "felled tree trunks stacked one on another, every trunk lying level along the track's width and parallel to the others, their bushy leafy branches "
  "sticking out toward the mercs, the stack about as tall as the wolfkin; the track running on beyond it to the right edge.",
  "The moment, his skill check, as the game plays it: no separate check pose, he plays his ordinary attack at the curio, and the check shows by its "
  "effect where it lands: where his glaive bites, a clean gap is opening through the branches, cut boughs and leaves flying apart, wood chips "
  "spraying, the top trunk knocked askew. The elf and the carpenter watch, calm.",
  "The particle effects, painted in as the game plays them: a short silver arc trailing the glaive's blade; leaves and twigs flying and drifting "
  "down; small pale wood chips spraying from the cut; a puff of disturbed fog swirling round the gap. " + W_FOG,
  "On-screen feedback, with no lettering: a slim green health bar above each merc; above the wolfkin's health bar a small plain smooth gauge bar with no "
  "marks, solid red on its left third and solid green on its right two thirds, with a small white notch inside the bar, no taller than the bar, in the green.",
  "Soft, cool, diffuse grey morning light through the fog, the figures lit clearly with a pale rim light.", W_H, W_SAFE)

compose('Q23', 'quest screen', ', in the quest\'s weather: fog', 'a rutted sunken road', W_SIZE,
  W_PLACE.format(room="Its sunken road: a rutted cart road running left to right in a shallow cutting, its earth banks topped with roots and ferns."),
  "Three adult mercs, facing RIGHT:\n"
  f"- at the left, at about 12% of the width, {ELF}, standing still and watching, her hands at rest;\n"
  f"- at about 25% of the width, {WOLF}, standing still and watching, {GLAIVE}, held upright at his side, blade at the top;\n"
  f"- at the cart, at about 50% of the width, {CARP}, in his carpentry work pose: down on one knee beside the cart's front wheel, a heavy wooden "
  "mallet raised in one hand, the other hand steadying the wheel, driving a fat wooden peg into its hub, his eyes on the peg.",
  "The curio: from about 52% to 82% of the width, a plunder cart the robbers left behind: a heavy wooden two-wheeled cart piled with roped bales, "
  "casks and a locked strongbox, tipped down at the front where its front wheel came off; the wheel is a solid wooden disc made of three planks with "
  "no spokes, now being set back on its axle; a second solid wheel still on at the back.",
  "The moment, his skill check, as the game plays it: no separate check pose, he plays his own work pose at the curio, and the check shows by its "
  "effect where it lands: the wheel pushed back onto the axle, the mallet about to strike the peg, a small round puff of sawdust and wood chips "
  "from the last blow, the cart's bed lifting level again.",
  "The particle effects, painted in as the game plays them: a small round puff of pale sawdust and a few wood chips at the hub; a little dust "
  "shaken off the cart; a few leaves drifting down. " + W_FOG,
  "On-screen feedback, with no lettering: a slim green health bar above each merc; above the carpenter's health bar a small plain smooth gauge bar "
  "with no marks, solid red on its left third and solid green on its right two thirds, with a small white notch inside the bar, no taller than the bar, in the green.",
  "Soft, cool, diffuse grey morning light through the fog, the figures lit clearly with a pale rim light.", W_H, W_SAFE)

compose('Q24', 'quest screen', ', in the quest\'s weather: fog, a quiet moment between fights', 'a forest clearing of packed earth and leaves',
  "seated, the top of the wolfkin's head is about a quarter of the frame's height above the ground; standing, he would be a third.",
  W_PLACE.format(room="Its charcoal clearing: a small clearing among the trunks where a charcoal burner works."),
  "The three adult mercs have made camp, each in their own usual resting pose, drawn at full size:\n"
  f"- at about 18% of the width, {WOLF}, sitting on the ground with his back against a mossy oak root, one leg drawn up, his arms folded, eyes "
  "closed, his glaive lying flat on the ground beside him;\n"
  f"- at about 33% of the width, {CARP}, sitting on a low stump, leaning forward with his forearms on his knees, a wooden bowl of stew in his hands, "
  "his shield lying flat on the ground beside him;\n"
  f"- at about 66% of the width, on the far side of the fire, facing LEFT toward the others, {ELF}, sitting tall on a folded blanket, shoulders back, "
  "a grown woman at ease, warming her open hands at the fire, her eyes half-lidded, calm.",
  "The curio, a rest place: at about 50% of the width, the charcoal burner's camp: a small campfire in a ring of stones with a black iron pot of stew "
  "set on the stones at its edge; behind it, at the right, a low dome-shaped charcoal mound covered in earth, smoke seeping from it; a rough lean-to "
  "of branches and bark against two trunks, a bedroll inside it; a woodpile of split logs, every log lying the same way.",
  "The moment, as the game plays it: a rest place, so every merc takes their own rest pose; the camp heals them, and it shows by its effect: "
  "warm firelight over all three and soft round motes of pale green light rising from each merc as their wounds close.",
  "The particle effects, painted in as the game plays them: the campfire's flickering flames and orange embers rising and fading; white steam curling "
  "from the pot; thin grey smoke seeping from the charcoal mound and drifting into the fog; round pale green motes rising from each merc and a faint "
  "green glow round them. " + W_FOG,
  "On-screen feedback, with no lettering: a slim health bar above each merc, its left part solid green and a brighter pale-green segment growing on "
  "its right where the healing fills it.",
  "Soft, cool, diffuse grey morning light through the fog, warm orange firelight over the camp.", W_H, W_SAFE)

compose('Q25', 'battle screen', ', in the quest\'s weather: fog. Fighters act one at a time: this instant is the elf\'s attack, and everyone else stands still, weapons lowered, waiting their turn',
  'a muddy forest track', W_SIZE,
  W_PLACE.format(room="Its old oak glade: a wide glade round a huge old oak, the track running through it left to right."),
  "One horizontal battle line, the two sides facing each other on the same path line, a narrow strip of open ground between them, the two lines close.\n\n"
  "The squad on the left, three adult mercs facing RIGHT, listed from left to right: the elf at about 12% of the width, the carpenter at about 25%, the "
  "wolfkin at about 39%; open ground from 45% to 51%:\n"
  f"- the elf, {ELF}, casting in her attack pose: feet planted, one arm raised high with a small round ball of fire glowing in her open palm, her other hand "
  "held open forward at chest height, her eyes on the target; a plain smooth unmarked ring of soft orange light glows on the ground round her feet;\n"
  f"- the carpenter, {CARP}, waiting his turn, his shield on his arm, held low, his war-hammer hanging at his side;\n"
  f"- the wolfkin, {WOLF}, waiting his turn ahead of the others, to their right, {GLAIVE}, held upright at his side, blade at the top.\n\n"
  "The foes on the right half, three bandits of one gang in three sizes, facing LEFT, drawn by the same hand as the mercs, in their super-deformed "
  "style: grown men in their thirties and forties, stubbled, scarred, in patched hoods, mismatched mail and worn brown and green cloth. Listed left to right:\n"
  "- the front bandit at about 57% of the width, as tall as the carpenter, a round wooden shield and a short hatchet;\n"
  "- the brute at about 71%, a huge bandit twice the wolfkin's height and half again as broad, a big belly and heavy arms, a giant wooden club with iron studs;\n"
  "- the archer at about 87%, lanky and thin, a little taller than the front bandit, holding only a short bow, a quiver on his back.\n"
  "The brute, the second bandit, is caught in the elf's spell, flinching, an arm thrown up before his face; the other two wait their turn, still: the front "
  "bandit with his hatchet hanging at his side; the archer with his bow held down at his side, tip to the ground, his arrows in the quiver on his back.",
  None,
  "The moment, the one attack: a round burst of orange fire blooms around the brute, the second bandit at about 71% of the width, from his knees up past "
  "his shoulders, bright yellow-white at its heart and deep orange at its rim, the burst no wider than the brute, clear of his two neighbours, round "
  "orange embers drifting outward; the fire is the same orange as the ball in her palm, with clear foggy air between her and it.",
  "The particle effects, painted in as the game plays them: the round orange fire burst and its drifting embers; the ball of fire in her palm and a few "
  "embers rising from the ring at her feet; a swirl of fog pushed back round the burst; a few leaves drifting down. " + W_FOG,
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit, the brute's bar about half empty.",
  "Soft, cool, diffuse grey morning light through the fog, bright orange from the fire burst.",
  W_H + " The bandits differ in size as listed.", W_SAFE)
print('Q19-Q25 written')

# reader fixes (two zero-context Opus readers)
def fx(names, a, b):
    for n in names:
        p = f'{here}/prompts/{n}.txt'; s = open(p).read()
        assert s.count(a) == 1, (n, a, s.count(a)); s = s.replace(a, b); open(p, 'w').write(s)
fx(['Q19', 'Q20'], "bare worn paving all the way", "bare paving all the way")
fx(['Q21'], "bare worn paving and packed earth all the way", "bare ground all the way")
fx(['Q22', 'Q25'], "bare a muddy forest track all the way", "bare muddy track all the way")
fx(['Q23'], "bare a rutted sunken road all the way", "bare rutted road all the way")
fx(['Q24'], "bare a forest clearing of packed earth and leaves all the way", "bare clearing floor all the way")
fx(['Q22', 'Q23', 'Q24', 'Q25'], "Every tree trunk and branch stands or lies apart from the others, none crossing another;",
   "Every standing tree trunk stands apart from the others, none crossing another; every log and pole lies level and parallel;")
# Q19
fx(['Q19'], "a dead knight in rusted plate armour, a skeleton inside it, its round-topped helmet with two round eye holes, a round rusted shield leaning against the bench, a heavy flanged mace in its gauntlet resting across its knees, cobwebs on its shoulders. It has just begun to stir: its head lifting, its free gauntlet gripping the bench's edge to rise, green grave-fire kindling in its eye holes.",
   "a dead knight in rusted plate armour, a skeleton inside it, seated turned three-quarters toward the mercs and the viewer, its round-topped helmet with a smooth faceplate pierced by two round eye holes, no slit and no nose guard, both eye holes showing; a round rusted shield lying flat on the paving by the bench; a heavy flanged mace hanging from one gauntlet, its head resting on the paving; cobwebs on its shoulders. It has just begun to stir: its other gauntlet gripping the bench's edge to rise, green grave-fire kindling in both eye holes.")
fx(['Q19'], "her arrow has just struck the knight's left eye hole;", "her arrow has just struck the knight's eye hole nearer the mercs;")
fx(['Q19'], "the knight's head knocked back against the tomb wall.", "the knight's head knocked back against the mausoleum wall behind the bench.")
fx(['Q19'], f"standing still, {AXE} held at rest, its blade down at his hip;", "standing still, his heavy single-bladed axe held low at his side, its head down by his boot;")
# Q20
fx(['Q20'], "a heavy blacksmith's hammer raised in one hand at the top of its swing, the other hand holding a pair of long tongs that grip the blade on the anvil, his eyes on the blade; his axe leans against the anvil's block, head down.",
   "a heavy blacksmith's hammer drawn back at shoulder height in one hand, its head tilted toward the anvil, above the blade's tip; his other gloved hand pins the blade's tang end flat to the anvil; his eyes on the blade; his axe lies flat on the paving behind him.")
fx(['Q20'], "in front of it a heavy iron anvil on a squat wooden block, and on the anvil a half-finished leaf-shaped bronze blade, with no crossguard and no hilt yet, only a bare tang,",
   "to the left of it, at about 58% of the width, a heavy iron anvil on a squat wooden block, and on the anvil a half-finished leaf-shaped bronze blade ending in a thin bare spike,")
fx(['Q20'], "a rack of finished bronze grave-goods on the wall: round shields, helmets, bowls.", "a shelf of finished bronze grave-goods on the wall: round shields, round open-faced caps, bowls.")
# Q21
fx(['Q21'], "his head tipped back, eyes half closed,", "chin down, half-smiling toward the fire,")
fx(['Q21'], "sitting on a bedroll with her long legs stretched out toward the fire and crossed at the ankles, leaning back on one hand, a tin cup in the other,",
   "sitting upright on a bedroll, one knee drawn up and a forearm resting across it, long adult legs, her hard scarred face in profile toward the fire,")
fx(['Q21'], "sitting tall on a folded blanket, broad shoulders back, her mail shirt showing, one boot flat on the ground, a grown woman at ease, holding a wooden bowl of stew,",
   "sitting tall on a folded blanket with her legs folded to one side under her long robes, back straight, broad shoulders back, her mail shirt showing, a grown woman at ease, a wooden bowl of stew held low in her lap,")
fx(['Q21'], "a low canvas lean-to pitched against a tomb wall behind, two shovels laid flat on the ground under it, a lantern hanging from the lean-to's front pole.",
   "a low canvas awning sloping from a tomb wall straight down to the ground behind, no poles showing, two shovels laid flat on the ground side by side, parallel, a lantern standing on a flat stone.")
fx(['Q21'], "each in their own usual resting pose, all facing RIGHT or toward the fire, drawn at full size:", "each in their own usual resting pose, all toward the fire, adult proportions even seated:")
# Q22
fx(['Q22'], "its blade biting into the branches of the barricade.", "the pole angled steeply, his hands and the pole's far end clear above the stack, its blade biting down into the top trunk.")
fx(['Q22'], "their bushy leafy branches sticking out toward the mercs,", "short leafy branch ends sticking out straight toward the mercs,")
fx(['Q22'], "a clean gap is opening through the branches, cut boughs and leaves flying apart, wood chips spraying, the top trunk knocked askew.",
   "a deep notch is splitting down through the top trunk, cut leafy boughs and leaves flying apart, wood chips spraying, the top trunk jolted, a shower of bark bursting off.")
fx(['Q22'], "a puff of disturbed fog swirling round the gap.", "a puff of fog swirling low round the logs.")
# Q23
fx(['Q23'], "a plunder cart the robbers left behind: a heavy wooden two-wheeled cart piled with roped bales, casks and a locked strongbox, tipped down at the front where its front wheel came off; the wheel is a solid wooden disc made of three planks with no spokes, now being set back on its axle; a second solid wheel still on at the back.",
   "a plunder wagon the robbers left behind: a heavy wooden four-wheeled wagon, its front end at the left toward the mercs, piled with bales each tied with one band, casks and a locked strongbox, tipped down at the front where its near front wheel came off; that wheel is a solid round wooden disc of three planks with no spokes and no battens, just a round hub, now being set back on its axle; the back wheel still on.")
fx(['Q23'], "a heavy wooden mallet raised in one hand,", "a heavy wooden mallet swung low in one hand, mid-swing toward the hub,")
fx(['Q23'], "beside the cart's front wheel,", "beside the wagon's near front wheel,")
fx(['Q23'], "the cart's bed lifting level again.", "the wagon's bed lifting level again.")
fx(['Q23'], "held upright at his side, blade at the top;", "held upright at his side, blade at the top, against open fog, clear of any trunk;")
fx(['Q23'], "its earth banks topped with roots and ferns.", "its earth banks rising behind the road only, topped with roots and ferns.")
# Q24
fx(['Q24'], "a round wooden shield slung on his back, a short war-hammer at his belt, sitting on a low stump",
   "a short war-hammer at his belt, sitting on a low stump")
fx(['Q24'], "his shield lying flat on the ground beside him;", "his round wooden shield lying flat on the ground beside him;")
fx(['Q24'], "sitting on the ground with his back against a mossy oak root,", "facing RIGHT toward the fire, sitting on the ground with his back against a mossy oak root,")
fx(['Q24'], ", sitting on a low stump, leaning forward", ", facing RIGHT toward the fire, sitting on a low stump, leaning forward")
fx(['Q24'], "sitting tall on a folded blanket, shoulders back, a grown woman at ease, warming her open hands at the fire,",
   "sitting tall on a folded blanket with her legs folded under her long robes, back straight, shoulders back, a grown woman's stern face, warming her open hands at the fire,")
fx(['Q24'], "a rough lean-to of branches and bark against two trunks, a bedroll inside it;", "a low shelter roofed with one flat sheet of bark sloping from a trunk to the ground, a bedroll under it;")
fx(['Q24'], "green glow round them. ", "green glow round them; the fog bands stay visible behind the camp, tinted orange at their near edge. ")
# Q25
fx(['Q25'], "a round wooden shield slung on his back, a short war-hammer at his belt, waiting his turn, his shield on his arm, held low, his war-hammer hanging at his side;",
   "a short war-hammer at his belt, waiting his turn, his round wooden shield unslung on his arm, held low, his war-hammer hanging at his side;")
fx(['Q25'], "held upright at his side, blade at the top.", "held upright at his side, blade at the top, against open fog, not in front of the oak.")
fx(['Q25'], "flinching, an arm thrown up before his face;", "recoiling, his free arm flung out beside his head, his pained face showing;")
fx(['Q25'], "from his knees up past his shoulders,", "from his knees to his chest, his head clear above it,")
fx(['Q25'], "with clear foggy air between her and it.", "with thin open mist between her and it.")
fx(['Q25'], "a huge bandit twice the wolfkin's height and half again as broad,", "a huge bandit half again the wolfkin's height and half again as broad, his health bar inside the frame,")
print('reader fixes applied')

# Haiku read of Q19-Q25: all adults; Q22 read as "a wolf chopping logs" (no track, no barricade); Q25's brute no taller than the
# wolfkin (0.95) and the archer not lanky; near-crosses: Q21's two shovels, Q24's shelter poles, Q23's bale straps. Redrawn whole.
def remake(src, dst, reps):
    s = open(f'{here}/prompts/{src}.txt').read()
    for a, b in reps: assert s.count(a) == 1, (dst, a); s = s.replace(a, b)
    open(f'{here}/prompts/{dst}.txt', 'w').write(s)
remake('Q21', 'Q21b', [("two shovels laid flat on the ground side by side, parallel, a lantern standing on a flat stone.", "a lantern standing on a flat stone.")])
remake('Q22', 'Q22b', [
    ("from about 48% to 75% of the width, blocking the track, a felled-tree barricade the robbers dragged across it: three felled tree trunks stacked one on another, every trunk lying level along the track's width and parallel to the others, short leafy branch ends sticking out straight toward the mercs, the stack about as tall as the wolfkin; the track running on beyond it to the right edge.",
     "from about 48% to 72% of the width, the robbers' roadblock: a wall of felled tree trunks piled across the track so that nothing can pass, a head taller than the wolfkin, the trunks lying level one on another, their leafy crowns still on and spilling over the top, short leafy branch ends sticking out straight toward the mercs; the muddy track's two wagon ruts run from the left edge straight into the wall and come out on its far side, running on to the right edge, so the way on is plain to see beyond it."),
    ("a deep notch is splitting down through the top trunk,", "the wall is giving way where he strikes: a deep notch splitting down through the top trunk, an opening showing the track beyond,")])
remake('Q23', 'Q23b', [("piled with bales each tied with one band, casks and a locked strongbox", "piled with round casks, plain sacks and a locked strongbox")])
remake('Q24', 'Q24b', [("a low shelter roofed with one flat sheet of bark sloping from a trunk to the ground, a bedroll under it;", "a bedroll spread on the ground under the nearest oak;")])
remake('Q25', 'Q25b', [
    ("- the brute at about 71%, a huge bandit half again the wolfkin's height and half again as broad, his health bar inside the frame,",
     "- the brute at about 71%, a huge bandit, the tallest figure in the picture, his head well above the wolfkin's, about one and a half times the wolfkin's height and twice as broad, his health bar inside the frame,"),
    ("- the archer at about 87%, lanky and thin, a little taller than the front bandit,", "- the archer at about 87%, very lanky and thin, a head taller than the front bandit and half as broad,")])
print('round 6 b prompts written')

# Q25b: the brute still 0.9 x the wolfkin, the archer short. Ratios fail; Q25c pins the head tops to frame heights.
remake('Q25b', 'Q25c', [
    ("a huge bandit, the tallest figure in the picture, his head well above the wolfkin's, about one and a half times the wolfkin's height and twice as broad, his health bar inside the frame,",
     "a huge half-giant bandit, by far the tallest figure in the picture: his feet on the path line like everyone's, the top of his head at about 28% of the frame's height from the top edge, while the wolfkin's head top is at about 48%; twice as broad as the wolfkin, his health bar inside the frame,"),
    ("- the archer at about 87%, very lanky and thin, a head taller than the front bandit and half as broad,",
     "- the archer at about 87%, very lanky and thin, the top of his head at about 42% of the frame's height from the top edge, half as broad as the front bandit,")])
print('Q25c written')
