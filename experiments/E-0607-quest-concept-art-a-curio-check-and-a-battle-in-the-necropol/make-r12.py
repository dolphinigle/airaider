# E-0607 round 12 (D-1103 pt 1952): every curio a different skill, a recruit curio and a capture curio; five more quest moments.
#   The snow wastes' curios: Q43 Pack-leader skull pole (Blessing, Spirit: the storm mage's attack frames), Q44 Hunter pinned by a dead
#   elk (Save, Doctor: the hunter's work frames; recruits), Q45 Wolf-rider at rest (Capture, Intimidation: the shieldmaiden's serious
#   pose; takes a thrall); the hot-spring camp (Q39b) kept. Moments: Q46 a boss fight (the crypt's Great mausoleum, the Hollow Marshal),
#   Q47 after a fight (the robbers' woods, the corpses left lying), Q48 opening the reward (the snow wastes' Mammoth graveyard), Q49 a
#   faction quest's start (the Northern Jarldom's shieldbearer, the snow wastes), Q50 a merc taking damage (the woods, the brute's club).
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(f'{here}/make-r11.py').read())   # rounds 6-11 (rewrites their prompts unchanged)

def scene(name, kind, wx, ground, head, *args, top='shieldmaiden'):
    """compose() a non-fight scene with the figures pinned big (Q37's lines: the ground at 88%, the lead's head at 38%)"""
    compose(name, kind, wx, ground, "@@", *args)
    fx([name], f"a level walking path of {ground} across the lower third of the frame", f"a level walking path of {ground} across the bottom tenth of the frame")
    fx([name], "A wide stage:", "A close stage, the camera near the figures:")
    fx([name], "The figures are big on the stage: @@", f"The figures are big on the stage: every foot stands on a ground line at about 88% of the frame's height from the top, the top of the {top}'s head at about {head}% from the top.")
    q = f'{here}/prompts/{name}.txt'; t = open(q).read(); open(q, 'w').write(t.replace("a quiver on", "a closed quiver, a flap covering the arrows, on").replace("; The weather, over", ". The weather, over"))

HB3 = "On-screen feedback, with no lettering: a slim green health bar above each merc. The only interface is the slim health bars; no panels, frames or buttons."
SHM_HUN_STM = (f"- at about 12% of the width, {STM}, {{stm}};\n"
               f"- at about 25% of the width, {SHM}, {{shm}};\n"
               f"- at about 38% of the width, {HUN}, {{hun}}.")
STILL_STM = "standing still in her idle pose, her hands at rest"
STILL_SHM = f"standing still in her idle pose, {SHIELD} on her far arm, held low, {SPEAR} upright in her near hand, clear of the shield"
STILL_HUN = "standing still in his idle pose, his longbow held lowered, its tip to the ground"

# ---------------- Q43: the Pack-leader skull pole (Blessing, Spirit; the storm mage's attack frames)
scene('Q43', 'quest screen', WX, 'packed snow', 38,
  S_PLACE.format(room="Its wind-carved rocks: open snow among tall grey rocks carved smooth by the wind, the track running left to right."),
  "Three adult mercs, facing RIGHT, on the same path line:\n" + SHM_HUN_STM.format(
    stm="stepped out ahead of the others to about 40% of the width, calling on the spirit in her attack pose: feet planted, one arm raised high with the hand open, the other hand held out toward the pole, her eyes on it",
    shm=STILL_SHM, hun=STILL_HUN).replace("- at about 12% of the width, " + STM, "- at about 40% of the width, " + STM).replace("- at about 25% of the width, " + SHM, "- at about 12% of the width, " + SHM).replace("- at about 38% of the width, " + HUN, "- at about 25% of the width, " + HUN),
  "The curio: at about 66% of the width, the pack-leader's skull pole: one tall straight pole of grey weathered wood standing alone in the snow, with no crosspiece, "
  "topped with a huge old wolf skull, long strips of grey fur and strings of round bone beads hanging straight down from below the skull.",
  "The moment, her skill check, as the game plays it: no separate check pose, she plays her ordinary attack at the curio, and the check shows by its effect where it "
  "lands: a big ghostly wolf of pale blue light, see-through, rises out of the skull and leaps over the squad's heads; soft streams of pale blue light flow from the "
  "pole to each merc, and round each merc a soft pale-blue glow, the blessing taking hold.",
  "The particle effects, painted in as the game plays them: the ghostly blue wolf and the streams of light; round pale-blue motes drifting round the pole; the soft "
  "blue glow round each merc. " + S_SNOW,
  HB3, "Cool winter daylight through the snow, a soft pale-blue light from the spirit.", S_H, S_SAFE + " The pole stands alone, nothing crossing it.")
fx(['Q43'], "Every merc is a grown adult in their thirties or forties: the shieldmaiden is the tallest,", "Every merc is a grown adult in their thirties or forties: the shieldmaiden is the tallest,")

# ---------------- Q44: the Hunter pinned by a dead elk (Save, Doctor; the hunter's work frames; recruits a merc)
PINNED = ("a Western human woman in her late thirties, a trapper: a weathered, freckled face with faint lines at the corners of her eyes, a strong jaw, red-brown hair "
          "in a short braid; a fur-lined hooded coat, wool trousers and fur boots; a grown woman, broad-shouldered")
