# E-0607 round 7 (the designer on round 6): the crypt gets a magic and a spirit attack; the rest pictures use pure rest sprites
# (nothing leaned on, sat on or held from the scene); the woods get buffs and debuffs, and two magic deliveries: one that
# "teleports" (Claude's reading: the fire leaves her palm and appears on the target) and one thrown like a fireball.
#   Q21c, Q24c: the rest pictures fixed. Q26 crypt magic (a frost mage joins: the squad is four), Q27 crypt spirit (a wave of
#   sunlight over all three skeletons). Q28 woods magic, the teleport; Q29 woods magic, the fireball; both with status effects.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(f'{here}/make-r6.py').read())   # the round 6 blocks (rewrites Q19-Q25c unchanged)

def lines_replace(src, dst, reps):
    s = open(f'{here}/prompts/{src}.txt').read()
    for a, b in reps: assert s.count(a) == 1, (dst, a); s = s.replace(a, b)
    open(f'{here}/prompts/{dst}.txt', 'w').write(s)

ALONE = ("Each merc's rest pose stands on its own, the way a game sprite does: each sits on the bare ground with nothing behind them to lean on, "
         "nothing under them and nothing from the camp in their hands; the camp's things stand apart from them, with open ground between.")
# ---- Q21c: the crypt camp
lines_replace('Q21b', 'Q21c', [
    ("each in their own usual resting pose, all toward the fire, adult proportions even seated:", "each in their own usual resting pose, all toward the fire, adult proportions even seated. " + ALONE),
    ("sitting on a rolled-out bedroll with his back against a low box tomb, legs stretched out, chin down,", "sitting upright on the bare ground, legs stretched out, propped on his own hands behind him, chin down,"),
    ("sitting upright on a bedroll, one knee drawn up", "sitting upright on the bare ground, one knee drawn up"),
    ("sitting tall on a folded blanket with her legs folded to one side under her long robes,", "sitting tall on the bare ground with her legs folded to one side under her long robes,"),
    ("a wooden bowl of stew held low in her lap,", "her hands resting in her lap,"),
    ("two rolled-out bedrolls and a folded blanket round it,", "two rolled-up bedrolls set by it,")])
# ---- Q24c: the woods camp
lines_replace('Q24b', 'Q24c', [
    ("each in their own usual resting pose, drawn at full size:", "each in their own usual resting pose, adult proportions even seated. " + ALONE),
    ("sitting on the ground with his back against a mossy oak root, one leg drawn up, his arms folded, eyes closed,", "sitting upright on the bare ground, one leg drawn up, his arms folded, eyes closed,"),
    ("sitting on a low stump, leaning forward with his forearms on his knees, a wooden bowl of stew in his hands,", "sitting on the bare ground, leaning forward with his forearms on his knees, his hands empty,"),
    ("sitting tall on a folded blanket with her legs folded under her long robes,", "sitting tall on the bare ground with her legs folded under her long robes,"),
    ("warming her open hands at the fire,", "her hands resting in her lap,"),
    ("a bedroll spread on the ground under the nearest oak;", "a rolled-up bedroll by the woodpile;")])

# ---- the crypt fights: the squad of four (a frost mage joins), the skeletons of rounds 4-6
FROST = ("an Eastern human man frost mage in his forties, a lean, long face with a neat short beard, narrow dark eyes and grey at his temples, black "
         "hair in a topknot, long layered robes of deep blue and silver-grey with wide sleeves, a plain round jade disc on a cord at his belt")
SKEL = ("The foes on the right half, three skeletons of one kind in three sizes, facing LEFT, drawn by the same hand as the mercs, in their super-deformed "
        "style: big round skulls, every bone a thick, rounded, simplified cartoon shape with the same bold dark outline as the mercs, no fine anatomical "
        "detail; old yellowed bones, dented bronze helmets with tattered crests, green grave-fire burning in their eye sockets. Listed from left to right:\n"
        "- the front skeleton, a warrior at about 57% of the width, as tall as the women, a plain round bronze shield and a leaf-shaped bronze blade with no crossguard;\n"
        "- the brute at about 71%, a hulking skeleton, the tallest figure in the picture, half again as broad as the orc, huge thick bones, a great round bronze shield on one arm and a club made of one giant thigh bone in the other hand;\n"
        "- the archer at about 87%, lanky, taller than the warrior and half as broad, all long thin bones, holding only a bow, a quiver on its back.\n")
