"""Haiku reads single places on a drawing.  python3 places.py <picture name in raw/page/img> "the axle end" ...  -> percent of the drawing"""
import sys,json,re,points as Q
f,*n=sys.argv[1:]; import shutil; shutil.copy(f'raw/page/img/{f}.webp',f'raw/page/img/glow-{f}.webp')
for _ in range(2):
    t=Q.read_haiku([Q.grid(f)],'A drawing with a grid over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the drawing. Give the place of: '+'; '.join(n)+'. Read the numbers carefully from the grid lines. Answer with JSON only: [{"name":"..","x":centre x,"y":centre y,"w":width,"h":height}], all in percent.','You read places on a grid exactly.'); print(f,json.loads(re.search(r'\[.*\]',t,re.S)[0]))
