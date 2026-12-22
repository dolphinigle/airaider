# E-0623: numbers on the rendered frames. measure.py <frames dir> <unit index> [out.json]
# Panels are 440 px wide at 1:1 (A, B, C); a canvas point (x, y) lands at panel (x - mid + 220, y + 10).
import sys, json, glob, os, numpy as np, cv2
E=os.path.dirname(os.path.abspath(__file__)); d,i=sys.argv[1],int(sys.argv[2])
u=json.load(open(E+'/units.json'))[i]; fx=json.load(open('/home/irvan/airaider/4/v5/public/img/units/'+u['key']+'.fx.json'))['frames']['idle']
mid=(fx['box'][0]+fx['box'][2])/2; P=u['period']; pt=fx['points']; low=496
ox,oy=round(220-mid),10
fs=sorted(glob.glob(d+'/f*.png')); rd=lambda n: cv2.imread(fs[n])
def panel(n,k): return rd(n)[:,440*k:440*k+440]
S=5; N=list(range(S,S+P,3)); ref={k:panel(S,k) for k in (0,1,2)}
bg=ref[2][2,2].astype(int); g=lambda im: cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
frames={k:[panel(n,k) for n in N] for k in (1,2)}; frames[0]=[ref[0],panel(S+40,0)]
def box(x0,y0,x1,y1): return slice(max(0,int(y0+oy)),int(y1+oy)),slice(max(0,int(x0+ox)),int(min(440,x1+ox)))
def track(k,x0,y0,x1,y1): # sub-pixel shift of a patch against the first frame, and how well it still matches when moved whole
    sy,sx=box(x0,y0,x1,y1); t=g(ref[k])[sy,sx].astype(np.float32); out=[]; res=[]
    for f in frames[k]:
        G=g(f).astype(np.float32); M=np.eye(2,3,dtype=np.float32)
        M[0,2]=sx.start; M[1,2]=sy.start
        try: cc,M2=cv2.findTransformECC(t,G,M,cv2.MOTION_EUCLIDEAN,(3,80,1e-5),None,5)
        except cv2.error: continue
        w=cv2.warpAffine(G,M2,(t.shape[1],t.shape[0]),flags=cv2.INTER_CUBIC+cv2.WARP_INVERSE_MAP); c=np.array([t.shape[1]/2,t.shape[0]/2,1]); p=M2@c
        out.append((p[0]-c[0]-sx.start,p[1]-c[1]-sy.start,np.degrees(np.arctan2(M2[1,0],M2[0,0])))); res.append(float(np.abs(w-t)[4:-4,4:-4].mean()))
    o=np.array(out); return dict(x=round(float(np.ptp(o[:,0])),2),y=round(float(np.ptp(o[:,1])),2),deg=round(float(np.ptp(o[:,2])),2),left_over=round(max(res),2),n=len(o))
R={'unit':u['id'],'period_s':round(P/60,2)}
lock=pt['belt'][1]+.45*(low-pt['belt'][1]); hd=pt['head']; nk=pt['neck']; hh=(nk[1]-hd[1])
for k,name in ((1,'B'),(2,'C')):
    r={}
    fl,fr=u['feet']; a=np.stack([f[int(lock+oy)+1:,max(0,fl+ox):fr+ox] for f in frames[k]]).astype(int); dif=np.abs(a-a[0]).max((0,3)); r['feet_and_lower_legs_max_change_of_255']=int(dif.max()); r['feet_and_lower_legs_px_changed']=int((dif>8).sum())
    r['head']=track(k,*u['head']); r['chest']=track(k,pt['chest'][0]-55,pt['chest'][1]-35,pt['chest'][0]+55,pt['chest'][1]+25)
    for j,s in enumerate(u['planted']):
        m=np.zeros((512,640),np.uint8); cv2.line(m,tuple(map(int,s['a'])),tuple(map(int,s['b'])),255,int(max(4,s['r']*1.2)))
        ys,xs=np.nonzero(m); xx,yy=xs+ox,ys+oy; ok=(xx>=0)&(xx<440)&(yy>=0)&(yy<540); v=np.stack([f[yy[ok],xx[ok]] for f in frames[k]]).astype(int); q=np.abs(v-v[0]).max((0,2)); r[f'weapon{j}_px_changed']=f'{int((q>8).sum())}/{q.size}'
    L=[cv2.Laplacian(g(f)[:int(lock+oy)],cv2.CV_64F).var() for f in frames[k]]; r['sharpness_min_max_vs_still']=[round(min(L)/cv2.Laplacian(g(ref[0])[:int(lock+oy)],cv2.CV_64F).var(),3),round(max(L)/cv2.Laplacian(g(ref[0])[:int(lock+oy)],cv2.CV_64F).var(),3)]
    if len(fs)>S+P: r['loop_max_diff']=int(np.abs(panel(S+P,k).astype(int)-ref[k]).max())
    st=[int(np.abs(panel(S+j+1,k).astype(int)-panel(S+j,k)).max()) for j in range(0,P-1,9)]; r['biggest_step_between_frames']=max(st)
    # silhouette width at the chest line and top of the figure
    sil=[(np.abs(f.astype(int)-bg).sum(2)>40) for f in frames[k]]; row=int(pt['chest'][1]+oy); W=[s[row].sum() for s in sil]; r['width_at_chest']=[int(min(W)),int(max(W))]
    R[name]=r
al=[cv2.imread('/home/irvan/airaider/4/v5/public/img/units/'+u['key']+f'-{n}.webp',cv2.IMREAD_UNCHANGED)[490,:,3]>128 for n in ('idle','idle-b')]; feet=[np.flatnonzero(a) for a in al] # boots, from the drawings themselves
R['A']={'head':track(0,*u['head']),'chest':track(0,pt['chest'][0]-55,pt['chest'][1]-35,pt['chest'][0]+55,pt['chest'][1]+25),'feet_left_edge_jump_px':int(feet[1][0]-feet[0][0]),'feet_right_edge_jump_px':int(feet[1][-1]-feet[0][-1])}
print(json.dumps(R,indent=1)); 
if len(sys.argv)>3: json.dump(R,open(sys.argv[3],'w'),indent=1)
