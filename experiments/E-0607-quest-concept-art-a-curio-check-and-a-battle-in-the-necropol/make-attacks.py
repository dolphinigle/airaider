# E-0607 (pt 1920): the ranged and magic attack samples, written from Q5 (the orc's melee attack) so the place, squad, foes,
# style and stage stay identical; only who acts changes. Writes prompts/Q6.txt (ranged) and prompts/Q7.txt (magic).
import os
here = os.path.dirname(os.path.abspath(__file__))
q5 = open(f'{here}/prompts/Q5.txt').read()
def lines(s):
    return s.split('\n')
L = lines(q5)
def line_with(prefix):
    i = next(i for i, l in enumerate(L) if l.startswith(prefix)); return i
ORC_WAIT = ("- the orc, a big orc man in his thirties with green skin, short tusks, a black topknot and a fur mantle over a sleeveless hauberk "
            "of iron rings, waiting his turn in front of the women, his heavy two-handed axe held at rest across his body, head down at his hip;")
CAT_BASE = ("- the catfolk, a catfolk woman in her early thirties, a seasoned huntress with a long-limbed adult figure, a full bust and hips and a "
            "mature face with high cheekbones and almond eyes, human-skinned, with tall black-and-white cat ears and a long cat tail, short "
            "silver hair, a green hunter's coat over a fitted vest, ")
PRI_BASE = ("- the priestess, a human woman priestess in her late thirties, a seasoned battle priestess with a full womanly figure and a mature "
            "face with high cheekbones, a strong jaw and full lips, long black hair, in long white and sky-blue robes over a fitted mail shirt, ")
CHARM = "a sun charm on a chain: a round silver disc edged all round with many small short rays, like a sunflower"
CAT_WAIT = CAT_BASE + "waiting her turn, her longbow held lowered, its tip to the ground, an arrow loose in her other hand;"
PRI_WAIT = PRI_BASE + f"waiting her turn, her hands at rest, {CHARM}, hanging unlit against her chest."
SKEL = ("The foes on the right half, three skeleton warriors facing LEFT, drawn by the same hand as the mercs, in their chunky miniature style: "
        "big round skulls, every bone a thick, rounded, simplified cartoon shape with the same bold dark outline as the mercs, no fine anatomical "
        "detail, each skeleton as chunky as a merc; the front skeleton at about 56% of the width, the shield-bearer at about 70%, the archer at "
        "about 84%; old yellowed bones, dented bronze helmets with tattered crests, green grave-fire burning in their eye sockets. The first two "
        "carry a round bronze shield and a leaf-shaped bronze blade with no crossguard; the third holds only a bow, a quiver on its back. ")
SQUAD = ("The squad on the left, three adult mercs facing RIGHT, listed here from left to right: the priestess at about 12% of the width, "
         "the catfolk at about 24%, the orc at about 36%; open paving from 42% to 52% between the two sides:")
LINE = ("One horizontal battle line, the two sides facing each other on the same path line, a clear gap of open paving between them; "
        "nobody has crossed it.")

def build(who, cat, pri, foes, moment, fx, bars, light, lastrule):
    out = list(L)
    out[0] = out[0].replace("this instant is the orc's attack", f"this instant is the {who}'s attack")
    out[line_with('One horizontal battle line')] = LINE
    i = line_with('The squad on the left')
    out[i] = SQUAD; out[i + 1] = ORC_WAIT; out[i + 2] = cat; out[i + 3] = pri
    out[line_with('The foes on the right half')] = SKEL + foes
    out[line_with('The moment, the one attack')] = moment
    out[line_with('The particle effects, painted in')] = fx
    out[line_with('On-screen feedback')] = bars
    out[line_with('Lighting:')] = light
    out[line_with('Every grave marker')] = "Every grave marker is a round-topped slab, an obelisk, an urn or a box tomb; every weapon and bone lies apart from the others; " + lastrule
    # the orc / catfolk / priestess order in the list must stay priestess-catfolk-orc on screen: the bullets are named, so order is free
    return '\n'.join(out)

q6 = build('catfolk',
    CAT_BASE + "loosing her shot: feet planted wide, her bow arm stretched straight out toward the right, the string hand just released beside her cheek, the bowstring snapped forward, her eyes on the target;",
    PRI_WAIT,
    "The front skeleton is struck by the catfolk's arrow and rocks back, its skull knocked back, its shield still on its arm; the other two wait their turn, still and calm: the second standing behind its shield, its blade hanging down at its side; the archer standing with its bow held down at its side, tip to the ground, its arrows still in the quiver on its back.",
    "The moment, the one attack: the catfolk's arrow has just struck the front skeleton's skull. A thin bright streak of pale blue light marks its flight, running straight from her bow, above the orc's head, to the hit; at the hit, a small sharp white-and-blue flash, a few bone chips and a burst of green sparks from the skull's eye-fire; the arrow stands in the skull.",
    "The particle effects, painted in as the game plays them: the arrow's pale blue streak and the small blue glints along it; the flash, bone chips and green sparks at the hit; a faint blue shimmer off her bowstring; green flames flickering in every skeleton's eyes; orange embers rising from the braziers; pale mist drifting low. The attack's effects stay on the arrow's line and at the hit, light enough that every face and body reads clearly.",
    "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, the front skeleton's bar about half empty.",
    "Lighting: Layered light and shadow, clear rim lighting. Cool violet dusk over the street, warm orange from the braziers, cold blue from the arrow's streak, green from the grave-fire.",
    "the arrow is the only thing meeting a skeleton.")
q7 = build('priestess',
    CAT_WAIT,
    PRI_BASE + f"casting: feet planted, one arm raised high holding {CHARM}, blazing with gold light, her other hand held open toward the right, her eyes on the target; a plain ring of soft gold light glows on the paving round her feet.",
    "The shield-bearer, the second skeleton, is caught in the priestess's spell, cowering under its raised shield, its bones lit gold; the other two wait their turn, still and calm: the front skeleton with its blade hanging down at its side; the archer standing with its bow held down at its side, tip to the ground, its arrows still in the quiver on its back.",
    "The moment, the one attack: a column of golden holy light slams straight down from the sky onto the shield-bearer, as wide as the skeleton, bright white at its core and gold at its edges, ending in a round burst of gold light and dust on the paving at its feet, small gold sparks and green flecks of its grave-fire flying out sideways; the light is the same gold as her charm.",
    "The particle effects, painted in as the game plays them: the golden column and its burst, gold sparks and green flecks at the target; the gold glow of her charm and a few gold motes rising from the ring at her feet; green flames flickering in every skeleton's eyes; orange embers rising from the braziers; pale mist drifting low. The spell's effects stay at the priestess and at the target, light enough that every face and body reads clearly.",
    "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, the shield-bearer's bar about half empty.",
    "Lighting: Layered light and shadow, clear rim lighting. Cool violet dusk over the street, warm orange from the braziers, bright gold from the spell, green from the grave-fire.",
    "the column of light is the only thing meeting a skeleton.")
open(f'{here}/prompts/Q6.txt', 'w').write(q6); open(f'{here}/prompts/Q7.txt', 'w').write(q7)
print('Q6, Q7 written')