C_ROW = ("Its mausoleum row: a paved street lined with mausoleums, two iron braziers behind the path at about 30% and 80% of the width, their tops below "
         "the fighters' shoulders, each a bowl on a single round post, burning with low orange fire.")
C_H4 = ("Every merc is a grown adult in their thirties or forties: the orc is the tallest and broadest, the mage and each woman about nine tenths of his "
        "height; the skeletons differ in size as listed.")
C_SAFE4 = "Every grave marker is a round-topped slab, an obelisk, an urn or a box tomb; no two weapons or bones overlap."
def crypt_squad(act):  # four mercs left to right: priestess, mage, catfolk, orc; `act` says who acts and how
    return ("One horizontal battle line, the two sides facing each other on the same path line, a narrow strip of open paving between them, the two lines close.\n\n"
            "The squad on the left, four adult mercs facing RIGHT, listed from left to right: the priestess at about 9% of the width, the mage at about 19%, "
            "the catfolk at about 29%, the orc at about 40%; open paving from 45% to 51%:\n"
            f"- the priestess, {PRI}, {act.get('pri', 'waiting her turn, her hands at rest, ' + CHARM)};\n"
            f"- the mage, {FROST}, {act.get('mage', 'waiting his turn, his hands folded in his sleeves')};\n"
            f"- the catfolk, {CAT}, waiting her turn, her longbow held lowered, its tip to the ground, an arrow held down along her thigh, parallel to the bow;\n"
            f"- the orc, {ORC}, waiting his turn ahead of the others, to their right, his heavy single-bladed axe held low at his side, its head down by his boot.\n\n" + SKEL)

compose('Q26', 'battle screen', ". Fighters act one at a time: this instant is the mage's attack, and everyone else stands still, weapons lowered, waiting their turn",
  'worn paving', "the orc stands about a third of the frame's height.", C_PLACE.format(room=C_ROW),
  crypt_squad({'mage': "casting in his attack pose: feet planted, one arm thrust forward with the palm open toward the target, frost mist curling from his fingers, "
               "the other hand raised beside his face, his sleeves blown back, his eyes on the target; a plain smooth unmarked ring of pale blue frost on the paving round his feet"})
  + "The brute, the second skeleton, is caught in the mage's spell, frozen mid-step; the other two wait their turn, still: the front skeleton with its blade "
    "hanging down at its side; the archer with its bow held down at its side, tip to the ground.",
  None,
  "The moment, the one attack: a swirl of freezing frost and snow wraps round the brute, the second skeleton at about 71% of the width, from its feet up to "
  "its chest, its head clear above it: thick white rime crusting its bones and shield, round lumps of blue ice locking its feet to the paving, its grave-fire "
  "dimmed to a pale flicker; a round soft burst of pale blue light at its heart; the frost is the same pale blue as the ring at the mage's feet, with clear dusk air between them.",
  "The particle effects, painted in as the game plays them: the swirl of frost and soft round snowflakes round the brute, a cold blue mist spilling over the "
  "paving at its feet; frost mist curling from the mage's fingers and a few round snowflakes rising from the ring at his feet; green flames in the other "
  "skeletons' eyes; orange embers rising from the braziers; pale mist drifting low. The spell's effects stay at the mage and at the target, light enough that every face reads clearly.",
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, the brute's bar about half empty.",
  "Cool violet dusk over the street, warm orange from the braziers, icy blue from the spell, green from the grave-fire.", C_H4, C_SAFE4)

