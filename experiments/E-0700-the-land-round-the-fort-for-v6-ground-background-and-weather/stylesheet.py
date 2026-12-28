"""python3 stylesheet.py <accepted land.png> <out.png> [x,y,w,h ...]   a sheet of small pieces of an accepted land (units), apart on white: attach it as the SECOND picture so that a land drawn from scratch gets its art style but not its layout (point 3357)
python3 stylesheet.py lip <lip.png> <out.png>   the bare front as a plain template in flat colours, without any style of its own: attach it as the FIRST picture"""
import sys, numpy as np; from PIL import Image, ImageDraw
if sys.argv[1] == 'lip':
    a = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int); h, w = a.shape[:2]; k = w/2332; empty = (a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200); o = np.zeros((h, w, 3), 'uint8'); o[:] = (118, 104, 90); y = np.arange(h)[:, None]/k; o[np.broadcast_to(y < 772, (h, w))] = (112, 150, 84); o[empty] = (255, 0, 255)
    im = Image.fromarray(o); d = ImageDraw.Draw(im); top = [int(np.where(~empty[:, int(x*k)])[0][0]) for x in (1144, 1188)]; d.polygon([(1146*k, top[0]), (1187*k, top[1]), (1194*k, 772*k), (1139*k, 772*k)], fill=(196, 170, 128)); im.save(sys.argv[3])
else:
    a = Image.open(sys.argv[1]).convert('RGB').resize((2332, 972), Image.LANCZOS); B = [tuple(map(int, s.split(','))) for s in sys.argv[3:]]; W = 1500; Z = Image.new('RGB', (W, 1500), 'white'); x = y = 20; r = 0
    for b in B:
        c = a.crop((b[0], b[1], b[0]+b[2], b[1]+b[3])); 
        if x+c.width+20 > W: x = 20; y += r+30; r = 0
        Z.paste(c, (x, y)); x += c.width+30; r = max(r, c.height)
    Z.crop((0, 0, W, y+r+20)).save(sys.argv[2])
