# E-0607 round 11 (D-1103 pt 1939): the final concept sets, and a third location.
#   Finals: Q34 crypt melee and Q35 crypt ranged (the round 4 fights redrawn to the rulings since: three bigger mercs, effects laid
#   over unchanged sprites, statuses), Q36 woods melee (new). The snow wastes (Mountains / Frozen North x Beasts, tundra, snowfall,
#   locations.json): Q37 attack curio (White wolf in the drift, Ranged), Q38 work curio (Giant ram's horn, Crafting), Q39 rest
#   (Hot spring rocks, Survival), Q40 melee, Q41 ranged, Q42 magic (lightning).
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(f'{here}/make-r9.py').read())   # rounds 6-10 (rewrites their prompts unchanged)

def fight(name, lead, ground, *args):
    """compose() a fight with the pinned figure size (round 8: the head and ground lines, not a ratio) and the overlay rule"""
    compose(name, 'battle screen', *args[:1], ground, "@@", *args[1:])
    fx([name], f"a level walking path of {ground} across the lower third of the frame, running on unbroken to the bottom edge",
       f"a level walking path of {ground} across the bottom tenth of the frame, running on unbroken to the bottom edge")
    fx([name], "A wide stage:", "A close stage, the camera near the fighters:")
    fx([name], "The figures are big on the stage: @@", PIN.format(lead=lead) + " The three mercs fill the left half of the stage.")
    q = f'{here}/prompts/{name}.txt'; t = open(q).read(); open(q, 'w').write(t.replace("a quiver on", "a closed quiver, a flap covering the arrows, on"))

ONE = ". Fighters act one at a time: this instant is the {who}'s attack, and every other merc stands still in their idle pose, waiting their turn"
FLASH = "the target shows its own hurt pose, its whole figure under a brief see-through white flash, every line of its drawing showing through"
UI3 = "The only interface is the slim health bars and their round markers; no panels, frames or buttons."

# ---------------- finals: the crypt's melee and ranged (the round 4 squad: priestess, catfolk, orc)
C_H3B = ("Every merc is a grown adult in their thirties or forties: the orc is the tallest and broadest, each woman about nine tenths of his height; "
         "the skeletons differ in size as listed.")
SKEL3 = (SKEL.replace("- the front skeleton,", "- the first skeleton,").replace("a hulking skeleton, the tallest figure in the picture, half again as broad as the orc",
         "a hulking skeleton, about 62% of the frame's height, the tallest figure, a little broader than the orc").replace("a quiver on its back", "a quiver on its back"))
def crypt_ocp(act, foes):
    return ("One horizontal battle line, the two sides facing each other on the same path line, a narrow strip of open paving between them, the two lines close.\n\n"
            "The squad on the left, three adult mercs facing RIGHT, big, listed from left to right: the priestess at about 10% of the width, the catfolk at about 25%, "
            "the orc at about 40%; open paving from 46% to 51%:\n"
            f"- the priestess, {PRI}, {act.get('pri', 'standing in her idle pose, waiting her turn, her hands at rest, ' + CHARM.replace('a round silver disc edged all round with many small short rays, like a sunflower', SUNC))};\n"
            f"- the catfolk, {CAT}, {act.get('cat', 'standing in her idle pose, waiting her turn, her longbow held lowered, its tip to the ground, an arrow held down along her thigh, parallel to the bow')};\n"
            f"- the orc, {ORC}, {act.get('orc', 'standing in his idle pose, waiting his turn, the rightmost merc, on the same path line, his heavy single-bladed axe held low at his side, its head down by his boot')}.\n\n"
            + SKEL3 + foes)
C_ROW8 = C_ROW.replace("two iron braziers behind the path at about 30% and 80% of the width,", "two iron braziers standing back against the mausoleum walls, behind the figures, at about 48% and 97% of the width,")
SAFE_C = "Every grave marker is a round-topped slab, an obelisk, an urn or a box tomb; no two weapons cross each other, each skeleton's weapon held clear of its shield; no loose bones lie on the ground."

fight('Q34', 'orc', 'worn paving', ONE.format(who='orc'), C_PLACE.format(room=C_ROW8),
  crypt_ocp({'orc': "swinging in his attack pose: stepped forward into the gap, his heavy single-bladed axe swung round in both hands at full stretch, its blade "
             "meeting the first skeleton's shield, his eyes on the target"},
            "The first skeleton is struck: " + FLASH + ", rocked back, its shield arm thrown wide; the other two stand in their idle pose: the brute with its "
            "bone club hanging down at its side; the archer with its bow held down at its side, tip to the ground.\n"),
  None,
  "The moment, the one attack, a heavy melee blow: where the axe meets the first skeleton's shield, at about 52% of the width, a big round soft ball of bright "
  "white-and-orange light, a thick orange swing arc curving behind the axe head along its path, and small chips of bone and flecks of bronze thrown out to the "
  "right as particles, each one apart from the others. " + OVER,
  "The particle effects, painted in as the game plays them: the round white-and-orange hit flash and the orange swing arc; the bone chips and bronze flecks; "
  "the white flash over the struck skeleton; orange embers rising from the braziers; pale mist drifting low. " +
  STATUS8.format(list=stlist(
    "the orc is fired up, his attack raised: a soft deep-red glow round his whole figure and, around that, a fierce power aura of deep crimson and dark magenta "
    "energy, tall wavering tongues with dark edges and bright crimson cores licking up past his head, thin streaks of crimson light rising through them, his "
    "marker a red disc with a solid upward triangle;",
    "the archer skeleton is weakened: a see-through violet-grey wash over its whole figure and thick glowing violet wisps sinking off it to the ground, its "
    "marker a purple disc with a solid downward triangle;")),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, the first skeleton's bar about "
  "half empty, the status markers beside their bars as listed. " + UI3,
  "Cool violet dusk over the street, warm orange from the braziers and the hit, crimson from the aura, green from the grave-fire.", C_H3B, SAFE_C)