scene('Q44', 'quest screen', WX, 'packed snow', 38,
  S_PLACE.format(room="Its track field: a wide open snowfield trampled with hoof prints, the track running left to right."),
  "Three adult mercs, facing RIGHT, on the same path line:\n"
  f"- at about 12% of the width, {STM}, standing still and watching, her hands at rest;\n"
  f"- at about 25% of the width, {SHM}, standing still and watching, {SHIELD} on her far arm, held low, {SPEAR} upright in her near hand, clear of the shield;\n"
  f"- at about 47% of the width, kneeling in the snow beside the trapper, {HUN}, in his doctor's work pose: down on one knee, both hands binding a straight wooden "
  "splint along her lower leg with a strip of cloth, his eyes on his work; his longbow lies flat on the snow behind him.",
  f"The curio: the trapper pinned by a dead elk, at about 52% to 80% of the width: a big dead elk lying on its side in the snow, eyes closed, no wound showing, its "
  f"antlers turned away from everyone; half under its shoulder, {PINNED}, lying on her back with one leg pinned under the elk and the other leg free, propped on one "
  "elbow, her face toward the hunter, pale with pain but holding on; her own bow lying apart on the snow.",
  "The moment, his skill check, as the game plays it: no separate check pose, he plays his own work pose at the curio, and the check shows by its effect where it "
  "lands: a soft warm green glow round her leg where he binds the splint, and round pale-green motes rising off her as the pain eases; her face turning to him, "
  "grateful: she will join the squad.",
  "The particle effects, painted in as the game plays them: the soft green glow at the splint and the rising green motes; breath steaming in the cold air; " + S_SNOW,
  HB3, "Cool winter daylight through the snow, a soft green glow at the splint.", S_H,
  S_SAFE + " The elk's antlers point away from every figure; the splint lies straight along her leg; nothing crosses anything else.")

# ---------------- Q45: the Wolf-rider at rest (Capture, Intimidation; the shieldmaiden's serious pose; takes a thrall)
RIDER = ("a wolf-rider of the tribesmen, a Northern human man in his thirties: a hard, bearded face, wild dark hair, a heavy fur cloak over a padded hide-coloured "
         "jerkin, fur boots, a curved bone whistle on a cord at his neck; a grown man")
scene('Q45', 'quest screen', WX, 'packed snow', 38,
  S_PLACE.format(room="Its hunters' camp ruin: the snow-covered stones of an old camp, a small fire burning low by a fallen tent."),
  "Three adult mercs, facing RIGHT, on the same path line:\n"
  f"- at about 12% of the width, {STM}, standing still and watching, her hands at rest;\n"
  f"- at about 25% of the width, {HUN}, standing still and watching, his longbow held lowered, its tip to the ground;\n"
  f"- stepped out ahead of both, at about 42% of the width, {SHM}, in her serious pose: standing squarely, feet planted, {SHIELD} held up before her on her far arm, "
  f"{SPEAR} upright in her near hand, clear of the shield, chin lowered, a hard, cold stare fixed on him.",
  f"The curio: the wolf-rider at rest, at about 66% of the width, by his low fire: {RIDER}, caught resting, half-risen from his seat on the snow, leaning back away "
  "from her, both empty hands raised before him in surrender, his face startled and cowed; his long knife dropped in the snow at his feet; his wolf nowhere near.",
  "The moment, her skill check, as the game plays it: no separate check pose, she plays her serious pose at the curio, and the check shows by its effect where it "
  "lands: a wide ring of cold blue light rolling out from her over the snow toward him, a soft cold blue glow round him as his nerve breaks; he gives in, and will "
  "be taken as a thrall.",
  "The particle effects, painted in as the game plays them: the rolling ring of cold blue light on the snow; the soft blue glow round him; sparks and thin smoke "
  "rising from his low fire. " + S_SNOW,
  HB3, "Cool winter daylight through the snow, cold blue from the ring, warm orange from his fire.", S_H,
  S_SAFE + " The fallen tent's poles lie flat and apart, none crossing another.")

# ---------------- Q46: a boss fight in the crypt's Great mausoleum
BOSS = ("The boss on the right, facing LEFT toward the mercs: the Hollow Marshal, a giant armoured skeleton commander, about 75% of the frame's height, its skull "
        "near the top of the frame with room for its health bar above, twice as broad as the orc, drawn by the same hand as the mercs in their super-deformed style: "
        "a big round skull with cold violet fire in its eye sockets, a tall dented bronze helmet with a long tattered crimson crest, heavy plate armour of dark bronze, "
        "a torn crimson cloak, a huge round bronze shield on one arm and a long heavy leaf-shaped bronze blade with no crossguard in the other hand; behind it a dark "
        "boss aura: slow rising smoke of deep violet and black, edged in violet light, the mark of a boss. Two small skeleton warriors stand at its feet, one at "
        "about 58% and one at about 92% of the width, as tall as the women, each with a round bronze shield and a leaf-shaped blade with no crossguard.\n")
