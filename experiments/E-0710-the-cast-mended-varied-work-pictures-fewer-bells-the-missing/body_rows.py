"""The new bodies written into the people: the concept stays, only the body and the words that contradict it change, in the row, the splash line and the sprite lines at once.
  python3 -B body_rows.py write | read | fix     -> body/change/*.json, body/read.json, body/change/z-*.json"""
import os; os.environ['ROUND']='body'
from art import *
import work_read as WR
_C={}
def get_old(i):   # the splash line as it stands on main (this checkout), never the play folder's
    t,r=i.split('/')
    if t not in _C:
        fs=(glob.glob(ROOT+'/../E-0614-*/batches/*.json')+glob.glob(ROOT+'/../E-0619-*/batches/*.json') if t=='wolfkin-man' else sorted(glob.glob(ROOT+f'/../E-0620-*/{t}-*/batches/*.json')))+glob.glob(ROOT+f'/../E-0707-*/splash/tables/{t}.json'); d=_C[t]={}
        for f in fs:
            q=J(f)
            for y in (q.values() if isinstance(q,dict) else q):
                if isinstance(y,dict) and y.get('id'): d[y['id'].split('/')[-1]]=y
    return _C[t].get(r)
DEF={'slender':'the BISHOUNEN: a beautiful, graceful grown man, slim and long-legged, a narrow waist, slim arms, a smooth flat chest and stomach, elegant hands; princely, never wiry or bony. If the face line has a beard or a broad, rough feature, make the face as beautiful as the body in a few words; everything else in it stays','hunk':'tall and athletic: broad shoulders, hard, clear muscle, a flat firm stomach; no belly','lean':'slim and wiry: tight, hard muscle, long limbs; thin but strong','chubby':'soft and round: a big soft belly, full cheeks, soft arms, hardly any muscle to see; warm and lovable, never a joke',
 'thick':'full, strong thighs and wide hips under a clear waist and a FLAT stomach; a little heavier in the legs than an hourglass, never huge, no belly, no soft fat; sexy'}
CH_={**{x['id']:x['to'] for x in J(ME+'/pick.json')},**{i:b for i,b in J(ROOT+'/thick-split.json').items() if b=='thick' and i not in('orc-woman/fire-3','westerner-woman/mining-1')}} if os.path.exists(ME+'/pick.json') else {}
RF=['name','twist','personality','expression','face','clothes','clothingSubtype','kit','work','before','restraint']; SF_=['pose','place','out','look']
BAN={'slender':r'\bbell(?:y|ies)\b(?! fur)|paunch|barrel|burly|massive|bulky|hulking|huge (?:arms|chest|shoulders|build)|heavy-set|thick (?:arms|neck|thighs)|potbell|broad-bell|\bbig-bodied','chubby':r'sculpted|six-pack|\babs\b|chiselled|narrow waist|washboard|\blean\b|wiry','thick':r'round belly|soft belly|big belly|heavy-set|plump|chubby|paunch|\bfat\b'}; BAN['lean']=BAN['slender'].replace('|barrel','|barrel (?:chest|body|build|belly)'); BAN['slender']=BAN['lean']; BAN['hunk']=r'\b(?:round|big|great|soft|heavy|huge|hard|stout|full) bell(?:y|ies)\b|paunch|potbell|heavy-set|double chin'
def item(i):
    r=R[KEY[i]]; s=get_old(i) or {}; a=A.get(KEY[i]) or A.get(('O',i.replace('melee-natural-or-beast','natural-weapons'))) or {}
    return {'id':i,'new body':CH_[i],'row':{**{k:r[k] for k in RF if r.get(k)},'bodyText':r['bodyText'],'heightCm':r['heightCm']},'splash':{k:s[k] for k in SF_ if s.get(k)},'sprites':{k:v for k,v in a.items() if isinstance(v,str) and v and k not in('id','swing','grip')}}
