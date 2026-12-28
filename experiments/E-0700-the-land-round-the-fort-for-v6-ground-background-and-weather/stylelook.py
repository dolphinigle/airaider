"""How a land picture is DRAWN (not what it shows), by the cheap look: stylelook.py <pic>...   Two reads each, land only.
The bar (point 3309): anime 7 or more, grit 3 or less; the accepted Savanna and Waterside read 8-9 and 2-3."""
import sys; import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
Q='Judge only HOW this game landscape is drawn, not what it shows. Answer in ONE line exactly like: outlines=N cel=N grit=N anime=N | six words. Each N is 0 to 10. outlines: clear dark controlled contour lines. cel: shadows are hard-edged flat shapes (10) against soft blended painting (0). grit: noisy, grainy, crunchy texture. anime: looks like Japanese anime game background art (10) against western fantasy concept painting (0).'
def one(f):
    a=Image.open(f).convert('RGB'); s=a.width/2332; c=a.crop((int(300*s),int(150*s),int(2030*s),int(770*s))).resize((1600,573),Image.LANCZOS); return [K.L.ask([c],Q).strip().split('\n')[0][:120] for _ in (1,2)]
if __name__=='__main__':
    F=sys.argv[1:]
    with T(6) as e:
        for f,r in zip(F,e.map(one,F)): print(f.split('/')[-1],*r,sep='\n    ')
