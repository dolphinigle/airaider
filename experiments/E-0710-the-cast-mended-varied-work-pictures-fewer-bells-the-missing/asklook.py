"""Haiku answers one question about the two work pictures, enlarged: python3 -B asklook.py ID QUESTION"""
import sys,os; Q=sys.argv[2]; i=sys.argv[1]; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); im=Image.open(f"{H}/raw/pics/sheet-{i.replace('/','~')}.png").convert('RGB'); w,h=im.size; o=f"{H}/raw/in/zoom-{i.replace('/','~')}.png"
im.crop((round(w*.54),round(h*.336),w,round(h*.663))).resize((1280,717),Image.LANCZOS).save(o); print('##',i,ask([o],Q)); os.remove(o)
