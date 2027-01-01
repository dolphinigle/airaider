"""python3 pack.py [LAND-SEASON...]: each light land in one file, pack/<land>-<season>.bin (8 digits: length of the index; the index as JSON: name -> [from, length]; the files), with the old pictures it names; pack/fort.bin; then it says what the page is made of"""
import json,glob,os,sys
R='/mnt/work/airaider/airaider-data/panorama-near/'; os.makedirs(R+'pack',exist_ok=True)
def pack(out,F):
    H={}; z=0; B=[]
    for n,p in F: b=open(p,'rb').read(); H[n]=[z,len(b)]; z+=len(b); B.append(b)
    h=json.dumps(H).encode(); open(out,'wb').write(b'%08d'%len(h)+h+b''.join(B)); print(os.path.basename(out),len(F),'files',round((z+len(h))/1e6,1),'MB')
for n in sys.argv[1:] or [os.path.basename(os.path.dirname(f)) for f in glob.glob(R+'near/*/near.json')]:
    J=json.load(open(R+f'near/{n}/near.json')); N={p['f'] for l in J['layers'] for p in l.get('pieces',[])+([l['under']] if l.get('under') else [])}
    pack(R+f'pack/{n}.bin',[('near.json',R+f'near/{n}/near.json')]+[(f,R+(f if f.startswith('land/') else f'near/{n}/{f}')) for f in sorted(N)])
if not os.path.exists(R+'pack/fort.bin'): pack(R+'pack/fort.bin',[('fort/'+os.path.basename(f),f) for f in sorted(glob.glob(R+'fort/*'))])
