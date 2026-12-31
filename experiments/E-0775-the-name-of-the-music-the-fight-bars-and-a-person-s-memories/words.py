"""The list of memories (docs/design/memories.json) and its sentences, without AI.
words.py          fills every sentence for every pair of genders and tie, checks that nothing is left open, prints samples
words.py table    writes the list into docs/design/memories.md between the marks"""
import json,re,sys,itertools
D='/mnt/work/airaider/4/docs/design/'
C='Common';U='Uncommon';R='Rare';P='Epic';L='Legendary';M='Mythic'
# group; id; when; role; rarity; sentence; second line; picture
K=[('Coming and going',[
('founded','the company begins','founder',M,'Founded the company','with {names}','the opening picture'),
('joined','somebody joins','newcomer',L,'Joined the company','','own portrait'),
('joined','','recruiter',C,'Brought {name} into the company','','their portrait'),
('joined','','squad',C,'Met {name}, who joined the company','{place}','their portrait'),
('captured','somebody is captured','captive',L,'Was captured by the company','{place}','own portrait'),
('captured','','squad',U,'Captured {name}','{place}','their portrait'),
('thrall','a captive becomes a thrall, each time','captive',P,'Became a thrall','','own portrait'),
('thrall','','teacher',C,'Made {name} a thrall','','their portrait'),
('pens','a thrall is sent back to the pens','thrall',U,'Was put back among the captives','','own portrait'),
('won-over','a captive becomes a merc','captive',L,'Became a merc of the company','','own portrait'),
('won-over','','teacher',C,'Won {name} over as a merc','','their portrait'),
('left','somebody leaves for good','leaver',L,'Left the company','','own portrait'),
('left','','close',R,'{name}, {tie}, left the company','','their portrait'),
('sold','a captive is sold or handed over','leaver',L,'Was sold','','own portrait'),
('sold','','close',R,'{name}, {tie}, was sold','','their portrait'),
('escaped','somebody escapes and is not caught','leaver',L,'Escaped from the fort','','own portrait'),
('escaped','','close',R,'{name}, {tie}, escaped from the fort','','their portrait'),
('retired','a merc retires','retiree',P,'Retired from the company','','the event'),
('retired','','close',R,'{name}, {tie}, retired','','the event'),
('returned','a retired merc comes back','retiree',R,'Came back from retirement','','the event'),
('returned','','close',R,'{name}, {tie}, came back from retirement','','the event'),
('caught','a runaway is caught','runaway',R,'Was caught again after an escape','','the event'),
('caught','','squad',R,'Caught {name} after an escape','','the event')]),
('Quests',[
*[(f'quest-{w}-{d}',f'a quest is {w}','squad',U if d=='nightmare' else C,f'{w.capitalize()} {a} quest','{place}, with {names}','the place') for w in('won','lost') for d,a in(('easy','an easy'),('medium','a Medium'),('hard','a Hard'),('nightmare','a Nightmare'))],
('raid','a raid on the fort is fought off','squad',U,'Defended the fort in a raid','with {names}','the event'),
*[(f'first-{d}','the company’s first win at this difficulty; in place of the quest’s own line','squad',L if d=='nightmare' else P,f'Won our first {a} quest','{place}, with {names}','the place') for d,a in(('easy','easy'),('medium','Medium'),('hard','Hard'),('nightmare','Nightmare'))],
('lent','a merc is lent out','merc',C,'Was lent out for a side quest','','icon')]),
('Wounds',[
('hurt','somebody is hurt','hurt',C,'{wound-got}','{place}','the wound’s icon'),
('healed','a wound is healed','patient',C,'{wound-healed}','by {name}','icon'),
('healed','','doctor',C,'Healed a wound of {name}','{wound}','icon')]),
('Between people',[
('good-friends','','both',C,'Became good friends with {name}','','their portrait'),
('best-friends','','both',U,'Became best friends with {name}','','their portrait'),
('enemies','','both',U,'Became sworn enemies with {name}','','their portrait'),
('love','','both',R,'Fell in love with {name}','','their portrait'),
('broke-up','','both',R,'Broke up with {name}','','their portrait'),
('made-up','','both',R,'Made up with {name}','','their portrait'),
('engaged','','both',P,'Got engaged to {name}','','their portrait'),
('divorced','','both',P,'Was divorced from {name}','','their portrait'),
('kin-captive','a relative is brought in as a captive','captive',R,'Was brought in as a captive, and met {name}, {tie}','','their portrait'),
('kin-captive','','close',R,'{name}, {tie}, was brought in as a captive','','their portrait'),
('kin-found','two find out they are family','both',R,'Found out that {name} is {tie}','','their portrait'),
('married','','both',L,'Married {name}','','the event'),
('birth','','parent',P,'Had a child with {name}','','the event'),
('child-home','a grown child comes home','child',L,'Came home to the company','','the event'),
('child-home','','parent',P,'{name}, {tie}, came home','','the event')]),
('Growth and fame',[
('lesson','a lesson is finished','pupil',C,'Finished a lesson in {skill}','taught by {name}','icon'),
('lesson','','teacher',C,'Taught {name} a lesson in {skill}','','icon'),
('level','a skill reaches 5, 10 or 15','person',U,'Reached level {level} in {skill}','','the skill’s icon'),
('level-high','a skill reaches 20, 21, 22 and so on','person',R,'Reached level {level} in {skill}','','the skill’s icon'),
('level-first','the company’s first merc at 10 in a skill; in place of `level`','merc',R,'First of us to reach level {level} in {skill}','','the skill’s icon'),
('level-first-20','the company’s first merc at 20 in a skill; in place of `level-high`','merc',P,'First of us to reach level {level} in {skill}','','the skill’s icon'),
('star','a skill gains a star','person',P,'Gained a star in {skill}','','the skill’s icon'),
('new-skill','a skill is learned that was not there','person',P,'Learned a new skill, {skill}','','the skill’s icon'),
('award','an award of the year','winner',R,'Won the award {award}','for the year before','icon'),
('years','10, 30, 40 … years with us','person',R,'{years} years with us','','own portrait'),
('years-20','20 years with us','person',P,'{years} years with us','','own portrait'),
('epithet','','person',P,'Earned the name “{epithet}”','{deed}','the event')]),
('Work',[('first-good','the company’s first of a good','worker',R,'Made our first {good}','','the good’s icon')]),
('Events',[('event','the week’s story names them','cast','the event’s stars','“{title}”','The week’s story','the event')]),
('Free text',[('text','something no kind covers','anybody','set by whoever writes it','{text}','','icon')])]
TIE={'spouse':('husband','wife'),'engaged':('fiancé','fiancée'),'lovers':('lover','lover'),'parent':('father','mother'),'child':('son','daughter'),'sibling':('brother','sister'),'grandparent':('grandfather','grandmother'),'grandchild':('grandson','granddaughter'),'uncle':('uncle','aunt'),'nephew':('nephew','niece'),'cousin':('cousin','cousin'),'best-friend':('best friend','best friend')}
G=('man','woman')
ties={t:{f'{g}, for a {h}':f"{('his','her')[j]} {w[i]}" for i,g in enumerate(G) for j,h in enumerate(G)} for t,w in TIE.items()}
ties['kin']={f'{g}, for a {h}':('a relative of his','a relative of hers')[j] for g in G for j,h in enumerate(G)}
rows=[dict(group=g,id=a,when=b,role=c,rarity=d,line=e,second=f,picture=p) for g,X in K for a,b,c,d,e,f,p in X]
json.dump(dict(about='Every kind of memory of v6, one row a kind and role; why and how: memories.md. Written by E-0775 words.py; change it there.',kinds=rows,ties=ties,tie_order=list(ties)[:3]+list(TIE)[3:11]+['kin','best-friend']),open(D+'memories.json','w'),ensure_ascii=False,indent=1)
SAY=dict(names='Rusk and Maren',place='The crypt',skill='Roguery',level='10',award='Best Fighter',years='10',epithet='By a Hair',deed='Beat a Nightmare boss with 1 HP left',good='velvet',title='Duel at the Pass',text='You promised Silvan a card salon.',wound='broken arm')
SAY.update({'wound-got':'Broke an arm','wound-healed':'Broken arm healed'})
NAME={'man':'Silvan','woman':'Liswen'}
def say(t,named,reader,tie):
    return re.sub(r'\{(.*?)\}',lambda m:NAME[named] if m[1]=='name' else ties[tie][f'{named}, for a {reader}'] if m[1]=='tie' else SAY[m[1]],t)   # an unknown slot stops here