fight('Q35', 'orc', 'worn paving', ONE.format(who='catfolk'), C_PLACE.format(room=C_ROW8),
  crypt_ocp({'cat': "loosing her shot in her attack pose: feet planted wide, her bow arm raised toward the upper right, the bow canted, its top tipped forward, "
             "the string hand just released beside her cheek, her eyes on the target"},
            "The archer skeleton, the third, is struck: " + FLASH + ", rocked back; the first two stand in their idle pose: the first skeleton with its blade "
            "hanging down at its side; the brute with its bone club hanging down at its side.\n"),
  None,
  "The moment, the one attack, a long shot: a thin bright streak of pale blue light marks the arrow's flight in one high smooth arc from her bow, well above "
  "every head and health bar, over the whole battle line, dropping onto the archer skeleton's chest at about 87% of the width, where it ends in a big round "
  "soft burst of white-and-blue light, the arrow gone into the burst, small chips of bone thrown out as particles. " + OVER,
  "The particle effects, painted in as the game plays them: the arrow's pale blue streak with small round blue dots along it; the round white-and-blue burst "
  "at the hit and the bone chips; the white flash over the struck archer; green flames in every skeleton's eyes; orange embers from the braziers; pale mist "
  "drifting low. " +
  STATUS8.format(list=stlist(
    "the priestess is guarded: a bright dome of glowing blue light hugging her outline, a hand's width beyond it, its surface a soft honeycomb pattern of "
    "glowing hexagons with a bright blue rim, her marker a blue disc with a small round shield shape;",
    "the brute is burning: tall see-through orange flames rising round its outline from its feet to its shoulders, every line of its drawing showing through "
    "them, its skull clear above them, bright embers and grey smoke rising off it, and a see-through orange wash over it, its marker an orange disc with a round flame shape;")),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, the archer skeleton's bar "
  "about half empty, the status markers beside their bars as listed. " + UI3,
  "Cool violet dusk over the street, warm orange from the braziers, cold blue from the arrow, green from the grave-fire.", C_H3B, SAFE_C)

# ---------------- finals: the woods melee (the wolfkin's glaive)
W_GLADE8 = W_GLADE.replace("The figures and the curio stand clear", "The figures stand clear")
fight('Q36', 'wolfkin', 'a muddy forest track', ", in the quest's weather: fog" + ONE.format(who='wolfkin'), W_GLADE8,
  woods3("standing in her idle pose, waiting her turn, her hands at rest",
         "The first bandit is struck: " + FLASH + ", rocked back, still turned toward the mercs, his shield arm flung up; the brute and the archer stand in "
         "their idle pose, facing LEFT toward the mercs: the brute with his club held down at his side, its head on the ground before him; the archer with his bow held down at his side.\n")
  .replace("standing in his idle pose, waiting his turn ahead of the others, to their right, " + GLAIVE + ", held upright at his side, blade at the top, below his health bar, against open fog",
           "slashing in his attack pose: lunged forward into the gap, " + GLAIVE + " swung down and across in both hands at full stretch, its curved blade "
           "meeting the first bandit's shield, his eyes on the target")
  .replace("in three builds, facing LEFT,", "in three builds, all three facing LEFT toward the mercs, mirroring the mercs: each bandit turned in three-quarter view toward the left edge, the left side of his face and his chest toward the mercs, his toes pointing left,"),
  None,
  "The moment, the one attack, a sweeping melee blow: where the glaive's curved blade meets the first bandit's shield, at about 53% of the width, a big round "
  "soft ball of bright white light, a long thick pale-blue crescent swing arc trailing the blade along its sweep, and splinters of wood flying off the shield "
  "as particles, each one apart from the others. " + OVER,
  "The particle effects, painted in as the game plays them: the round white hit flash and the long pale-blue crescent swing arc; the wood splinters; the white "
  "flash over the struck bandit; a swirl of fog thrown back by the swing. " + W_FOG8 + " " +
  STATUS8.format(list=stlist(
    "the wolfkin is fired up, his attack raised: " + AURA + ", his marker an orange disc with a solid upward triangle;",
    "the carpenter is guarded: a bright dome of glowing blue light hugging his outline, a hand's width beyond it, its surface a soft honeycomb pattern of "
    "glowing hexagons with a bright blue rim, his marker a blue disc with a small round shield shape;",
    "the archer is weakened, standing tall in his idle pose: a see-through violet-grey wash over his whole figure and thick glowing violet wisps sinking off "
    "him to the ground, his marker a purple disc with a solid downward triangle;")),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit, the first bandit's bar about "
  "half empty, each with its status marker beside it as listed. " + UI3,
  "Soft, cool, diffuse grey morning light through the fog, white and pale blue from the hit.", W_H + " The bandits differ in size as listed.", W_SAFE)
for a, b in (("bare a muddy forest track all the way", "bare muddy track all the way"),
             ("his war-hammer's head tucked behind his shield;", "his war-hammer hanging at his belt, its head hidden behind his low-held shield;"),
             ("twice as broad as the wolfkin", "a third broader than the wolfkin"),
             ("by far the tallest figure in the picture,", "about 62% of the frame's height, the tallest figure,"),
             ("beading on leaves, fur and steel.", "beading on leaves, ferns and the ground."),
             ("the front bandit", "the first bandit")):
    fx(['Q36'], a, b)