compose('Q27', 'battle screen', ". Fighters act one at a time: this instant is the priestess's attack, and everyone else stands still, weapons lowered, waiting their turn",
  'worn paving', "the orc stands about a third of the frame's height.", C_PLACE.format(room=C_ROW),
  crypt_squad({'pri': "calling on her faith in her attack pose: feet planted, " + CHARM.replace(", hanging unlit against her chest", "") +
               ", held up high before her in one fist and blazing with warm gold light, her other hand pressed flat over her heart, her eyes on the dead"})
  + "All three skeletons are caught in her power, recoiling from the light: the front skeleton turning its skull away, its shield raised; the brute "
    "staggering back a step; the archer cringing, its bow dropped low; their green grave-fire guttering and shrinking in their eye sockets.",
  None,
  "The moment, the one attack, a turning of the dead: from the raised charm a great wave of warm golden sunlight rolls out to the right over the paving and the "
  "three skeletons, a soft-edged curved front of light like a rising sun, bright at the charm and softer as it spreads, washing over all three foes at once; "
  "where it touches them their bones glow gold at the edges, thin curls of green smoke rising off them as their grave-fire shrinks. The other mercs stand in "
  "its warm light, lit gold from behind.",
  "The particle effects, painted in as the game plays them: the blazing gold glow of the charm; the soft rolling wave of golden light and round gold motes "
  "drifting in it; curls of green smoke rising from the three skeletons and their shrinking green eye-fires; orange embers from the braziers; pale mist "
  "drifting low, lit gold where the light crosses it. The light stays soft enough that every face and every skeleton reads clearly.",
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, each skeleton's bar about a third empty.",
  "Cool violet dusk over the street, a warm golden wash of holy light from the left, green from the grave-fire.", C_H4, C_SAFE4)

# ---- the woods fights: two magic deliveries, with buffs and debuffs shown
STATUS = ("Status effects, shown as the game shows them, each as a small effect on the figure and a small plain round marker just right of its health bar, "
          "with no lettering: {list} Each status effect stays small and light enough that every face reads clearly.")
ST_WOLF_UP = ("the wolfkin has ATTACK UP: a low flickering orange-red aura rising round his body like heat, a few small orange upward-pointing chevrons drifting "
              "up from his shoulders, his marker an orange disc with one upward chevron;")
ST_CARP_GUARD = "the carpenter is GUARDED: a faint round blue shimmer like a soap bubble round him, his marker a blue disc with a small round shield shape;"
ST_BLEED = "the {who} is BLEEDING: a red gash on his arm, small slow dark-red drops falling from it to the ground, his marker a red disc with a single drop shape;"
ST_WEAK = ("the archer is WEAKENED: dull grey-purple wisps sinking off his shoulders, his shoulders slumped and his bow arm drooping, his marker a purple disc "
           "with one downward-pointing chevron;")
ST_BURN = "the brute is BURNING: small orange flames licking along his sleeve and hood, his marker an orange disc with a small round flame shape;"
BAND = ("The foes on the right half, three bandits of one gang in three builds, facing LEFT, drawn by the same hand as the mercs, in their super-deformed "
        "style: grown men in their thirties and forties, stubbled, scarred, in patched hoods, mismatched mail and worn brown and green cloth. Listed left to right:\n"
        "- the front bandit at about 57% of the width, as tall as the carpenter, a round wooden shield and a short hatchet;\n"
        "- the brute at about 71%, a huge half-giant bandit, by far the tallest figure in the picture, twice as broad as the wolfkin, a big belly and heavy arms, "
        "a giant wooden club with iron studs, his health bar inside the frame;\n"
        "- the archer at about 87%, very lanky and thin, half as broad as the front bandit, holding only a short bow, a quiver on his back.\n")
def woods_squad(elf_act):
    return ("One horizontal battle line, the two sides facing each other on the same path line, a narrow strip of open ground between them, the two lines close.\n\n"
            "The squad on the left, three adult mercs facing RIGHT, listed from left to right: the elf at about 12% of the width, the carpenter at about 25%, "
            "the wolfkin at about 39%; open ground from 45% to 51%:\n"
            f"- the elf, {ELF}, {elf_act};\n"
            f"- the carpenter, {CARP.replace(', a round wooden shield slung on his back', '')}, waiting his turn, his round wooden shield on his arm, held low, his war-hammer hanging at his side;\n"
            f"- the wolfkin, {WOLF}, waiting his turn ahead of the others, to their right, {GLAIVE}, held upright at his side, blade at the top, against open fog.\n\n" + BAND)
W_GLADE = W_PLACE.format(room="Its old oak glade: a wide glade round a huge old oak far behind, the track running through it left to right.")

