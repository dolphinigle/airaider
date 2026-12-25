"""Crops of a fort for Haiku's safety read.  python3 crops.py <id> <tag>"""
import sys,pathlib; from PIL import Image
H=pathlib.Path(__file__).resolve().parent; R=next(H.parent.glob('E-0651-*'))/'raw/six'
for a in sys.argv[1:]:
    f,t=a.split('='); b=Image.open(H/f'raw/pics/{f}.png').convert('RGB'); W,Q=b.size
    for i in range(6): x=round(W*.45*(i%2)+W*.02); y=round(Q*(.06+.31*(i//2))); c=b.crop((x,y,min(W,x+round(W*.51)),min(Q,y+round(Q*.33)))); c.resize((1500,round(1500*c.height/c.width)),Image.LANCZOS).save(R/f'{t}-{i}.jpg',quality=90)