# ---------------- the snow wastes: a new squad, beasts, snowfall
SHM = ("a Northern human woman in her late thirties, a shieldmaiden: a mature woman's face with faint lines at the corners of her eyes, high cheekbones, a "
       "strong jaw, narrow pale eyes and a hard, steady look; tall and broad-shouldered, a strong, full womanly figure; long ash-blond hair in two thick braids; "
       "a fur-collared cloak over a shirt of iron scales, wool leggings and fur boots")
SHIELD = "a round wooden shield painted plain dark blue with an iron rim and a plain round iron boss"
SPEAR = "a long spear with a leaf-shaped head"
HUN = ("a Western human man in his forties, a grizzled hunter: a weathered, lined face, a short brown beard shot with grey, deep-set eyes; lean and wiry; a "
       "hooded parka lined with fur over a quilted coat, fur boots, a longbow, a closed quiver, a flap covering the arrows, at his hip")
STM = ("a Southern human woman storm mage in her forties: dark brown skin, a mature woman's face with faint lines at the corners of her eyes, high cheekbones, "
       "a strong jaw and a calm, commanding look; a full womanly figure; silver-grey locs tied back; heavy layered robes of deep purple and slate grey with a "
       "fur-lined hood down, silver cuffs on her wrists")
S_PLACE = ("The place: the snow wastes, a frozen tundra under a pale grey winter sky, in steady snowfall. {room} Low rounded snowdrifts, wind-carved grey rocks "
           "with snow on their tops, a few dark pines leaning apart from each other; far behind, a line of pale snowy hills fading into the falling snow. "
           "The figures stand clear and crisp in front of it.")
S_SNOW = ("The weather, over the whole stage: steady snowfall, soft round flecks of snow drifting down, thicker far behind the figures and only a few "
          "flecks in front of them, never hiding a face; a thin white haze of blowing snow low over the far ground.")
S_SIZE = "the shieldmaiden stands about a third of the frame's height."
S_H = ("Every merc is a grown adult in their thirties or forties: the shieldmaiden is the tallest, the hunter about her height, the mage about nine tenths of her height.")
S_SAFE = "Every pine stands apart from the others, no two trunks or branches crossing; no two weapons or tools overlap; the spear and the bow never cross anything."
WX = ", in the quest's weather: snowfall"
GAUGE = ("On-screen feedback, with no lettering: a slim green health bar above each merc; above the {who}'s health bar a small plain smooth gauge bar with no "
         "marks, solid red on its left third and solid green on its right two thirds, with a small white notch inside the bar, no taller than the bar, in the green.")

compose('Q37', 'quest screen', WX, 'packed snow', S_SIZE,
  S_PLACE.format(room="Its claw-marked pines: a stretch of open snow below a few old pines scored with deep claw marks, the track running left to right."),
  "Three adult mercs have come along the track from the left, facing RIGHT, on the same path line:\n"
  f"- at the left, at about 12% of the width, {STM}, standing still, her hands at rest;\n"
  f"- at about 25% of the width, {SHM}, standing still, {SHIELD} on her arm, held low, {SPEAR} held upright at her side, its head well below the top of the frame;\n"
  f"- stepped out ahead of both, at about 38% of the width, {HUN}, loosing his shot in his attack pose: feet planted wide, his bow arm raised toward the right, "
  "the string hand just released beside his cheek, his eyes on the target.",
  "The curio: at about 68% of the width, a deep rounded snowdrift at the foot of a pine, and bursting out of it a big white wolf, as long as the shieldmaiden is "
  "tall, its whole body out of the drift, mid-lunge toward the mercs, jaws open, snow flying off its fur; its pale blue eyes fixed on them.",
  "The moment, his skill check, as the game plays it: no separate check pose, he plays his ordinary attack at the curio, and the check shows by its effect where "
  "it lands: a thin bright streak of pale blue light marks his arrow's flight in a low arc from his bow to the wolf's shoulder, ending in a big round soft burst "
  "of white-and-blue light, the arrow gone into the burst; the wolf twists in its leap, thrown off its line. The mage and the shieldmaiden watch, weapons lowered.",
  "The particle effects, painted in as the game plays them: the arrow's pale blue streak with small round blue dots along it; the round white-and-blue burst at "
  "the hit; a big spray of powdery snow thrown up from the drift as the wolf bursts out; " + S_SNOW,
  GAUGE.format(who='hunter'),
  "Cool, soft white winter daylight through the snow, cold blue from the arrow.", S_H, S_SAFE)

compose('Q38', 'quest screen', WX, 'packed snow', S_SIZE,
  S_PLACE.format(room="Its ice-slab field: a flat stretch of snow broken by big tilted slabs of pale blue ice, the track running between them."),
  "Three adult mercs, facing RIGHT, on the same path line:\n"
  f"- at the left, at about 12% of the width, {STM}, standing still and watching, her hands at rest;\n"
  f"- at about 25% of the width, {SHM}, standing still and watching, {SHIELD} on her arm, held low, {SPEAR} held upright at her side;\n"
  f"- at the ice, at about 50% of the width, {HUN}, in his crafting work pose: down on one knee, both hands on a long bow saw drawn back mid-stroke, its blade "
  "in a deep cut in the ice, his eyes on the cut; his longbow lies flat on the snow behind him.",
  "The curio: the giant ram's horn, at about 55% to 80% of the width: a huge curled ram's horn, ridged and pale gold, as tall as the shieldmaiden, its spiral "
  "half frozen into a big block of clear pale-blue ice; the saw's cut runs down through the ice beside it, the horn's tip already free; a coil of rope and a "
  "sled waiting beside the block.",
  "The moment, his skill check, as the game plays it: no separate check pose, he plays his own work pose at the curio, and the check shows by its effect where "
  "it lands: a spray of glittering round ice chips and fine white ice dust flying from the saw cut, a crack spreading through the ice block round the horn, a "
  "few chunks of ice already broken off and lying on the snow.",
  "The particle effects, painted in as the game plays them: the spray of round ice chips and white ice dust at the cut; a soft cold blue glint on the ice; " + S_SNOW,
  GAUGE.format(who='hunter'),
  "Cool, soft white winter daylight through the snow, a pale blue glow from the ice.", S_H, S_SAFE)