fight('Q46', 'orc', 'worn flagstones', ONE.format(who='orc'),
  "The place: the necropolis's great mausoleum, inside, at night. Its great hall: a vast stone hall of the dead, tall plain round pillars, rows of stone burial "
  "niches in the walls, every niche plain and dark, a high domed ceiling lost in shadow, two great iron braziers burning with green grave-fire at about 50% and 97% "
  "of the width, their tops below the fighters' shoulders, each a deep round bowl on a short thick pedestal; a raised stone dais behind the boss. Low mist drifts over "
  "the floor below ankle height, so every foot shows.",
  crypt_ocp({'orc': "swinging in his attack pose: stepped forward into the gap, his heavy single-bladed axe swung round in both hands at full stretch, its blade meeting "
             "the boss's huge shield"}, "")
  .replace(SKEL3, BOSS),
  None,
  "The moment, the one attack: where the orc's axe meets the boss's huge shield, at about 60% of the width, a big round soft ball of bright white-and-orange light "
  "like a glowing bubble, a thick bright yellow-orange swing arc in front of the orc's body, clear of every haft and blade, small round flecks of bronze flying off "
  "the shield; the boss does not give ground, the small orc against the giant. " + OVER,
  "The particle effects, painted in as the game plays them: the round hit flash, the swing arc and the bronze flecks; the boss's dark violet smoke aura rising behind it; "
  "violet fire in its eyes; green grave-fire in the braziers and the small skeletons' eyes; pale mist drifting low. " +
  STATUS8.format(list=stlist(
    "the priestess is guarded: a bright dome of glowing blue light round her, a hand's width beyond her outline, its surface a soft honeycomb pattern of glowing "
    "hexagons with a bright blue rim, her marker a blue disc with a small round shield shape;")),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each small skeleton; above the boss, inside the "
  "top of the frame, a long, thick dark-red health bar with a gold rim, much longer than the others, about a tenth of it gone. " + UI3,
  "Dark hall at night, green grave-fire from the braziers, violet from the boss, warm orange from the hit.",
  C_H3B.replace("the skeletons differ in size as listed", "the boss towers over everyone"), SAFE_C.replace("Every grave marker is a round-topped slab, an obelisk, an urn or a box tomb; ", ""))
fx(['Q46'], "the brute's at about 26%", "the boss's at about 14%")
fx(['Q46'], "and the catfolk at about 25%, the orc at about 40%; open paving from 46% to 51%", "and the catfolk at about 25%, the orc at about 40%; open floor from 46% to 51%") if False else None
fx(['Q46'], "a narrow strip of open paving between them", "a narrow strip of open floor between them")

# ---------------- Q47: after the fight in the robbers' woods, the corpses left lying
scene('Q47', 'quest screen', ", in the quest's weather: fog, just after a won fight", 'a muddy forest track', 38,
  W_GLADE8,
  "The three adult mercs on the left, facing RIGHT, on the same path line, each in their own victory pose:\n"
  f"- at about 12% of the width, {ELF}, in her victory pose: standing tall, one hand on her hip, the other raised with a small flame dancing above the open palm, a "
  "calm, satisfied smile;\n"
  f"- at about 25% of the width, {CARP.replace(', a short war-hammer at his belt', '').replace(', a round wooden shield slung on his back', '')}, in his victory pose: "
  "his round wooden shield raised high on his arm in triumph, his other fist clenched, grinning;\n"
  f"- at about 39% of the width, {WOLF}, in his victory pose: his head thrown back in a howl, {GLAIVE} held upright beside him, blade at the top.",
  "The fallen: on the track to the right, from about 55% to 92% of the width, the three defeated bandits lie where they fell, each a still corpse in its own "
  "corpse pose: the first bandit on his back with his arms flung out and his round shield lying beside him; the half-giant brute face-down with his studded club "
  "lying apart beside him; the thin archer on his side, his bow lying apart beside him. Their eyes are closed; no blood, no wounds; dark scuffs in the mud round "
  "them. They no longer have health bars.",
  "The moment, as the game plays it: the fight is won; the bodies stay where they fell for the rest of the room; a few soft round motes of pale gold light rise "
  "from each body and drift toward the mercs, the fight's reward.",
  "The particle effects, painted in as the game plays them: the soft gold motes rising from the fallen and drifting toward the mercs; the small flame in the elf's "
  "palm; a swirl of fog settling back over the track. " + W_FOG8,
  "On-screen feedback, with no lettering: a slim green health bar above each merc, each a little short of full. The only interface is the slim health bars; no "
  "panels, frames or buttons.",
  "Soft, cool, diffuse grey morning light through the fog, a soft gold from the motes.", W_H,
  W_SAFE + " Every dropped weapon lies flat and apart, none crossing another or a body.", top='wolfkin')
fx(['Q47'], "bare a muddy forest track all the way", "bare muddy track all the way")
fx(['Q47'], "beading on leaves, fur and steel.", "beading on leaves, ferns and the ground.")

