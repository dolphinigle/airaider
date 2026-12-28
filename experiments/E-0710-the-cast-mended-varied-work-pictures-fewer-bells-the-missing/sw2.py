import re,json,sys,os; sys.argv=['x']
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from work_all import R,A
P=set(sum(json.load(open(HERE+'/raw/plan.json')).values(),[]))
AN='lion|goat|hawk|tree|elephant|owl|fox|wolf|bear|deer|boar|dragon|wyvern|falcon|eagle|crow|raven|horse|pony|bull|ox|cow|pig|sheep|ram|lizard|monkey|camel|otter|hare|rabbit|bird|dog|hound|cat|tiger|snake|seal'
W=dict(young=r'\b(?:child(?:ren)?|kids?|bab(?:y|ies)|toddlers?|infants?|cubs?|pupp(?:y|ies)|pups?|kittens?|chicks?|ducklings?|goslings?|foals?|lambs?|piglets?|fledgl\w+|hatchlings?|nestlings?|fawns|owlets?|colts?|little (?:boy|girl)s?|boys?|girls?|orphan\w*|elephant calf|calf\'s|calves\' )\b|\b(?:young|baby|newborn) (?:'+AN+r')\b|\bthe (?:pup|calf|kid)\b',church=r'\b(?:chapel|church\w*|cathedral|crucifix|altar cross|holy cross|wooden cross)\b',ride=r'\brid(?:es|ing)\b(?! (?:up into|her up|high|boot|coat|skirt|suit|breech|trouser|crop|whip|cloak|jacket|glove|gown|dress|habit|hat|it\b))[^.]*\b(?:'+AN+r'|back|donkey|mule|reindeer|goose|stag|elk|turtle|toad|frog|beetle)\b',belldraw=r'\bbells?\b')
o={}
for n,p in W.items():
    x=[(k[1],f,A[k][f]) for k in A if k[1] in P for f in A[k] if f!='id' and isinstance(A[k][f],str) and re.search(p,A[k][f],re.I)]; print('##',n,len(x))
    if n!='belldraw': [print(' ',i,f,'|',t) for i,f,t in x]
