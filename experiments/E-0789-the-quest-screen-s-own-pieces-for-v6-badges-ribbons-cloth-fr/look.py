"""E-0789: Haiku looks at each sheet on green"""
import base64,json,subprocess,re,sys
from concurrent.futures import ThreadPoolExecutor
def one(s):
    ask=open(f'prompts/{s}.txt').read(); ask=ask[ask.index('\n\n')+2:ask.index('\n\nEvery piece')]
    q=f"This sheet was ordered from an artist (shown on plain green, which is the see-through part):\n\n{ask}\n\nCheck it strictly and shortly, piece by piece by number: is it there and as ordered, whole, level, its plain places really plain and even; do pieces of one sheet look like one family; any letter, number or sign; anything ugly, blurred or broken. Last line: what you would have drawn again, or 'nothing'."
    m={"type":"user","message":{"role":"user","content":[{"type":"image","source":{"type":"base64","media_type":"image/jpeg","data":base64.b64encode(open(f'raw/look-{s}.jpg','rb').read()).decode()}},{"type":"text","text":q}]}}
    p=subprocess.run(['claude','-p','--model','claude-haiku-5-5','--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--setting-sources','','--strict-mcp-config','--no-session-persistence'],input=json.dumps(m),capture_output=True,text=True,cwd='/tmp',timeout=100)
    return '=== '+s+'\n'+next((json.loads(l)['result'] for l in p.stdout.splitlines() if '"type":"result"' in l),p.stderr[-500:])
with ThreadPoolExecutor(5) as x: print('\n'.join(x.map(one,sys.argv[1:] or ['ribbons','rounds','frames','moments','heat'])))
