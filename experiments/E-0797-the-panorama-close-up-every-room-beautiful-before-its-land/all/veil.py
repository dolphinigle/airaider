"""python3 veil.py: how high each layer of the lands in layers reaches in the Gate's view (share of the Gate's storey, from its floor), from the old pictures; down=units a layer is set lower"""
import numpy as np, cut as C, see; from PIL import Image
T=C.table()['lands']; P,sc,*_=see.place(4000,-392,1.2,1920,1080); F=540+392*1.2
def reach(l,s,n,f,down=0):
    a=np.asarray(Image.open(C.A+T[l]['seasons'][s][n]).convert('RGBA'))[...,3]; k=a.shape[1]/2332; r=[]
    for px in np.linspace(300,1620,45):
        ux=(px-P(0,0,f)[0])/sc(f); x=int((ux+325)*k); y=np.argmax(a[:,x]>128)/k-47+down; r.append((F-P(0,y,f)[1])/(784*1.2))
    return np.array(r)
if __name__=='__main__':
    for l in('forest','jungle','hills','mountains','wasteland'):
        for s in('summer','autumn','winter','spring'):
            o=[]
            for n,f in(('close',.5),('middle',.3),('far',.12)):
                if T[l]['seasons'][s].get(n): r=reach(l,s,n,f); o.append(f'{n} {np.median(r):.2f} (gate middle {np.median(r[15:30]):.2f})')
            print(f'{l:10}{s:7}',' '.join(o))
    print('one unit of the close layer is',round(sc(.5)/(784*1.2),4),'of the storey')
