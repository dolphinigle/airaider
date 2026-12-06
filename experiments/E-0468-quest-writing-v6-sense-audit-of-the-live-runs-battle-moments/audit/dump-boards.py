# the board calls (quest cards) of the designer's live game, prompt line per card and the card the model wrote
import json,sys,re
src=sys.argv[2] if len(sys.argv)>2 else '/home/irvan/airaider/1/v5/saves/ai-calls.jsonl'
rows=[j for j in (json.loads(l) for l in open(src)) if j.get('kind')=='quest' and j.get('status')=='ok' and (len(sys.argv)>2 or j.get('model')=='gpt-6-luna')]
for j in rows[-int(sys.argv[1]):]:
    try: out=json.loads(j.get('raw') or '{}')
    except Exception: continue
    lines={m.group(1):m.group(2) for m in re.finditer(r'^(q\d+): (.*)$', j['prompt']['user'], re.M)}
    for k,v in out.items():
        print('=====',j['at'],k); print('IN:',lines.get(k,'')); print('OUT:',json.dumps(v,ensure_ascii=False))