compose('Q39', 'quest screen', ', a quiet moment between fights, in the quest\'s weather: snowfall', 'packed snow and bare dark rock',
  "seated, the top of the shieldmaiden's head is about a quarter of the frame's height above the ground; standing, she would be a third.",
  S_PLACE.format(room="Its hot-spring rocks: a hollow of bare dark rock where the snow has melted round a hot spring."),
  "The three adult mercs have made camp, each in their own usual resting pose, all toward the fire, adult proportions even seated. " + ALONE + "\n"
  f"- at about 18% of the width, {SHM}, sitting upright on the bare rock, legs crossed, her hands resting on her knees, eyes half closed, {SHIELD} and "
  f"{SPEAR} lying flat on the ground beside her;\n"
  f"- at about 33% of the width, {HUN}, sitting on the bare rock with his knees drawn up and his forearms resting on them, hands empty, head up, looking at the "
  "fire, his longbow lying flat on the ground beside him;\n"
  f"- at about 66% of the width, to the right of the fire, on the same ground line and at the same size as the others, facing LEFT toward them, {STM}, sitting "
  "tall on the bare rock with her legs folded under her robes, her feet tucked under them, her hands resting in her lap, calm.",
  "The curio, a rest place: at about 44% to 58% of the width, behind the fire, the hot spring: a round pool of steaming blue-green water in a ring of dark rocks, "
  "thick white steam rising off it; in front of it a small campfire in a ring of stones; behind the fire, away from the mercs, two rolled-up bedrolls and a pack.",
  "The moment, as the game plays it: a rest place, so every merc takes their own rest pose; the camp heals them, and it shows by its effect: warm firelight over "
  "all three and soft round motes of pale green light rising from each merc as their wounds close.",
  "The particle effects, painted in as the game plays them: the campfire's flames and orange embers rising and fading; thick white steam rolling off the hot "
  "spring; round pale green motes rising from each merc and a faint green glow round them; " + S_SNOW.replace("steady snowfall", "light snowfall"),
  "On-screen feedback, with no lettering: a slim health bar above each merc, its left part solid green and a brighter pale-green segment growing on its right "
  "where the healing fills it. The only interface is the slim health bars; no panels, frames or buttons.",
  "Cool winter daylight, warm orange firelight over the camp, soft white steam.", S_H,
  "Every rock and pine stands apart from the others; every weapon lies flat on the ground, apart from the others.")

# ---- the snow wastes' fights: beasts
BEAST = ("The foes on the right half, three beasts of the snow wastes in three sizes, all three facing LEFT toward the mercs, drawn by the same hand as the mercs "
         "in their super-deformed style: big heads, chunky rounded bodies, bold dark outlines, clean cel shading. Listed left to right:\n"
         "- the dire wolf at about 58% of the width, a big shaggy grey-and-white wolf on all fours, its back at the shieldmaiden's chest height, pale blue eyes;\n"
         "- the cave bear at about 73%, a huge brown cave bear standing on its hind legs, about 62% of the frame's height, the tallest figure, a third broader "
         "than the shieldmaiden, heavy paws with blunt claws;\n"
         "- the lynx at about 89%, a big grey lynx on all fours, smaller than the wolf, tufted ears, a short tail and pale glowing violet eyes.\n")
def snow3(act, foes):
    return ("One horizontal battle line, the two sides facing each other on the same path line, a narrow strip of open snow between them, the two lines close.\n\n"
            "The squad on the left, three adult mercs facing RIGHT, big, listed from left to right: the mage at about 10% of the width, the hunter at about 25%, "
            "the shieldmaiden at about 40%; open snow from 46% to 51%:\n"
            f"- the mage, {STM}, {act.get('stm', 'standing in her idle pose, waiting her turn, her hands at rest')};\n"
            f"- the hunter, {HUN}, {act.get('hun', 'standing in his idle pose, waiting his turn, his longbow held lowered, its tip to the ground')};\n"
            f"- the shieldmaiden, {SHM}, {act.get('shm', 'standing in her idle pose, waiting her turn, the rightmost merc, on the same path line, ' + SHIELD + ' on her arm, held low, ' + SPEAR + ' held upright at her side, its head well below her health bar')}.\n\n"
            + BEAST + foes)
S_TRACK = S_PLACE.format(room="Its track field: a wide open snowfield trampled with paw prints, the track running left to right.")
S_FX = " " + S_SNOW
S_HB = S_H + " The beasts differ in size as listed."

fight('Q40', 'shieldmaiden', 'packed snow', WX + ONE.format(who='shieldmaiden'), S_TRACK,
  snow3({'shm': "thrusting in her attack pose: lunged forward into the gap behind her shield, " + SHIELD + " braced on her front arm, " + SPEAR +
         " driven straight forward at full stretch under the shield's rim, its head meeting the dire wolf's shoulder, her eyes on the target"},
        "The dire wolf is struck: " + FLASH + ", flinching back, still facing the mercs; the cave bear and the lynx stand in their idle pose, facing LEFT.\n"),
  None,
  "The moment, the one attack, a spear thrust: where the spearhead meets the dire wolf's shoulder, at about 53% of the width, a big round soft ball of bright "
  "white light, a short straight streak of pale light along the thrust, and a spray of powdery snow and loose grey fur flying off as particles. " + OVER,
  "The particle effects, painted in as the game plays them: the round white hit flash and the thrust's streak; the spray of snow and fur; the white flash over "
  "the struck wolf; snow kicked up round her front boot." + S_FX + " " +
  STATUS8.format(list=stlist(
    "the shieldmaiden is guarded: a bright dome of glowing blue light hugging her outline, a hand's width beyond it, its surface a soft honeycomb pattern of "
    "glowing hexagons with a bright blue rim, her marker a blue disc with a small round shield shape;",
    "the dire wolf is bleeding, shown as a drippy red glow: its whole figure washed a see-through deep red, a glowing red rim of light hugging its outline all "
    "round, and from that glow thick drips of glowing red run down along its outline and fall in slow glossy drops into a small glowing red pool on the snow "
    "under it, like wet paint; its own drawing unchanged under it, no wound on it, its marker a red disc with a single drop shape;")),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each beast, the dire wolf's bar about half "
  "empty, each with its status marker beside it as listed. " + UI3,
  "Cool, soft white winter daylight through the snow, bright white from the hit.", S_HB, S_SAFE)