# ---------------- Q48: opening the reward at the snow wastes' Mammoth graveyard
scene('Q48', 'quest screen', ", the end of the quest, in the quest's weather: snowfall", 'packed snow', 38,
  S_PLACE.format(room="Its mammoth graveyard: a hollow of snow among the huge bleached bones of ancient mammoths, great curved tusks rising out of the drifts, "
                      "each tusk curving up and apart from the others, none crossing another, a giant mammoth skull half buried behind."),
  "Three adult mercs gathered round the reward, each in their own victory pose:\n"
  f"- at about 14% of the width, {STM}, in her victory pose: standing tall, one hand raised high with blue-white light crackling softly round it, a wide proud smile;\n"
  f"- at about 30% of the width, {HUN}, in his victory pose: his longbow raised over his head in one hand, laughing;\n"
  f"- at about 70% of the width, to the right of the chest, facing LEFT toward the others, {SHM}, in her victory pose: {SHIELD} raised high on her far arm, "
  f"{SPEAR} held upright in her near hand, clear of the shield, her head thrown back in a shout of triumph.",
  "The reward, at about 50% of the width, between them: a big old wooden chest dug out of the snow, plain dark wood with two plain iron bands running round it "
  "and a round iron lock-plate, its lid thrown open; out of it pours a column of warm golden light, and floating up in the light, turning slowly: gold coins, a "
  "silver ring, a round blue gem, a small rolled scroll tied with a cord and a rune-carved bone amulet.",
  "The moment, as the game plays it: the quest's reward opens, and its rarity shows by its light: a rich gold, with round gold sparkles of light bursting out of "
  "the chest and raining down softly round it.",
  "The particle effects, painted in as the game plays them: the column of golden light and the slowly turning rewards; round gold motes bursting up and drifting "
  "down; a soft gold glow on the mercs' faces and on the snow round the chest. " + S_SNOW,
  HB3, "Cool winter daylight through the snow, a warm gold glow from the chest.", S_H,
  S_SAFE + " The chest's iron bands run only round it, side to side, never crossing; every tusk curves apart from the others.")

# ---------------- Q49: a faction quest's start: the Northern Jarldom's shieldbearer at the edge of the snow wastes
ENVOY = ("the Jarl's shieldbearer, the Northern Jarldom's envoy, a Northern human man in his forties: a weathered, hard face, a short iron-grey beard braided at the "
         "chin, pale steady eyes; tall and broad; a slate-grey cloak over a mail shirt, fur boots, a plain round slate-grey shield with a white rim and a plain "
         "round iron boss slung on his back, an axe hanging at his belt")
scene('Q49', 'quest screen', ", the start of a faction quest, in the quest's weather: snowfall", 'packed snow', 38,
  S_PLACE.format(room="Its edge: where a frozen road from the mountains ends at the open snow, a tall stone cairn beside the road, the wastes stretching away "
                      "white behind."),
  "Three adult mercs have come up the road from the left, standing still in their idle poses, facing RIGHT, listening:\n"
  f"- at about 12% of the width, {STM}, her hands at rest;\n"
  f"- at about 25% of the width, {HUN}, his longbow held lowered, its tip to the ground;\n"
  f"- at about 38% of the width, {SHM}, {SHIELD} on her far arm, held low, {SPEAR} upright in her near hand, clear of the shield.",
  f"The faction's representative, at about 64% of the width, facing LEFT toward the mercs: {ENVOY}, standing square and speaking, one gloved hand held out "
  "pointing past them toward the wastes; beside him, planted in the snow at about 75%, one tall straight pole with no crosspiece, and hanging from its top a long "
  "narrow pennant in the Jarldom's colours, slate grey with a white border, flapping in the wind; behind him, at about 85%, his shaggy grey pony waits, loaded "
  "with a small chest of silver.",
  "The moment, as the game plays it: a faction quest begins with the faction's envoy giving the job; a soft slate-and-white glow round the envoy and the pennant "
  "marks him as the faction's man.",
  "The particle effects, painted in as the game plays them: the soft slate-and-white glow round the envoy; the pennant flapping; breath steaming in the cold; " + S_SNOW,
  HB3, "Cool, soft white winter daylight through the snow.", S_H + " The envoy is as tall as the shieldmaiden.",
  S_SAFE + " The pennant pole stands alone with no crosspiece; the envoy's axe hangs straight down at his side.")

# ---------------- Q50: a merc taking damage in the robbers' woods (the brute's club on the carpenter)
fight('Q50', 'wolfkin', 'a muddy forest track', ", in the quest's weather: fog. Fighters act one at a time: this instant is the bandit brute's attack, and every other fighter stands still in their idle pose, waiting their turn", W_GLADE8,
  woods3("standing in her idle pose, waiting her turn, her hands at rest",
         "The brute, the second bandit, attacks in his attack pose: lunged forward into the gap, his giant studded club brought down in both hands onto the "
         "wolfkin; the first bandit and the archer stand in their idle pose, facing LEFT toward the mercs.\n")
  .replace("standing in his idle pose, waiting his turn ahead of the others, to their right, " + GLAIVE + ", held upright at his side, blade at the top, below his health bar, against open fog",
           "struck, in his hurt pose: knocked back a step, " + GLAIVE + " still in his hands, held upright beside him, his face wincing, his whole figure under a "
           "brief see-through white flash, every line of his drawing showing through, no wound or blood on him")
  .replace("standing in his idle pose, waiting his turn, his round wooden shield on his arm, held low, his war-hammer's head tucked behind his shield;",
           "standing in his idle pose, waiting his turn, his round wooden shield on his arm, held low;")
  .replace("in three builds, facing LEFT,", "in three builds, all three facing LEFT toward the mercs, each in three-quarter view, face, chest and toes pointing toward the left edge of the frame, never his back,"),
  None,
  "The moment, the one attack, a merc hit: where the brute's club lands on the wolfkin's shoulder, at about 44% of the width, a big round soft burst of "
  "bright red-orange light like a glowing bubble, with no rays or points, a puff of grey fur-dust and round sparks flying off, a thick dull-red swing arc trailing "
  "the club; the wolfkin's health bar drops: a bright white segment at its right end, fading, shows the health just lost. " + OVER,
  "The particle effects, painted in as the game plays them: the round red-orange hit burst, the splinters and the club's swing arc; the white flash over the struck "
  "wolfkin; a swirl of fog pushed out by the blow. " + W_FOG8,
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit; the wolfkin's bar now less than half "
  "full, a bright white segment fading at its right end where the health was just lost. " + UI3,
  "Soft, cool, diffuse grey morning light through the fog, red-orange from the hit.", W_H + " The bandits differ in size as listed.", W_SAFE)
