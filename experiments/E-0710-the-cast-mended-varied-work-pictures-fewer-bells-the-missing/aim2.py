"""No target beside a shooter (the designer: "theres no space bewteen them and the dummy so probably have to repose"). ROUND=aim python3 -B aim2.py read | write | again
read -> aim/read/*.json (who has a shot, throw or blast and the thing it is meant for in one small picture); write -> aim/work/*.json; again -> fresh reading of the new lines, aim/again.json"""
from work_all import *
KEY={k[1]:k for k in A}; H=json.load(open(ROOT+'/raw/hold.json')); W20=json.load(open(ROOT+'/raw/watch20.json')); [os.makedirs(f'{ME}/{d}',exist_ok=True) for d in('read','work')]
RULE='''THE PICTURE IS NARROW: hardly wider than the person with both arms out. A shot, a throw or a blast of magic needs distance, so in such a picture the target would stand at the end of the weapon, and it looks silly. '''
def lines():
    D={}
    for f in sorted(glob.glob(ME+'/work/*.json')):
        for x in J(f): D[x['id']]=x
    return D
def par(f,B,n=5):
    def safe(b):
        try: f(b)
        except BaseException as e: print('FAILED',b[0],repr(e)[:200],flush=True)
    with cf.ThreadPoolExecutor(n) as ex: list(ex.map(safe,B))
def judge(ids,get,name):
    msg=RULE+'''Below are work pictures, two key frames each (a / b). Name every one where something is shot, thrown, slung, blown or blasted AT a thing or person that is also seen in the picture, or where the person aims a ranged weapon or a spell at such a thing. Not meant: a blow or stab with something held in the hand; pulling arrows out of a target; the person working on something with their hands; magic poured on or held right over a thing on purpose (lighting a candle, warming a kettle, mending, blessing); something shot straight up or out of the picture with nothing there to hit; juggling, catching.\n\n'''+'\n'.join(json.dumps({'id':i,'a':get(i)[0],'b':get(i)[1]},ensure_ascii=False) for i in ids)+'\n\nReply with one JSON object a line, {"id"}, only for those you name; NONE if there are none.'
    def go():
        t=P.ask('You check the pictures of a game before they are painted.',msg,effort='low',writes=False)[0]; q=[json.loads(l) for l in t.split('\n') if l.strip().startswith('{')]; assert q or 'NONE' in t,t[:150]; return [x['id'] for x in q if x['id'] in set(ids)]
    return P.tries(go,name)
ID='''drawing the bow with no arrow, slowly, a cup of water balanced on the drawing arm
bracing a foot in the bow and bending it to hook the string on
shooting straight up and looking up after it, hand over the eyes
loading: ramrod up, ramrod down the barrel; a crossbow cranked with a foot in the stirrup
a coin or a feather balanced on the barrel, held dead still, then it drops
taking the weapon apart blindfolded and clicking it together
the kick of a gun fired out of the picture, a smoke ring, a hat flying off
juggling knives, axes or grenades; spinning a knife on one finger; catching a returning axe behind the back
feathering an arrow, sighting along it for straightness, sharpening its head on a stone
pulling a tight bunch of arrows out of a straw target with a foot against it
quick draw: hand over the holster, weapon out and up
drawing a bow while standing on one leg or on a barrel; hanging by the knees from a bar while drawing
swinging a loaded sling in wide circles, then letting the cords fall open
strength: push-ups with a quiver on the back, a thrall sitting on the drawing arm, a weight hung from the bow arm
a thrall holds up a wind sock or fans them as they aim out of the picture
magic held, shaped, split, swallowed, worn, danced with, bounced from hand to hand, sent up as sparks'''.split('\n')
def write(z):
    t,i,ids=z; f=f'{ME}/work/{t}-{i:02}.json'
    if os.path.exists(f): return
    L=ID[:]; random.Random(t+str(i)).shuffle(L); msg=f'{RULE}These people had one: "now" is the picture that did not work. Give each a new one that is their own craft or work and needs no distance: "where" is "out" for all, or "station" ({BUILD[t][0]}: {BUILD[t][1]}) for one in four. Nothing they aim at is in the picture. If they shoot or throw, it goes up or out of the picture, and we see the person: the stance, the kick, the skill, the trouble. In at most one in five of the batch is a shot fired at all; the others handle the weapon, train the body, care for the gear, or do a trick with it. Keep the charm, the humour and the temper that the old picture had.\n\nTHIS BATCH: {len(ids)} people.'+TELL+'\n\n'+'\n'.join(row(KEY[k],1).replace('"work picture now"','"now"') for k in ids)+'\n\nIDEAS:\n'+'\n'.join('- '+x for x in L[:10])+'\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", "where", "work", "a", "b", "other"}.'
    json.dump(ask(BRIEF,msg,set(ids),f'{t} {i}'),open(f,'w'),indent=0,ensure_ascii=False)
