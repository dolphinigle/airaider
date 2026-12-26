"""Round 9: the wall between two rooms (D-1103 points 1836, 2680): two posts and a strip of the tier's own wall, six different ones a sheet.  python3 walls.py -> raw/plan/v-<id>.png, prompts/v-<id>.txt
Tier 1's materials from place-art.md "The six tiers": logs and planks above the ground, bare dug earth and timber props below. 1 px = 1 page unit; a wall is 240 wide, posts 58."""
import plan as P; from PIL import Image, ImageDraw
H, M = P.H, P.M; WW, PO, X0, STEP = 240, 58, 26, 276; A, WALL, SH, GLASS, BLUE, GREEN, IRON, EARTH = (120, 80, 46), (176, 128, 78), (168, 150, 146), (240, 200, 90), (44, 76, 170), (84, 140, 60), (90, 92, 100), (112, 84, 70)
def sheet(i, fill, marks, lit, text):   # the wall must be far lighter than the rooms beside it (concept A: plaster 194, room 85; the first try, asked for in shade, came out 91)
    im = Image.new('RGB', (1672, 941), M); d = ImageDraw.Draw(im)
    for n in range(6):
        x = X0+n*STEP; d.rectangle((x, 0, x+WW-1, 941), fill=fill); [d.rectangle((a, 0, a+PO-1, 941), fill=A) for a in (x, x+WW-PO)]; marks(d, n, x+WW/2)
    im.save(f'{H}/raw/plan/{i}.png'); open(f'{H}/prompts/{i}.txt', 'w').write('The first attached picture is a plan in flat colours: it gives the place and the size of every part. The second is the finished game picture these pieces belong to: match its timber, its light and its finish. '+text+' Each strip is exactly as wide as in the plan, its two posts straight and upright, and runs off the top and the bottom of the picture at full width. Nothing sticks out sideways past the posts. Clean, warm honey-brown timber with bright lit edges and clear shadow sides, neat rope lashings; '+lit+' Pretty, lively, rustic, each strip plainly different from the next. The picture has exactly the shape of the plan, 16:9.'+P.TAIL2)
def up(d, n, c):
    R = lambda col, w, a, b: d.rectangle((c-w, a, c+w, b), fill=col)
    if n == 0: d.ellipse((c-56, 250, c+56, 400), fill=BLUE)
    if n == 1: R(SH, 60, 230, 262); R(GLASS, 42, 262, 430); R(GREEN, 58, 430, 480)
    if n == 2: [d.ellipse((c-60, y, c+60, y+116), fill=(196, 150, 96)) for y in range(-20, 941, 118)]
    if n == 3: R(GREEN, 44, 90, 560)
    if n == 4: R(BLUE, 46, 190, 560)
    if n == 5: R(IRON, 40, 210, 330); R(GLASS, 26, 240, 310); d.line((c-60, 640, c+60, 420), fill=A, width=30); d.line((c-60, 420, c+60, 640), fill=A, width=30)
def down(d, n, c):
    R = lambda col, w, a, b: d.rectangle((c-w, a, c+w, b), fill=col)
    if n == 1: [R(WALL, 62, y, y+70) for y in range(0, 941, 78)]
    if n == 2: R((60, 44, 38), 46, 270, 430); R(GLASS, 16, 330, 420)
    if n == 3: d.line((c-60, 620, c+60, 250), fill=A, width=36)
    if n == 4: R(IRON, 30, 220, 520)
    if n == 5: d.ellipse((c-48, 260, c+48, 420), fill=(200, 160, 100))
D = {'v-up2': ((226, 188, 134), up, 'the wall between the posts is the sunny outside of the fort, in full bright daylight: pale fresh-cut wood the colour of cream and light honey, clearly lighter than the darker posts at its sides, only a thin line of shadow along each post.', 'Draw six separate narrow upright strips of the outer wall of a wooden fort, side by side, the wall that stands between one room and the next. Each has a stout squared timber post at its left and at its right, and between them the fort\'s own wall of logs and planks. From left to right: upright planks with a round blue shield bearing a white leaping stag; planks with a small lit window under a tiny shingle hood and a box of flowers below it; stacked round logs, their pale cut ends towards us; planks with ivy and small white blossoms climbing up them; upright logs with a long narrow blue banner bearing the same white stag; planks crossed by two timbers tied in the middle, with an iron lantern glowing above.'),
     'v-down2': ((206, 168, 128), down, 'the wall between the posts is brightly lit by lamplight: light sandy earth, the colour of pale clay, clearly lighter than the darker props at its sides, only a thin line of shadow along each prop.', 'Draw six separate narrow upright strips of a cellar wall under a wooden fort, side by side, the wall that stands between one room and the next. Each has a stout squared timber prop at its left and at its right, and between them bare dug earth, packed and sandy, with pale stones in it. From left to right: plain dug earth with a few big stones; rough boards holding the earth back; a small hollow cut in the earth with two burning candles in it; a slanting timber prop tied with rope across the earth; an iron ring with a hanging chain; a coil of rope on a peg, with a cluster of small pale mushrooms below.')}
if __name__ == '__main__':
    [sheet(i, *v) for i, v in D.items()]; F = Image.open(H+'/../../docs/img/concept-art/hold/tiers/fort-T1.jpg').convert('RGB')
    F.crop((60, 210, 820, 730)).resize((1520, 1040), Image.LANCZOS).save(H+'/raw/plan/look-wall.png'); F.crop((700, 740, 1480, 1240)).resize((1560, 1000), Image.LANCZOS).save(H+'/raw/plan/look-wall-down.png')
