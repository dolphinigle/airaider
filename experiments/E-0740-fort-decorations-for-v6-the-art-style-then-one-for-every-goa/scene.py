"""Finished rooms with their workers, in two layers, so that the page can stand any decoration in the slot between them.  python3 scene.py OUT
Places and sizes: rooms.json (assets v6/fort/rooms); workers: E-0691 from_row.own, E-0648 cast."""
import sys, glob, json, os, pathlib; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H+'/../E-0691-*')[0])
import one_room as O, from_row as F, cast as C; from PIL import Image
A = '/mnt/work/airaider/assets/v6'; R = json.load(open(A+'/fort/rooms/rooms.json')); W, HH = 1440, 720; Z = 1774/1536
ROOMS = ['smithy-t2', 'library-t3', 'farm-t2', 'guild-hall-t4', 'kitchen-t2-below']
def land():   # the forest in summer, its strips one over the other
    im = Image.new('RGBA', (W, HH), '#9fd0ee')
    for s in ('far', 'middle', 'close', 'front'):
        p = Image.open(f'{A}/land/forest/summer-{s}.webp').convert('RGBA'); k = max(W/p.width, .1) if p.width/p.height > 2 else W/p.width; p = p.resize((round(p.width*k), round(p.height*k)), Image.LANCZOS); im.alpha_composite(p.crop((0, max(0, p.height-HH), W, p.height)), (0, max(0, HH-p.height)))
    return im
def scene(s, n=3):
    r = R[s]; room = Image.open(f'{A}/fort/rooms/{s}.webp').convert('RGBA').crop((round(48*Z), round(27*Z), round(48*Z)+1663, round(27*Z)+832)).resize((W, HH), Image.LANCZOS)
    back = land() if r['open'] else Image.new('RGBA', (W, HH)); back.alpha_composite(room); top = Image.new('RGBA', (W, HH)); dy = r['decoration'][2]
    for u, (x, h, y, l) in sorted(zip(F.own(r['building'])[:n], r['people']), key=lambda q: q[1][2]):
        q, px = C.sprite(*u); z = .9*h*7.2/(190*px); q = q.convert('RGBA').resize((round(q.width*z), round(q.height*z)), Image.LANCZOS); v = q.width/14.4; x = v/2+.5 if x <= 11 else 99.5-v/2 if x >= 88 else x
        q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; (back if y < dy else top).alpha_composite(q, (max(0, round(x*14.4-q.width/2)), max(0, round(y*7.2-q.height))))
    return back, top, r
if __name__ == '__main__':
    o = pathlib.Path(sys.argv[1]); o.mkdir(parents=True, exist_ok=True); J = {}
    for s in ROOMS:
        b, t, r = scene(s); b.convert('RGB').save(o/f'{s}.webp', quality=92); t.save(o/f'{s}-top.webp', quality=92); J[s] = {'name': r['name'], 'deco': r['decoration']}
        b.alpha_composite(t); b.convert('RGB').save(f'/tmp/claude-1000/s/986768924743/scratchpad/{s}-check.jpg', quality=88)
    json.dump(J, open(o/'scenes.json', 'w')); print(J)
