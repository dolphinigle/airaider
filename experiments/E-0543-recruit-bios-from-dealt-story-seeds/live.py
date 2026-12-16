"""E-0543: answers live.mts's prompts on Haiku with the call's own schema. usage: live.py <in.json> <out.txt>"""
import json,sys,os,subprocess,re,concurrent.futures as cf
D=json.load(open(sys.argv[1]))
def run(x):
    p=subprocess.run([os.path.expanduser('~/.local/bin/claude'),'-p','--model','haiku','--system-prompt',x['system'],'--output-format','json','--tools','','--json-schema',json.dumps(x['schema']),'--no-session-persistence','--setting-sources','','--strict-mcp-config'],input=x['user'],capture_output=True,text=True,env=dict(os.environ,MAX_THINKING_TOKENS='0'),cwd='/tmp')
    j=json.loads(p.stdout); o=j.get('structured_output')
    return o or {'gist':str(j.get('result'))[:200]}
with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(run,D))
json.dump(R,open(sys.argv[2].replace('.txt','.json'),'w'),indent=1)
with open(sys.argv[2],'w') as f:
    for x,o in zip(D,R):
        r=x['req']; q=r.get('bioQuirk')
        print(f"## {x['name']}, {r['race']} {r['gender']} | {r['met'] or 'starter'} | {x['skills']}\n  best {[(k['name'],k['grade']) for k in r['skills']]} nature {r['nature']}\n  offered {[b['name'] for b in r['offer']]} -> {o.get('background')} / {o.get('trade')}\n  theme {r['theme']} | quirk {('small: ' if q['small'] else 'big: ')+'; '.join(q['like']) if q else '-'}\n  GIST {o.get('gist')}\n  BIO ({len(o.get('bio') or '')}) {o.get('bio')}\n  GREETING {o.get('greeting')}\n  LINES {o.get('lines')}\n",file=f)