SY='''You change the bodies of finished, beloved characters in a medieval-fantasy mercenary-company game. Everybody is a grown adult and attractive in every body.
Each person comes with their table row, the line of their big picture ("splash") and the lines of their small pictures ("sprites"). "new body" says what the body becomes:
'''+'\n'.join(f'- {b}: {d}' for b,d in DEF.items())+'''
THE CONCEPT STAYS: who they are, trade, story, temper, face, clothes, colours, gear, poses and places stay word for word. Change
- "bodyText": always. The new build in a few loving, concrete words, as rich as the old one and different from the others here; the skin, fur, scales, tail and body hair of the old text stay in the same words.
- "heightCm": only if the old height is wrong for the new body.
- "who" of the sprites: always; only its words for the build.
- any other line ONLY where its words contradict the new body or name the old one: a sash "under his big belly", a coat "straining over his chest", "huge" and "burly", a full double chin, a gear so heavy that this body could not lift it. Change those few words and leave the rest of the line exactly as it is. Clothes keep the same garments and colours; they only fit the new body.
- If the person truly cannot be themselves in the new body, change as little of the idea as makes it right, and say so in "note".
Say it by what is there, never by what is gone: no "no longer", no "without a belly" (a flat stomach is fine).'''
def bad(i,x):
    b=[]; it=item(i); to=CH_[i]
    if not isinstance(x.get('row'),dict) or not x['row'].get('bodyText') or (it['sprites'] and not (x.get('sprites') or {}).get('who')): return ['row.bodyText and sprites.who are needed']
    for part in('row','splash','sprites'):
        ex=set(x.get(part) or {})-set(it[part]); 
        if ex: b.append(f'unknown {part} {sorted(ex)}')
    if b: return b
    N={p:{**it[p],**(x.get(p) or {})} for p in('row','splash','sprites')}; t=' | '.join(str(v) for k,v in N['row'].items() if k not in('restraint',))+' | '+' | '.join(N['splash'].values())+' | '+' | '.join(N['sprites'].values())
    t=re.sub(r'(?i)(?:fur(?:ry|red)?|cream|pale|white|scaled|scales|bronze|golden|copper|chest and|chest, |lying on (?:his|her)|on (?:his|her)|flat)[\w ,-]{0,14}\bbell(?:y|ies)\b','',t) if to!='thick' else t
    m=re.findall(BAN[to],t,re.I)
    if m: b.append('words of the old body are still there: '+', '.join(sorted(set(map(str,m)))[:5]))
    if to in('slender','lean','thick') and not re.search(r'\b(slender|slim|lean|wiry|willowy|lithe|narrow|thighs|hips|graceful)',N['row']['bodyText'],re.I): b.append('bodyText does not show the new body')
    if to=='thick' and not re.search(r'flat|firm (?:stomach|midriff|waist)|clear waist|trim waist|narrow waist',N['row']['bodyText'],re.I): b.append('bodyText: say the flat stomach')
    n=len(N['row']['bodyText'].split()); 
    if not 12<=n<=60: b.append(f'bodyText {n} words')
    h=N['row']['heightCm']
    if not isinstance(h,int) or abs(h-it['row']['heightCm'])>15: b.append('heightCm')
    for p in('row','splash','sprites'):
        for k,v in (x.get(p) or {}).items():
            if k in('bodyText','heightCm','who'): continue
            o=str(it[p][k]).split(); w=str(v).split(); same=difflib.SequenceMatcher(None,o,w).ratio()
            if same<.55 and not x.get('note'): b.append(f'{p}.{k} is rewritten; change only the words that contradict')
    return b
def run(name,ids,extra=''):
    f=f'{ME}/change/{name}.json'
    if os.path.exists(f): return
    base='\n'.join(json.dumps(item(i),ensure_ascii=False) for i in ids)+extra+'\n\nReply with one JSON object per person, in this order, each on ONE line, holding only what changes: {"id", "row": {"bodyText": "...", ...}, "splash": {...}, "sprites": {"who": "...", ...}, "note": "" }.'; keep,why={},{}
    def take(m,n):
        for x in P.lastjson(P.ask(SY,m,effort='medium',writes=False)[0],n):
            i=x.get('id')
            if i not in ids: continue
            b=bad(i,x)
            if b: why[i]=(b,x)
            else: keep[i]=x; why.pop(i,None)
        assert len(keep)+len(why)>=.8*len(ids)
    P.tries(lambda:take(base,len(ids)),'body '+name); [why.setdefault(i,(['missing'],{'id':i})) for i in ids if i not in keep]
    for _ in range(3):
        if not why: break
        m=base+'\n\nANSWERED ALREADY; only these broke a rule:\n'+'\n'.join(f'- {json.dumps(x,ensure_ascii=False)}  RULE: {"; ".join(b)}' for b,x in why.values())+f'\n\nReply only with these {len(why)}, whole and mended.'
        P.tries(lambda:take(m,len(why)),f'body {name} mend {len(why)}')
    for i,(b,x) in why.items(): print('LEFT',i,b,flush=True); x.get('row') and keep.setdefault(i,x)
    json.dump(keep,open(f,'w'),indent=0,ensure_ascii=False)
