# E-0551: five scenes x four versions of the prompt, one thing changed at a time. Writes prompts/<scene>-<arm>.txt
import os, sys, glob
here = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['x', '/tmp/claude-1000/e0551-x']
src = open(glob.glob(os.path.join(here, '..', 'E-0516*', 'pics', 'prompts_all.py'))[0], encoding='utf-8').read().split('# a take\'s gender line')[0]
g = {'__file__': glob.glob(os.path.join(here, '..', 'E-0516*', 'pics', 'prompts_all.py'))[0]}; exec(src, g)
P = os.path.dirname(g['__file__']) + '/prompts-all/'
old = lambda i: open(P + i + '.txt', encoding='utf-8').read().split('\n\n')[1]
SCENES = {  # two pictures the game already has (their scenes verbatim), three new dark stories
 'chimney': (old('BU-054-t1'), g['SLICE']), 'prison': (old('UN-206-t1'), g['MIDDLE']),
 'cart': ("Fog on the road at a mercenary fort's gate before dawn: a plague cart stands there with no driver, its horse thin and still, grey cloth tied down over the load. A dark-haired southern woman in a long coat holds a torch out at arm's length toward it, her other hand over her mouth; an old northern gate guard with a scarred face stands behind her with his spear levelled. Crows line the palisade.", g['MIDDLE']),
 'duel': ("A muddy crossroads under a gallows tree in hard rain, just after a duel: a tall eastern swordswoman with wet black hair stands with her back half turned and slides her blade into its sheath, eyes cold and lowered; behind her a big armoured swordsman is on his knees in the mud, his broken sword in front of him. Rain runs off her coat.", g['MIDDLE']),
 'king': ("Deep under a hill, in a burial hall of black stone: a dead king in corroded armour sits on his throne, a greatsword across his knees, his dead guards still standing along the walls in the dark. A lean elf mercenary with a lantern reaches for the sword's hilt, jaw tight, while a wolfkin man with grey fur behind him watches the guards, axe ready. One dead guard's head has turned toward them.", g['MIDDLE']),
}
DARK = "Every person is a striking, attractive adult like the cast of a popular dark fantasy gacha game, dressed for the weather and the work in worn leather, wool and steel, with a hard, tired, wary or cold face. The mood is dark fantasy: tense, grim and full of atmosphere."
STYLE_DARK = "Style: a polished, high-quality, finished game illustration with detailed rendering, crisp dark lineart, flat color blocks and soft cel shading, in a dark, muted palette with deep shadows and one strong light source, like the key art of a dark fantasy anime game. No text, letters or numbers anywhere."
REF_LINE = "The attached picture is a finished room from this game: draw with its lineart weight and cel shading. Take only the way it is drawn, none of its content, layout, light or colours."
STYLE_GRIT = "Style: a polished, high-quality dark fantasy game illustration, painted rather than cel shaded: rich brushwork, heavy inky shadows, weathered textures of rust, mud, wet leather and stone, desaturated earth colours with one strong accent colour, dramatic low light, crisp and in focus, like the key art of a grim dark fantasy RPG. No text, letters or numbers anywhere."
for k, (scene, people) in SCENES.items():
    arms = {'A': [people, g['STYLE'], g.get('STYLE_REF', '(the room picture line, dropped since)')],   # today's prompt
            'B': [DARK, STYLE_DARK, REF_LINE],           # dark mood and palette, same drawing style
            'C': [DARK, STYLE_DARK],                     # B without the room picture
            'D': [DARK, STYLE_GRIT]}                     # another art style
    for a, tail in arms.items():
        open(f'{here}/prompts/{k}-{a}.txt', 'w', encoding='utf-8').write('\n\n'.join([g['FRAME'], scene, g['BEAST_RULE'], *tail]) + '\n')
print(len(os.listdir(here + '/prompts')))
