"""E-0543: the same idea on the other texts: real logged prompts, a dealt theme added. usage: other.py"""
import json,re,os,subprocess,hashlib,concurrent.futures as cf
TH=json.load(open('themes.json')); H=lambda k:int(hashlib.md5(k.encode()).hexdigest(),16); P=lambda k,xs:xs[H(k)%len(xs)]
D={}
for l in open('/home/irvan/airaider/1/v5/saves/ai-calls.jsonl'):
    try:d=json.loads(l);o=json.loads(d['raw'])
    except: continue
    if d['at']>'2026-12-12' and d['kind'] in('moment','report','relic'): D.setdefault(d['kind'],[]).append((d['prompt'],o))
ATT=['blames someone for it','brags about it','worries what comes next','finds it funny','is jealous','asks for something because of it','makes a small plan','does not believe it','is secretly pleased','compares it to the old days','changes the subject to food or weather','gives advice nobody asked for']
def call(s,u):
    p=subprocess.run([os.path.expanduser('~/.local/bin/claude'),'-p','--model','haiku','--system-prompt',s,'--output-format','json','--tools',''],input=u+"\n\nAnswer with one JSON object only.",capture_output=True,text=True,env=dict(os.environ,MAX_THINKING_TOKENS='0'),cwd='/tmp')
    return json.loads(p.stdout)['result']
J=[]
for i,(p,o) in enumerate([x for x in D['moment'] if not re.search('slave|punish|pet |lick',x[0]['user'])][-8:]):
    k=f'm{i}'; th=f"{P(k+'w',TH['what'])}; {P(k+'e',TH['end'])}"
    J.append(('moment',th,o.get('line'),p['system'],re.sub(r"An example from another company[^\n]*",f"What it was about, a loose theme, in your own words: {th}. Something particular happened between them: say what.",p['user'])))
for i,(p,o) in enumerate([x for x in D['report'] if x[1].get('story')][-8:]):
    k=f's{i}'; th=f"{P(k+'w',TH['what'])}; {P(k+'o',TH['who'])}"
    u=p['user']; m=re.search(r'\n[^\n]*\nstory: [^\n]*',u)
    J.append(('story',th,o['story'],p['system'],m[0].strip()+f" It is built around this loose theme, in your own words: {th}.\nGive only the key \"story\"."))
for i,(p,o) in enumerate(D['report'][-6:]):
    u=p['user']; ats=[]
    def f(m): a=P(f'r{i}{m[1]}',ATT); ats.append(a); return f"{m[0]} The speaker {a}."
    u=re.sub(r'^(n\d+): .*$',f,u,flags=re.M); u=re.split(r'\n\n[A-Z][^\n]*\nstory:',u)[0]
    J.append(('report',' | '.join(ats),' / '.join(v['text'] for x,v in o.items() if re.match(r'n\d',x) and isinstance(v,dict)),p['system'],u+'\nKeys n1, n2 and so on, each {"text","face"}.'))
for i,(p,o) in enumerate(D['relic'][-8:]):
    k=f'l{i}'; th=f"{P(k+'w',TH['what'])}; {P(k+'o',TH['who'])}"
    J.append(('relic',th,f"{o.get('name')}: {o.get('line')}",p['system'],p['user']+f"\n\nIn place of what line asks above: line tells who owned this thing or what happened with it, one or two plain sentences, twelve to thirty words, around this loose theme, in your own words: {th}. Nothing about what it helps with or its powers."))
with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(lambda j:call(j[3],j[4]),J))
for j,r in zip(J,R):
    m=re.search(r'\{.*\}',r,re.S)
    try:o=json.loads(m[0]); n=o.get('line') if j[0] in('moment','relic') else o.get('story') if j[0]=='story' else ' / '.join(v['text'] for k,v in o.items() if isinstance(v,dict) and 'text' in v)
    except Exception: n='?? '+r[:200]
    print(f'[{j[0]}] {j[1]}\n   OLD {j[2]}\n   NEW {n}')