for a, b in (("bare a muddy forest track all the way", "bare muddy track all the way"),
             ("his war-hammer's head tucked behind his shield;", ""), (", a short war-hammer at his belt", ""),
             ("twice as broad as the wolfkin", "a third broader than the wolfkin"),
             ("by far the tallest figure in the picture,", "about 64% of the frame's height, the tallest figure,"),
             ("beading on leaves, fur and steel.", "beading on leaves, ferns and the ground."),
             ("the front bandit", "the first bandit"), ("his health bar and marker inside the frame", "his health bar inside the frame"),
             ("thickest behind the figures and only a thin haze in front of them, never over a face;", "thickest behind the figures, no fog in front of them;")):
    q = f'{here}/prompts/Q50.txt'; t = open(q).read(); open(q, 'w').write(t.replace(a, b))
fx(['Q46'], "a round silver disc with a scalloped petal edge, like a sunflower", "a round silver disc with a wavy rounded rim, no rays")
fx(['Q46'], "with a full womanly figure, high cheekbones,", "with a full womanly figure, narrow eyes with heavy lids, high cheekbones,")
print('round 12 prompts written: Q43-Q50')

# the round 11 reader fixes to the snow wastes' squad, for the new snow pictures; Q43's squad in left-to-right order
SN12 = ['Q43', 'Q44', 'Q45', 'Q48', 'Q49']
fx(SN12, "fur boots, a longbow, a closed quiver, a flap covering the arrows, at his hip", "fur boots, a closed quiver at his hip, its flap covering the arrows")
fx(SN12, "long ash-blond hair in two thick braids", "long ash-blond hair in one thick braid down her back")
fx(SN12, "a strong jaw, narrow pale eyes and a hard, steady look", "a strong jaw, narrow pale eyes with heavy lids and a hard, steady look")
fx(SN12, "the shieldmaiden is the tallest, the hunter about her height, the mage about nine tenths of her height.", "the shieldmaiden is the tallest, the hunter and the mage each about nine tenths of her height.")
q = f'{here}/prompts/Q43.txt'; t = open(q).read()
a = t.index("- at about 40% of the width, a Southern"); b = t.index("- at about 12% of the width, a Northern"); c = t.index("- at about 25% of the width, a Western"); e = t.index("\n\n", c)
L_stm, L_shm, L_hun = t[a:b].rstrip('\n'), t[b:c].rstrip('\n'), t[c:e]
L_stm = L_stm.replace("stepped out ahead of the others to about 40% of the width, calling", "stepped out ahead of the others, calling").rstrip(';.') + '.'
L_shm = L_shm.rstrip(';.') + ';'; L_hun = L_hun.rstrip(';.') + ';'
t = t[:a] + L_shm + '\n' + L_hun + '\n' + L_stm + t[e:]
open(q, 'w').write(t)
print('round 12 snow fixes applied')

# ---- reader fixes (two zero-context Opus readers)
SC12 = ['Q43', 'Q44', 'Q45', 'Q47', 'Q48', 'Q49']
for n in SC12:
    q = f'{here}/prompts/{n}.txt'; t = open(q).read()
    t = t.replace("across the bottom tenth of the frame, running on unbroken", "across the bottom eighth of the frame, its far edge at about 86%, running on unbroken")
    open(q, 'w').write(t)
WOODS = ['Q47', 'Q50']
fx(WOODS, "Mossy roots, ferns and brambles, fallen leaves on the ground;", "Ferns and low round bushes, fallen leaves on the ground;")
fx(WOODS, "a single curved blade on the end of a long wooden pole", "a single curved blade running straight on up from the end of a long wooden pole, in line with it, no hook, spike or crossguard")
# Q43
fx(['Q43'], "topped with a huge old wolf skull,", "topped with a huge old wolf skull seen from the front, round and narrow, its muzzle tipped down toward the squad, the skull at about the shieldmaiden's head height,")
fx(['Q43'], "her eyes on it.", "her eyes on it; no lightning or bolt from her hands, only the blue spirit-light answers her.")
fx(['Q43'], "a big ghostly wolf of pale blue light, see-through, rises out of the skull and leaps over the squad's heads; soft streams of pale blue light flow from the pole to each merc, and round each merc a soft pale-blue glow, the blessing taking hold.",
   "a big ghostly wolf of pale blue light, see-through, rises out of the skull and stands in the air just above the pole, calm, head raised in a silent howl; three soft streams of pale blue light arc high from the pole over the heads, one ending at each merc, none crossing another, a weapon or a figure; round each merc a soft pale-blue glow, and one wide ring of pale blue light on the snow under all three, the blessing taking hold.")
