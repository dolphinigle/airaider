# E-0650 round 26c: the two captive variants again in cages a fifth taller than a person, so that the uncovered captive can stand inside; grey boxes in the reference give each cage's size. Writes raw/refs/cages.png, prompts/c28-*.txt, jobs28.txt
import os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); a = Image.open(H + '/raw/refs/ruler5.png').convert('RGB'); p = a.crop((20, 240, 489, 880)).resize((396, 540), Image.LANCZOS); R = Image.new('RGB', (1672, 941), (255, 0, 255)); R.paste(p, (14, 340)); d = ImageDraw.Draw(R)
for i in range(4): x = 424 + i * 313; d.rectangle((x, 230, x + 288, 880), fill=(150, 150, 150), outline=(20, 20, 20), width=5)
R.save(H + '/raw/refs/cages.png')
for k in ('open', 'short'):
    s = open(f'{H}/prompts/c26-{k}.txt').read(); i, j = s.index('Each cage is a little taller'), s.index('a real cage of strong bars')
    s = s[:i] + "The four grey boxes in the attached picture are only marks: each shows the exact place, height and width of one cage; draw a cage over each, filling it wholly, and leave no grey box. So each cage is a fifth taller than the standing stranger, high enough for a person to stand up in, " + s[j:]
    s = s.replace("in the same drawing style and at the same scale.", "in the same drawing style and at the same scale; the second attached picture shows these same four captives already drawn, in cages that were too low: keep the captives, their size against the stranger, and the look of each cage.", 1).replace('Each captive sits in the middle of the cage, large and near, filling it:', 'Each captive sits in the middle of the cage, near to us, with free space above the head:')
    open(f'{H}/prompts/c28-{k}.txt', 'w').write(s)
open(H + '/jobs28.txt', 'w').write('c28-open raw/refs/cages.png raw/pics/c26-open.png\nc28-short raw/refs/cages.png raw/pics/c26-short.png\n')
s = open(H + '/prompts/c26-empty.txt').read(); open(H + '/prompts/c28-empty.txt', 'w').write(s)