compose('Q28', 'battle screen', ", in the quest's weather: fog. Fighters act one at a time: this instant is the elf's attack, and everyone else stands still, weapons lowered, waiting their turn",
  'a muddy forest track', W_SIZE, W_GLADE,
  woods_squad("casting in her attack pose: feet planted, one arm raised high, her open palm empty, a small round swirl of orange sparks just closing in it "
              "where her flame has vanished, her other hand held open forward at chest height, her eyes on the target")
  + "The front bandit is caught in her spell; the other two wait their turn, still: the brute with his club resting on his shoulder; the archer with his bow held down at his side.",
  None,
  "The moment, the one attack, a spell that leaps: her flame has vanished from her palm and reappears on its target with nothing between them: around the front "
  "bandit, at about 57% of the width, a small round swirl of orange sparks, the same as the one closing in her palm, has opened at his chest and bursts into a round "
  "ball of orange fire from his knees to his chest, his head clear above it, bright yellow-white at its heart and deep orange at its rim, no wider than him; he "
  "recoils, his free arm flung out beside his head, his face showing. Clear foggy air between her and him: the two matching swirls of sparks, one closing at her "
  "hand and one opening at his chest, show the fire jumped from one to the other.",
  "The particle effects, painted in as the game plays them: the round fire burst on the front bandit and round orange embers drifting from it; the closing swirl "
  "of sparks at her palm and its twin opening at the target; a swirl of fog pushed back round the burst. " + W_FOG + " " +
  STATUS.format(list=" ".join([ST_WOLF_UP, ST_CARP_GUARD, ST_BLEED.format(who='brute'), ST_WEAK])),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit, the front bandit's bar about half empty, each with its status marker beside it as listed.",
  "Soft, cool, diffuse grey morning light through the fog, bright orange from the fire.", W_H + " The bandits differ in size as listed.", W_SAFE)

compose('Q29', 'battle screen', ", in the quest's weather: fog. Fighters act one at a time: this instant is the elf's attack, and everyone else stands still, weapons lowered, waiting their turn",
  'a muddy forest track', W_SIZE, W_GLADE,
  woods_squad("throwing in her attack pose: feet planted wide, her throwing arm swung forward and up toward the right, palm open where the fireball has just left it, "
              "her other hand drawn back for balance, her eyes on the target")
  + "The fireball flies at the brute; the other two wait their turn, still: the front bandit with his hatchet hanging at his side; the archer with his bow held down at his side.",
  None,
  "The moment, the one attack, a thrown spell: a fireball the size of a merc's head is in flight, high over the wolfkin's head, at about 50% of the width: a round "
  "ball of bright yellow-white fire with an orange rim, a short tapering tail of flame and smoke streaming behind it back toward her hand, following one smooth "
  "arc from her palm, rising over the heads of her squad and now dropping toward the brute's chest. The brute braces, his club raised before him in both hands, "
  "his face lit orange by the fireball.",
  "The particle effects, painted in as the game plays them: the fireball and its tapering tail of flame along one smooth arc, a trail of round orange embers "
  "and thin grey smoke behind it; a soft orange glow on the faces it passes over; a few embers falling from the arc. " + W_FOG + " " +
  STATUS.format(list=" ".join([ST_WOLF_UP, ST_BLEED.format(who='front bandit'), ST_WEAK, ST_BURN.replace("the brute is BURNING: small orange flames licking along his sleeve and hood", "the brute is already BURNING from an earlier hit: small orange flames licking along his sleeve and hood")])),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit, the brute's bar about two thirds full, each with its status marker beside it as listed.",
  "Soft, cool, diffuse grey morning light through the fog, bright orange from the fireball.", W_H + " The bandits differ in size as listed.", W_SAFE)
print('round 7 prompts written: Q21c Q24c Q26-Q29')

# reader fixes (two zero-context Opus readers)
def fx(names, a, b):
    for n in names:
        p = f'{here}/prompts/{n}.txt'; s = open(p).read()
        assert s.count(a) >= 1, (n, a); s = s.replace(a, b); open(p, 'w').write(s)
