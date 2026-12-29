"""Splash prompts for the changed people and the new mature women, on pilot.py's own way: python3 -B body_prompt.py ids.json -> prompts/body-<table>~<id>.txt"""
import json,sys,os,re,glob
ids=json.load(open(sys.argv[1])); PRE=sys.argv[2] if len(sys.argv)>2 else 'body-'; ME_=os.path.dirname(os.path.abspath(__file__)); F=json.load(open(ME_+'/body/final.json'))['change']
src=open(ME_+'/pilot.py').read(); cut=src.index("if C == 'splash':"); sys.argv=['pilot.py','none']; exec(src[:cut])
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    _o=sys.argv; sys.argv=['x','none']; import body_rows as BR; sys.argv=_o
MN=json.load(open(ME_+'/mature20/rows/new.json')); MS={i:x for f in sorted(glob.glob(ME_+'/mature20/splash/*.json')) for i,x in J(f).items()}
PL=json.load(open(ME_+'/body/plump.json'))   # Plump = the chubby innkeeper (29 December 2026): the new body words
BODY={'plump':"a chubby build, like a cheerful innkeeper's: full round cheeks, soft plump arms, a full bust, a thick soft waist, wide hips, full thighs, little visible muscle",'thick':'a thick build: full strong thighs, wide hips, a clear waist, a flat stomach','mature':'a mature build','slender':'a slender bishounen build: narrow shoulders, slim arms, a smooth flat chest and stomach, a narrow waist, long legs','lean':'a thin, wiry build: narrow shoulders, thin sinewy arms, a flat chest, long limbs','chubby':'a chubby build: full round cheeks, soft thick arms, a plump chest, a thick soft waist, a soft, gently rounded belly, soft full thighs, no visible muscle','musclegut':'a huge, very broad beefy build: huge, hard, clearly defined arms, shoulders and chest, massive muscular thighs, a thick, heavy, solid waist with a slight, firm belly','bear':'a huge burly build: a broad barrel chest, massive thick arms, thighs like tree trunks, a wide, firm, solid middle'}
import contextlib,io
S=load('sp7',W7+'/splash.py'); S.H=ME; os.makedirs(ME+'/raw/lines',exist_ok=True); MODS={}; bad=[]
hide=lambda x:{k:v.replace('leather','hide') if isinstance(v,str) else v for k,v in x.items()}
def soft(t):   # Plump and the heavy men (29 December 2026): the clothes and the action never point at a big belly
    for x,y in ((r'\bover (?:his |her |the )?(?:bare )?chest and (?:big |round |great |soft |heavy |broad )*belly',r'over the chest'),(r'\bbare chest(?:,)? and (?:big |round |great |soft |heavy |broad )+belly','bare chest'),(r'\b(?:big|round|great|huge|soft|heavy|broad|bouncing|full) (?:mustard )?belly plate','waist plate'),(r'belly plate','waist plate'),(r'\bbelly shaking','shoulders shaking'),(r'\b(his|her) (?:(?:big|round|great|huge|soft|heavy|broad|bouncing|full|wide|solid|bare),? ?)+(?:belly|paunch|gut)\b',r'\1 waist')): t=re.sub(x,y,t)
    return t
for i in ids:
    K='thrall' if '/thrall-' in i else 'merc'; row=dict(F[i]['row'] if i in F else MN[i] if i in MN else BR.R[BR.KEY[i]],id=i); ln=hide(F[i]['splash'] if i in F else MS[i] if i in MS else BR.get_old(i)); ln={**ln,'id':i,'res':ln.get('res',''),'ears':ln.get('ears','')}
    if i in PL: row['body'],row['bodyText']='plump',PL[i]
    row['name']=row['name'].replace('black-leather','black-clad')
    if i.startswith('wolfkin-man/') and not re.search(r"adult ([\w ]*?)(?:'s)? (?:face|head)",row['face']): a=re.search(r'\b((?:[a-z]+ )?(?:wolf|husky|fox|dog|hound|jackal|coyote))\b',row['face']).group(1); row['face']=f"adult {a} head, "+row['face']
    def mod(t):
        if (t,K) not in MODS: old=sys.argv; sys.argv=['write.py',t,K]; MODS[t,K]=load('w_'+t.replace('-','_')+K,glob.glob(LIB+'/E-0620-*/write.py')[0]); sys.argv=old
        return MODS[t,K]
    S.mod=mod; m=mod(i.split('/')[0]); fem='-woman/' in i; m.M.BODY.update({k:v for k,v in BODY.items() if (k in('thick','mature','plump'))==fem})
    if fem and row['body']=='mature':   # any figure: her own words
        fig=re.sub(r"^a mature woman's ",'',row['bodyText'].split(', fair')[0]); m.M.BODY['mature']='a mature woman of fifty, whose face shows it: lines at the eyes, lines beside the mouth; a '+', '.join(fig.split(', ')[:4])
    S.ROW={i:row}; S.PICK=[i]; S.OUT=ME+'/raw/lines/one.json'; json.dump([ln],open(S.OUT,'w'),ensure_ascii=False)
    try:
        with contextlib.redirect_stdout(io.StringIO()): S.prompts()
        f=f"{ME}/prompts/{i.replace('/','~')}.txt"; p=open(f).read(); p=soft(p) if row['body'] in('plump','musclegut','bear','chubby') else p; open(f"{ME}/prompts/{PRE}{i.replace('/','~')}.txt",'w').write(re.sub(r'(a furry anthro) (?:striking|handsome|rugged|noble|broad) ',r'\1 ',p)); os.remove(f) if not os.popen(f"git -C {ME} ls-files prompts/{os.path.basename(f)}").read().strip() else os.system(f"git -C {ME} checkout -q -- prompts/{os.path.basename(f)}")
    except BaseException as e: bad.append((i,repr(e)[:260]))
print(len(ids)-len(bad),'prompts'); [print('BAD',*b) for b in bad]
