"""Answers ev.mts's prompts on Haiku. usage: run.py <in.json> <out.txt>"""
import json,sys,os,subprocess,concurrent.futures as cf
D=json.load(open(sys.argv[1]))
def run(x):
    p=subprocess.run([os.path.expanduser('~/.local/bin/claude'),'-p','--model','haiku','--system-prompt',x['system'],'--output-format','json','--tools','','--json-schema',json.dumps(x['schema']),'--no-session-persistence','--setting-sources','','--strict-mcp-config'],input=x['user'],capture_output=True,text=True,env=dict(os.environ,MAX_THINKING_TOKENS='0'),cwd='/tmp')
    try: return json.loads(p.stdout).get('structured_output') or {}
    except Exception as e: return {'eventLine':'ERR '+p.stdout[:100]}
with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(run,D))
with open(sys.argv[2],'w') as f:
    for x,o in zip(D,R):
        u=x['user']; i=u.find("Next week's ")
        print(f"## {x['id']}\n  ASK {u[i:].split('eventTitle:')[0].strip()}\n  CARD {o.get('eventTitle')} | {o.get('eventLine')}\n  STORY {o.get('story')}\n",file=f)
