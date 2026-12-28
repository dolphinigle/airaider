"""The painter's references: the people with their names, and the icons, from the Roster mock's data (E-0715). python3 refs.py"""
import glob, os; from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__))); R = glob.glob('../E-0715*/raw')[0]; I = R + '/page/i/'; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
for i, n in ((5, 'pupil'), (32, 'teacher')): Image.open(f'{I}s{i}.webp').convert('RGB').save(f'raw/ref/{n}.jpg', quality=94)
Image.open(R + '/ref/r5-feel-a.jpg').save('raw/ref/feel.jpg', quality=93)
P = [('Kuzga', 32), ('Burkloz', 44), ('Caelion', 18), ('Bexa', 47), ('Dagg', 9), ('Sulion', 40), ('Ceolnoth', 29), ('Arung', 42)]
K = [('Leadership', 'sk-leadership'), ('Intimidation', 'sk-intimidation'), ('Athletics', 'sk-athletics'), ('Cooking', 'sk-cooking'), ('Morale', 'morale'), ('Guild Hall', 'b-guild-hall'), ('Torture Chamber', 'b-torture-chamber'), ('Training Hall', 'b-training-ground'), ('No job', 'idle'), ('Merc', 'merc'), ('Thrall', 'thrall')]
b = Image.new('RGB', (1680, 1060), 'white'); d = ImageDraw.Draw(b)
for j, (n, f) in enumerate(P + K):
    m = Image.open(f'{I}f{f}.webp' if isinstance(f, int) else f'{I}{f}.webp').convert('RGBA'); s = 330 if j < 8 else 200; m.thumbnail((s, s), Image.LANCZOS)
    x, y = (j % 4 * 210 + (j // 4) * 840, 0) if j < 8 else ((j - 8) % 6 * 280 + 40, 460 + (j - 8) // 6 * 290)
    if j < 8: m = m.resize((200, round(200 * m.height / m.width)), Image.LANCZOS)
    b.paste(m, (x, y + 10), m); d.text((x + 100, y + 230), n, 'black', F(24), 'ma')
b.save('raw/ref/people.jpg', quality=93)
