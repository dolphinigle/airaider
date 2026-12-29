"""Round 5: the 21 skill rewards, legendary things (skills.txt; point 3778).  python3 epic.py -> prompts/epic1.txt .. epic3.txt ; SIZE="Square 1:1, 1024x1024" ./draw.sh epic1 ; python3 cut9.py epic1"""
import styles
# key: (skill, room, name, what the painter reads)
L = {'sword': ('Smithing', 'smithy-t3', 'Flaming greatsword', 'A legendary greatsword standing point down in a black iron anvil on a tree stump, its long golden-hilted blade wrapped in orange flames.'),
 'cauldron': ('Cooking', 'kitchen-t3', 'Dragon cauldron', 'A giant golden cauldron full of bubbling golden stew, held up high by three upright bronze dragons who breathe fire under it.'),
 'tree': ('Nature', 'garden-t3', 'Little World Tree', 'A small ancient tree with a mighty twisted trunk and a crown of shining golden leaves, bright green light in the cracks of its bark, its roots gripping a mossy boulder.'),
 'phoenix': ('Animal Handling', 'zoo-t3', 'Phoenix', 'A majestic phoenix on a tall golden perch, its burning red and gold wings raised high, its long tail of flames hanging down.'),
 'ruby': ('Mining', 'mine-t3', 'Heart of the mountain', 'A giant ruby as tall as a man, glowing deep red from inside, still half in its dark rock, molten gold shining in the cracks.'),
 'ship': ('Crafting', 'workshop-t3', 'Flying ship', 'A carved wooden flying ship with a dragon figurehead and tall full white sails, small lit lanterns along its deck, floating just above a tall golden stand.'),
 'cloak': ('Tailoring', 'tailor-t3', 'Cloak of northern lights', 'A royal cloak woven from the northern lights, flowing green, turquoise and violet light with a silver collar, spread on a tall golden stand.'),
 'stone': ('Alchemy', 'alchemy-lab-t3', "Philosopher's stone", 'A glowing red stone floating in a big glass bulb at the heart of a tall tower of curling gold pipes and small bulbs of bubbling colored liquid.'),
 'fountain': ('Doctor', 'infirmary-t3', 'Fountain of life', 'A tall white marble fountain with silver leaves, glowing emerald green water running down from bowl to bowl, white lilies round its foot.'),
 'staff': ('Magic', 'mage-tower-t3', "Archmage's staff", 'An archmage\'s tall silver staff floating upright over a round stone foot carved with glowing runes, a big violet crystal at its top, violet lightning wound round it.'),
 'fox': ('Spirit', 'shrine-t3', 'Fox spirit', 'A graceful white fox spirit sitting upright on a tall stone altar, its nine long tails of bright blue fire fanned out behind it.'),
 'harp': ('Artistry', 'atelier-t3', 'Harp of light', 'A tall golden harp carved like a winged swan, its strings made of light in all the colors of the rainbow.'),
 'crown': ('Leadership', 'guild-hall-t4', "Emperor's crown", 'A splendid golden crown with rubies, shining, floating just above the head of a proud white marble lion that sits on a tall dark blue plinth.'),
 'scales': ('Negotiation', 'embassy-t3', 'Scales of the star', 'Tall ornate golden scales on a dark marble foot, a blazing white fallen star in the left pan, a heap of gold coins in the right pan, both hanging even.'),
 'diamond': ('Roguery', 'salon-t3', 'Greatest diamond', 'An enormous sparkling pale blue diamond held up high by two clawed hands of black shadow that rise from a black velvet pillar.'),
 'titan': ('Athletics', 'work-yard-t3', 'Sun bearer', 'A bronze statue of a mighty muscular bearded titan in a loincloth, standing on a stone plinth, carrying a blazing golden sun on his shoulders.'),
 'axe': ('Melee', 'colosseum-t3', "Giant's axe", 'A giant\'s huge double-bladed battle axe, head down, buried in a cracked grey rock, red burning runes glowing on its black steel blades.'),
 'bow': ('Ranged', 'tournament-grounds-t3', 'Bow of light', 'A great silver longbow standing upright on a carved white stand, drawn, an arrow of pure white and gold light on its shining string.'),
 'antlers': ('Survival', 'hunter-s-lodge-t3', 'Antlers of the forest spirit', 'The enormous branching silver antlers of a forest spirit, glowing softly like the moon, white flowers and ivy growing on them, rising from a mossy carved tree trunk.'),
 'skull': ('Intimidation', 'torture-chamber-t3', "Demon lord's skull", 'A huge horned demon skull chained to the top of a black iron post, bright red fire burning in its eyes and open jaws.')}
K = list(L); SHEETS = {'epic1': K[:9], 'epic2': K[9:18], 'epic3': K[18:]+['ship', 'cloak', 'fox', 'harp', 'titan', 'bow', 'cauldron']}
if __name__ == '__main__':
    for n, ks in SHEETS.items():
        assert len(ks) == 9
        open(f'prompts/{n}.txt', 'w').write("Nine legendary treasures that decorate the rooms of a fantasy game's fort, on one sheet. Square, 1024 x 1024 pixels: three rows of three, each alone in the middle of its own cell with clear empty space around it, none touching another.\n\n"+'\n'.join(f'{i+1}. {L[k][3]}' for i, k in enumerate(ks))+"\n\nEach is epic, beautiful and splendidly made. Each is seen straight on, whole, resting on its own base, taller than it is wide, all the same height: about four fifths of its cell.\n\nStyle: "+styles.S['a'][1]+'\n\nFire and light stay close to the thing they belong to: no loose sparks, smoke or halos in the air. No shadows on the ground. No people. No text, letters or numbers. The background is fully transparent.\n')
