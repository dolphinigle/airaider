import json, re
from pathlib import Path
here = Path(__file__).resolve().parent
old = next(here.parent.glob("E-0560-*"))
style = '\n'.join(json.loads((here.parents[1]/'v5/src/unitart/illustration-style.json').read_text()).values())
entries = [
('b-normal-man','a rickety wooden toll bridge over a rocky gorge at dusk under a storm sky. A smashed toll gate, stolen barrels on a cart and lightning over the gorge.'),
('b-elite-woman','a ruined mountain watchtower courtyard at night in freezing fog. A guttering brazier lights broken stone lanterns, a fallen bell frame and dark pines.'),
('b-boss-man','a crossroads gallows on a hill under a blood-red sunset. Crows on the crossbeam, empty nooses swaying and campfires far below.'),
('i-normal-a','tall golden grass on a windswept hillside at dusk. Dark seed heads blow past a broken fence post against a bruised purple sky.'),
('i-elite-b','a marsh at grey dawn in thick fog. Tall reeds rise from dark still water, a streak of pale pink sky reflected among lily pads.'),
('i-boss-a','a ruined marble hall in a jungle at night. Great webs glisten between broken pillars in cold moonlight, cocooned shapes hanging in the shadows.')]
for n,(slug,setting) in enumerate(entries,1):
    s=(old/'prompts2'/f'{slug}.txt').read_text()
    # Set the location before inserting the shared block, which has its own Setting line.
    s=re.sub('Setting: .*','Setting: '+setting,s)
    s=re.sub('Style: .*',style,s)
    s=s.replace('grinning, his grin wide and cruel','his grin wide and cruel').replace('face calm, her face blank and cold','her face blank and cold').replace('an imposing Southern man','an imposing adult Southern man').replace('an imposing Western man','an imposing adult Western man')
    (here/'prompts'/f'splash{n}.txt').write_text(s)
