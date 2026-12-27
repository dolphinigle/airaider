"""The materials the painter left out on five plates of raw/pics/arsenal3.png, the game's own icons -> arsenal-final.png"""
from PIL import Image
im = Image.open('raw/pics/arsenal3.png').convert('RGB'); f = 1672 / 1920
for k, r, i in (('rope', 0, 0), ('stone', 0, 1), ('parchment', 1, 0), ('salve', 1, 1), ('salt', 1, 2)):
    z = round(38 * f); ic = Image.open(f'mock/i/g-{k}.webp').convert('RGBA').resize((z, z), Image.LANCZOS); x = 1311 + i * 198 + 189 - 47; y = 48 + 138 + r * 136 + 9; im.paste(ic, (round(x * f), round(y * f)), ic)
for k, r, i, d in (('damage', 0, 1, 0), ('hp', 1, 1, 0), ('down', 1, 2, 0)): # and what they do
    z = round((40 if k == 'down' else 29) * f); ic = Image.open(f'mock/i/{k}.webp').convert('RGBA').resize((z, z), Image.LANCZOS); im.paste(ic, (round((1311 + i * 198 + 189 - 8) * f) - z, round((48 + 138 + r * 136 + (52 if k == 'down' else 42 if k == 'hp' else 45)) * f)), ic)
im.save('raw/pics/arsenal-final.png'); im.crop((1130, 155, 1660, 400)).resize((1590, 735), 3).save('/home/irvan/.claude/jobs/e651984a/tmp/ar3/rows12-final.png')