UI = " The only interface is the slim health bars{m}; no panels, frames or buttons."
# the rest pictures
fx(['Q21c'], "the shovels lie flat and apart, every weapon flat on the ground.", "every weapon lies flat on the ground, apart from the others, its haft pointing along the path.")
fx(['Q21c'], "two rolled-up bedrolls set by it,", "two rolled-up bedrolls lying behind the fire under the awning, away from the mercs,")
fx(['Q21c'], "a low canvas awning sloping from a tomb wall straight down to the ground behind,", "a low canvas awning between about 44% and 56% of the width, sloping from a tomb wall straight down to the ground behind the fire, lower than the seated heads,")
fx(['Q21c'], "a lantern standing on a flat stone.", "a lantern standing on the ground behind the fire.")
fx(['Q21c', 'Q24c'], "on the far side of the fire, facing LEFT toward the others,", "to the right of the fire, on the same ground line and at the same size as the others, facing LEFT toward them,")
fx(['Q21c', 'Q24c'], "under her long robes,", "under her long robes, her feet tucked under them,")
fx(['Q24c'], "every log and pole lies level and parallel;", "every log lies level and parallel;")
fx(['Q24c'], "behind it, at the right, a low dome-shaped charcoal mound", "behind the fire, at about 55% of the width, lower than the seated heads, a low dome-shaped charcoal mound")
fx(['Q24c'], "a rolled-up bedroll by the woodpile; a woodpile of split logs, every log lying the same way.", "behind the fire, at about 47%, a rolled-up bedroll and a woodpile of split logs, every log lying the same way, all away from the mercs.")
fx(['Q24c'], "slow drifting banks of it across the path and between the trunks,", "slow drifting banks of it behind the path and between the trunks,")
fx(['Q24c'], "leaning forward with his forearms on his knees, his hands empty,", "leaning forward with his forearms on his knees, his hands empty, head up, looking at the fire,")
fx(['Q21c', 'Q24c'], "where the healing fills it.", "where the healing fills it." + UI.format(m=''))
# the crypt fights
SUNC = "a round silver disc with a scalloped petal edge, like a sunflower"
fx(['Q26', 'Q27'], "a round silver disc edged all round with many small short rays, like a sunflower", SUNC)
fx(['Q26', 'Q27'], "the priestess at about 9% of the width, the mage at about 19%, the catfolk at about 29%, the orc at about 40%;", "the priestess at about 7% of the width, the mage at about 18%, the catfolk at about 29%, the orc at about 40%;")
fx(['Q26', 'Q27'], "two iron braziers behind the path at about 30% and 80% of the width,", "two iron braziers standing back against the mausoleum walls, behind the figures, at about 34% and 79% of the width,")
fx(['Q26', 'Q27'], "no two weapons or bones overlap.", "no two weapons overlap; no loose bones lie on the ground.")
fx(['Q26'], "about half empty.", "about half empty." + UI.format(m=''))
fx(['Q27'], "each skeleton's bar about a third empty.", "each skeleton's bar about a third empty." + UI.format(m=''))
fx(['Q26'], "one arm thrust forward with the palm open toward the target, frost mist curling from his fingers,", "one hand raised and angled up toward the target, fingers spread, frost mist curling from them, his spell passing high above his squad,")
fx(['Q26'], "a plain smooth unmarked ring of pale blue frost on the paving round his feet", "a plain smooth ring of pale blue frost like a frozen puddle on the paving round his feet")
fx(['Q26'], "the swirl of frost and soft round snowflakes round the brute,", "the swirl of frost and round flecks of snow like cotton round the brute,")
fx(['Q26'], "a few round snowflakes rising", "a few round flecks of snow rising")
fx(['Q27'], "this instant is the priestess's attack, and everyone else stands still, weapons lowered, waiting their turn", "this instant is the priestess's attack, and every other merc stands still, weapons lowered, waiting their turn")
fx(['Q27'], ", held up high before her in one fist and blazing with warm gold light, her other hand pressed flat over her heart,", ", resting flat on her open upturned palm at chest height, its chain wrapped round her wrist, blazing with warm gold light, her other hand pressed flat over her heart,")
fx(['Q27'], "the front skeleton turning its skull away, its shield raised;", "the front skeleton flinching, its skull still toward us, its shield raised;")
fx(['Q27'], "The moment, the one attack, a turning of the dead: from the raised charm a great wave of warm golden sunlight rolls out to the right over the paving and the three skeletons, a soft-edged curved front of light like a rising sun,",
   "The moment, the one attack: from the charm a great wave of warm golden light rolls out to the right, starting past the orc at about 45% of the width, over the paving and the three skeletons, a soft-edged curved front of light like a slow golden tide,")
