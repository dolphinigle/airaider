import json,os,re,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
import tally as T
V=T.V; J=[j for j in T.O if j['file'] in V and (j['body'] in('beast','ears') or j['body']=='other')]; print(len(J))
P='Look at the picture %s. It is %s from the game %s. One JSON line, nothing else: {"body":"beast" (whole furry or scaled animal head with a snout), "ears" (human face with animal ears, horns or tail), "human" or "other","animal":"the one animal he or she is: wolf, dog, fox, tiger, lion, leopard, snow leopard, black panther, house cat, other cat, bear, dragon, lizard, crocodile, bull, bird, shark, rabbit, boar, horse, goat, or another word","colour":"the main fur or scale colour, one of: white, grey, black, brown, red, orange, gold, blue, green, purple, pink"}. Judge from the picture and from what you know of the character. Stripes on orange or white fur mean a tiger.'
def one(j):
    o='rd2/'+j['file'].replace('/','_')+'.txt'
    if not os.path.exists(o):
        t=subprocess.run(['claude','-p',P%(os.path.abspath(j['file']),V[j['file']][0],'Tokyo Afterschool Summoners' if j['file'][0]=='h' else 'Live A Hero'),'--model','haiku','--allowedTools','Read'],capture_output=True,text=True,stdin=subprocess.DEVNULL,timeout=200).stdout
        if '{' in t: open(o,'w').write(t)
    try: return j,json.loads(re.search(r'\{[^{}]*\}',open(o).read())[0])
    except Exception: return j,None
if __name__=='__main__':
    with ThreadPoolExecutor(7) as ex: R=list(ex.map(one,J))
    json.dump(R,open('both.json','w'),ensure_ascii=False)
    d=[(V[a['file']],T.an(a),a['body'],b and (T.an(b),b['body'],b['colour']),a['colour']) for a,b in R if not b or T.an(a)!=T.an(b) or a['body']!=b['body']]
    print(len(R),'read twice,',len(d),'differ'); [print(' ',x) for x in sorted(d,key=lambda x:-x[0][1])]
