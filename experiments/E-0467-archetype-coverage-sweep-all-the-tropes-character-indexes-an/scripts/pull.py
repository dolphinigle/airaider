import json,sys
sys.path.insert(0,'/tmp/e0467/scripts')
from cat import members
cats=sys.argv[1:]
res={}
for c in cats:
    m=members("Category:"+c)
    res[c]=m
    print(f"{c}: {len(m)}",file=sys.stderr)
json.dump(res,open('/tmp/e0467/cats.json','w'),indent=0)
