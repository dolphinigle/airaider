"""The fresh reader's 24 finds in the 48's sprite lines (lineread.py), each given its own pose by hand."""
import json, glob
M = {('elf-man/holy-2', 'idle'): 'He rests his longsword across his armoured shoulders, cape thrown back, smiling with quiet defiance.',
 ('elf-man/holy-2', 'celebrate'): 'He tosses his winged helm high into the air, sword lowered, laughing.',
 ('northerner-woman/weapon-and-shield-4', 'leisure'): 'She sews a patch onto her own coat cuff, pulling the long thread up high, smiling gently.',
 ('wolfkin-man/weapon-and-shield-4', 'talk'): 'He grumbles at length, wagging one thick finger, shield resting against his hip.',
 ('wolfkin-woman/holy-2', 'angry'): 'She stamps one plated boot hard, both fists clenched at her sides, snarling and blushing.',
 ('westerner-woman/holy-3', 'rest'): 'She sleeps sitting on a marching drum, wrapped in her crimson cloak, chin on her chest.',
 ('westerner-woman/holy-3', 'surprised'): 'She pulls the crimson standard round her torn clothes like a towel, eyes wide.',
 ('elf-woman/two-handed-graceful-3', 'sad'): 'She turns her back on her upright sword, wiping her eye with her white-wrapped wrist.',
 ('elf-woman/two-handed-graceful-3', 'idle'): 'She stands with one boot planted on her chained black sword to keep it down, chin up, pouting.',
 ('dragonkin-woman/two-handed-graceful-3', 'leisure'): 'She whistles on a hollow horned shell held in both hands, cheeks round, tail swaying.',
 ('southerner-woman/two-handed-graceful-2', 'idle'): 'She twirls slowly with her scythe held out behind her, ribbons floating, wide unblinking eyes on the viewer.',
 ('westerner-man/two-handed-graceful-3', 'celebrate'): 'He sweeps off his black hood with a flourish and clicks his heels in the air, beaming.',
 ('easterner-woman/polearm-2', 'angry'): 'She draws her black hood low over her face, only her cold, steady stare showing beneath it.',
 ('northerner-man/two-handed-graceful-4', 'angry'): 'He taps his open scroll with one stiff finger, again and again, lips pinched, perfectly upright.',
 ('elf-man/two-handed-graceful-1', 'rest'): 'He sits asleep on the ground against his upright greatblade, long hair and silk robes pooled round him.',
 ('westerner-man/dual-wield-1', 'celebrate'): 'He flips both curved blades high into the air and waits with open palms, barely smiling.',
 ('westerner-man/survival-4', 'talk'): 'He draws a trap in the air with one long green-gloved finger, looking flat and unimpressed.',
 ('westerner-woman/faith-3', 'talk'): 'She chats with one hand on her cheek, a small tentacle nodding along beside her, cheerfully muddled.',
 ('westerner-woman/faith-3', 'surprised'): 'She reels back gasping, arms up, her glowing eye pendant swinging wildly out on its cord.',
 ('easterner-woman/survival-4', 'leisure'): 'She builds a tall tower of stolen jewels on her palm, tongue in the corner of her mouth.',
 ('easterner-woman/survival-4', 'surprised'): 'She drops through the air with her snapped rope whipping above her, arms and legs wide, eyes huge.',
 ('easterner-woman/survival-4', 'talk'): 'She unrolls a small vault plan before her and points at it, one eyebrow up, grinning crookedly.',
 ('wolfkin-man/weapon-and-shield-3', 'sad'): 'He sits on his round shield, holding a snapped spearhead in his palms, ears and tail drooping.',
 ('wolfkin-woman/single-weapon-2', 'rest'): 'She lounges on a cushioned stool, one leg crossed over the other, sipping dark wine, eyes half closed.',
 ('catkin-man/two-handed-graceful-4', 'celebrate'): 'He sets his horned crown back on his head with both gauntlets, chin raised, smiling in triumph.'}
n = 0
for f in glob.glob('more/lines/*.json'):
    q = json.load(open(f))
    for x in q:
        for (i, k), v in M.items():
            if x['id'] == i: x[k] = v; n += 1
    json.dump(q, open(f, 'w'), indent=0, ensure_ascii=False)
print(n, 'of', len(M))
