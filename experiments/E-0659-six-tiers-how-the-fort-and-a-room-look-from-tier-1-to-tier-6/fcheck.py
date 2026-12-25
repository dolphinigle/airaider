"""Finals for Haiku: the castle half of each, before and after.  python3 fcheck.py <final id>=<before id>=<tag>"""
import sys,pathlib; from PIL import Image
H=pathlib.Path(__file__).resolve().parent; R=next(H.parent.glob('E-0651-*'))/'raw/six'
for a in sys.argv[1:]:
    f,b,t=a.split('='); F=Image.open(H/f'raw/pics/{f}.png').convert('RGB'); F.resize((2016,round(F.height*2016/F.width)),Image.LANCZOS).save(R/f'{t}.jpg',quality=92); W,Q=F.size; F.crop((round(W*.08),round(Q*.03),round(W*.92),round(Q*.62))).resize((1500,round(1500*Q*.59/(W*.84))),Image.LANCZOS).save(R/f'{t}-up.jpg',quality=93)
