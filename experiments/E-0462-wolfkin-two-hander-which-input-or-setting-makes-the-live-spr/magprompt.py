"""E-0462 follow-up (magenta with black outlines): the prompts, in raw/magenta/prompts/.
  W-half  wolfkin, t-v76 layout (half size): prompt-nobg.txt + BG
  W-full  wolfkin, full-size template (M or P): prompt-nobg.txt with the sharp follow-up's "at full size" first line + BG
  X-full  the southerner woman m17-mx6cg20h (E-0461): her live "== sheet" prompt with prompt-nobg's five removals, the "at full
          size" first line + BG
  PH      the neutral placeholder (template P's source): one input image (t-K-mag.png), its own subject and poses, the live
          Layout, Size, Writing, Style, Sharpness and Ink lines + BG
BG, the added last line (AGENTS.md: a keyed background line goes last), is printed and written to raw/magenta/prompts/BG.txt.
  python3 magprompt.py"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'raw/magenta/prompts'; os.makedirs(OUT, exist_ok=True)
GEN = '/home/irvan/airaider/1/v5/public/img/gen'

BG = ("Background: every cell's background is one plain, flat, pure magenta (#FF00FF), with nothing else behind the figure; every "
      "figure, with everything it holds and every effect, is enclosed by a continuous, bold, solid near-black (#000000 to #1A1A1A) "
      "outline that separates it from the magenta all the way round, and no magenta, pink or purple appears anywhere on the "
      "character, its clothes, items or effects.")

HALF = 'The first input image is the empty sprite sheet at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it,'
FULL = 'The first input image is the empty sprite sheet at full size, a rough layout guide: draw the sprites into it at the same size,'


def sub(s, a, b):
    assert a in s, a[:70]
    return s.replace(a, b)


def nobg(s):
    """prompt-nobg.txt's five removals (README, follow-up: no background words)"""
    s = sub(s, " and the cells' backgrounds transparent.", '.')
    s = sub(s, 'finished cel-animation ink and paint, drawn exactly as on a cel over a plain flat backdrop:', 'finished cel-animation ink and paint:')
    s = sub(s, 'flat, fully opaque color fills', 'flat color fills')
    s = sub(s, '; the figure ends at that outline in a hard, clean cut-out edge.', '.')
    lines = [l for l in s.split('\n') if not l.startswith('Background:')]
    return '\n'.join(lines).rstrip()


def with_bg(s): return s.rstrip() + '\n' + BG


live = open('prompt-live.txt').read().rstrip()
w = open('prompt-nobg.txt').read().rstrip()
assert nobg(live) == w, 'nobg() does not reproduce prompt-nobg.txt'
P = {}
P['W-half'] = with_bg(w)
P['W-full'] = with_bg(sub(w, HALF, FULL))
t = open(f'{GEN}/m17-mx6cg20h/prompts.txt').read(); x = t[t.index('== sheet\n') + 9:].rstrip()
P['X-full'] = with_bg(sub(nobg(x), HALF, FULL))

wl = w.split('\n')
keep = lambda pre: next(l for l in wl if l.startswith(pre))
P['PH'] = '\n'.join([
    "The input image is the empty sprite sheet at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are. Each cell holds a stand-in figure that shows the pose, the size, where the feet go and, in the wide cell, how far the attack's burst reaches: redraw it as the character below, in the stand-in's own pose, at its size and in its place, and leave no stand-in.",
    "Use: a neutral placeholder art sheet for a Japanese anime mobile gacha game: fourteen animation sprites of one plain mannequin-like character that serve only as a size and pose guide for other characters.",
    "Subject: a plain, neutral adult human figure with an average build that reads as neither clearly man nor woman; short, plain, dark grey hair; a simple calm face with plain eyes, a small nose and a closed mouth; wearing a plain light grey long-sleeved shirt, plain light grey trousers and plain dark grey shoes, all flat and unpatterned, with no belt, jewellery, armour, logo or accessory; empty hands. The same character, identical design, drawn fourteen times. A grown adult with adult proportions.",
    keep('Layout:'),
    "Top row, left to right: 1 idle A, standing full body in three-quarter view facing right, feet apart, arms relaxed at the sides, a calm face; 2 idle B, the same stance breathing in: the chest heaved up, the shoulders raised, a clearly visible change from idle A; 3 leisure, sitting on the ground, relaxed; 4 rest A, resting, eyes closed, mouth shut; 5 rest B, the same pose, mouth open.",
    "Middle row, left to right: 6 serious, feet planted wide, a hard stare to the right; 7 hurt by a blow from the right, staggered back onto the rear foot, arms raised to guard, wincing; 8 victory, one fist raised high, a happy face; 9 work A, both hands raised together to the right shoulder as if gripping an unseen tool handle; 10 work B, the same work at the other end of its motion: both hands swung down in front of the body.",
    "Bottom row, left to right: 11 walk A, step: mid-stride walking to the right, the legs spread wide apart, the character's left leg in front, reaching forward with the heel down, and the other leg stretched back on its toes, the arms swinging opposite to the legs; 12 walk B, passing: walking to the right, the legs together under the body, the far leg straight and carrying the weight, the near knee lifted and bent as that foot passes forward, the body at its highest, the arms close to the sides; 13 attack wind-up, feet planted wide, knees bent, torso coiled away to the left, the right fist drawn back; 14 (wide) attack to the right, a big punch to the right at chest height, the arm at full reach, a short burst at the fist, well inside the cell.",
    keep('Each A and B pair'),
    keep('Size:'),
    keep('Writing:'),
    'Style: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands and feet, clearly a grown adult with a mature adult face; modern anime cel shading with crisp clean lineart, a thick dark outline of even weight, smooth flat cel colors with one hard shadow tone and one glossy highlight, simple bold shapes that read at small size.',
    keep('Sharpness:'),
    keep('Ink and paint:'),
    BG])

open(f'{OUT}/BG.txt', 'w').write(BG + '\n')
for k, v in P.items():
    open(f'{OUT}/{k}.txt', 'w').write(v + '\n')
    print(k, len(v.split()), 'words', 'last line starts:', v.split('\n')[-1][:40])
