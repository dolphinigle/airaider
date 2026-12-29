"""Which cut pictures were cut off by their cell? python3 edges.py -> how many pixels of the figure lie flat on each side of its picture, more than 24"""
import json,sys,numpy as np; from PIL import Image
D=json.load(open('raw/sprites/frames.json'))
for i in sys.argv[1:] or D:
    for p,v in D[i].items():
        if 1:
            m=np.asarray(Image.open(f'raw/sprites/{i}-{p}.png'))[...,3]>128; e=dict(top=int(m[0].sum()),bottom=int(m[-1].sum()),left=int(m[:,0].sum()),right=int(m[:,-1].sum())); r={k:n for k,n in e.items() if n>24 and k!='bottom'}; r and print(i,p,m.shape[::-1],r)
