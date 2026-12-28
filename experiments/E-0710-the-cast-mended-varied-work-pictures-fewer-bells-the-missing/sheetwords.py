"""Words that may not stand in the sprite lines of the people still to draw. ROUND=x python3 -B sheetwords.py"""
import re,json,sys,os; sys.argv=['x']
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from work_all import R,A
P=set(sum(json.load(open(HERE+'/raw/plan.json')).values(),[]))
W=dict(young=r'\b(?:child\w*|kids?|bab(?:y|ies)|toddler\w*|infant\w*|cubs?|pupp(?:y|ies)|pups?|kittens?|chicks?|ducklings?|goslings?|foals?|calf|calves|lambs?|piglets?|fledgl\w+|hatchlings?|nestlings?|kid|boys?|girls?|orphan\w*|young)\b',blood=r'\bblood(?!-red|stone|hound| orange)\w*',church=r'\b(?:chapel|church\w*|cathedral|crucifix|cross(?:es)?)\b(?!-| legged)',bell=r'\bbells?\b',ride=r'\b(?:rid(?:es?|ing)|mounted|saddle)\b',nude=r'\b(?:nude|naked|nipple\w*|topless)\b',leather=r'\bleather\b')
for n,p in W.items():
    x=[(k[1],f,A[k][f]) for k in A if k[1] in P for f in A[k] if isinstance(A[k][f],str) and re.search(p,A[k][f],re.I)]; print('##',n,len(x)); [print('  ',i,f,'|',t[:170]) for i,f,t in x[:(45 if n in('young','church','ride','nude','blood') else 6)]]
m=[(k[1],f) for k in A if k[1] in P for f in('who','idle','sad','leisure','rest','talk','angry','surprised','torn','celebrate','a','b','windup','attack','carry','swing','grip') if not A[k].get(f)]; print('empty',m)
