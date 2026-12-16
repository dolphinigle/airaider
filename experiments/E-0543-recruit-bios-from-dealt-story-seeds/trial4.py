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
IDEAS='raw/ideas4.json'
def ideas(b):
    s="You write for a fantasy mercenary game that ships on Steam. Players hire strangers and read a short bio of each. The designer's own example of a bio they find interesting and easy to follow:\n\n"+EX+"\n\nWhat makes it work: it is about one person, told plainly; one thing leads to the next; and at the end you know what they want or what is odd about them, so you want them in your company."
    u=(f"Write 18 story ideas for characters who were once a {b}. Each is one or two plain sentences, 25 to 45 words: the idea of the person's story so far, which a writer will later turn into a bio. "
       "The player has not hired them yet, so each is about their life before any mercenary company: what they lived through, did, believe or want, up to now. Each must be a person a player would remember and tell a friend about. "
       "Mix them evenly: six are a story where one thing leads to another, as in the example; six are about something this person believes, does or gets wrong, and how it came to be; six are about what they are after and what they have tried so far. "
       "Some are funny, some sad, some proud, some shady, some lucky, some gentle; the sad ones are few. Tell the fact itself, plainly, as the example does; let it be interesting without a closing joke. "
       "Leave the skill open by writing [skill] where one is needed (it may be fighting, cooking, smithing, talking, anything), in about half of them. Say 'they'. No names. One idea a line, no headings, nothing else.")
    return [x.strip(' -') for x in claude('sonnet',s,u).split('\n') if len(x)>40]
SHAPES=["start with the life they had, then what changed it","start with what people say about them, then what is true","start with the odd thing about them, then where it comes from","start with what they want, then what they have done so far to get it","tell it as a long ordinary life with one thing in it that was not ordinary","tell it through one other person who mattered to them","start with what they are good at, then what they themselves think of it","tell it as a run of jobs or plans, each leading to the next","start with a decision they made, then what it led to"]
GOOD=['passable','decent','good','very good','extremely gifted']
def bio(nm):
    u,s,o=R[nm]; first=nm.split()[0]; held=u.startswith("A captive's"); head=u.split('\n')[0]
    he='he' if re.search(r'card: [^,]+, an? [^,]*\bman\b',u) else 'she'
    m=re.search(r'with what they do, ([^(]+) \(',u) or re.search(r'They (?:already know|fight with|also know) ([^(,]+) \(',u)
    skill=(m[1] if m else 'Survival').strip()
    met=re.search(r"(met at the Inn|found on a quest at [^.]+|came for the company's fame|sent by [^.]+|bought at the Captive Market|taken on a quest[^.]*)",head)[1]
    I=json.load(open(IDEAS))[bg(u)]; idea=I[H(nm+'i')%len(I)].replace('[skill]',skill); shape=SHAPES[H(nm+'sh')%len(SHAPES)]; good=GOOD[H(nm+'g')%5]
    his,him=('his','him') if he=='he' else ('her','her'); place=re.sub(r'^(found|taken) on a quest at ','',met)
    way={'met at the Inn':f"{he} is at the Inn, looking to be hired",'came for':f"{he} heard of the company and came to join it",'sent by':f"the {met[8:].removeprefix('the ')} sent {him} to the company",'bought at':f"{he} was up for sale at the Captive Market",
         'found on':f"the company came across {him} at {place}, on a quest",'taken on':f"the company took {him} prisoner at {place}, on a quest"}
    way=next(v for k,v in way.items() if met.startswith(k)); say=not met.startswith('met at') or H(nm+'w')%3==0
    b=(f"bio: {first}'s story, two to four sentences, forty to seventy words, told plainly, the way you would tell a friend about someone you know: easy to follow, one thing leading to the next. "
       f"Story idea, to make {his} own (change whatever does not fit the card): {idea} How to tell it: {shape}. "
       +(f"{he.capitalize()} is extremely gifted at {skill}, far beyond others, and the story shows it. " if good=='extremely gifted' else '')
       +(f"The story explains how it came to this: {way}. " if say else f"Right now {way}; the reader knows that already. ")
       +f"Use {first}'s first name; anyone else goes by a role.")
    u2,n=re.subn(r'^bio: .*$',lambda _:b,u,flags=re.M); assert n==1
    u2=re.sub(r'^The bio fits in two hundred eighty characters[^\n]*',lambda _:'' if held else 'The speech fits in a hundred forty characters. Examples from other characters:',u2,flags=re.M)
    u2=re.sub(r"^(Bio: A border guide|Another captive's bio).*$",lambda _:"A bio of someone else, for how plainly it tells things: "+EX,u2,flags=re.M)
    u2+="\n\nAnswer with one JSON object only, every field named above as a key, with a key \"bio\"."
    t=claude('haiku',s,u2)
    try:x=json.loads(re.search(r'\{.*\}',t,re.S)[0])['bio']
    except Exception:
        q=re.search(r'"bio":\s*"((?:[^"\\]|\\.)*)"',t); x=q[1] if q else '?? '+t[:300]
    return dict(name=nm,head=head,skill=skill,good=good,met=met,idea=idea,shape=shape,old=o['bio'],new=x,prompt=u2)
with cf.ThreadPoolExecutor(4) as ex:
    if sys.argv[1]=='ideas':
        B=sorted({bg(R[n][0]) for n in pickd}); out=dict(zip(B,ex.map(ideas,B))); json.dump(out,open(IDEAS,'w'),indent=1)
        for k in out: print('##',k); [print('  -',x) for x in out[k]]
    else:
        out=list(ex.map(bio,pickd)); json.dump(out,open(f'raw/{sys.argv[2]}.json','w'),indent=1)
        for r in out: print(f"## {r['head'][:120]}\n  [{r['good']} at {r['skill']}; {r['met']}] shape: {r['shape']}\n  idea: {r['idea']}\n  NEW ({len(r['new'])}): {r['new']}\n")
