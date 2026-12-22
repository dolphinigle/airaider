"""Does the painted scene reach its panel's edges? Clear margin in px at the top, bottom and left, and the clear gap before the cyan line. python3 frame.py FILE.."""
import sys
from PIL import Image
for f in sys.argv[1:]:
    a=Image.open(f).convert('RGBA').getchannel('A'); w,h=a.size; px=a.load(); col=lambda x:sum(px[x,y]<200 for y in range(0,h,6))/len(range(0,h,6)); row=lambda y:sum(px[x,y]<200 for x in range(30,int(w*.66),6))/len(range(30,int(w*.66),6))
    gap=[x for x in range(int(w*.62),int(w*.765)) if col(x)>.5]
    print(f.split('/')[-1][:-4].ljust(42),'top %d bottom %d left %d gap %d'%(next(y for y in range(h) if row(y)<.3),next(y for y in range(h) if row(h-1-y)<.3),next(x for x in range(w) if col(x)<.3),len(gap)))
