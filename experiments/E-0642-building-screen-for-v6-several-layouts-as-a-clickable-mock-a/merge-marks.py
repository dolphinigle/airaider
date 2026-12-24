# Pastes only the tier marks of the three edited pictures onto the accepted ones. Writes raw/pics/r18-<k>-fixed.png
from PIL import Image, ImageDraw, ImageFilter
B = {'farm': ('1-farm', [(306, 4, 370, 62), (1016, 692, 1070, 862), (1339, 692, 1386, 818)]),
     'farm-ups': ('2-farm-upgrades', [(294, 4, 359, 62), (1002, 132, 1074, 188), (1170, 132, 1241, 188), (1337, 132, 1408, 188), (1513, 132, 1584, 188), (944, 640, 1660, 760)]),
     'smithy': ('3-smithy', [(299, 4, 363, 62), (1006, 604, 1052, 862), (1334, 604, 1375, 816)])} # measured from where the edit differs from the original
S = '/tmp/claude-1000/s/625271536857/scratchpad/mk/'
for k, (o, bs) in B.items():
    a = Image.open(f'raw/refs/r18/done-{o}.jpg').convert('RGB'); b = Image.open(f'raw/pics/r18-{k}.png').convert('RGB'); m = Image.new('L', a.size, 0); d = ImageDraw.Draw(m)
    for x in bs: d.rectangle(x, fill=255)
    f = Image.composite(b, a, m.filter(ImageFilter.GaussianBlur(2.5))); f.save(f'raw/pics/r18-{k}-fixed.png')
    f.crop((0, 0, 700, 130)).resize((1400, 260)).save(S + k + '-fix-top.png'); f.crop((955, 120, 1672, 880)).resize((1434, 1520)).save(S + k + '-fix-right.png')
