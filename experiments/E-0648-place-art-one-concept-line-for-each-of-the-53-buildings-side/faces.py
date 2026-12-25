"""Which way does each of our people face, and what are they doing: Haiku on a close crop, both rooms at once."""
import sys; from concurrent.futures import ThreadPoolExecutor; from PIL import Image; from ask import ask; import place_five as F
J = []
for r in sys.argv[1:]:
    im = Image.open(f'{F.X}/raw/mercs/{r}-put.png').convert('RGB')
    for u, n, x, (h, y) in F.MOVED.get(r, F.FIVE[r]): X, Y = x*25.6, y*14.4; J.append((r[:9], u, x, 'left' if x in F.LEFT[r] else 'right', im.crop((int(max(0, X-330)), int(max(0, Y-h*14.4-90)), int(X+330), int(min(1440, Y+20))))))
Q = "The large game character in the middle of this picture. 1) Pose in a few words (standing calmly, jumping, crouching, sitting...). 2) Towards which edge of the picture do nose, chest and feet point: left or right, or straight at us? 3) Anything wrong about where they stand or how they are cut off? One line each."
with ThreadPoolExecutor(5) as ex:
    for j, a in zip(J, ex.map(lambda j: ask([j[4]], Q), J)): print('==', *j[:3], 'should face', j[3], '\n' + a.strip())