mini = json.loads(next(here.parent.glob("E-0570-*/prompts.json")).read_text())[0].splitlines()[2]
cast = [
("Toll-Bridge Breaker","Bald, bronze-skinned adult man. Huge arms, black beard, open fur vest, toll purse and wrapped boots. Keep the stone sledgehammer in every pose.",[
"Both fists on haft, hammer head resting by front foot","Same feet, draw breath and lift hammer head a little","Reel back on one heel, gripping haft","Roar with free fist raised, hammer down","One knee and a fist down, leaning on hammer","Coil back, hammer tucked behind shoulder","Step far forward and smash down, stone head at ground level far right","Limp on side, eyes shut, hammer lying by legs","Sink low, hammer at rear hip, ready to pivot","Lunge into a two-handed horizontal swing at chest height far right"]),
("Bell-Wrecker","Shaven-headed athletic adult woman with East Asian features, sleeveless brown robe, rope belt, hand wraps, bare feet. Keep her cracked bronze bell on its thick rope in every pose.",[
"Planted feet, bell low by heel, hands gathering rope","Same feet, shoulders rise, bell lifted towards knee","Recoil chin high, hugging the bell","Bark an order, fist at chest, bell dangling low","Kneel on one knee over the bell","Twist back, bell drawn close behind hip, rope tight","Long low sweeping throw, arm extended, rope taut to bell at far right","Lying limp, eyes closed, rope slack beside grounded bell","Spin on a planted foot, both hands drawing bell up close to shoulder","Snap the rope overhead and drive bell down hard to the right"]),
("King of the Gallows Road","Towering adult man with dark hair, short beard, open crimson military coat, medal sash and high boots. Keep his wooden gallows beam with its dangling rope in every pose.",[
"Sneer, beam propped upright by boot","Same feet, shift beam onto shoulder, lift chin","Stagger backwards, beam upright, free arm flung out","Throw head back laughing, free palm open, beam vertical","One knee down, slumped against beam","Hunch with both hands bracing the beam like a ram","Stride forward and ram the beam end-first horizontally to the right","Sprawled on back, eyes closed, beam fallen against torso","Twist aside, raise beam close above shoulder","Pitch forward into a vicious downward two-handed club strike to the right"]),
("Needle Mantis","Green and gold giant praying mantis with two gold compound eyes, mandibles, four walking legs, two hooked scythe forelimbs and a pair of folded wings.",[
"Mandibles closed, scythes folded to chest","Same feet, head raised, blades part slightly","Thorax knocked back, scythes thrown up","Rear up, jaws apart, wings flared","Belly to ground, forelimbs bent, head drooping","Compress low, near blade cocked back","Spring forward with one scythe extended to hook prey far right","Lying on side, legs folded limp, eyes dull","Raise both blades apart like open shears","Body stretched forward, both long blades crossing in a scissor strike"]),
("Dragonfly Lancer","Iridescent blue and silver giant dragonfly, huge green compound eyes, four translucent dark-edged wings, hooked front legs and a curved barbed tail. Fold the tail into tight curves in narrow cells.",[
"Hovers facing right, wings high, legs gathered","Same hover height, wings angled down, tail dips","Thrown back, head tipped up, legs splayed","Wings splayed high and jaws open wide","Grounded on bent legs, head bowed, wings drooping","Lift chest, fold foreclaws inward","Dive diagonally down and right, foreclaws reaching to seize prey","Grounded on back, legs curled, wings folded slack","Rear, curling barbed tail under belly, facing right","Thrust tail far forward beneath body like a lance, tip pointing right"]),
("Silk Widow","Adult grey-skinned arachne queen with long white hair, six red eyes, opaque silk gown bodice and two human arms. Her waist joins a black and crimson spider abdomen with eight jointed legs. Keep the spider body throughout.",[
"Legs planted, hands low and poised","Same stance, torso rises, fingers curl","Torso recoils, legs braced, arms across face","Rear up, bare fangs, arms raised","Spider body sinks low, head hangs, arms slack","Compress back, raise front legs with tips hooked","Lunge with two front legs stabbing out far right, torso low","On side, limp arms, eyes shut, spider legs curled in","Hold cupped hands at heart, elbows high","Lean forward, hands spread to cast to the right, fingers splayed, no visible silk"])
]
labels = ['Idle A','Idle B','Hurt from right','Battle cry','Kneel','Attack wind-up','Attack (wide)','Corpse','Skill wind-up','Skill (wide)']
for n,(name,who,poses) in enumerate(cast,1):
    assert len(poses)==10
    styleline=mini
    if n==2:
        styleline=mini.replace("hands and boots", "hands and bare feet")
    if n>=4:
        styleline='Exaggerated chunky graphic miniature of the creature in the splash. Keep its anatomy, oversized head and thick compact limb shapes. Broad confident thick cartoon strokes, very few interior lines, large solid patches of bright color, one flat cut-paper shadow, almost like a screenprint.'
    lines=["Draw one 1280 × 1008 pixel (80:63) 2D game enemy sprite sheet. Ten full-body poses of a single dangerous enemy in a side-view battle, facing right.",
           "Input 1 is the positioning template. Follow its scale and baseline. Replace the stand-ins. Copy the thin cyan dividers exactly. Three equal-height rows, 4 + 3 + 3 cells. Only the last cells of rows two and three are double width. No outer border.",
           "Input 2 is the enemy's splash. Preserve identity, anatomy, markings, colors and gear. Leave out the setting. Keep the menace in every pose.",
           name+'. '+who,styleline]
    for j,(label,pose) in enumerate(zip(labels,poses),1):
        if j in (1,5,8): lines.append({1:'Top',5:'Middle',8:'Bottom'}[j]+' row left to right:')
        lines.append(f'{j} {label}. {pose}.')
    lines.extend(["Keep the same body scale. In wide cells place the body on the left and strike right. Leave clear magenta margins around every silhouette, even extended limbs. No scenery, ground shadows, letters or numbers.",
                  "Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes.",
                  "Effects: show the action through the pose alone. No drawn spells, slash trails, lines of motion, glow, sparks or impact marks.",
                  "Background: flat solid pure magenta #FF00FF in every cell, including between limbs. No magenta or hot pink on the character."])
    (here/'prompts'/f'sheet{n}.txt').write_text('\n'.join(lines))
