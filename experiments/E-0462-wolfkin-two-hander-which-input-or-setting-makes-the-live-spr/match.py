# E-0462: which run were the installed wolfkin-man two-handed-heavy webps cut from?
# Each picture's figure (webp: alpha; candidate: not magenta, not cyan) is cropped to its bbox, resized to 96 px wide grey, and
# compared by mean abs difference (0-255) and correlation. Splash: the splash.png left of x 740; frames: the old 1280x1024 layout's cells.
import numpy as np
from PIL import Image
U='/home/irvan/airaider/1/v5/public/img/units/wolfkin-man/two-handed-heavy-'
D='/home/irvan/airaider-data/experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/raw/'
E354='/home/irvan/airaider-data/experiments/E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/raw/'
cands={r:D+r+'/wolfkin-man__two-handed-heavy-' for r in ['full','wolf1','wolf2','wolf3','wolf4']}
cands['E0354-bulge2']=E354+'bulge2/wolfkin-man__two-handed-heavy-'
CELLS={'idle':(6,6,250,335),'hurt':(262,347,506,676),'attack':(774,688,1274,1018)}
def fig_from_alpha(im):
  a=np.asarray(im.convert('RGBA')); m=a[...,3]>128; return a[...,:3],m
def fig_from_key(im):
  a=np.asarray(im.convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
  mag=(r>150)&(b>150)&(g<120)&(r-g>80); cyan=(g>150)&(b>150)&(r<120); yel=(r>170)&(g>170)&(b<120)
  from scipy import ndimage
  m=~(mag|cyan|yel); m=ndimage.binary_opening(m,iterations=2); lab,n=ndimage.label(m); sz=ndimage.sum(m,lab,range(1,n+1)); keep=np.isin(lab,1+np.where(sz>=0.02*sz.max())[0])
  return a.astype(np.uint8),keep
def norm(rgb,m,W=96):
  ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
  g=Image.fromarray(rgb[y0:y1,x0:x1]).convert('L'); mm=Image.fromarray((m[y0:y1,x0:x1]*255).astype(np.uint8))
  H=max(1,round(W*(y1-y0)/(x1-x0)))
  return np.asarray(g.resize((W,H),Image.BILINEAR)).astype(float),np.asarray(mm.resize((W,H),Image.BILINEAR))>128
def cmp(a,b):
  (ga,ma),(gb,mb)=a,b
  H=min(ga.shape[0],gb.shape[0]); ga,gb,ma,mb=ga[:H],gb[:H],ma[:H],mb[:H]; m=ma&mb
  d=np.abs(ga[m]-gb[m]).mean(); c=np.corrcoef(ga[m],gb[m])[0,1]; iou=(ma&mb).sum()/(ma|mb).sum()
  return d,c,iou
ref={'splash':norm(*fig_from_alpha(Image.open(U+'splash.webp')))}
for k in CELLS: ref[k]=norm(*fig_from_alpha(Image.open(U+k+'.webp')))
for name,p in cands.items():
  out=[]
  try:
    s=Image.open(p+'splash.png'); rgb,m=fig_from_key(s.crop((0,0,740,1024))); out.append('splash d=%.1f r=%.3f iou=%.2f'%cmp(ref['splash'],norm(rgb,m)))
  except FileNotFoundError: pass
  try:
    sh=Image.open(p+'sheet.png')
    for k,box in CELLS.items(): rgb,m=fig_from_key(sh.crop(box)); out.append('%s d=%.1f r=%.3f iou=%.2f'%((k,)+cmp(ref[k],norm(rgb,m))))
  except FileNotFoundError: pass
  print(name.ljust(13),' | '.join(out))