fx(['Q43'], "the ghostly blue wolf and the streams of light;", "the ghostly blue wolf above the pole and the three arcing streams of light;")
fx(['Q43'], "The pole stands alone, nothing crossing it.", "No solid object crosses the pole.")
# Q44
fx(['Q44'], "a weathered, freckled face with faint lines at the corners of her eyes, a strong jaw, red-brown hair in a short braid;", "a weathered, sun-lined face with crow's feet at the corners of her eyes, a strong jaw, red-brown hair with grey threads in a short braid;")
fx(['Q44'], "in his doctor's work pose: down on one knee, both hands binding a straight wooden splint along her lower leg with a strip of cloth, his eyes on his work;",
   "in his healer's work pose: down on one knee, kneeling tall, both hands binding a straight wooden splint along her forearm with two plain straight cloth bands, side by side, his eyes on his work;")
a0 = "The curio: the trapper pinned by a dead elk"
q = f'{here}/prompts/Q44.txt'; t = open(q).read(); i = t.index(a0); j = t.index("\n\n", i)
t = t[:i] + ("The curio: the trapper pinned by a dead elk: a big dead elk cow with no antlers, lying on its side from about 62% to 86% of the width, its head at the right end, "
  "eyes closed, no wound showing; in front of its hindquarters, " + PINNED + ", lying on her back from about 50% to 64%, head and shoulders to the left by the hunter, "
  "in her hurt pose, propped on one elbow, both legs running right under the elk's hindquarters, pinned; her near forearm held out to the hunter; her trousers and "
  "coat whole, no blood, no wound; her own bow lying apart on the snow.") + t[j:]
open(q, 'w').write(t)
fx(['Q44'], "a soft warm green glow round her leg where he binds the splint, and round pale-green motes rising off her as the pain eases; her face turning to him, grateful: she will join the squad.",
   "a soft warm green glow round her arm where he binds the splint, and round pale-green motes rising off her as the pain eases; her face pale but smiling up at him, grateful, her free hand resting on his arm; and above her a slim green health bar fading in, like the mercs': she joins the squad.")
fx(['Q44'], "The elk's antlers point away from every figure; the splint lies straight along her leg;", "The splint lies straight along her forearm;")
fx(['Q44'], "On-screen feedback, with no lettering: a slim green health bar above each merc.", "On-screen feedback, with no lettering: a slim green health bar above each merc, and the new one fading in above her.")
# Q45
fx(['Q45'], "a hard, cold stare fixed on him.", "a hard, cold stare fixed on the wolf-rider ahead of her.")
fx(['Q45'], f"{SPEAR} upright in her near hand, clear of the shield, chin lowered", f"{SPEAR} upright in her near hand, held at her side behind the shield's back edge, its shaft clear of the shield, chin lowered")
fx(['Q45'], "a small fire burning low by a fallen tent.", "a collapsed hide tent lying in a low heap, no poles showing.")
fx(['Q45'], "The curio: the wolf-rider at rest, at about 66% of the width, by his low fire:", "The curio: the wolf-rider at rest, at about 66% of the width, facing LEFT toward her in three-quarter view, alone, no animal anywhere in the picture, his low fire of glowing embers in a ring of round stones behind him at about 78%, no logs showing:")
fx(['Q45'], "caught resting, half-risen from his seat on the snow, leaning back away from her, both empty hands raised before him in surrender, his face startled and cowed; his long knife dropped in the snow at his feet; his wolf nowhere near.",
   "caught resting, in his hurt pose, flinching back from her, empty hands up before his face, startled and cowed; his long knife dropped flat in the snow at his feet.")
fx(['Q45'], "a soft cold blue glow round him as his nerve breaks; he gives in, and will be taken as a thrall.", "a soft cold blue glow round him as his nerve breaks, and a soft ring of blue light closing round his wrists: he gives in, taken as a thrall.")
fx(['Q45'], "sparks and thin smoke rising from his low fire.", "round orange embers and thin smoke rising from his low fire.")
fx(['Q45'], "The fallen tent's poles lie flat and apart, none crossing another.", "The fallen tent is a low rounded heap.")
# Q46
fx(['Q46'], "this instant is the orc's attack, and every other merc stands still in their idle pose, waiting their turn", "this instant is the orc's attack, and every other fighter stands still in their idle pose, waiting their turn")
fx(['Q46'], "The boss on the right, facing LEFT toward the mercs:", "The boss on the right, at about 72% of the width, in its idle pose, its shield held before it with the shield's front edge at about 59%, facing LEFT toward the mercs:")
fx(['Q46'], "its skull near the top of the frame with room for its health bar above,", "the top of its helmet and crest at about 14% from the top of the frame, its health bar above at about 8%,")
fx(['Q46'], "Two small skeleton warriors stand at its feet, one at about 58% and one at about 92% of the width, as tall as the women, each with a round bronze shield and a leaf-shaped blade with no crossguard.",
   "One small skeleton warrior stands behind it to the right, at about 90% of the width, in its idle pose, as tall as the women, its ribs covered by a bronze breastplate, a round bronze shield and a leaf-shaped blade with no crossguard.")
