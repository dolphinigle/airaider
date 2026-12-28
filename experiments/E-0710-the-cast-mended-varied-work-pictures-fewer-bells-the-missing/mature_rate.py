"""How far is each candidate WRITTEN as a mature woman? ROUND=aim python3 -B mature_rate.py -> mature.json {id: 0-3}. Then the counts, old to new, for the designer."""
import sys,collections,concurrent.futures as cf,contextlib,io
src=open('mature_mix.py').read().split('AGE=re.compile')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
R0,look0=R,None
from work_all import P as ASK
AGE=1; txt=lambda x:' '.join(str(x.get(k,'')) for k in('name','archetypeFamily','twist','personality','face','bodyText'))
C=sorted(i for i in R if '-woman/' in i and cand(R[i])); men=[i for i in R if '-man/' in i and R[i].get('body')=='mature'][:12]
def one(b):
    msg='''The game gives each character a body type. Men have "mature": a man plainly past his youth, late thirties to fifties, seasoned, still handsome. Women now get the same type: a woman plainly past her youth, late thirties to fifties, seasoned, still beautiful. Rate how far each woman below is already WRITTEN as such a woman.
3 = plainly: her age or a life long lived is part of who she is (a veteran, matron, elder, head of a house, widow, old hand) AND her face or hair shows it (lines, grey).
2 = fits well: called mature, with a role or bearing that suits an older woman, nothing against it.
1 = could be, but nothing much says so (only laugh lines on a cheerful face, or only the word mature on an ageless beauty).
0 = no: young at heart, a clown, a dancer, an ageless enchantress, or the word means something else (silver beads, an old gown).
A heavy build, white magic hair and motherliness alone are not age.\n\n'''+'\n'.join(json.dumps({'id':i,'text':txt(R[i])},ensure_ascii=False) for i in b)+'\n\nReply with one JSON object a line, {"id","rate"}, one for every row.'
    def go():
        t=ASK.ask('You sort the characters of a fantasy game for its art table.',msg,effort='low',writes=False)[0]; q={x['id']:int(x['rate']) for x in (json.loads(l) for l in t.split('\n') if l.strip().startswith('{'))}; assert set(q)==set(b),len(q); return q
    return ASK.tries(go,'rate')
n=9; B=[C[k::n] for k in range(n)]
with cf.ThreadPoolExecutor(6) as e: V={k:v for r in e.map(one,B) for k,v in (r or {}).items()}
json.dump(dict(sorted(V.items())),open('mature.json','w'),indent=0); print(len(C),'rated',len(V))
