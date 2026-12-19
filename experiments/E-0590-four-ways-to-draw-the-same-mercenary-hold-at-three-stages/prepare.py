"""Render prompts from the two shared finishes and the Hold brief."""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
styles = here.parents[1] / 'v5/src/unitart'
cel = '\n'.join(json.loads((styles/'illustration-style.json').read_text()).values())
mini = ' '.join(json.loads((styles/'sprite-prompt.json').read_text())['style'].values())
shape = [
    'A precise architectural cutaway. A bold repeating square-cornered timber grid. Every room fits an equally wide low rectangular box with straight sides, level ceiling, matching posts and uniform lintel. A single horizontal roofline on each storey.',
    'An irregular rambling silhouette built up room by room. Break up the grid completely. Low sleeping loft under a sloping roof, tall vaulted map hall with a pointed gable, saw yard tucked under a crooked lean-to. Varied widths, projecting bays, asymmetric eaves, gaps of sky. Keep the walking floors level.'
]
depth = [
    'Open front. A crisp side-scrolling graphic composition. Even daylight reaches the floor. Thin outlines within the rooms, broad clear shapes. The people stand fully visible in front of the furniture. Unobstructed continuous plank walk along the front, its edge a single clean line.',
    'Deep miniature theatre. Dark, ink-heavy foreground silhouettes frame bright pools of light inside recessed rooms. Layer the action between back walls and near furniture. A worker stands behind the map table, another behind the saw bench. Low rails, planters and hanging lanterns along the front walkway overlap the scene at intervals. Faces clear.'
]
stage = [
    'Early game. Close view of just the three adjoining ground rooms, filling the width of the frame. Rough split logs, patched canvas and fieldstone footings. A modest timber gate at far right. Three adults rolling bedding, studying the map and cutting a log. Grass and solid soil underneath.',
    'Mid game. Medium view of the whole timber and stone guildhall. Ground floor has a fenced vegetable garden left of the original three rooms and a pasture to their right. Above, a tavern with long tables, white curtained infirmary and smithy with an orange furnace. Below, one cutaway cellar floor with barrel store and kitchen under the soil. Timber gate at far right. Short stairs between floors. Eight adult workers including a map reader and a sawyer.',
    'Late game. Wide view of the entire bustling stone fortress with carved beams, copper trim and slate roofs. Four inhabited floors above ground and three cellar levels cut into the earth, up to five workplaces across. The ground floor has a garden left of the original three rooms and a pasture to their right, with a stone gate at the far right. A tavern, white curtained infirmary and glowing smithy above, then library, barracks and trophy hall. Barrel stores, kitchen, armoury, treasury and deep mine below. Stairs between floors. Tiny adult workers including a map reader and a sawyer.'
]
for i,key in enumerate('ABCD'):
    for n,phase in enumerate(stage,1):
        lines = [
            'One finished 1920 × 1080 landscape game art concept. Side-on cutaway of the home of a medieval fantasy mercenary company. Look straight into the inhabited rooms at eye level. Show the entire building, no perspective tilt or UI.',
            'A grassy ridge in a blue pine valley, distant mountains, clear late afternoon sunlight from the left. One red pennant with a white crossed-swords emblem over the map room.',
            phase,
            'The original three rooms on the ground floor from left to right: dormitory with stacked blue bunks, war room with an enormous parchment map and red round table, open work yard with a giant toothed saw and a pile of golden logs. Each workplace has one dominant recognizable shape.',
            shape[i//2],depth[i%2],cel,
            'Small working adult mercenaries only: '+mini,
            'Background: fully opaque painted scenery to all four edges.'
        ]
        (here/'prompts'/f'{key}{n}.txt').write_text('\n'.join(lines)+'\n')
