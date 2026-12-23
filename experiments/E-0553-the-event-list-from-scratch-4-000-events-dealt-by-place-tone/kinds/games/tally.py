import json,re,collections
key=lambda n:re.sub('[^A-Za-z0-9]','_',n)
O=[j for j in json.load(open('read.json'))]; V={}
for n,v,*_ in json.load(open('hv.json')): V['hs/'+key(n)+'.jpg']=(n,v)
for i in range(4):
    for l in open(f'bar{i}.txt'):
        m=re.match(r'\s*(.+?),\s*([\d.]+)',l)
        if m: V['ls/'+key(m[1])+'.jpg']=(m[1],float(m[2]))
def an(j):
    a=j['animal'].lower(); c=j['colour'].lower()
    for k,w in (('snow leopard','snow leopard'),('panther','black panther'),('tiger','tiger'),('lion','lion'),('leopard','leopard, jaguar, cheetah'),('jaguar','leopard, jaguar, cheetah'),('cheetah','leopard, jaguar, cheetah'),('wolf','wolf'),('fox','fox'),('dog','dog'),('dragon','dragon'),('cat','cat, lynx'),('lynx','cat, lynx'),('bear','bear'),('panda','bear')):
        if k in a: return w
    return a
if __name__=='__main__':
    seen=set()
    for g,p in (('Housamo','hs/'),('Live A Hero','ls/')):
        L=[j for j in O if j['file'].startswith(p)]; print('==',g,len(L),'body',collections.Counter(j['body'] for j in L))
        B=[j for j in L if j['body']=='beast']; n=collections.Counter(an(j) for j in B); v=collections.defaultdict(float); T=0
        for j in B: x=V.get(j['file'],(0,0))[1]; v[an(j)]+=x; T+=x
        print(sum(j['file'] in V for j in B),'of',len(B),'have votes')
        for a,c in n.most_common(14): print(f'  {a:26} {c:3}  {100*c/len(B):4.0f}% of the furries  {100*v[a]/T:4.0f}% of their votes  {v[a]/c:5.0f} votes each')
        for a in ('wolf','dog','tiger','lion','dragon','fox','black panther','cat, lynx','leopard, jaguar, cheetah','snow leopard'): print(a,':',', '.join(f"{j['file'][3:-4]} ({j['colour']}, {V.get(j['file'],(0,0))[1]:.0f})" for j in sorted(B,key=lambda j:-V.get(j['file'],(0,0))[1]) if an(j)==a))
        E=[j for j in L if j['body']=='ears']; print('ears',collections.Counter((j['sex'],an(j)) for j in E).most_common(16))
