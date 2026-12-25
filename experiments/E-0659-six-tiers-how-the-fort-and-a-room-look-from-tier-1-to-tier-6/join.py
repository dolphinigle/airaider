"""The upper half of one picture over the cellar of another: python3 join.py <upper id> <its ground %> <cellar id> <its ground %> <out>   (height rounded to 16)"""
import sys; from PIL import Image
u, a, l, b, o = sys.argv[1:]; U, L = (Image.open(f'raw/pics/{f}.png').convert('RGB') for f in (u, l)); y = round(U.height*float(a)/100); z = round(L.height*float(b)/100); H = (y+L.height-z)//16*16; c = Image.new('RGB', (2016, H)); c.paste(U.crop((0, 0, 2016, y)), (0, 0)); c.paste(L.crop((0, L.height-(H-y), 2016, L.height)), (0, y)); c.save(f'raw/ref/{o}.png'); print(o, c.size)
