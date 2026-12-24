# The foyer's six tiers as the mock's backgrounds: mock/art/bg-t<n>.jpg. ZOOM enlarges from the bottom edge where the floor starts too low; DIM calms the brightest
from PIL import Image, ImageEnhance
ZOOM, DIM = {4: 1.22}, {4: .92, 5: .85}
for n in range(1, 7):
    im = Image.open(f'raw/pics/c32-t{n}.png').convert('RGB'); w, h = im.size; z = ZOOM.get(n, 1); W = min(w, round(h * 16 / 9)) / z; H = W * 9 / 16; im = im.crop((round((w - W) / 2), round(h - H), round((w + W) / 2), h)).resize((1600, 900), Image.LANCZOS); ImageEnhance.Brightness(im).enhance(DIM.get(n, 1)).save(f'mock/art/bg-t{n}.jpg', quality=86)
