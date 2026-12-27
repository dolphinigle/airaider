"""The Thorns icon of the quest's notice laid over the one the painter got wrong on the coating's card: raw/pics/give2.png -> give-final.png"""
from PIL import Image, ImageDraw
im = Image.open('raw/pics/give2.png').convert('RGB'); K = 8; r, R = 23.8, 22.8; a, b = (195.4, 646.8), (1264.9, 420.4); n = 26
src = im.resize((n * 2 * K, n * 2 * K), Image.LANCZOS, box=(a[0] - n * r / R, a[1] - n * r / R, a[0] + n * r / R, a[1] + n * r / R)).resize((n * 2, n * 2), Image.LANCZOS)
x, y = round(b[0]) - n, round(b[1]) - n; m = Image.new('L', (n * 2 * K,) * 2); c = n * K; ImageDraw.Draw(m).ellipse((c - R * K, c - R * K, c + R * K, c + R * K), fill=255)
im.paste(src, (x, y), m.resize((n * 2, n * 2), Image.LANCZOS)); im.save('raw/pics/give-final.png')
