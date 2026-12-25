import base64,io,json,os,shutil,subprocess,sys,tempfile
from PIL import Image
def ask(ims,q,w=1568,t=100):
    c=[]
    for f in ims:
        im=(Image.open(f) if isinstance(f,str) else f).convert('RGB'); im.thumbnail((w,w),Image.LANCZOS); b=io.BytesIO(); im.save(b,'JPEG',quality=92); c.append(dict(type='image',source=dict(type='base64',media_type='image/jpeg',data=base64.b64encode(b.getvalue()).decode())))
    env={k:v for k,v in os.environ.items() if k!='ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p=subprocess.run([shutil.which('claude'),'-p','--model','haiku','--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--no-session-persistence','--setting-sources','','--strict-mcp-config'],input=json.dumps(dict(type='user',message=dict(role='user',content=c+[dict(type='text',text=q)])))+'\n',capture_output=True,text=True,timeout=t,env=env,cwd=tempfile.gettempdir())
    return [json.loads(l) for l in p.stdout.splitlines() if '"type":"result"' in l][-1]['result']
if __name__=='__main__': print(ask(sys.argv[2:],sys.argv[1]))