def changes(): return {i:x for f in sorted(glob.glob(ME+'/change/*.json')) for i,x in J(f).items()}
if __name__=='__main__':
    os.makedirs(ME+'/change',exist_ok=True); c=ARG[0]
    if c=='write':
        G=collections.defaultdict(list); DONE=changes(); [G[(i.split('/')[0],'t' if '/thrall-' in i else 'm')].append(i) for i in CH_ if i not in DONE]; Z=[]
        W_=[i for i in CH_ if '-woman/' in i and i not in DONE]; Z+=[(f'thick-{n}',b) for n,b in enumerate(chunks(W_,11))]
        for (t,k),L in sorted(G.items()):
            if t.endswith('-man'): Z+=[(f'n-{t}-{k}-{n}',b) for n,b in enumerate(chunks(L,10))]
        print(len(CH_),len(Z),flush=True); par(lambda z:run(*z),Z,5); print('END',len(changes()),'of',len(CH_))
    CG=changes()
    def after(i): it=item(i); x=CG[i]; return {p:{**it[p],**(x.get(p) or {})} for p in('row','splash','sprites')}
    if c=='read':
        def a(z):
            n,ids=z; return WR.objs('You check finished people of a medieval-fantasy mercenary-company game that players collect. You know nothing else. Everybody is a grown adult.','\n'.join(json.dumps({'id':i,'body type':CH_[i]+': '+DEF[CH_[i]],**{k:after(i)['row'][k] for k in('name','twist','personality','face','bodyText','heightCm','clothes','kit')},'big picture':after(i)['splash'],'small pictures: who':after(i)['sprites'].get('who','')},ensure_ascii=False) for i in ids)+'\n\nName only real faults: words that do not fit the body type (a belly on a slim man, sculpted abs on a chubby one, a belly on a thick woman); a name, story, blow or gear that this body plainly cannot carry off; clothes, face and body that contradict each other; a body line that is broken English or says nothing; two people whose body lines are the same. A slim man with a big weapon is fine in this game when he looks able to swing it. One JSON object on ONE line for each fault: {"id": "...", "field": "bodyText, clothes, ...", "why": "under 25 words"}. If there is none, reply NONE.',f'body read {n}')
        I=sorted(i for f in glob.glob(ME+'/change/n-*.json') for i in J(f)); Z=[I[k::8] for k in range(8)]
        with cf.ThreadPoolExecutor(4) as ex: q=[x for y in ex.map(a,enumerate(Z)) for x in y if x.get('id') in CG]
        json.dump(q,open(ME+'/read.json','w'),indent=0,ensure_ascii=False); [print(x['id'],'|',CH_[x['id']],'|',x['field'],'|',x['why']) for x in q]; print('END',len(q))
    if c=='fix':
        N=collections.defaultdict(list); [N[x['id']].append(f"{x['field']}: {x['why']}") for x in J(ME+'/read.json')]; ids=sorted(set(N)-set(J(ME+'/stale.json')))
        def f_(z): n,b=z; run(f'z-{n}',b,'\n\nThese were changed once already and a reader found a fault. Keep what is good of the first change and mend the fault; say in "note" what you changed when the idea itself had to move:\n'+'\n'.join(f"- {json.dumps(CG[i],ensure_ascii=False)} FAULT: {'; '.join(N[i])}" for i in b))
        par(f_,list(enumerate(chunks(ids,10))),4); print('END',len(ids))
    if c=='stale': par(lambda z:run(*z),[(f'y-stale-{n}',b) for n,b in enumerate(chunks(J(ME+'/stale.json'),6))],2); print('END')