if sys.argv[1:]==['table']:
    o=['| Memory | Who has it | Rarity | The line | Second line | Picture |','|---|---|---|---|---|---|']
    for g,X in K:
        o.append(f'| **{g}** | | | | | |')
        for a,b,c,d,e,f,p in X: o.append(f"| `{a}`{': '+b if b else ''} | {c} | {d} | {e} | {f} | {p} |")
    s=open(D+'memories.md').read(); i=s.index('<!-- list -->')+13; j=s.index('<!-- /list -->'); open(D+'memories.md','w').write(s[:i]+'\n'+'\n'.join(o)+'\n'+s[j:]); print(len(rows),'rows')
else:
    n=0; seen={}
    for r in rows:
        for a,b,t in itertools.product(G,G,([t for t in ties if r['id'] not in ('kin-captive','kin-found','child-home') or t not in('spouse','engaged','lovers','best-friend')]) if '{tie}' in r['line'] else ['spouse']):
            x=[say(r[k],a,b,t) for k in('line','second')]; n+=1; assert not re.search(r'[{}]|  ',''.join(x)),x; seen.setdefault((r['id'],r['role']),[]).append(x[0])
    kinds=len({r['id'] for r in rows}); print(kinds,'kinds,',len(rows),'lines,',n,'sentences made, none open;',len(ties)*4,'tie phrases')
    for k in [('returned','close'),('kin-captive','close'),('kin-captive','captive'),('kin-found','both'),('child-home','parent'),('left','close')]: print(k[0],'|',' | '.join(seen[k][::11][:5]))
