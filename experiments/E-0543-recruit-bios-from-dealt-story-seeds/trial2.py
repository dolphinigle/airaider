"""E-0543: bios from dealt story seeds. Real recruit prompts from the designer's log, the bio lines swapped, the whole card call on Haiku.
usage: trial.py <arm: seeds|seeds-sample> <n>"""
import json,re,sys,os,hashlib,subprocess,concurrent.futures as cf
arm,n=sys.argv[1],int(sys.argv[2])
TURN=["bandits burned the village","a duel that should have been lost","a ship that went down","a master who took the credit","a winter nobody else survived","a wedding that was called off","a job that went wrong","a lord who refused to pay","a monster killed the rest of the group","a false accusation","a bet won against the wrong person","a siege that lasted too long","a secret found by accident","a rich family cast them out","a rescue nobody had asked for","an order they refused","a fire they started","a festival contest they entered as a joke","a brother who went missing","a prison break","a plague that closed the town","a treasure map that was real","a friend who sold them out","a beast that would not leave them alone"]
TALENT=["found out in a single desperate moment","picked up a dead person's tools and was better with them","taught in secret by someone who was not allowed to","practised alone for years and told nobody","beat the person who was teaching them","learned it from an enemy","had it since childhood and it scared people","learned it to impress someone","learned it in a cell","got it by copying others from a distance","was the worst at it until one night","learned it because nobody else was left to do it"]
NOW=["is still looking for the one responsible","sends most of the pay to someone and will not say who","is wanted in one town and a hero in the next","has never lost since, and is getting bored","has sworn not to do it again, and has broken that twice","keeps a list, with three names left","tells a different version each time","wants to be famous enough that one person hears of it","owes a life to someone who has not asked for it yet","carries a letter that is still sealed","has a rival who turns up everywhere","plans to buy the old home back"]
SAMPLE=["Maren cut wood in a village nobody bothered to name, until bandits came for it. She picked up a dead raider's greatsword, and by dawn eleven of them were lying in the snow. The village is gone, but she kept the sword.",
"Odrick was the worst cook in the king's army and proud of it. Then a poisoned supper killed every officer above him, and he led the retreat himself, forty miles with a ladle in his belt. They gave him a medal. They also never found out who made the supper.",
"Ysolde was to marry a duke, and spent the engagement learning swordplay from his bodyguard. On the wedding day she challenged the groom, won, and rode off on his horse. The duke's family still sends riders after it.",
"For nine years Tobben picked locks for a guild that swore he was family. When he was caught, not one of them came. He opened the cell himself, then every safe the guild owned, and has three names left on his list."]
pick=lambda k,xs:xs[int(hashlib.md5(k.encode()).hexdigest(),16)%len(xs)]
R={}
for l in open('/home/irvan/airaider/1/v5/saves/ai-calls.jsonl'):
    try:d=json.loads(l)
    except: continue
    if d.get('kind')!='recruit' or d.get('status')!='ok' or d['at']<'2026-12-11': continue
    u=d['prompt']['user']
    if not u.startswith("A character's card"): continue
    try:o=json.loads(d['raw'])
    except: continue
    R[re.search(r"card: ([^,]+),",u)[1]]=(u,d['prompt']['system'],o)
names=list(R)[-n:]
def run(nm):
    u,s,o=R[nm]; first=nm.split()[0]
    m=re.search(r'with what they do, ([^(]+) \(',u); skill=m[1] if m else 'one of their skills above'
    he='he' if re.search(r'card: [^,]+, an? [^,]*\bman\b',u) else 'she'
    third=int(hashlib.md5((nm+'q').encode()).hexdigest(),16)%3==0
    seeds=f"{pick(nm+'t',TURN)}; how {he} came to be good at {skill}: {pick(nm+'s',TALENT)}"+(f"; since then {he} {pick(nm+'n',NOW)}" if third else '')
    bio=(f"bio: how {first} ({he}) went from the former trade to being remarkable at {skill}, told like the start of a legend, in two to four plain sentences, forty to sixty words. "
         f"One story, each thing causing the next, with one vivid moment in it. The idea to build on, retold in your own words and changed freely to fit the trade: {seeds}. "
         f"End on what happened, before {he} ever met the company. Use the name {first}; anyone else goes by a role.")
    u2=re.sub(r'^bio: .*$',lambda _:bio,u,flags=re.M)
    u2=re.sub(r'The bio fits in two hundred eighty characters, the speech in a hundred forty\. Examples from other characters:','The speech fits in a hundred forty characters. Examples from other characters:',u2)
    u2=re.sub(r'^Bio: A border guide.*\n',lambda _:(f"Bio, for its shape only: {pick(nm+'x',SAMPLE)}\n" if arm=='seeds-sample' else ''),u2,flags=re.M)
    assert bio in u2 and 'border guide' not in u2
    u2+="\n\nAnswer with one JSON object only, its keys in this order: background, archetypes, persona, voice, speech, speechExamples, bio, quarters, quartersUse, greeting, lines (and work, battle first when asked for)."
    env=dict(os.environ,MAX_THINKING_TOKENS='0')
    p=subprocess.run([os.path.expanduser('~/.local/bin/claude'),'-p','--model','haiku','--system-prompt',s,'--output-format','json','--tools',''],input=u2,capture_output=True,text=True,env=env,cwd='/tmp')
    t=json.loads(p.stdout)['result']
    try:b=json.loads(re.search(r'\{.*\}',t,re.S)[0])['bio']
    except Exception as e:b='?? '+t[:300]
    return dict(name=nm,head=u.split('\n')[0],traits=u.split('\n')[1],skill=skill,seeds=seeds,old=o['bio'],new=b,prompt=u2)
with cf.ThreadPoolExecutor(4) as ex: out=list(ex.map(run,names))
json.dump(out,open(f'raw/{arm}.json','w'),indent=1)
for r in out: print(f"## {r['head'][20:110]}\n  seeds: {r['seeds']}\n  OLD: {r['old']}\n  NEW ({len(r['new'])}): {r['new']}\n")
