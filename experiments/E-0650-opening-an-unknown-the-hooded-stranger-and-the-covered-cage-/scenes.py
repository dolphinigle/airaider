# The foyer's six tiers as the mock's backgrounds: mock/art/bg-t<n>.jpg
from PIL import Image
for n in range(1, 7):
    im = Image.open(f'raw/pics/c32-t{n}.png').convert('RGB'); w, h = im.size; W = min(w, round(h * 16 / 9)); H = min(h, round(w * 9 / 16)); im.crop(((w - W) // 2, h - H, (w + W) // 2, h)).resize((1600, 900), Image.LANCZOS).save(f'mock/art/bg-t{n}.jpg', quality=86)
