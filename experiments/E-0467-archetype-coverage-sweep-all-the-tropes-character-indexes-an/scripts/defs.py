import json,sys,re
sys.path.insert(0,'/tmp/e0467/scripts')
from cat import api
def clean(w):
    w=re.sub(r'\{\{[^{}]*\}\}','',w); w=re.sub(r'\{\{[^{}]*\}\}','',w)
    w=re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]',r'\1',w)
    w=re.sub(r"'''?","",w); w=re.sub(r'<[^>]+>','',w); w=re.sub(r'\[http\S+ ([^\]]*)\]',r'\1',w)
    return re.sub(r'\s+',' ',w).strip()
out={}
for t in sys.argv[1:]:
    d=api(dict(action="parse",page=t,prop="wikitext",redirects=1))
    if not d or "parse" not in d: out[t]=None; print(t,":: FAILED"); continue
    w=d["parse"]["wikitext"]["*"]
    body=w.split("==")[0]
    c=clean(body)[:380]
    out[t]=c; print(f"{t} :: {c}\n")
pass