fx(['Q46'], "tall plain round pillars, rows of stone burial niches in the walls, every niche plain and dark,", "tall plain round pillars with no capitals or beams, between them single round-arched burial niches set apart from each other, plain and dark,")
fx(['Q46'], "two great iron braziers burning with green grave-fire at about 50% and 97% of the width, their tops below the fighters' shoulders, each a deep round bowl on a short thick pedestal;",
   "two great iron braziers far back against the side walls, small with distance, at about 30% and 85% of the width, behind the fighters, burning with green grave-fire, each a deep round bowl on a short thick pedestal;")
fx(['Q46'], "the orc at about 40%; open paving from 46% to 51%", "the orc at about 44%; open floor from 50% to 58%")
fx(['Q46'], "his heavy single-bladed axe swung round in both hands at full stretch, its blade meeting the boss's huge shield", "his heavy single-bladed axe in both hands, the haft angled up and forward from his hip, its blade meeting the boss's huge shield")
fx(['Q46'], "a round silver disc with a wavy rounded rim, no rays", "a plain round silver disc pendant")
fx(['Q46'], "a slim red health bar above each small skeleton;", "a slim red health bar above the small skeleton;")
q = f'{here}/prompts/Q46.txt'; t = open(q).read(); t = t.replace("\nno two weapons cross each other", "\nNo two weapons cross each other"); open(q, 'w').write(t)
# Q47
fx(['Q47'], f"{ELF}, in her victory pose:", f"{ELF}, visibly in her late thirties, in her victory pose:")
fx(['Q47'], "the other raised with a small flame dancing above the open palm,", "the other raised with a small round ball of soft flame floating above the open palm,")
fx(['Q47'], "The fallen: on the track to the right, from about 55% to 92% of the width, the three defeated bandits lie where they fell, each a still corpse in its own corpse pose: the first bandit on his back with his arms flung out and his round shield lying beside him;",
   "The fallen: on the track to the right, from about 50% to 97% of the width, apart from each other, the three defeated bandits lie where they fell, each a still corpse in its own compact, crumpled corpse pose, heads toward the mercs: the first bandit on his back, arms at his sides, his round shield lying beside him; the brute the biggest, a huge heap about half again as long as the others,")
fx(['Q47'], "the half-giant brute face-down with his studded club lying apart beside him;", "face-down, his studded club lying apart beside him;")
fx(['Q47'], "dark scuffs in the mud round them.", "churned mud and boot prints round them.")
fx(['Q47'], "the small flame in the elf's palm;", "the small round ball of flame above the elf's palm;")
# Q48
q = f'{here}/prompts/Q48.txt'; t = open(q).read(); i = t.index("Three adult mercs gathered round the reward"); j = t.index("\n\n", i)
t = t[:i] + ("Three adult mercs on the left, facing RIGHT toward the reward, each in their own victory pose:\n"
  f"- at about 12% of the width, {STM.replace(' and a calm, commanding look', ' and a calm, commanding look')}, in her victory pose: standing tall, one hand raised high in a soft round glow of blue-white light, a wide proud smile;\n"
  f"- at about 25% of the width, {HUN}, in his victory pose: his longbow held up high and upright in one hand beside his head, laughing;\n"
  f"- at about 38% of the width, {SHM}, in her victory pose: {SHIELD} raised high on her far arm, {SPEAR} upright in her near hand, clear of the shield, her head thrown back in a shout of triumph.") + t[j:]
open(q, 'w').write(t)
fx(['Q48'], "The reward, at about 50% of the width, between them: a big old wooden chest dug out of the snow, plain dark wood with two plain iron bands running round it and a round iron lock-plate,",
   "The reward, at about 58% of the width, in front of them: a big old wooden chest dug out of the snow, about as tall as a merc's waist and a fifth of the frame wide, plain dark wood with two plain iron bands running horizontally round its sides, parallel to the lid's edge, no straps over the lid, and a round iron lock-plate,")
fx(['Q48'], "gold coins, a silver ring, a round blue gem, a small rolled scroll tied with a cord and a rune-carved bone amulet.", "plain smooth gold coins with nothing stamped on them, a silver ring, a smooth round blue gem, a closed scroll tied with a cord, no writing showing, and a bone amulet carved with plain round dots.")
fx(['Q48'], "round gold sparkles of light bursting out of the chest", "round gold motes of light bursting out of the chest")
fx(['Q48'], "among the huge bleached bones of ancient mammoths, great curved tusks rising out of the drifts, each tusk curving up and apart from the others, none crossing another, a giant mammoth skull half buried behind.",
   "among the remains of ancient mammoths: only a few great curved tusks rising out of the drifts, each curving up and apart from the others, none crossing another, and one giant mammoth skull half buried behind, no ribs or other bones.")
