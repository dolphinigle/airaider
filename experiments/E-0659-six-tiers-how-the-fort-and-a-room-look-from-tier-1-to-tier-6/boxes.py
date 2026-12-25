"""The upper half of a fort over a plan of its cellar: solid brown earth with one flat grey box a room, so that the walls between the rooms are drawn in, not described.
python3 boxes.py <id> <ground line %> <canvas height> <out> <round corners px> <columns> <wall px> <log frame px> "0,1,2,3" "1,2,3" "1-2" ...   a row a storey: its rooms by column (of --cols), a-b = one wide room"""
import sys; from PIL import Image, ImageDraw
f, g, Q, o, rad, cols, wall, frame, *R = sys.argv[1:]; Q = int(Q); cols = int(cols); im = Image.open(f'raw/pics/{f}.png').convert('RGB'); y0 = round(im.height*float(g)/100)
c = Image.new('RGB', (2016, Q), (74, 48, 34)); c.paste(im.crop((0, 0, 2016, y0)), (0, 0)); d = ImageDraw.Draw(c); L, W, wall, frame = 300, 1416, int(wall), int(frame); band = 34; h = (Q-y0-band*(len(R)+1))/len(R); w = (W-wall*(cols-1))/cols
for s, r in enumerate(R):
    t = y0+band+s*(h+band)
    for b in r.split(','):
        a, _, z = b.partition('-'); a = int(a); z = int(z or a); d.rounded_rectangle([L+a*(w+wall), t, L+z*(w+wall)+w, t+h], int(rad), fill=(170, 170, 170), outline=(176, 124, 66) if frame else None, width=frame)
c.save(f'raw/ref/{o}.png')