def found(): return sorted({i for f in glob.glob(ME+'/read/*.json') for i in J(f)})
if ARG[0]=='read':
    L=sorted(set(H)|set(W20)); random.Random(1).shuffle(L); B=[(n,L[n::max(1,len(L)//110)]) for n in range(max(1,len(L)//110))]; print(len(L),len(B),flush=True)
    def go(b):
        f=f'{ME}/read/{b[0]:02}.json'
        if not os.path.exists(f): json.dump(judge(b[1],lambda i:(A[KEY[i]]['a'],A[KEY[i]]['b']),f'read {b[0]}'),open(f,'w'))
    par(go,B); F=found(); print('END found',len(F),collections.Counter(trade(KEY[i]) for i in F))
if ARG[0]=='write':
    G=collections.defaultdict(list); [G[trade(KEY[i]) if trade(KEY[i]) in BUILD else 'overseer'].append(i) for i in found()]; B=[]
    for t,L in G.items(): random.Random(3).shuffle(L); n=max(1,round(len(L)/28)); B+=[(t,i,L[i::n]) for i in range(n)]
    print(len(B),flush=True); par(write,B); D=lines(); print('END',len(D),'of',len(found()))
if ARG[0]=='again':
    D=lines(); L=sorted(D); B=[L[n::max(1,len(L)//90)] for n in range(max(1,len(L)//90))]; o=[]; par(lambda b:o.extend(judge(b,lambda i:(D[i]['a'],D[i]['b']),f'again {len(b)}')),B); json.dump(o,open(ME+'/again.json','w')); print('END still',len(o)); [print(i,D[i]['a'],'/',D[i]['b']) for i in o[:25]]
if ARG[0]=='old':   # sheets already drawn: shooters, mages, priests -> aim/old.json
    S=set(H)|set(W20); L=sorted(k[1] for k in A if k[1] not in S and (os.path.exists(f"{ROOT}/raw/pics/sheet-{k[1].replace('/','~')}.png") or drawn(k)) and (trade(k) in('overseer','marksman','mage','priest') or re.search('bow|firearm|throwing|ranged',k[1]))); B=[L[n::max(1,len(L)//110)] for n in range(max(1,len(L)//110))]; o=[]; print(len(L),flush=True); par(lambda b:o.extend(judge(b,lambda i:(A[KEY[i]]['a'],A[KEY[i]]['b']),f'old {len(b)}')),B); json.dump(sorted(o),open(ME+'/old.json','w')); print('END old',len(o),collections.Counter(trade(KEY[i]) for i in o)); [print(i,A[KEY[i]]['a'],'/',A[KEY[i]]['b']) for i in sorted(o)[:60]]
if ARG[0]=='rest':   # whoever is named (read, old, again) and has no new line yet
    AG=set(J(ME+'/again.json')) if os.path.exists(ME+'/again.json') else set(); D=lines(); L=[i for i in sorted(set(found())|set(J(ME+'/old.json'))|AG) if i not in D or i in AG]; G=collections.defaultdict(list); [G[trade(KEY[i]) if trade(KEY[i]) in BUILD else 'overseer'].append(i) for i in L]; n0=len(glob.glob(ME+'/work/z*')); par(lambda z:write(z),[(f'{t}',50+n0+k,L2) for k,(t,L2) in enumerate(G.items())])
    for f in glob.glob(ME+'/work/*-[5-9][0-9].json'): os.rename(f,os.path.join(os.path.dirname(f),'z'+os.path.basename(f)))
    print('END rest',len(L),len(lines()))
