"""E-0543 round 3: a whole story idea (written ahead by Sonnet, per background) + a dealt way of telling + how they were met + how good they are.
usage: trial3.py ideas | trial3.py bios <tag>"""
import json,re,sys,os,hashlib,subprocess,concurrent.futures as cf
EX="A woodcutter who discovered his prodigious talent for greatswords when, one unfortunate day, bandits came over his village and decimated it. After burying the villagers, he set out to start his own mercenary company, armed with a giant greatsword he found in the village smith's basement. He is extremely gifted with it, but he thinks that's a normal thing."
H=lambda k:int(hashlib.md5(k.encode()).hexdigest(),16)
def claude(model,system,user):
    p=subprocess.run([os.path.expanduser('~/.local/bin/claude'),'-p','--model',model,'--system-prompt',system,'--output-format','json','--tools',''],input=user,capture_output=True,text=True,env=dict(os.environ,MAX_THINKING_TOKENS='0'),cwd='/tmp')
    return json.loads(p.stdout)['result']
R={}
for l in open('/home/irvan/airaider/1/v5/saves/ai-calls.jsonl'):
    try:d=json.loads(l)
    except: continue
    if d.get('kind')!='recruit' or d.get('status')!='ok' or d['at']<'2026-12-11': continue
    u=d['prompt']['user']; m=re.search(r"card: ([^,]+), an? (.+?), (?:once|now)",u)
    try:o=json.loads(d['raw'])
    except: continue
    if m: R[m[1]]=(u,d['prompt']['system'],o)
KINDS=[('met at the Inn',5),('found on a quest',2),("came for the company's fame",2),('sent by',1),('bought at the Captive Market',2),('taken on a quest',1)]
pickd=[]
for k,n in KINDS:
    c=[x for x in R if k in R[x][0].split('\n')[0] and x not in pickd]; c=sorted(c,key=H); pickd+=(c[n:2*n] if len(c)>=2*n else c[-n:])
bg=lambda u:re.search(r'once an? ([^,.]+)',u)[1]
IDEAS='raw/ideas5.json'; PARTS=json.load(open('themes4.json')); TRADES=json.load(open('/home/irvan/airaider/4/v5/src/engine/data/pools/trades.json')); TR={k.lower():v for k,v in TRADES.items()}
def ideas(b):
    s="You write for a fantasy mercenary game. Players hire strangers and read a short bio of each. Every bio starts from a concept: one plain line that sums the person up. The designer's own two concepts, to match in plainness:\n- A prodigy who discovered their talent after an unfortunate incident\n- A noble who got duped into buying land that doesn't exist, and is now jobless"
    u=(f"Write 40 concepts for characters who were once a {b}. Each is one plain line of 8 to 20 words that says what happened to them or what they are like, as you would sum up a person to a friend. "
       "Everyday words, said directly: the situation itself is what is interesting, never the phrasing. It is about their life up to now, before any mercenary company. "
       "All 40 are different situations, from ordinary to unusual, good luck and bad, honest people and crooks, smart and foolish ones. Say 'they' or 'their'. No names. One a line, starting with 'A' or 'An', no headings, nothing else.")
    return [x.strip(' -') for x in claude('sonnet',s,u).split('\n') if len(x)>25]
