"""How thick are the dark drawn lines inside a picture at the 1440x720 room size: thin dark ridges, width = 2 x distance to the line's edge along its middle."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
def lines(im):
    a=np.asarray(im.convert('RGBA').resize((im.width*2,im.height*2),Image.LANCZOS)).astype(float); m=N.binary_erosion(a[...,3]>200,iterations=2); L=a[...,:3]@[.299,.587,.114]
    bg=N.grey_closing(L,size=(25,25)); d=(L<62)&(bg-L>40)&m; t=N.distance_transform_edt(d); mid=(t==N.maximum_filter(t,3))&(t>0.9); w=t[mid]*2/2
    w=w[w<9]; return round(float(np.median(w)),2), round(float(np.percentile(w,75)),2), round(float(d.sum()/m.sum()*100),1)
if __name__=='__main__':
    import scene as Z, epic; R=[]; D=[]; P=[]; S=['smithy-t3','kitchen-t3','library-t3','workshop-t3','salon-t3','atelier-t3']
    for s in S:
        im=Image.open(f'{Z.A}/fort/rooms/{s}.webp').convert('RGBA'); im=im.resize((round(im.width*1440/1663),round(im.height*1440/1663)),Image.LANCZOS); R.append(lines(im)); r=Z.R[s]
        for u,p in zip(Z.F.own(r['building'])[:2],r['people']): q,px=Z.C.sprite(*u); z=.9*p[1]*7.2/(190*px); P.append(lines(q.resize((round(q.width*z),round(q.height*z)),Image.LANCZOS)))
    for k in list(epic.L)[:9]: q=Image.open(f'raw/page5/img/{k}.webp'); z=505/q.height; D.append(lines(q.resize((round(q.width*z),505),Image.LANCZOS)))
    for n,X in (('rooms',R),('people',P),('decorations',D)): print(n,'line width median, upper quarter, % of picture that is line',np.median(np.array(X),0).round(2))
