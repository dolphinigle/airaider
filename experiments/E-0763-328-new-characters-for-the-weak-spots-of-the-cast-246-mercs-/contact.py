"""One picture of many sheets, for the designer: python3 -B contact.py OUT.jpg COLUMNS NAME ..   every sheet from its cut-out pictures (as they are packed) on a plain warm grey, its name under it"""
import sys, json, glob, os; from PIL import Image, ImageDraw, ImageFont; H = os.path.dirname(os.path.abspath(__file__)); C = glob.glob(H + '/../E-0737-*')[0] + '/raw/cut2'; out, k, N = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W, T, B = 800, 630, 34; r = -(-len(N) // k); S = Image.new('RGB', (k * (W + 16) + 16, r * (T + B + 16) + 16), (74, 70, 66)); d = ImageDraw.Draw(S); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
for i, u in enumerate(N):
    m = json.load(open(f'{C}/{u}.json')); s = Image.open(f'{C}/{u}.png').convert('RGBA'); p = Image.new('RGBA', (1414, 1113), (206, 200, 190, 255))
    for x in m['frames'].values(): q = s.crop(x['box']); p.alpha_composite(q, tuple(max(0, v) for v in x['at']))
    X, Y = 16 + i % k * (W + 16), 16 + i // k * (T + B + 16); S.paste(p.convert('RGB').resize((W, T), Image.LANCZOS), (X, Y)); d.text((X + 6, Y + T + 3), u.replace('--', '~'), font=F, fill='white')
S.save(out, quality=90); print(out, S.size, os.path.getsize(out) // 1024, 'KB')
