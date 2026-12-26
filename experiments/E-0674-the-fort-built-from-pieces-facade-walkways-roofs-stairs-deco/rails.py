"""Round 16: six low railings for tier 1 to choose from (the designer: "the railing on T1 i just noticed, its kinda ugly").  python3 rails.py -> raw/plan/q-rail.png, prompts/q-rail.txt
Each strip repeats every 320 px from a post at x 36, so a bay of 1280 (196 to 1476) starts and ends on the middle of a post."""
import plan as P; from PIL import Image, ImageDraw
A, B = (166, 112, 62), (206, 158, 100); Y = [22+k*153 for k in range(6)]; TALL = 112
W = ['stout peeled round logs: thick short posts with rounded tops, one thick round top rail lashed to them with neat rope, one thinner rail below',
 'crossed logs: between the stout posts two slim round logs cross in a wide, low X under a thick top rail, rope round every crossing',
 'carved boards: under a thick smooth top rail a row of flat upright boards with a simple curved outline and a small cut-out leaf in each, gaps between them',
 'turned balusters: a broad smooth top rail and a slim bottom rail with short round-bellied turned wooden spindles between them, set well apart',
 'thick rope: stout carved posts with round knob tops, two thick golden ropes hang between them in shallow curves',
 'an arched rail: a thick top rail over a row of low, wide bent-wood arches, a small carved flower where two arches meet']
def bar(d, x0, y0, x1, y1, c): d.rectangle((x0, y0, x1, y1), fill=c)
def rope():   # round 17: "the original railing concept is best, just make it rope instead. we aim for that height": the accepted posts, every 320, 94 high, the bar between them a rope
    A_ = Image.open(P.H+'/raw/page/k/rail-a.webp').convert('RGBA'); im = Image.new('RGB', (1672, 941), P.M); d = ImageDraw.Draw(im); post = A_.crop((620, 0, 660, 94))
    for k in range(5):
        y = 46+k*184
        for x in range(196-320, 1992, 320):
            pts = [(x+t*320/24, y+25+15*(1-(2*t/24-1)**2)) for t in range(25)]; d.line(pts, fill=(222, 182, 108), width=21, joint='curve')
        for x in range(196-320, 1992, 320): im.paste(post, (x-20, y), post)
    im.save(f'{P.H}/raw/plan/q-rope.png'); T = ['plain', 'the same, the posts a little worn, with small cracks', 'one rope is mended with a neat knot in its middle', 'a thin green vine with a few small leaves winds round one rope', 'one rope a little frayed']
    open(f'{P.H}/prompts/q-rope.txt', 'w').write('The first attached picture is a plan of a low railing, five times, one above the other: its short wooden posts are finished already, the rope between them is still flat colour. The second is a finished picture of the log fort it belongs to: match its light and its finish. Redraw the first picture with every post kept just as it is, and finish the rope: one thick, twisted, golden hemp rope from post to post, hanging in the gentle curve of the plan, passing round each post in one neat turn. There is only this one rope, and nothing else between the posts. All five are the same railing, same posts, same rope, same height; only this differs, from top to bottom: '+' '.join(f'{k}) {t}.' for k, t in enumerate(T, 1))+' Each runs off both sides of the picture.'+P.TAIL2)
if __name__ == '__main__':
    rope()
    im = Image.new('RGB', (1672, 941), P.M); d = ImageDraw.Draw(im)
    for k, y in enumerate(Y):
        b = y+TALL
        if k != 4: bar(d, 0, y+12, 1672, y+34, B)
        if k in (0, 2, 3): bar(d, 0, b-34, 1672, b-20, A)
        for x in range(36-320, 1992, 160):
            if k == 1: d.line((x, y+34, x+160, b-8), fill=A, width=13); d.line((x, b-8, x+160, y+34), fill=A, width=13)
            if k == 2: [bar(d, x+q, y+34, x+q+22, b-12, A) for q in (30, 69, 108)]
            if k == 3: [d.ellipse((x+q, y+36, x+q+20, b-34), fill=A) for q in (44, 98)]
            if k == 4: [d.arc((x-8, y-34+o, x+168, y+58+o), 25, 155, fill=(222, 178, 96), width=11) for o in (0, 36)]
            if k == 5: d.arc((x+4, y+44, x+156, b+66), 180, 360, fill=A, width=13)
            bar(d, x-14, y, x+14, b, B)
    im.save(f'{P.H}/raw/plan/q-rail.png'); open(f'{P.H}/prompts/q-rail.txt', 'w').write('The first attached picture is a plan in flat colours: it gives the place and the size of every part. The second is a finished picture of the log fort these belong to: match its warm timber, its light and its finish. Draw six different low railings for the front of this fort\'s walkways, one above the other, each running off both sides of the picture and even all along, its posts just where the plan has them. They are sturdy, handsome joinery in warm golden-brown wood with clear bright edges and dark shade, pretty at a small size. From top to bottom: '+' '.join(f'{k}) {t}.' for k, t in enumerate(W, 1))+' All are open: magenta shows between their parts.'+P.TAIL2)