fx(['Q27'], "The other mercs stand in its warm light, lit gold from behind.", "The other mercs stand in its warm light, gold on their backs and shoulders, their faces lit by the dusk.")
# the woods fights
for q in ('Q28', 'Q29'):
    fx([q], "bare a muddy forest track all the way", "bare muddy track all the way")
    fx([q], "The figures and the curio stand clear and crisp in front of the fog.", "The figures stand clear and crisp in front of the fog.")
    fx([q], "the wolfkin has ATTACK UP: a low flickering orange-red aura rising round his body like heat, a few small orange upward-pointing chevrons drifting up from his shoulders, his marker an orange disc with one upward chevron;",
        "the wolfkin is fired up, his attack raised: a low flickering orange-red heat aura round his body, his marker an orange disc with a small solid upward triangle;")
    fx([q], "the archer is WEAKENED: dull grey-purple wisps sinking off his shoulders, his shoulders slumped and his bow arm drooping, his marker a purple disc with one downward-pointing chevron;",
        "the archer is weakened: dull grey-purple wisps sinking off his shoulders, his shoulders slumped and his bow arm drooping, his marker a purple disc with a small solid downward triangle;")
    fx([q], "is BLEEDING:", "is bleeding:")
    fx([q], "held upright at his side, blade at the top, against open fog.", "held upright at his side, blade at the top, below his health bar, against open fog.")
    fx([q], "his war-hammer hanging at his side;", "his war-hammer's head tucked behind his shield;")
    fx([q], "each with its status marker beside it as listed.", "each with its status marker beside it as listed." + UI.format(m=' and their small round markers'))
fx(['Q28'], "the carpenter is GUARDED:", "the carpenter is guarded:")
fx(['Q28'], "The moment, the one attack, a spell that leaps: her flame has vanished from her palm and reappears on its target with nothing between them: around the front bandit, at about 57% of the width, a small round swirl of orange sparks, the same as the one closing in her palm, has opened at his chest and bursts into",
   "The moment, the one attack, a spell that blinks: her flame vanishes from her palm and appears on its target at the same instant, with no beam or trail through the air: just in front of the front bandit's chest, at about 57% of the width, hangs a ring of orange sparks, the twin of the one closing in her palm, and behind it bursts")
fx(['Q28'], "he recoils, his free arm flung out beside his head, his face showing. Clear foggy air between her and him: the two matching swirls of sparks, one closing at her hand and one opening at his chest, show the fire jumped from one to the other.",
   "he recoils, his shield arm flung up beside his head, his face showing. Clear foggy air between her and him: the two matching rings of sparks, one closing at her hand and one hanging at his chest, show the fire moved from one to the other.")
fx(['Q29'], "the brute is already BURNING from an earlier hit: small orange flames licking along his sleeve and hood, his marker an orange disc with a small round flame shape;",
    "the brute is slowed: pale blue frost crusting his boots, his marker a blue disc with a small round snail-shell shape;")
fx(['Q29'], "her throwing arm swung forward and up toward the right, palm open where the fireball has just left it,", "her throwing arm still stretched up toward the right in the follow-through of the throw,")
fx(['Q29'], "high over the wolfkin's head, at about 50% of the width:", "just past the wolfkin, at about 47% of the width, above the gap between the lines:")
fx(['Q29'], "a short tapering tail of flame and smoke streaming behind it back toward her hand, following one smooth arc from her palm, rising over the heads of her squad and now dropping toward the brute's chest.",
    "a short tapering tail of flame behind it, then only a faint thin line of embers along the rest of one smooth arc from her hand, the arc passing well above every health bar and the glaive's blade, now dropping toward the brute's chest.")
fx(['Q29'], "his club raised before him in both hands,", "his club raised slanting over one shoulder,")
fx(['Q29'], "this instant is the elf's attack, and everyone else stands still", "this instant is the elf's attack, and every other merc stands still")
fx(['Q28'], "this instant is the elf's attack, and everyone else stands still", "this instant is the elf's attack, and every other merc stands still")
print('reader fixes applied')
