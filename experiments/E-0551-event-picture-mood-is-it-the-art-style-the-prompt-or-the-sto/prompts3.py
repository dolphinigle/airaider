# E-0551 round 3 (the designer: "just the wooden vibe of the fort needs to be changed so its more varied" / "or maybe its the flat no details thing that gets me"):
# three indoor scenes the game has. G: E without "flat color blocks", detail asked for, and the room's own materials named.
import os, glob
here = os.path.dirname(os.path.abspath(__file__)); P = glob.glob(here + '/../E-0516*/pics/prompts-all')[0]
STYLE = "Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; crisp dark lineart with soft shading, the light and colours fitting this scene's mood, weather and hour, like the key art of a fantasy anime game. No text, letters or numbers anywhere."
PEOPLE = "Every person is a striking, attractive adult like the cast of a popular fantasy gacha game, dressed for the weather and the work in worn leather, wool and linen, each with their own expression. The mood is {}."
S = {'garlands': ('UN-223-t4', 'festive and bright', "The hall: white plaster over old red brick, a vaulted ceiling painted deep blue with faded stars, patterned floor tiles, brass hanging lamps, tall windows of coloured glass."),
     'lullaby': ('PR-022-t3', 'gentle and warm, late at night', "The barracks: an old stone undercroft with whitewashed arches, iron bunks behind red wool curtains, a tall stove of green glazed tiles, boots and shields hung on the pillars."),
     'kitchen': ('UN-379-t1', 'funny, with trouble about to start', "The kitchen: blue and white wall tiles gone smoky, a huge brick hearth, rows of copper pans, strings of onions and dried fish, a wet slate floor.")}
for k, (i, mood, room) in S.items():
    x = open(f'{P}/{i}.txt', encoding='utf-8').read().strip().split('\n\n')
    open(f'{here}/prompts/{k}-G.txt', 'w', encoding='utf-8').write('\n\n'.join([x[0], x[1] + '\n\n' + room, x[2], PEOPLE.format(mood), STYLE]) + '\n')
