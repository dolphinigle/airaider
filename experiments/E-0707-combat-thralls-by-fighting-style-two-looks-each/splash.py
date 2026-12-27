"""E-0707: the splashes of the new combat thralls, in the agreed way (unit-art.md section 6): E-0620's write.py with this table's rows in it. The writer (Opus low) chooses every moment and pose; code only joins and checks.
  python3 -B splash.py write | read | prompts      the pilot: pilot.json [TABLE/ID ..] -> splash/pilot.json (the art concepts), splash/read.json, prompts/TABLE~ID.txt, art-concepts.json
E-0620's and E-0564's working files are only on a full checkout: LIB says where (read only)."""
import glob,importlib.util,json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB','/mnt/work/airaider/1/experiments'); sys.dont_write_bytecode=True
SET=os.environ.get('SET','pilot'); PICK=json.load(open(f'{H}/{SET}.json')); OUT=f'{H}/splash/{SET}.json'  # SET=pilot-wolfkin: another handful
def table(t): return {r['id']:r for f in sorted(glob.glob(f'{H}/tables/{t}/rows/*.json')) for r in json.load(open(f))}
ROW={k:table(k.split('/')[0])[k.split('/')[1]]|{'id':k} for k in PICK}
def mod(t):
    old=sys.argv; sys.argv=['write.py',t,'thrall']; s=importlib.util.spec_from_file_location('w_'+t.replace('-','_'),glob.glob(LIB+'/E-0620-*/write.py')[0]); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv=old; return m
def put(o,f): json.dump(o,open(f,'w'),indent=1,ensure_ascii=False)
def write():
    w=mod('catkin-man'); n=len(PICK); b=w.system(n); a=f'{len(w.ALL)} catkin men thralls'; assert a in b
    b=b.replace(a,'nearly 700 arena fighters, thralls of all races, men and women'); f=w.FACE; assert f in b; b=b.replace(f,'eyes, brows, mouth, a blush, the tilt of the head; ears, muzzle, horns, tusks or fangs where they have them')
    b+=('\nFor a woman, "look" gives the hair\'s colour, length and cut, since hair is the first thing that tells two women apart. Every woman is a grown woman with an adult face and an adult life behind her, whatever her manner. In a leap, a kick or a fall her skirt or coat still covers her.'
        '\n- "ears": for an elf only, else "": '+w.EARS+' Say nothing of an elf\'s ears in "look".'
        '\nA dragonkin man\'s "look" names his horns as dragon horns, and his tail with its colour and shape. A catkin man\'s says which cat he is, a wolfkin man\'s which wolf, dog or fox.')
    F=w.F+['ears'] if 'ears' not in w.F else w.F; R=ROW
    def go():
        r=w.P.lastjson(w.P.ask(b,'\n'.join(w.W19.row(x) for x in R.values())+told()+'\n\nReply with one JSON object per character, in this order, each on ONE line: {'+', '.join(f'"{k}"' for k in F)+'}.',effort='low',writes=False)[0],n); assert [x['id'] for x in r]==PICK,'ids'
        for x in r:
            if isinstance(x['faces'],dict): x['faces']=list(x['faces'].values())
            assert set(F)<=set(x) and len(x['faces'])==4 and x['kind'] in ('movement','attitude','quiet') and x['shape'] in w.SHAPES and bool(x['res'])==(R[x['id']]['restraint']!='none') and bool(x['ears'])==x['id'].startswith('elf'),x
            x['pose']=x['pose'][0].upper()+x['pose'][1:]
        return r
    L=w.P.tries(go,'pilot'); put(L,OUT); show(L); LOOK=w.LOOK; print('words to look at',[(x['id'],m) for x in L for m in re.findall(LOOK,' '.join([x['pose'],x['place'],x['out'],x['res'],x['look']]),re.I)])
def told():
    """the pictures this race and gender already have (E-0620; the wolfkin men: E-0614, E-0619), so that the new ones are other pictures"""
    t=sorted({i.split('/')[0] for i in PICK})
    if len(t)>1: return ''
    F=glob.glob(LIB+'/E-0614-*/batches/*.json')+glob.glob(LIB+'/E-0619-*/batches/*.json') if t[0]=='wolfkin-man' else glob.glob(f'{LIB}/E-0620-*/{t[0]}-*/batches/*.json'); assert F
    return '\n\nThis race already has these pictures. Make other ones, in other places:\n'+'\n'.join('- '+x['plan'] for f in F for x in json.load(open(f)))
def show(L):
    for x in L: print('\n'+x['id'],'|',ROW[x['id']]['name'],'|',ROW[x['id']]['disposition'],'|',x['kind'],x['shape'],'\n  ',x['pose'],x['place'],'\n   res:',x['res'],'| has:',x['kit'],'\n   out:',x['out'],'\n   look:',x['look'],x['ears'],'|',x['faces'])
