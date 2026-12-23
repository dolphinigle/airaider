import json,base64,subprocess,os,tempfile,shutil,sys,io
from PIL import Image
def ask(files,q):
    c=[]
    for f in files:
        b=io.BytesIO(); m=Image.open(f).convert('RGB'); m.thumbnail((1420,1900)); m.save(b,'JPEG',quality=88); c+=[dict(type='text',text=os.path.basename(f)),dict(type='image',source=dict(type='base64',media_type='image/jpeg',data=base64.b64encode(b.getvalue()).decode()))]
    c.append(dict(type='text',text=q)); env={k:v for k,v in os.environ.items() if k!='ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p=subprocess.run([shutil.which('claude'),'-p','--model','haiku','--effort','low','--system-prompt','You describe pictures exactly as drawn.','--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--no-session-persistence','--setting-sources','','--strict-mcp-config','--disable-slash-commands'],input=json.dumps(dict(type='user',message=dict(role='user',content=c)))+'\n',capture_output=True,text=True,timeout=110,env=env,cwd=tempfile.gettempdir())
    return [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')][-1].get('result')
if __name__=='__main__': print(ask(sys.argv[2:],open(sys.argv[1]).read()))
