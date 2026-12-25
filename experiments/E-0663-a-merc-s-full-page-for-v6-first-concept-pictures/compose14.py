"""Round 19 (the designer: "tinted paper i think is best ... decorated at the background, like the wolf image you have, and the decoration are colored with the three colors ... based on their combination of (race, gender, merc/thrall/captive)"): line drawings for the paper in three pure inks (red, green, blue), which the page turns into the unit's three colours. Race and gender choose the creature and its plants (BEAST), the kind its state (STATE). Writes prompts/dc-*.txt and jobs14.txt; without arguments the trial of six, `all` for the 32 of the demo's people"""
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BEAST = { # (creature, how it bears itself, plants and small things around it)
'wolfkin-man': ('a great wolf', 'pine branches with cones, a full moon'),
'wolfkin-woman': ('a slender she-wolf', 'foxglove and ferns, a crescent moon'),
'catkin-man': ('a lean tomcat with a torn ear', 'reeds and fishbones, a few stars'),
'catkin-woman': ('a graceful long-haired cat', 'camellia blossoms and leaves, trailing ribbons'),
'dragonkin-man': ('a heavy horned dragon', 'jagged rocks and flames'),
'dragonkin-woman': ('a slender long-necked dragon', 'fire lilies and curling smoke'),
'elf-man': ('a stag with wide antlers', 'oak leaves and acorns'),
'elf-woman': ('a white hind', 'wood anemones and willow leaves'),
'orc-man': ('a massive wild boar', 'thorn branches and broken stones'),
'orc-woman': ('a strong bison cow', 'thistles and tall grass'),
'northerner-man': ('a brown bear', 'spruce branches and snow crystals'),
'northerner-woman': ('a snow owl', 'juniper with berries and snow crystals'),
'easterner-man': ('a carp leaping from waves', 'bamboo leaves and curling waves'),
'easterner-woman': ('a crane', 'plum blossom branches and mist'),
'southerner-man': ('a lion', 'palm leaves and a sun with rays'),
'southerner-woman': ('a peacock', 'pomegranates and jasmine'),
'westerner-man': ('a war horse', 'wheat and oak leaves'),
'westerner-woman': ('a falcon', 'climbing roses'),
}
STATE = {
'merc': 'The creature is free and proud, in full movement, its head high. Laurel twigs are woven into the plants.',
'thrall': 'The creature lies at rest, calm and watchful, its body free: it wears nothing and is tied to nothing. Apart from it, an iron chain of big links is an ornament of the sheet: it winds in and out among the plants like a vine, along the right and the bottom edge and up to the upper left corner, and never touches the creature.', # not a collar and a chain on it: "the catkin one makes no sense lol, collared cat to the chains???"
'captive': 'The creature is caught and wide awake: it sits behind a few upright cage bars and looks out between them, and a thick knotted rope winds through the plants and along the edges of the sheet.',
}
def text(b, k): c, pl = BEAST[b]; return f'A decoration for the background of a sheet of paper, 1:1 square, seen flat: a line drawing like a fine old woodcut, of {c}, with {pl}. {STATE[k]}\n\nThe creature is very large, in the lower right half of the sheet. The plants grow from there along the right edge, the bottom edge and up into the upper left corner, in long elegant curves; the drawing reaches all four edges. Clear confident lines, open and airy: much of the sheet stays empty white between them, no large filled areas.\n\nThe drawing is printed with exactly three inks: pure red (255,0,0), pure green (0,255,0) and pure blue (0,0,255). The creature is all red. The plants are all green. Everything else is all blue. The inks never mix and never overlap; there is no black, no grey, no other colour, no shading.\n\nNo words, no letters, no frame. Background: pure white, opaque.'
TRIAL = [('wolfkin-man', 'merc'), ('catkin-woman', 'thrall'), ('orc-woman', 'captive'), ('dragonkin-woman', 'merc'), ('dragonkin-woman', 'thrall'), ('dragonkin-woman', 'captive')]
ALL = [(b, k) for b in BEAST for k in STATE]; L = ALL if sys.argv[1:] == ['all'] else TRIAL
for b, k in L: open(f'prompts/dc-{b}-{k}.txt', 'w').write(text(b, k))
open('jobs14.txt', 'w').writelines(f'dc-{b}-{k}\n' for b, k in L)
