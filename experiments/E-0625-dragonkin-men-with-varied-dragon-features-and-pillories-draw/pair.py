"""E-0625: Haiku compares two pictures of the same man (old | new, order swapped in half the reads): pair.py QUESTION OLD NEW ; six reads"""
import sys,io,json,base64,os,shutil,subprocess,tempfile,re
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
q,a,b=sys.argv[1:]
def col(f):
    i=Image.open(f).convert('RGBA'); g=Image.new('RGBA',i.size,'white'); i=Image.alpha_composite(g,i).convert('RGB'); w,h=i.size; return i.crop((int(w*.765),0,w,h//2))
def go(n):
    x,y=(col(a),col(b)) if n%2==0 else (col(b),col(a)); y=y.resize(x.size); c=Image.new('RGB',(x.width*2+30,x.height),'black'); c.paste(x,(0,0)); c.paste(y,(x.width+30,0)); s=1500/max(c.size); c=c.resize((round(c.width*s),round(c.height*s))); o=io.BytesIO(); c.save(o,'PNG')
    m=[dict(type='image',source=dict(type='base64',media_type='image/png',data=base64.b64encode(o.getvalue()).decode())),dict(type='text',text='Look, then answer.')]; env={k:v for k,v in os.environ.items() if k!='ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p=subprocess.run([shutil.which('claude'),'-p','--model','haiku','--effort','medium','--system-prompt',f'Two paintings of a scaled dragon man, left and right, each with two faces one above the other. {q} Reply with ONE JSON object: {{"answer": "left" | "right" | "same", "why": under 15 words}}.','--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--no-session-persistence','--setting-sources','','--strict-mcp-config','--disable-slash-commands'],input=json.dumps(dict(type='user',message=dict(role='user',content=m)))+'\n',capture_output=True,text=True,timeout=120,env=env,cwd=tempfile.gettempdir())
    r=[json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r=json.loads(re.search(r'\{.*\}',[z for z in r if z.get('type')=='result'][-1]['result'],re.S).group(0)); w=r['answer']; return ('same' if w=='same' else 'OLD' if (w=='left')==(n%2==0) else 'NEW')+': '+r['why']
with TP(3) as e: print('\n'.join(e.map(go,range(6))))