fx(['Q48'], "the column of golden light and the slowly turning rewards;", "the column of golden light, the brightest thing in the picture, and the slowly turning rewards;")
fx(['Q48'], "a soft gold glow on the mercs' faces and on the snow round the chest.", "a soft gold glow on the mercs' faces and on the snow round the chest.")
# Q49
fx(['Q49'], "a slate-grey cloak over a mail shirt,", "a dark slate cloak over a mail shirt, rim-lit,")
fx(['Q49'], "an axe hanging at his belt", "an axe hanging head-down at his belt, its blade tucked behind his hip")
fx(['Q49'], "a tall stone cairn beside the road,", "far behind at about 50% of the width, small with distance, a tall rounded cone of piled grey stones, no arms,")
fx(['Q49'], "standing square and speaking, one gloved hand held out pointing past them toward the wastes;", "in his idle pose, standing square, a rolled letter tied with a plain cord held out toward the mercs in one gloved hand;")
fx(['Q49'], "slate grey with a white border, flapping in the wind;", "slate grey with a white border, plain, no emblem, flapping in the wind;")
fx(['Q49'], "his shaggy grey pony waits, loaded with a small chest of silver.", "his shaggy grey pony waits, facing LEFT, side-on, saddled, plain saddlebags at its sides.")
fx(['Q49'], "a soft slate-and-white glow round the envoy and the pennant marks him as the faction's man.", "a soft glow of pale silver-blue light behind him and a soft ring of slate-blue light on the snow at his feet mark him as the faction's man.")
fx(['Q49'], "the soft slate-and-white glow round the envoy;", "the soft silver-blue glow behind the envoy and the ring at his feet;")
# Q50
q = f'{here}/prompts/Q50.txt'; t = open(q).read()
i = t.index("- the first bandit at about 57% of the width"); j = t.index("\n", t.index("- the archer at about 87%"))
t = t[:i] + ("- the brute at about 60% of the width, first in the foes' line, nearest the gap, a huge half-giant bandit, about 64% of the frame's height, the tallest figure, a third broader than the wolfkin, a big belly and heavy arms, a giant wooden club with iron studs, his health bar inside the frame;\n"
  "- the first bandit at about 77%, as tall as the carpenter, a round wooden shield and a short hatchet;\n"
  "- the archer at about 91%, very lanky and thin, half as broad as the first bandit, holding only a short bow, a closed quiver, a flap covering the arrows, on his back.") + t[j:]
t = t.replace("The brute, the second bandit, attacks in his attack pose:", "The brute, nearest the mercs, attacks in his attack pose:")
open(q, 'w').write(t)
fx(['Q50'], GLAIVE.replace("a single curved blade on the end of a long wooden pole", "a single curved blade running straight on up from the end of a long wooden pole, in line with it, no hook, spike or crossguard") + " still in his hands, held upright beside him,", "the glaive held upright on his far side, behind him, clear of the club,")
fx(['Q50'], "a big round soft burst of bright red-orange light like a glowing bubble, with no rays or points, a puff of grey fur-dust and round sparks flying off, a thick dull-red swing arc trailing the club;",
   "a big round soft burst of bright white-and-orange light like a glowing bubble, with no rays or points, a puff of grey fur-dust and round sparks flying off, a thick pale yellow swing arc trailing the club;")
fx(['Q50'], "the round red-orange hit burst, the splinters and the club's swing arc;", "the round white-and-orange hit burst, the grey fur-dust and round sparks and the club's swing arc;")
fx(['Q50'], "a swirl of fog pushed out by the blow.", "a swirl of fog pushed back behind the wolfkin.")
fx(['Q50'], "The only interface is the slim health bars and their round markers; no panels, frames or buttons.", "The only interface is the slim health bars; no panels, frames or buttons.")
fx(['Q50'], "red-orange from the hit.", "white and orange from the hit.")
print('round 12 reader fixes applied')

# Q44b: the trapper read near a teen (6/10: freckles, a round face, a small build) and her fur coat merged with the elk; her bar floated off
lines_replace('Q44', 'Q44b', [
  (PINNED,
   "a Western human woman in her mid-forties, a trapper: a long, lined, weathered face with deep crow's feet and smile lines, a strong square jaw, narrow tired eyes, no freckles, grey-streaked dark hair tied back; a big, broad, strong build with heavy shoulders; a dark green quilted coat and wool trousers, so she stands out clearly from the elk's brown fur"),
  ("and above her a slim green health bar fading in, like the mercs': she joins the squad.", "and just above her head a slim green health bar fading in, like the mercs': she joins the squad.")])

# round 13 (pt 1957): the capture shows the captive bound and ready for transport; an edit of Q45 round the captive only
BOUND = ("Edit the attached picture. Keep everything in it exactly as it is (the framing, the snow, the three mercs on the left, their poses and faces, "
  "the ring of cold blue light on the snow, the health bars, the light, the colours and the art style) and change only the bearded wolf-rider on the right:\n\n"
  "He has been taken captive and is ready to be hauled away: he kneels on the snow facing LEFT toward the mercs, head bowed, beaten, his wrists bound together "
  "before him with rope wound round them in plain parallel turns, a soft glow of cold blue light still round the rope; from his bound wrists a single rope lead "
  "runs down in one smooth curve, crossing nothing, to a small wooden hand-sled on the snow just behind him, packed for the road with a rolled fur and a sack, a "
  "towing rope coiled flat on it. His long knife lies flat in the snow, out of his reach. He is a grown man, his face and clothes as before, no wound or blood.\n\n"
  "Nothing else changes. No text, letters or numbers anywhere.\n")
for n in ('Q45e1', 'Q45e2'): open(f'{here}/prompts/{n}.txt', 'w').write(BOUND)
