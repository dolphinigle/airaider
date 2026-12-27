"""A whole draft seen at the Gate before it is split, at the scene's pulled-back size: python3 gatewhole.py <whole.png> <out.jpg> [size, .95 = the front layer's own]"""
import sys; from PIL import Image
O = '/mnt/work/airaider/airaider-splash/pages/fort-land/sky/'; u = 2; W, H = 1672*u, 941*u; z = float(sys.argv[3]) if len(sys.argv) > 3 else .95
im = Image.open(sys.argv[1]).convert('RGB'); w = 2332*z*u; h = w*im.height/im.width; x = W/2+(-325-836)*z*u; y = (726+(-47-722)*z)*u
B = Image.new('RGB', (W, H), '#2f86dd'); B.paste(im.resize((round(w), round(h)), Image.LANCZOS), (round(x), round(y))); G = Image.open(O+'tg-gate3.webp').convert('RGBA').resize((1882*u, H), Image.LANCZOS); B.paste(G, ((W-1882*u)//2, 0), G); B.save(sys.argv[2], quality=91)
