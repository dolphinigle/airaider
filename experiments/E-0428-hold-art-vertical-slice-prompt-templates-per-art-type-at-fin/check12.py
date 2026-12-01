import json, os
from haiku import haiku, jpg, grid
from stairanchor import anchor
from PIL import Image, ImageDraw
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut'); ims = []
for k in (1, 2, 6, 10):
    p = f'{C}/stairs12-{k}.png'; A = anchor(p); im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (235, 235, 235, 255)); bg.alpha_composite(im); d = ImageDraw.Draw(bg)
    for f, col in ((A['top'], (255, 0, 0)), (A['bot'], (0, 0, 255))): y = int(f * im.height) - 1; d.line((0, y, im.width, y), fill=col, width=3)
    ims.append(bg)
a, c = haiku(jpg(grid(ims, ['1', '2', '3', '4'], W=360, cols=4)), 'Four side-view staircases. On each, a RED line and a BLUE line are drawn across. JSON: {"red_line_at": [4 answers: "top tread surface" / "handrail top" / "above everything" / "partway down the steps"], "blue_line_at": [4 answers: "bottom of lowest step" / "other"], "notes": "short"}')
print(json.dumps(a))
im = Image.open(f'{C}/stairs12-3.png').convert('RGBA'); bg = Image.new('RGBA', im.size, (235, 235, 235, 255)); bg.alpha_composite(im)
a, c = haiku(jpg(bg.resize((im.width * 2, im.height * 2))), 'One side-view staircase, zoomed. Count the individual steps (treads) from the bottom to the top carefully, one by one. JSON: {"steps": n, "how_sure": 0-10}')
print(json.dumps(a))
