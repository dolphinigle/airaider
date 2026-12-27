"""Rough plan of the squad screen without its doubled facts (accepted picture, cleared by hand) -> raw/plan/s.png"""
from PIL import Image, ImageFilter
im = Image.open('../../docs/img/concept-art/screens/quest-2-assignment.jpg').convert('RGB'); o = im.copy()
def fill(box, src): # src: a clean strip of the same ground, stretched over the box
    im.paste(o.crop(src).resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS), box[:2])
# the notice: the seal over the picture's lower right corner, the broken heart
fill((352, 546, 474, 668), (232, 546, 354, 668)); fill((474, 546, 500, 708), (474, 440, 500, 546)); fill((330, 672, 474, 756), (312, 686, 330, 700))
# the bar: gold, two cards; the work lost grows into the room
work = o.crop((700, 1056, 836, 1114)); fill((698, 990, 1020, 1118), (1018, 950, 1030, 1100)); w = work.resize((round(136 * 1.35), round(58 * 1.35)), Image.LANCZOS); im.paste(w, (704, 1022))
im.resize((1672, 941), Image.LANCZOS).save('raw/plan/s.png')
