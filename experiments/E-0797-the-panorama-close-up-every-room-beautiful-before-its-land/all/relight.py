"""Jungle's tiny-tree layers under the light of the accepted painting: the folds, sunny backs and hollows that were lost with the big trees come back (low frequencies of old over new). jungle-tiny/raw/pics + jungle-bowl/raw/old/big-tropical -> jungle-bowl/raw/pics"""
import sys,numpy as np; sys.path.insert(0,'.'); import bowl; from PIL import Image; from scipy import ndimage as N
D=bowl.C.DATA; f=lambda p:bowl.join.split(p,*Image.open(p).size)
for k,sg in(('back',7),('far',9),('zig',9),('river',9),('ridge-b',12),('ridge',14)):
    c,a=f(D+f'jungle-tiny/raw/pics/{k}.png'); h,w=a.shape; o=Image.open(D+f'jungle-bowl/raw/old/big-tropical/{k}.png').convert('RGB').resize((w,h)); o.save('/tmp/claude-1000/s/101720178145/scratchpad/_o.png'); oc,oa=f('/tmp/claude-1000/s/101720178145/scratchpad/_o.png')
    L=lambda c,a:np.dstack([N.gaussian_filter(c[...,i]*a,sg)/np.maximum(N.gaussian_filter(a,sg),.03) for i in range(3)])
    lo,ln=L(oc,oa),L(c,a); m=(oa>.5)&(a>.5); g=np.where(N.gaussian_filter(m.astype(np.float32),3)[...,None]>.5,(lo+.02)/(ln+.02),1); g=1+(g-1)*1.15; d=c-L2 if (L2:=np.dstack([N.gaussian_filter(c[...,i],3) for i in range(3)])) is not None else 0
    q=(c*g.clip(.45,2.1)+d*.35).clip(0,1); im=q*a[...,None]+np.array([1,0,1])*(1-a[...,None]); Image.fromarray((im*255).round().astype('uint8')).save(D+f'jungle-bowl/raw/pics/{k}.png')
