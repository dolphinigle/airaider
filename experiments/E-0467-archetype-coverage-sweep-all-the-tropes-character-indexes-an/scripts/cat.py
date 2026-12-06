import json,sys,urllib.request,urllib.parse,time,os
UA={"User-Agent":"Mozilla/5.0 (research script)"}
CACHE="/tmp/e0467/cache"; os.makedirs(CACHE,exist_ok=True)
def api(params):
    params=dict(params,format="json")
    url="https://allthetropes.org/w/api.php?"+urllib.parse.urlencode(params)
    fn=os.path.join(CACHE,urllib.parse.quote(url,safe="")[-200:]+".json")
    if os.path.exists(fn): return json.load(open(fn))
    for i in range(3):
        try:
            d=json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=60)); break
        except Exception as e:
            print("ERR",url,e,file=sys.stderr); time.sleep(2); d=None
    if d is not None: json.dump(d,open(fn,"w"))
    return d
def members(cat):
    out=[];cont={}
    while True:
        d=api(dict(action="query",list="categorymembers",cmtitle=cat,cmlimit=500,**cont))
        if not d: break
        out+= [m["title"] for m in d["query"]["categorymembers"]]
        if "continue" in d: cont={"cmcontinue":d["continue"]["cmcontinue"]}
        else: break
    return out
def links(page):
    d=api(dict(action="parse",page=page,prop="links"))
    if not d or "parse" not in d: return None
    return [l["*"] for l in d["parse"]["links"] if l["ns"] in (0,14)]
if __name__=="__main__":
    mode=sys.argv[1]
    for t in sys.argv[2:]:
        r= members(t) if mode=="cat" else links(t)
        print("==",t,len(r) if r else r)
        if r:
            subs=[x for x in r if x.startswith("Category:")]
            print("  SUBCATS:",", ".join(subs))
            print("  PAGES:",", ".join(x for x in r if not x.startswith("Category:")))
