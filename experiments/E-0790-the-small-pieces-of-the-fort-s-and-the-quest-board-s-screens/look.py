"""E-0790: Haiku looks at a drawn sheet beside its order.   look.py sheet ..."""
import base64,io,json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
def one(s):
    im=Image.open(f'raw/pics/{s}.png').convert('RGBA'); bg=Image.new('RGBA',im.size,'#7fae7f' if im.getextrema()[3][0]<255 else '#fff'); bg.alpha_composite(im); b=io.BytesIO(); bg.convert('RGB').save(b,'PNG')
    q=f"This sheet was ordered from an artist (a plain green ground is the see-through part):\n\n{open(f'prompts/{s}.txt').read()}\n\nCheck it strictly and shortly, piece by piece: is it there and as ordered, whole, level, its inside empty, its straight sides plain and even so that they can be stretched? Are all one hand, one line thickness? Any letters? Pixel sizes don't matter. Last line: what you would draw again, or NOTHING."
    m={"type":"user","message":{"role":"user","content":[{"type":"image","source":{"type":"base64","media_type":"image/png","data":base64.b64encode(b.getvalue()).decode()}},{"type":"text","text":q}]}}
    p=subprocess.run(['claude','-p','--model','claude-haiku-5-5','--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--setting-sources',''],input=json.dumps(m)+'\n',capture_output=True,text=True,cwd='/tmp',timeout=110)
    return '=== '+s+'\n'+next((json.loads(l)['result'] for l in p.stdout.splitlines() if '"type":"result"' in l),p.stderr[-400:])
with ThreadPoolExecutor(5) as x: print('\n'.join(x.map(one,sys.argv[1:])))