fight('Q41', 'shieldmaiden', 'packed snow', WX + ONE.format(who='hunter'), S_TRACK,
  snow3({'hun': "loosing his shot in his attack pose: feet planted wide, his bow arm raised toward the upper right, the string hand just released beside his "
         "cheek, his eyes on the target"},
        "The lynx, the farthest beast, is struck: " + FLASH + ", flinching back, still facing the mercs; the dire wolf and the cave bear stand in their idle pose, facing LEFT.\n"),
  None,
  "The moment, the one attack, a long shot: a thin bright streak of pale blue light marks the arrow's flight in one high smooth arc from his bow, well above every "
  "head and health bar, dropping onto the lynx at about 89% of the width, where it ends in a big round soft burst of white-and-blue light, the arrow gone into "
  "the burst, a puff of snow and grey fur thrown out. " + OVER,
  "The particle effects, painted in as the game plays them: the arrow's pale blue streak with small round blue dots along it; the round white-and-blue burst "
  "at the hit and the puff of snow and fur; the white flash over the struck lynx." + S_FX + " " +
  STATUS8.format(list=stlist(
    "the hunter is fired up, his attack raised: " + AURA.replace("tongues of crimson energy", "tongues of deep crimson and dark magenta energy") + ", his marker a red disc with a solid upward triangle;",
    "the cave bear is weakened: a see-through violet-grey wash over its whole figure and thick glowing violet wisps sinking off it to the snow, its marker a "
    "purple disc with a solid downward triangle;")),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each beast, the lynx's bar about half empty, "
  "each with its status marker beside it as listed. " + UI3,
  "Cool, soft white winter daylight through the snow, cold blue from the arrow, crimson from the aura.", S_HB, S_SAFE)

fight('Q42', 'shieldmaiden', 'packed snow', WX + ONE.format(who='mage'), S_TRACK,
  snow3({'stm': "casting in her attack pose: feet planted, one arm raised high with the hand open to the sky, the other hand pointing forward at the target, "
         "her robes blown back from her legs, her eyes on the target, small crackles of blue-white light round her raised hand"},
        "The cave bear is struck: " + FLASH + ", rocked back on its hind legs, still facing the mercs; the dire wolf and the lynx stand in their idle pose, facing LEFT.\n"),
  None,
  "The moment, the one attack, a lightning strike: from a small dark storm cloud that has gathered above the cave bear, one single thick jagged bolt of "
  "blue-white lightning, with no side branches, drops straight down onto the bear's shoulders at about 73% of the width; where it strikes, a big round soft "
  "burst of blue-white light round its upper body, its face showing, and a wide bright ring of blue light flashing out over the snow round its feet; the "
  "falling snow lit blue-white all round. " + OVER,
  "The particle effects, painted in as the game plays them: the storm cloud and the single jagged bolt; the round blue-white burst and the bright ring on the "
  "snow; small round sparks of blue light scattering; the crackle of light at the mage's raised hand." + S_FX + " " +
  STATUS8.format(list=stlist(
    "the cave bear is also stunned, standing in its hurt pose with its face calm: five small round glowing yellow orbs circling above its head, its marker a "
    "yellow disc with a small round spiral shape;",
    "the shieldmaiden carries two statuses at once, guarded and fired up: a bright dome of glowing blue light hugging her outline, a hand's width beyond it, "
    "its surface a soft honeycomb pattern of glowing hexagons, and behind the dome a tall power aura of deep crimson and dark magenta energy licking up past her "
    "head; her two markers side by side, a blue disc with a small round shield shape and a red disc with a solid upward triangle;")),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each beast, the cave bear's bar about half "
  "empty, each with its status markers beside it as listed. " + UI3,
  "Cool, soft white winter daylight through the snow, a strong blue-white flash from the lightning.", S_HB, S_SAFE)
print('round 11 prompts written: Q34-Q42')

