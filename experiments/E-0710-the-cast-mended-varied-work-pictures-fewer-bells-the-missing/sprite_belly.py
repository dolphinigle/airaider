"""Which sprite lines still carry the old belly words (Plump women, Beefy men): ROUND=x python3 -B sprite_belly.py"""
import sys,re,json,collections,os,contextlib,io
ME=os.path.dirname(os.path.abspath(__file__)); sys.argv=['x']; sys.path.insert(0,ME)
with contextlib.redirect_stdout(io.StringIO()):
    from work_all import R,A
T=json.load(open(ME+'/body/plump.json'))
def hits(sel,pat): return [(k[0],k[1],f,v) for k in A if sel(k) for f,v in A[k].items() if isinstance(v,str) and re.search(pat,v,re.I)]
a=hits(lambda k:k[1] in T,r'belly|heavy-set|pregnan'); b=hits(lambda k:R[k]['body']=='musclegut',r'(big|huge|great|vast)[\w, -]{0,14}belly|paunch')
if __name__=='__main__':
    print(sorted(next(iter(A.values())).keys())); print('plump',len(a),collections.Counter(f for *_,f,_ in a)); [print('  ',s,i,f,'|',v[:190]) for s,i,f,v in a]
    print('beefy',len(b),collections.Counter(f for *_,f,_ in b)); [print('  ',s,i,f,'|',v[:150]) for s,i,f,v in b[:14]]
S=[(r'pot hugged on her belly','pot hugged against her front'),(r'hugging it to her belly','hugging it close'),(r'string to her belly','string to her waist'),(r'honey-brown crown braid, forest-green cape collar','honey-brown crown braid, forest-green cape collar with a plain round amber brooch'),(r'heavy-set, soft (?=orc|Slavic)','chubby, soft '),(r'(?:(?:tall|seasoned and|seasoned,) )?(?:,)?heavy-set, soft and strong','chubby, soft and strong'),
(r'heavy-set and soft,? (?:with )?(?:a )?round belly(?:, broad hips| and broad hips)?','chubby and soft, with full cheeks and a thick soft waist'),(r'big and soft with a round belly and broad shoulders','chubby and soft, with full cheeks and a thick soft waist'),
(r'heavy-set and strong with a round belly','chubby and strong, with a thick soft waist'),(r'heavy-set,? with (?:a )?round belly','chubby, with full cheeks and a thick soft waist'),(r'A heavy-set, round-bellied','A chubby'),(r'[Hh]eavy-set (orc woman)(?: with a round belly and|, round belly and broad hips,)',r'chubby \1 with a thick soft waist,'),
(r'(?:, a round belly| and a round belly| with a round belly|, round belly|, soft round belly)(?=[, ]|$)',''),(r'[Hh]eavy-set',"chubby"),(r'belly plate','waist plate'),(r'(?:charges|barges forward) belly-first',"charges shoulder-first"),(r'belly pushed forward','shoulders forward'),(r'thrusts her round belly far out to the right','charges to the right'),(r'pats her round belly','pats her apron'),
(r'(at|over|open at|ripped open at|split open at|open over) the belly',r'\1 the waist'),(r'the belly(?=, the long skirt| and one side)','the waist'),(r'and the belly\b','and the waist'),(r'against her (?:bared )?belly','against her chest'),(r'(on|to|at) her belly',r'\1 her lap'),(r'slaps her big belly','slaps her thighs'),(r'belly bouncing, ',''),(r'her round belly out, ',''),(r'lazily scratching her round belly','lazily scratching her cheek'),(r', belly behind it',''),(r'from her belly','from her hip'),(r'snores belly-up','snores on her back'),(r'belly-laughing','laughing')]
def woman(v):
    for a,b in S: v=re.sub(a,b,v)
    return v[:1].upper()+v[1:] if v[:1].islower() and not v.startswith(('the ','one ','jacket','tunic','waist','belly')) else v
def man(v): v=re.sub(r'\b(?:big|huge) ((?:armoured|hard|bare scarred|wet)? ?)belly',r'\1belly',v).replace('a hard belly','a hard round belly').replace('a bare scarred belly','a round, bare, scarred belly'); return re.sub(r'\bbig belly\b','belly',re.sub(r'\b(?:big|huge|great|vast),? (?:(firm|hard),? )?round(,? (?:firm|hard|\w+))? belly\b',lambda m:' '.join(z for z in(m[1],'round'+(m[2] or ''),'belly') if z),v)).replace('round paunch','round belly')
if sys.argv and os.environ.get('FIX'):
    n=collections.Counter(); C=collections.defaultdict(dict)
    for L,fn in((a,woman),(b,man)):
        for s,i,f,v in L:
            w=fn(v)
            if w!=v: C[s,i][f]=w; n[fn.__name__]+=1
            if fn is woman: print(i,f,'|',w[:170])
    print(dict(n)); left=[(i,f,x) for (s,i),d in C.items() for f,x in d.items() if fn and re.search(r'(big|huge|great)[\w, -]{0,14}belly',x)]; print('left',len(left),left[:6])
    if os.environ['FIX']=='go':
        import glob; EX=os.path.dirname(ME); zf=glob.glob(EX+'/E-0646-*/mended.json')[0]; mf=glob.glob(EX+'/E-0707-*/sprites/mend.json')[0]; Z=json.load(open(zf)); m=json.load(open(mf))
        for (s,i),d in C.items():
            if s=='O': Z['art'].setdefault(i,{}).update(d)
            else: m.setdefault(i,{}).update(d)
        json.dump({k:dict(sorted(v.items())) for k,v in Z.items()},open(zf,'w'),indent=0,ensure_ascii=False); json.dump(m,open(mf,'w'),indent=1,ensure_ascii=False); print('written')
