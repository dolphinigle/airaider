# what is left of the Codex limit: asks codex's own app-server (no model call)
import subprocess,json,sys,time,threading
def left():
    p=subprocess.Popen(['codex','app-server'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
    t=threading.Timer(25,p.kill); t.start()
    def s(o): p.stdin.write(json.dumps(o)+'\n'); p.stdin.flush()
    s({'id':1,'method':'initialize','params':{'clientInfo':{'name':'limit-check','version':'1'}}})
    try:
        for l in p.stdout:
            try: d=json.loads(l)
            except ValueError: continue
            if d.get('id')==1: s({'method':'initialized'}); s({'id':2,'method':'account/rateLimits/read','params':None})
            if d.get('id')==2: return d
    finally: t.cancel(); p.kill()
if __name__=='__main__': print(json.dumps(left())[:1500])