# ---- reader fixes (two zero-context Opus readers)
F, CR, WD, SN, SF, SC = ['Q34', 'Q35', 'Q36', 'Q40', 'Q41', 'Q42'], ['Q34', 'Q35'], ['Q36'], ['Q37', 'Q38', 'Q39', 'Q40', 'Q41', 'Q42'], ['Q40', 'Q41', 'Q42'], ['Q37', 'Q38', 'Q39']
fx(F, "about 62% of the frame's height", "about 64% of the frame's height")
fx(SF, "the brute's at about 26%", "the cave bear's at about 26%")
fx(F, "a bright dome of glowing blue light hugging", "a rounded shell of glowing blue light hugging") if False else None
# the hunter's bow is placed in each pose, not in his outfit; one braid; the shield on the far arm, the spear in the near hand
fx(SN, "fur boots, a longbow, a closed quiver, a flap covering the arrows, at his hip", "fur boots, a closed quiver at his hip, its flap covering the arrows")
fx(SN, "long ash-blond hair in two thick braids", "long ash-blond hair in one thick braid down her back")
fx(SN, "a mature woman's face with faint lines at the corners of her eyes, high cheekbones, a strong jaw, narrow pale eyes", "a mature woman's face with faint lines at the corners of her eyes, high cheekbones, a strong jaw, narrow pale eyes with heavy lids")
fx(CR, "with a full womanly figure, high cheekbones,", "with a full womanly figure, narrow eyes with heavy lids, high cheekbones,")
fx(CR, "a round silver disc with a scalloped petal edge, like a sunflower", "a round silver disc with a wavy rounded rim, no rays")
fx(CR, "at about 48% and 97% of the width, their tops below the fighters' shoulders, each a bowl on a single round post,", "at about 64% and 97% of the width, their tops below the fighters' shoulders, each a deep round bowl on a short thick pedestal,")
fx(CR, "no loose bones lie on the ground.", "no loose bones lie on the ground; each skeleton's ribcage is one solid rounded shape, with no separate collarbone bar across the spine.")
# the rightmost foe in from the edge, so its marker fits
fx(CR, "the archer at about 87%", "the archer at about 84%"); fx(WD, "the archer at about 87%", "the archer at about 84%")
fx(SF, "the lynx at about 89%", "the lynx at about 84%"); fx(SF, "the cave bear at about 73%, a huge brown cave bear standing on its hind legs,", "the cave bear at about 71%, a huge brown cave bear standing on its hind legs in side view, its muzzle and chest toward the left edge,")
fx(SF, "its back at the shieldmaiden's chest height", "its back at the shieldmaiden's waist height")
fx(['Q35'], "at about 87% of the width", "at about 84% of the width")
fx(['Q42'], "at about 73% of the width", "at about 71% of the width")
# the aura below the health bar
for n in ('Q34', 'Q36', 'Q41'):
    fx([n], "licking", "licking"  )
fx(['Q34'], "licking up past his head,", "licking up to just below his health bar, the bar and marker clear above it, behind his body only,")
fx(['Q36', 'Q41'], "licking upward well past the top of his head,", "licking upward to just below his health bar, the bar and marker clear above it, behind his body only,")
fx(['Q42'], "licking up past her head;", "licking up to just below her health bar, the bar and markers clear above it;")
fx(['Q36'], "his marker an orange disc with a solid upward triangle;", "his marker a red disc with a solid upward triangle;")
fx(['Q36'], "bright red-orange at their cores and edged in dark crimson", "deep crimson and dark magenta, bright crimson at their cores and dark at their edges")
fx(['Q41'], "bright red-orange at their cores and edged in dark crimson", "bright crimson at their cores and dark at their edges")
# the arrows: a thick bright streak, an arc that fits, the bow clear of everyone
for n, who in (('Q35', 'her'), ('Q41', 'his')):
    fx([n], "a thin bright streak of pale blue light marks the arrow's flight in one high smooth arc from " + who + " bow, well above every head and health bar,",
        "a bright cyan streak with a white core, as thick as a finger, marks the arrow's flight in one high smooth arc from " + who + " bow, peaking at about 10% from the top of the frame, above every health bar, inside the frame,")
fx(['Q35'], "her bow arm raised toward the upper right, the bow canted, its top tipped forward, the string hand just released beside her cheek,",
    "her bow arm stretched forward and up, the bow tilted well over at its tip, its top tip clear of the orc's head, the string hand just released beside her cheek, the arrow's streak starting just in front of the bow, clear of it,")
fx(['Q41'], "his bow arm raised toward the upper right, the string hand just released beside his cheek,",
    "his bow arm stretched forward and up, the bow tilted well over at its tip, the string hand just released beside his cheek, the arrow's streak starting just in front of the bow, clear of it, the bow and the string hand in front of his aura,")
fx(['Q37'], "his bow arm raised toward the right, the string hand just released beside his cheek,", "his longbow in his hands, his bow arm stretched forward, the bow tilted well over at its tip, the string hand just released beside his cheek,")
fx(['Q37'], "a thin bright streak of pale blue light marks his arrow's flight in a low arc", "a bright cyan streak with a white core, as thick as a finger, marks his arrow's flight in a low arc")
fx(['Q35', 'Q41'], "the arrow's pale blue streak with small round blue dots along it", "the arrow's thick cyan streak with small round blue dots along it")
fx(['Q35'], "the arrow gone into the burst, small chips of bone thrown out as particles.", "the burst hiding the arrow's point, small round white sparks thrown out.")
fx(['Q35'], "at the hit and the bone chips;", "at the hit and its sparks;")
fx(['Q41'], "the arrow gone into the burst, a puff of snow and grey fur thrown out.", "the burst hiding the arrow's point, a puff of powdery snow thrown out.")
fx(['Q41'], "and the puff of snow and fur;", "and the puff of snow;")
# the struck foes keep facing the squad
fx(['Q34'], "is struck: " + FLASH + ", rocked back, its shield arm thrown wide;", "is struck: " + FLASH + ", rocked back, still facing LEFT toward the mercs, its shield still raised before it where the axe strikes, its blade arm held back low behind it, clear of the axe;")
fx(['Q35'], "is struck: " + FLASH + ", rocked back;", "is struck: " + FLASH + ", rocked back, still facing LEFT toward the mercs;")
fx(['Q34'], "small chips of bone and flecks of bronze thrown out to the right as particles, each one apart from the others.", "small round flecks of bronze thrown off the shield to the right, each one apart from the others; the arc bright yellow-orange, in front of his body and clear of every haft and blade.")
fx(['Q34'], "the bone chips and bronze flecks;", "the bronze flecks;")
fx(['Q35'], "and a see-through orange wash over it, its marker", "and a see-through orange wash over it, its bones still old yellow under the wash, no scorch marks, its marker")
# the woods melee
fx(WD, ", a short war-hammer at his belt", ""); fx(WD, " his war-hammer hanging at his belt, its head hidden behind his low-held shield;", "")
fx(WD, "his round wooden shield on his arm, held low,", "his round wooden shield on his arm, held low;")
fx(WD, "the left side of his face and his chest toward the mercs, his toes pointing left,", "his face, chest and toes pointing toward the left edge of the frame at the mercs, never his back,")
fx(WD, "the brute with his club held down at his side, its head on the ground before him;", "the brute with his club hanging at his side, its head resting on the ground beside his boot;")
fx(WD, "his shield arm flung up;", "his shield arm flung up, his hatchet held back low, clear of the glaive, no wound or blood on him;")
fx(WD, "swung down and across in both hands at full stretch, its curved blade meeting the first bandit's shield,", "swung forward in both hands, the pole held out in front of him clear of his body, its curved blade meeting the first bandit's shield,")
fx(WD, "his health bar and marker inside the frame", "his health bar inside the frame")
fx(WD, "thickest behind the figures and only a thin haze in front of them, never over a face;", "thickest behind the figures, no fog in front of them;")
# the snow curios: pinned big
for n in SC:
    fx([n], "a level walking path of packed snow across the lower third of the frame", "a level walking path of packed snow across the bottom tenth of the frame") if n != 'Q39' else None
    fx([n], "A wide stage:", "A close stage, the camera near the figures:")
