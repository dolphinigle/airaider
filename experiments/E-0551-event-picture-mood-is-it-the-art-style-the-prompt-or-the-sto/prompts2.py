# E-0551 round 2 (the designer: "C is best. it DOESNT necesasril have to darken the image, it should depend ... can you try happy mood with C quality?"):
# four happy scenes the game has. E: C's wording, the light and colours by the scene. F: today's prompt, only the room picture left out.
import os, glob
here = os.path.dirname(os.path.abspath(__file__)); P = glob.glob(here + '/../E-0516*/pics/prompts-all')[0]
STYLE = "Style: a polished, high-quality, finished game illustration with detailed rendering, crisp dark lineart, flat color blocks and soft cel shading, with light and colours that fit this scene's mood, weather and hour, like the key art of a fantasy anime game. No text, letters or numbers anywhere."
PEOPLE = "Every person is a striking, attractive adult like the cast of a popular fantasy gacha game, dressed for the weather and the work in worn leather, wool and linen, each with their own expression. The mood is {}."
S = {'garlands': ('UN-223-t4', 'festive and bright'), 'hats': ('NE-082-t1', 'funny and easygoing, a lazy summer evening'), 'ring': ('PR-107-t3', 'tender and hopeful'), 'lullaby': ('PR-022-t3', 'gentle and warm, late at night')}
for k, (i, mood) in S.items():
    x = open(f'{P}/{i}.txt', encoding='utf-8').read().strip().split('\n\n')
    open(f'{here}/prompts/{k}-E.txt', 'w', encoding='utf-8').write('\n\n'.join([*x[:3], PEOPLE.format(mood), STYLE]) + '\n')
    open(f'{here}/prompts/{k}-F.txt', 'w', encoding='utf-8').write('\n\n'.join(x[:5]) + '\n')
