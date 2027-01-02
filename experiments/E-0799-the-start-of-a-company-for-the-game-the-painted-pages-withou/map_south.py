"""E-0799 map_south.py: the world map with more sea in the south (D-1103 point 4673). Lays raw/pics/map-south.png (the strip with its missing band painted) over the lowest rows of the map: finds its shift and scale on the old part, takes only what is new, and blends over a few rows.
Writes docs/img/concept-art/world/world-map-tall.webp, 4000 x 2400 = 1600 x 960 of the grid, same scale and top left corner."""
import numpy as np; from PIL import Image; import cv2
R='/mnt/work/airaider/4/docs/img/concept-art/world/'; A=np.asarray(Image.open(R+'world-map-full.webp').convert('RGB')); H,W=A.shape[:2]; TOP=H-1133; EXTRA=150
S=np.asarray(Image.open('raw/pics/map-south.png').convert('RGB')); S=cv2.resize(S,(4000,round(4000*S.shape[0]/S.shape[1])),interpolation=cv2.INTER_CUBIC); print('strip',S.shape)
g=lambda p: cv2.cvtColor(p,cv2.COLOR_RGB2GRAY); old=g(A[TOP:]); new=g(S)[:1133]; o=cv2.ORB_create(9000); k1,d1=o.detectAndCompute(new,None); k2,d2=o.detectAndCompute(old,None)
m=sorted(cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True).match(d1,d2),key=lambda q:q.distance)[:2500]; a=np.float32([k1[q.queryIdx].pt for q in m]); b=np.float32([k2[q.trainIdx].pt for q in m])
M,ok=cv2.findHomography(a,b,cv2.RANSAC,4); print('matches',len(m),'good',int(ok.sum())); print(M.round(4))
T=cv2.warpPerspective(S,M,(W,1133+EXTRA),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
c=T[1000:1133].reshape(-1,3).mean(0),A[H-133:].reshape(-1,3).mean(0); print('colour new, old',c[0].round(1),c[1].round(1)); T=np.clip(T.astype(float)+(c[1]-c[0]),0,255)
out=np.zeros((H+EXTRA,W,3)); out[:H]=A; out[H:]=T[1133:]; n=70; w=np.linspace(0,1,n)[:,None,None]; out[H-n:H]=A[H-n:]*(1-w)+T[1133-n:1133]*w
Image.fromarray(out.astype('u1')).save(R+'world-map-tall.webp',quality=95); i=Image.fromarray(out.astype('u1')); i.crop((1200,1950,3000,2400)).save('/tmp/claude-1000/s/747436405137/scratchpad/join.png')