fx(['Q37', 'Q38'], "The figures are big on the stage: the shieldmaiden stands about a third of the frame's height.", "The figures are big on the stage: every merc's foot stands on a ground line at about 88% of the frame's height from the top, the top of the shieldmaiden's head at about 38% from the top.")
fx(['Q37'], "Full bodies, every foot on the path.", "Full bodies, every merc's foot on the path.")
fx(SC, "; The weather, over the whole stage:", ". The weather, over the whole stage:")
fx(SN, "S_H" if False else "the shieldmaiden is the tallest, the hunter about her height, the mage about nine tenths of her height.", "the shieldmaiden is the tallest, the hunter and the mage each about nine tenths of her height.")
# Q37
fx(['Q37'], f"standing still, {SHIELD} on her arm, held low, {SPEAR} held upright at her side, its head well below the top of the frame;", f"standing still, {SHIELD} on her far arm, held low, {SPEAR} upright in her near hand, clear of the shield, its head well below the top of the frame;")
fx(['Q37'], "the wolf twists in its leap, thrown off its line. The mage and the shieldmaiden watch, weapons lowered.", "the wolf jerks back in its leap, still facing LEFT toward the mercs, no wound or blood on it. The mage and the shieldmaiden watch, standing still.")
fx(['Q37'], "mid-lunge toward the mercs, jaws open,", "mid-lunge toward the mercs, facing LEFT, jaws open,")
# Q38
fx(['Q38'], f"standing still and watching, {SHIELD} on her arm, held low, {SPEAR} held upright at her side;", f"standing still and watching, {SHIELD} on her far arm, held low, {SPEAR} upright in her near hand, clear of the shield;")
fx(['Q38'], "both hands on a long bow saw drawn back mid-stroke,", "both hands on a big D-shaped steel-framed saw drawn back mid-stroke,")
fx(['Q38'], "a crack spreading through the ice block round the horn,", "one long single curved crack with no branches running down the block beside the horn,")
fx(['Q38'], "a coil of rope and a sled waiting beside the block.", "a coil of rope lying on the snow beside the block.")
fx(['Q38'], "a spray of glittering round ice chips", "a spray of round ice chips catching the light,")
fx(["Q38"], "a soft cold blue glint on the ice.", "a soft round pale-blue sheen on the ice.")
fx(['Q38'], "big tilted slabs of pale blue ice,", "big tilted slabs of pale blue ice, each slab standing apart from the others,")
# Q39
fx(['Q39'], "seated, the top of the shieldmaiden's head is about a quarter of the frame's height above the ground; standing, she would be a third.", "every merc sits on a ground line at about 88% of the frame's height from the top, the top of the seated shieldmaiden's head at about 52% from the top.")
fx(['Q39'], "sitting upright on the bare rock, legs crossed, her hands resting on her knees, eyes half closed,", "sitting upright on the flat bare ground, her knees drawn up together and her feet flat, her hands on her knees, eyes half closed,")
fx(['Q39'], f"{SHIELD} and {SPEAR} lying flat on the ground beside her;", f"{SHIELD} lying flat on the ground beside her and {SPEAR} lying flat on the ground behind her, its head pointing left, clear of everyone;")
fx(['Q39'], "sitting on the bare rock with his knees drawn up", "sitting on the flat bare ground with his knees drawn up")
fx(['Q39'], "sitting tall on the bare rock with her legs folded", "sitting tall on the flat bare ground with her legs folded")
fx(['Q39'], "behind the fire, away from the mercs, two rolled-up bedrolls and a pack.", "two rolled-up bedrolls and a pack lying on the ground at about 84% of the width, apart from everyone.")
fx(['Q39'], "thick white steam rising off it;", "thick white steam rising straight up off it behind the figures, clear of every face;")
fx(['Q39'], "as their wounds close.", "as the camp heals them.")
fx(['Q39'], "round pale green motes rising from each merc and a faint green glow round them.", "round bright-green motes rising from each merc and a soft clear bright-green glow round each one.")
fx(['Q39'], "light snowfall", "steady snowfall")
fx(['Q39'], "thick white steam rolling off the hot spring;", "thick white steam rising straight up off the hot spring, behind the figures;")
# the snow fights
fx(['Q41', 'Q42'], f"{SHIELD} on her arm, held low, {SPEAR} held upright at her side, its head well below her health bar", f"{SHIELD} on her far arm, held low, {SPEAR} upright in her near hand, away from the hunter, clear of the shield, its head well below her health bar")
fx(['Q40'], f"{SHIELD} braced on her front arm, {SPEAR} driven straight forward at full stretch under the shield's rim, its head meeting the dire wolf's shoulder,",
    f"{SHIELD} held high at her chest on her far arm, {SPEAR} driven straight forward below it in her near hand at full stretch, a clear gap between spear and shield, its point hidden inside the hit flash at the dire wolf's shoulder,")
