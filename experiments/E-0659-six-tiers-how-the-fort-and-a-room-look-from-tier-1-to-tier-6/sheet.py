"""Six forts on one sheet, and each one's own copy, for Haiku.  python3 sheet.py id1 .. id6"""
import sys,pathlib; from PIL import Image
H=pathlib.Path(__file__).resolve().parent; R=next(H.parent.glob('E-0651-*'))/'raw/six'; s=Image.new('RGB',(1500,1640),'white')
for i,f in enumerate(sys.argv[1:]):
    im=Image.open(H/f'raw/pics/{f}.png').convert('RGB'); im.save(R/f'm{i+1}.jpg',quality=92); t=im.copy(); t.thumbnail((740,540)); s.paste(t,((i%2)*760,(i//2)*548))
s.save(R/'m-all.jpg',quality=93)
