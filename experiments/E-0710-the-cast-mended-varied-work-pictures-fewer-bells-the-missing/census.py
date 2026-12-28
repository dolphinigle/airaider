import json,glob,re,collections,os,sys
S='/tmp/claude-1000/s/949761096634/scratchpad'; os.chdir(S+'/wt-thralls/experiments' if os.environ.get('ROUND') else '/mnt/work/airaider/1/experiments'); W=glob.glob(S+'/wt-thralls/experiments/E-0707-*')[0]
R={}
for p,t in ((glob.glob('E-0564-*')[0]+'/tables/*/rows/*.json','O'),(W+'/tables/*/rows/*.json','N')):
    for f in glob.glob(p):
        for x in json.load(open(f)): R[t,f.split('/')[-3]+'/'+x['id']]=x
A={}
for f in glob.glob(glob.glob('E-0646-*')[0]+'/table/*.json'):
    for x in json.load(open(f)): A['O',f.split('/')[-1][:-5]+'/'+x['id']]=x['art']
sys.path.insert(0,W); sys.dont_write_bytecode=True; os.chdir(W); sys.argv=['x']
import sprites_sheets as Q
for i,x in Q.art().items(): A['N',i]=x
STOP=set('a an the and or of with in on at to for from by his her its their he she it they him them who that which while whose as is are be has have into onto over under up down out off then than so but not no one two three four five six pair small little large big great heavy long short wide broad narrow slim thin thick tiny huge plain simple old worn faded soft rough fine dark light pale bright deep warm cool cold hot red blue green black white brown grey gray gold golden silver yellow orange purple pink violet cream teal amber crimson scarlet copper bronze brass iron steel wooden wood leather hide linen silk wool cloth cotton velvet both each every all own left right side front back top end ends high low against around round through across along beside behind above below before after between near far just only still very again away together same other another first last more most like'.split())
def sing(w): return w[:-3]+'y' if w.endswith('ies') and len(w)>4 else w[:-2] if re.search(r'(ch|sh|x|ss)es$',w) else w[:-1] if w.endswith('s') and not w.endswith(('ss','us','is')) and len(w)>3 else w
def words(s): return {sing(w) for w in re.findall(r"[a-z][a-z'-]+",s.lower())}-STOP
kind=lambda k:'new' if k[0]=='N' else 'thrall' if '/thrall-' in k[1] else 'merc'
if __name__=='__main__':
    def top(title,get,n=70,mn=0):
        C=collections.Counter(); K=collections.defaultdict(collections.Counter)
        for k,x in R.items():
            for w in words(get(k,x)): C[w]+=1; K[w][kind(k)]+=1
        print('\n##',title); print(', '.join(f"{w} {c}" for w,c in C.most_common(n) if c>=mn))
    top('NAME (trades)',lambda k,x:x['name'],110)
    top('KIT',lambda k,x:x.get('kit',''),130)
    top('KEEPSAKE',lambda k,x:x.get('keepsake','') or '',60)
    top('BEFORE + TWIST',lambda k,x:(x.get('before') or '')+' '+x['twist'],110)
    P=('idle','walk','rest','leisure','talk','celebrate','sad','angry','surprised','a','b')
    for f in ('idle','rest','leisure','talk','celebrate','sad','angry','surprised'): top('POSE '+f,lambda k,x:A.get(k,{}).get(f,'') or '',48)
    top('WORK station a+b',lambda k,x:(A.get(k,{}).get('a','') or '')+' '+(A.get(k,{}).get('b','') or ''),70)
