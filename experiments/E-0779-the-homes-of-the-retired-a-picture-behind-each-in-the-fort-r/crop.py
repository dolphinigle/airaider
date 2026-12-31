"""A home with somebody standing in it, cut as the Mail Room shows it: python3 crop.py <home> <unit> -> raw/look/<home>-wide.jpg (the open letter, 565:250), -small.jpg (a letter in the list, 174:178)
The cuts, % of the picture's height: wide = its full width, down to the bottom edge; small = a square from 12 to 100, in the middle."""
import sys, make as M; from PIL import Image
def put(home, unit):
    im = Image.open(f'{M.H}/raw/pics/{home}.png').convert('RGBA'); W, H = im.size; q, px = M.C.sprite(*M.C.unit(unit)); k = H*M.TALL/100/(190*px); q = q.crop(q.getchannel('A').point(lambda v: 255*(v > 60)).getbbox()); q = q.resize((round(q.width*k), round(q.height*k)), Image.LANCZOS); im.alpha_composite(q, (round(W/2-q.width/2), round(H*M.FEET/100-q.height))); return im.convert('RGB')
def cuts(im):
    W, H = im.size; h = W*250/565; y = H-h; s = H*.88; w = s*174/178; return im.crop((0, round(y), W, round(y+h))), im.crop((round(W/2-w/2), round(H*.12), round(W/2+w/2), round(H*.12+s)))
if __name__ == '__main__':
    a, b = cuts(put(sys.argv[1], sys.argv[2])); a.resize((1130, 500), Image.LANCZOS).save(f'{M.H}/raw/look/{sys.argv[1]}-wide.jpg', quality=90); b.resize((348, 356), Image.LANCZOS).save(f'{M.H}/raw/look/{sys.argv[1]}-small.jpg', quality=90); print(sys.argv[1], a.size, b.size)
