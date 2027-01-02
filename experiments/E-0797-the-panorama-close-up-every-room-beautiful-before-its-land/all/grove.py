"""python3 grove.py cut|put: the Desert's ground without a road (dune.py) in the other seasons: the dunes, mesas and the river are the summer's own pieces; only those with the oasis' low bushes are painted again for the season, from the finished summer piece."""
import sys,os,numpy as np; import join; from PIL import Image; import dune
D=join.DATA; Y={'autumn':'late autumn. The low bushes, reeds and grass of the oasis have turned yellow, ochre and rusty brown, some thin and half bare, with a little green left at the water',
'winter':'a cold, dry desert winter without any snow. The low bushes of the oasis are bare, grey-brown balls of fine twigs, the reeds and grass pale straw; no snow, no frost on the sand',
'spring':'early spring. The low bushes, reeds and grass of the oasis are fresh light green, with many small pink, white and yellow flowers between them, and a few tiny flowers in the sand beside them'}
def green(f): a=np.asarray(Image.open(f).convert('RGB').resize((222,111),Image.BOX)).astype(int); return float(((a[...,1]>a[...,0]+6)&(a[...,1]>a[...,2]+20)).mean())
def main():
    T=[]; N=[t[0] for t in dune.T]; g={n:green(join.pic(D+'desert-hi/raw/pics/'+n)) for n in N}; print({n:round(v,3) for n,v in g.items()})
    for s in Y:
        o=D+f'desert-hi-{s}/'; [os.makedirs(o+d,exist_ok=True) for d in('ask','prompts','raw/pics','raw/logs','out')]
        for n in N:
            src=join.pic(D+'desert-hi/raw/pics/'+n); im=Image.open(src).convert('RGB'); im.save(o+f'ask/{n}.png')
            if g[n]<.004: im.save(o+f'raw/pics/{n}.png'); continue
            open(o+f'prompts/{n}.txt','w').write(f"""The attached picture is a finished piece of our own painting, the dunes and the river oasis of the desert land of our own side-on fantasy game, in summer. Paint the very same picture again, the same size, in {Y[s]}.

Only these plants change: each bush and each tuft stays where it stands and as large as it is, redrawn for the season, not just tinted. Everything else stays exactly as it is, line for line, in the same colours and the same even daylight: every dune, ridge, shadow and mesa, the sand, the stones, the river and its banks. What is cut off by the picture's edge stays cut off there. The flat magenta, where there is some, stays flat magenta at the same places, with clean edges, no light rim.

Calm, clear simple shapes, soft contrast, clear air. No road, no path, no footprints, no mist, no people, no animals, no text. Add nothing else."""); T.append(f'desert-hi-{s} {n}')
    open(D+'grove-todo.txt','w').write('\n'.join(T)+'\n'); print(len(T),'pictures')
main()
