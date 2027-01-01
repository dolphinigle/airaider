"""E-0791: the same six moments with the banner in two other styles of the game: paper with colour woodcuts (wood/), and the sprites' art (sprite/).
Each is an edit of the finished screen in raw/pics/screens, so that only the banner differs. Writes prompts/wood/<id>.txt, prompts/sprite/<id>.txt"""
import json, pathlib
S = json.load(open('../../v5/src/unitart/sprite-prompt.json'))['style']['rendering']
M = dict(   # id: title, smaller line, what the woodcut shows, what the sprite emblem is, its colour
 combat=('Combat Start!', '', 'at the left end a charging knight with a lance, at the right end a charging skeleton warrior with an axe, riding at each other across the title', 'two chunky crossed longswords with a small spark-burst where they meet', 'red'),
 boss=('The Bone King', 'Boss', 'above the title a great crowned skull between two ravens; bones and thorny vines run out to both ends', 'a chunky horned skull with a crown and red glowing eyes', 'black with a dark red border'),
 complete=('Quest Complete', '', 'at the left end cheering mercenaries with raised cups and a dog, at the right end an open treasure chest with coins and a trumpeter, laurel branches along the top', 'a chunky open treasure chest heaped with gold between two laurel branches, a few coins and paper snips flying', 'red with a gold border'),
 failed=('Quest Failed', '', 'at the left end a broken cart and a split shield, at the right end tired mercenaries walking home in the rain, bare thorny branches along the top', 'a chunky round wooden shield split down the middle with two arrows in it', 'slate blue with a dull grey border'),
 moon=('Blood Moon', None, 'above the title a big red moon with a stern face between flying bats; howling wolves at both ends', 'a chunky blood-red moon with two little bats before it', 'dark red'),
 fog=('Dread Fog', None, 'above the title a wailing ghost face in curling fog; bare trees and a bent traveller with a lantern at the ends', 'a chunky pale ghost with an open mouth, curls of fog round it', 'grey-green'))
END = '\n\nThe banner is level, seen exactly from the front, as large and in the same place as the old one, clear of every face. Everything outside the banner stays exactly as it is: the scene, its light, every figure and the whole interface along the top and the bottom.\n\n1920x1080, 16:9.\n'
for key, (title, small, wood, emblem, colour) in M.items():
    words = f'the title "{title}"' + (f' and under it, small, "{small}"' if small else '') + (', and under it in one line exactly the words, icons and numbers that the old banner had about what the condition changes' if small is None else '')
    gone = 'Edit the first attached picture, a quest screen of a finished medieval fantasy mercenary company game. Take away the whole title banner in the middle with its emblem, its rays and everything that flies round it. Put a new one in its place, made in another art.'
    w = f'''{gone}

The new banner is paper, like this game's own pages and its newspaper (third attached picture): one wide sheet of light cream handmade paper with slightly rough edges, lying flat over the scene with a thin soft shadow. Printed on it in dark brown-black ink, as large as a newspaper's headline, in a heavy old book typeface with upper and lower case: {words}. The words are the clearest thing on it and nothing touches them.

Around the words the paper carries a colour woodcut in the hand of the second attached picture: {wood}. A late 15th century book woodcut: sturdy figures in late Gothic dress, bold carved dark brown outlines, short straight parallel cuts for shade on one side only, filled with a few flat matte inks: brick red, ochre yellow, leaf green, dull blue, a little violet. It stands free on the paper, without a frame or a sky. No gradients, no shine, no gold, no glow on the whole banner: ink on paper.'''
    s = f'''{gone.replace('first attached', 'attached')}

The new banner is made in the art of the small fighters on this very stage, as if it were one more sprite standing among them: {S} Simple, short, broad and chunky shapes with the telling parts oversized, strong solid near-black outlines, thickest round the outer silhouette, flat opaque colours with one step of hard shadow. No fine cloth texture, no realistic metal, no soft glow.

It is a stout ribbon, {colour}, with two short folded ends. On it, in big, rounded, bold cream-white letters with a thick near-black outline: {words}. Above its middle sits one emblem in the same chunky art: {emblem}.'''
    for folder, text in (('wood', w), ('sprite', s)):
        pathlib.Path('prompts', folder).mkdir(exist_ok=True); pathlib.Path('prompts', folder, key + '.txt').write_text(text + END)
