"""The women's body by its name alone (the designer, 29 December 2026: "for women etc if you just say plump without epxlainaing too much what does it show"): python3 -B nameonly.py -> prompts/name-*.txt, body/nameonly.json"""
import json,os,re,subprocess,sys
P={'westerner-woman/thrall-cooking-1':'plump','easterner-woman/thrall-tailoring-3':'plump','orc-woman/thrall-animal-handling-3':'plump','catkin-woman/crafting-1':'plump'}; P.update(json.load(open('raw/name-others.json')))
json.dump(P,open('body/nameonly.json','w'),indent=1); json.dump(list(P),open('raw/name-ids.json','w')); print(subprocess.run([sys.executable,'-B','body_prompt.py','raw/name-ids.json','name-'],capture_output=True,text=True).stdout)
src=open('body_prompt.py').read(); ME_=os.path.abspath('.'); i=src.index('def words()'); exec(src[i:src.index('BODY=words()')]); W=words()[True]
for i,b in P.items():
    f=f"prompts/name-{i.replace('/','~')}.txt"; t=open(f).read(); n='a mature woman' if b=='mature' else f'a {b} build'
    if b=='mature': t,c=re.subn(r'a mature woman of fifty, the mature lady archetype.*?(?=\. She is a grown adult|, all (?:under|covered))',n,t)
    else: c=t.count(W[b]); t=t.replace(W[b],n)
    assert c==1,(i,b,c); open(f,'w').write(t); m=t.index(n); print(b,'|',i,'|',t[max(0,m-90):m+60].replace('\n',' '))
