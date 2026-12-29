"""The coloured woodcut behind the step's name, one a faction (point 3875): python3 friezes.py prompts -> prompts/frieze-<key>.txt from friezes.txt"""
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
RACE = {'jarldom': 'Nordic people, the men bearded', 'kingdom': 'medieval European people', 'empire': 'East Asian people', 'isles': 'tanned, dark-haired southern sea people', 'tribes': 'wolfkin: the men have a wolf\'s head and fur all over, the women are human with wolf ears and a tail', 'bazaar': 'catfolk: the men have a cat\'s head and fur all over, the women are human with cat ears and a tail', 'woods': 'slender elves with long pointed ears', 'throne': 'dragonkin: the men have a dragon\'s head and scales all over, the women are human with horns and a dragon\'s tail', 'horde': 'green-skinned orcs with tusks, broad and strong'}
P = '''Draw the heading of a page in a fantasy game: a hand-coloured medieval woodcut, very wide, 3:1. The attached pictures show the style: draw as if the same woodcutter had cut and coloured it on the same day. Take only the hand from them, not the scene and not the word.

SCENE. At the left: {left}. At the right: {right}. The people are {race}; all are grown men and women, sturdy and lively, at most five on each side, large and clear at a small size, two arms each. Everything belongs to one country.

THE MIDDLE IS EMPTY: the middle half of the picture's width, from the top down to a low strip of ground, is plain white; the game prints a title there. The two groups stand wholly to the left and the right of it, and buildings, trees and hills end before it. Only the low strip of ground, or water, or a bridge joins the two sides along the bottom.

STYLE. A late 15th century book woodcut like the Nuremberg Chronicle, hand-coloured in full colour: angular folds, bold carved dark brown outlines, short straight parallel cuts for shade on one side only, a few flat matte inks: above all {a}, with {b}, warm skin and wood brown. No gradients, no shine. The drawing fills the whole width and almost the whole height. The ground behind it is pure white everywhere: no paper colour, no frame, no sky. No words, no letters, no flags, no coats of arms.'''
T = []
for l in open('friezes.txt'):
    if l.startswith('#') or not l.strip(): continue
    k, s, a, b = [x.strip() for x in l.split('|')]; left, right = s.rstrip('.').split('; ', 1); T.append(dict(id='frieze-' + k, concept=s, artConcept=f'{s} Above all {a}, with {b}.'))
    if k == 'jarldom' and os.path.exists('prompts/frieze-jarldom.txt'): continue  # its prompt is an edit of the picture the designer picked
    open(f'prompts/frieze-{k}.txt', 'w').write(P.format(left=left, right=right, a=a, b=b, race=RACE[k]))
json.dump(T, open('friezes.json', 'w'), indent=1, ensure_ascii=False); print(len(T))