fx(['Q40'], "a spray of powdery snow and loose grey fur flying off as particles.", "a puff of powdery snow flying off as particles.")
fx(['Q40'], "the spray of snow and fur;", "the puff of snow;")
fx(['Q40'], "a bright dome of glowing blue light hugging her outline, a hand's width beyond it,", "a bright dome of glowing blue light round her body and shield only, a hand's width beyond them, the spear reaching out through it,")
fx(['Q40'], "the dire wolf is bleeding, shown as a drippy red glow: its whole figure", "the lynx is bleeding from an earlier hit, shown as a drippy red glow: its whole figure")
fx(['Q40'], "into a small glowing red pool on the snow under it, like wet paint;", "into a small round puddle of glowing red light on the snow under it, like wet paint;")
fx(['Q40'], "the dire wolf's bar about half empty, each with", "the dire wolf's bar about half empty and the lynx's a third empty, each with")
fx(['Q42'], "small crackles of blue-white light round her raised hand", "a small round ball of blue-white light glowing in her raised hand")
fx(['Q42'], "the crackle of light at the mage's raised hand.", "the round ball of light in the mage's raised hand.")
fx(['Q42'], "from a small dark storm cloud that has gathered above the cave bear, one single thick jagged bolt of blue-white lightning, with no side branches, drops straight down onto the bear's shoulders",
    "from a small dark storm cloud at the very top edge of the frame, one single thick jagged bolt of blue-white lightning, with no side branches, drops down just to the right of the cave bear's health bar, never crossing it, onto its far shoulder beside its head")
fx(['Q42'], "the cave bear is also stunned, standing in its hurt pose with its face calm: five small round glowing yellow orbs circling above its head,", "the cave bear is also stunned, rocked back in its hurt pose: three small round glowing yellow orbs circling close round its brow, below its health bar,")
print('round 11 reader fixes applied')
# Q39e: the campfire's logs crossed in an X; the bedroll pack touched the mage's robe
open(f'{here}/prompts/Q39e.txt', 'w').write(
  "Edit the attached picture. Keep everything in it exactly as it is (the framing, the snow and the hot spring, the three seated figures, their poses and faces, "
  "every effect, the health bars, the light, the colours and the art style) and change only two small things:\n\n"
  "1. The small campfire: its logs lie side by side, parallel, all pointing the same way, none crossing another, the flames rising from them as before.\n\n"
  "2. The rolled-up bedrolls and the pack beside the seated woman in purple robes on the right: move them further right, onto the ground with a clear gap of "
  "open ground between them and her robe, nothing touching her.\n\nNothing else changes. No text, letters or numbers anywhere.\n")

# Q40b, Q41b: the struck beast drawn facing away (head on the right) and spiky starburst hits; Q42e: the bolt touched the bear's bar
SIDE = ("all three facing LEFT toward the mercs, each beast in side view with its head at the LEFT end of its body, toward the mercs, and its tail at the right end,")
for src, dst in (('Q40', 'Q40b'), ('Q41', 'Q41b')):
    lines_replace(src, dst, [("all three facing LEFT toward the mercs,", SIDE)])
fx(['Q40b'], "a big round soft ball of bright white light,", "a big round soft ball of bright white light like a glowing bubble, with no rays or points,")
fx(['Q40b'], "The dire wolf is struck: ", "The dire wolf, its head toward her, is struck: ")
fx(['Q41b'], "a big round soft burst of white-and-blue light,", "a big round soft burst of white-and-blue light like a glowing bubble, with no rays or points,")
fx(['Q41b'], "a big grey lynx on all fours, smaller than the wolf,", "a big grey lynx on all fours, smaller than the wolf, its fur a clear warm grey with dark spots, crisp against the snow,")
open(f'{here}/prompts/Q42e.txt', 'w').write(
  "Edit the attached picture. Keep everything in it exactly as it is (the framing, the snow, all six figures, their poses and faces, every effect, the health bars "
  "and markers, the light, the colours and the art style) and change only one thing: the lightning bolt that drops onto the big bear on the right. Move the bolt "
  "a little to the right so it comes down from the cloud just to the right of the bear's health bar and its marker, with a clear gap of open air between the bolt "
  "and the bar, never touching or crossing it, and still lands on the bear's far shoulder with the same round blue-white burst. Nothing else changes.\n\n"
  "No text, letters or numbers anywhere.\n")
print('Q40b Q41b Q42e written')
# Q40be: Q40b's hit flash still drawn with short radiating streaks (a loose four-point star)
open(f'{here}/prompts/Q40be.txt', 'w').write(
  "Edit the attached picture. Keep everything in it exactly as it is (the framing, the snow, all six figures, their poses and faces, every effect, the health bars "
  "and markers, the light, the colours and the art style) and change only one thing: the bright white hit flash where the woman's spear meets the wolf. Make it a "
  "big round soft ball of white light like a glowing bubble, brightest at its centre and fading smoothly at its round edge, with no streaks, rays, spikes or points "
  "of any kind, the spear's point hidden inside it, a few small round white specks of snow drifting off it. Nothing else changes.\n\nNo text, letters or numbers anywhere.\n")