def read():
    w=mod('catkin-man'); L=json.load(open(OUT))
    q='Each entry is the finished person and then the splash picture planned for them, in a medieval-fantasy game where they are captive arena fighters. You know nothing else. Name every fault: something that cannot be drawn; two hands doing three things; hands locked or chained in a way the pose does not allow; a pose against the clothes; a tool or place that has nothing to do with what they do; a picture that contradicts the person; a restraint, garment or colour that differs from the person\'s; two of these pictures that look alike. Reply with one JSON object per fault, each on ONE line: {"id", "fault": under 25 words, "fix": under 25 words}. If there are none, reply NONE.'
    t=w.P.ask(q,'\n\n'.join('PERSON '+json.dumps({k:ROW[x['id']][k] for k in ('id','name','twist','face','bodyText','clothes','restraint','kit','keepsake','disposition')},ensure_ascii=False)+'\nPICTURE '+json.dumps({k:x[k] for k in ('pose','place','out','res','kit','look')},ensure_ascii=False) for x in L),effort='medium',writes=False)[0]; open(f'{H}/splash/{SET}-read.txt','w').write(t); print(t)
HOLY=r'(?:temple|chapel|church|abbey|altar|shrine|cathedral|convent|monastery|cemetery)[- ]'
def called(n):
    """the name as the painter hears it: a holy word drew a gold cross"""
    return re.sub(HOLY,'',n).replace(' nun ',' fighter ').replace('prioress','matron').replace('dragon-novice','dragon-keeper').replace('- ',' ')
def tailof(b):
    """the tail as the body line words it, with its article"""
    m=re.search(r'\ban? [^,;]*tail[^;]*',b) or re.search(r'\ban? [^,;]*, [^,;]*tail[^;]*',b.split('; ')[-1]) if not re.search(r'(?:^|; |, )(?!an? )(?:thick|heavy|long|stout) [^,;]*tail',b) else re.search(r'(?:thick|heavy|long|stout) [^,;]*tail[^;]*',b)
    return m and (m.group(0) if re.match('an? ',m.group(0)) else 'a '+m.group(0))
def prompts():
    L={x['id']:x for x in json.load(open(OUT))}; os.makedirs(H+'/prompts',exist_ok=True); k=lambda s:'\x01'+s.strip().rstrip('.')+'\x02' if s else ''; A=[]
    for i,l in L.items():
        t,rid=i.split('/'); race,gen=t.rsplit('-',1); w=mod(t); M=w.M; r=dict(ROW[i],id=rid,bulge='none',name=l.get('called') or called(ROW[i]['name']))  # called: another name for the picture ("chapel" drew a cross)
        M.rows=lambda kind=None,r=r:[r]
        q=dict(id=rid,out=k(l['out']),lower='',res=k(l['res']),kit=k(l['kit']),look=k(w.noears(re.sub(r', [^,]*\btail\b.*$','',l['look']) if t=='dragonkin-man' else l['look'])),pose=k(('Dynamic action shot: ' if l['kind']=='movement' else '')+l['pose']),place=k(l['place']+(' Every fairy is a tiny grown adult with a mature face.' if re.search('fair(?:y|ies)\\b(?! light)',l['pose']+l['kit']) else '')),faces=[k(f) for f in l['faces']])
        M.ask=lambda a,b,effort='low',q=q:(json.dumps(q,ensure_ascii=False),0); f=f'{H}/raw/tmp/{t}'; os.makedirs(f,exist_ok=True); M.lean(os.path.relpath(f,M.D),[rid]); p=open(f'{f}/prompts/{rid}.txt').read()
        def one(a,c):
            nonlocal p; assert p.count(a)>=1,(i,a); p=p.replace(a,c)
        if race=='elf': one(f'an elf {gen}, pointed ears;',f"an elf {gen}, {l['ears'].strip().rstrip('.')};")
        if t=='catkin-man': one('a furry anthro cat','a furry anthro '+next(c for c in ('snow leopard','white tiger','black panther','black tiger','tiger','lion','leopard','jaguar','cheetah','puma','lynx','cat') if c in ROW[i]['face']))
        if t=='wolfkin-man':
            a=re.search(r"adult ([\w ]*?)(?:'s)? (?:face|head)",ROW[i]['face']); assert a and a.group(1),(i,ROW[i]['face']); one('a furry anthro wolf','a furry anthro '+a.group(1))
        if race=='dragonkin':
            tail=tailof(ROW[i]['bodyText']); assert tail,i
            if gen=='woman': one(', a few scales and a thick scaled tail',' and '+tail)
            else: one('a thick dragon tail',tail); one('the skin never shows.',"the skin never shows. "+('He has no horns.' if 'no horns' in l['look'] else 'He has two matching horns, one on each side of his head.')+" His head is a beast's head: a full, heavy muzzle juts out well in front of his eyes.")
        assert '\x01' not in p and '\x02' not in p,i; assert not re.search(r'genital|crotch|slave|\bchild|petite|leather',p),(i,re.findall(r'genital|crotch|slave|\bchild|petite|leather',p)); n=i.replace('/','~'); open(f'{H}/prompts/{n}.txt','w').write(p)
        A.append(dict(id=n,concept=ROW[i]['twist'],artConcept=f"{l['pose']} {l['place']}")); print(n,len(p.split()),'words')
    old=[a for a in json.load(open(H+'/art-concepts.json')) if a['id'] not in {b['id'] for b in A}] if os.path.exists(H+'/art-concepts.json') else []; put(old+A,H+'/art-concepts.json')
if __name__=='__main__': globals()[sys.argv[1]]()