QK=['something {he} wrongly believes about {his} own talent','something {he} wrongly expects other people to be able to do','something ordinary {he} refuses to do, and the odd reason','something {he} does for other people that nobody asked for','something {he} is proud of that nobody else finds impressive','something harmless {he} is sure is dangerous','something {he} always gets wrong about other people','a rule {he} lives by that nobody else follows','something {he} likes that others find strange']
SHAPES=["how it happened","how it happened, and what they did after","what they are like because of it","what they are like because of it, and what they want now","what they have been doing since","what they want now, and why","how it happened, and what they think about it themselves","what they did before, and what changed","one thing they did that shows it"]
GOOD=['passable','decent','good','very good','extremely gifted']
def bio(nm):
    SEED=sys.argv[3] if len(sys.argv)>3 else ''
    u,s,o=R[nm]; first=nm.split()[0]; held=u.startswith("A captive's"); head=u.split('\n')[0]
    he='he' if re.search(r'card: [^,]+, an? [^,]*\bman\b',u) else 'she'
    m=re.search(r'with what they do, ([^(]+) \(',u) or re.search(r'They (?:already know|fight with|also know) ([^(,]+) \(',u)
    skill=(m[1] if m else 'Survival').strip()
    met=re.search(r"(met at the Inn|found on a quest at [^.]+|came for the company's fame|sent by [^.]+|bought at the Captive Market|taken on a quest[^.]*)",head)[1]
    I=json.load(open(IDEAS)); good=GOOD[H(nm+'g')%5]; shape=''
    tr=[x.strip() for x in re.search(r'Traits: ([^\n]*)\.',u)[1].split(',')]; tr=[x for x in tr if x not in ('Bear','Tall','Short','Hunk','Bara','Slender','Chubby','none')]
    sk=re.findall(r'([A-Z][A-Za-z ]+) \(',' '.join(re.findall(r'^They (?:already|fight|also)[^\n]*',u,re.M))); sk=[re.sub(r'^They (already know|fight with|also know) ','',x) for x in sk]
    tr.sort(key=lambda x:H(nm+SEED+x)); sk.sort(key=lambda x:H(nm+SEED+x)); skill=sk[0] if sk else skill
    th={k:PARTS[k][H(nm+SEED+k)%len(PARTS[k])] for k in PARTS}
    trade=TR[bg(u)][H(nm+SEED+'t')%len(TR[bg(u)])].lower()
    idea=f"{th['what']}; {th['who']}; {th['end']}"; own='; '.join([f'a {trade}',*[x.lower() for x in tr[:2]],skill]); allc=[x.rstrip('.') for k in I if k!=bg(u) for x in I[k]]; eg=[allc[H(nm+SEED+str(i))%len(allc)] for i in (1,2)]
    his,him=('his','him') if he=='he' else ('her','her'); place=re.sub(r'^(found|taken) on a quest at ','',met)
    habit=H(nm+SEED+'hb')%2==0
    way={'met at the Inn':f"met at the Inn",'came for':f"{he} joined because {he} had heard of the company",'sent by':f"sent by the {met[8:].removeprefix('the ')}",'bought at':f"bought at the Captive Market",
         'found on':f"met at {place}, on a quest",'taken on':f"taken prisoner at {place}, on a quest"}
    way=next(v for k,v in way.items() if met.startswith(k))
    role='a thrall of the company now' if held else 'a mercenary of the company now'
    b=(f"gist: one plain line of ten to twenty-two words that sums up {first}'s story, as you would sum up a person to a friend: one particular thing that happened, easy to picture, that could only happen to someone with this trade, these traits and these skills. "
       f"Build it from who {he} is ({own}) around this loose theme, in your own words: {idea}. Two gists of other people, for how plain and particular they are: \"{eg[0]}\"; \"{eg[1]}\".\n"
       f"bio: that same story told in full, as a game wiki would write it: two to four short sentences, thirty to sixty words, everyday words, only facts, each following from the one before, and what it left {him} like. "
       +(f"{he.capitalize()} is extremely gifted at {skill}. " if good=='extremely gifted' else '')
       +(f"The story left {him} with one quirk, told once as a plain fact at the end: {QK[H(nm+SEED+'qk')%len(QK)].format(he=he,him=him,his=his)}. " if habit else '')
       +f"{he.capitalize()} is {role} ({way}); say how {he} joined only where it is part of the story. Anyone else goes by a role.")
    u2,n=re.subn(r'^bio: .*$',lambda _:b,u,flags=re.M); u2=re.sub(r'^background: .*$',lambda _:f'background: {trade}.',u2,flags=re.M); u2=re.sub(r' How they (were met|came to the company): [^\n]*','',u2); assert n==1
    u2=re.sub(r'^The bio fits in two hundred eighty characters[^\n]*',lambda _:'' if held else 'The speech fits in a hundred forty characters. Examples from other characters:',u2,flags=re.M)
    u2=re.sub(r"^(Bio: A border guide|Another captive's bio).*$",lambda _:"A bio of someone else, for how plainly it tells things: "+EX,u2,flags=re.M)
    u2+="\n\nAnswer with one JSON object only, every field named above as a key, with the keys \"gist\" then \"bio\"."
    t=claude('haiku',s,u2)
    try:j=json.loads(re.search(r'\{.*\}',t,re.S)[0]); x=f"GIST {j['gist']}\n       BIO {j['bio']}"
    except Exception:
        q=re.search(r'"bio":\s*"((?:[^"\\]|\\.)*)"',t); x=q[1] if q else '?? '+t[:300]
    return dict(name=nm,head=head,skill=skill,good=good,met=met,idea=idea,shape=own+(' +HABIT' if habit else ''),old=o['bio'],new=x,prompt=u2)
with cf.ThreadPoolExecutor(4) as ex:
    if sys.argv[1]=='ideas':
        B=sorted({bg(R[n][0]) for n in pickd}); out=dict(zip(B,ex.map(ideas,B))); json.dump(out,open(IDEAS,'w'),indent=1)
        for k in out: print('##',k); [print('  -',x) for x in out[k]]
    else:
        out=list(ex.map(bio,pickd)); json.dump(out,open(f'raw/{sys.argv[2]}.json','w'),indent=1)
        for r in out: print(f"## {r['head'][:120]}\n  [{r['good']} at {r['skill']}; {r['met']}; {r['shape']}]\n  PARTS: {r['idea']}\n  NEW ({len(r['new'])}): {r['new']}\n")
