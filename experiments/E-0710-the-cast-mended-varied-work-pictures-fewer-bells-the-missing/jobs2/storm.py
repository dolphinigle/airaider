"""One skill, one fresh reader: which standard medieval, RPG and eastern jobs of this skill does nobody have? ROUND n: python3 -B jobs2/storm.py <round> <skill>; earlier finds in raw/storm/*/ and propose.txt count as known. -> raw/storm/<round>/<skill>.json"""
import os,sys,json,re,glob; H=os.path.dirname(os.path.abspath(__file__)); N,S=sys.argv[1:3]; sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); os.environ['ROUND']='more2'; sys.argv=['x']
out=f'raw/storm/{N}/{S}.json'; os.makedirs(os.path.dirname(out),exist_ok=True)
if os.path.exists(out): sys.exit()
P0=os.getcwd()
import cast as K
os.chdir(P0)
ask=(K.T.P if hasattr(K,'T') else K.P).ask
D=json.load(open('raw/skills.json')); me=[x[1] for x in D[S]['merc']]; th=[x[1] for x in D[S]['thrall']]
known=[l.split('|')[1] for l in open(H+'/propose.txt') if l.strip()]+[x['job'] for f in glob.glob('raw/storm/*/*.json') if f'/{N}/' not in f for x in json.load(open(f)) if x.get('skill')==S]
web=open(H+'/web.txt').read() if os.path.exists(H+'/web.txt') else ''
extra=f'\n\nTrades and classes found in books and games, as a reminder (most belong to other skills):\n{web}' if web else ''
msg=f"""A medieval-fantasy game has a cast of hired adventurers. Each one has a best skill. This is everybody whose best skill is "{S.replace('-',' ')}".
Hired adventurers: {', '.join(me) or 'none'}.
Captive workers: {', '.join(th) or 'none'}.
Already planned as new: {', '.join(known) or 'none'}.{extra}

Which jobs of this skill are MISSING? Think of all of these in turn: the standard trades of a medieval village, town, castle, monastery, port, mine, camp and road; the classes and town characters of fantasy role-playing games; the trades and warriors of Japan, China, Korea, India, Arabia, Persia, Africa, the Aztec and Norse worlds; the well-known figures of fantasy stories and anime.
Name a job only if
- nobody above does it, under any title (read the list again for each one);
- it is a real job or a classic figure that a player knows or understands at once, not a small variant of one above;
- its best skill would truly be "{S.replace('-',' ')}";
- a grown adult does it. No riders on animals, nobody of a church, no bell, no beggar, nothing sexual, no modern machine.
Give them all, the most standard ones first; a missing standard trade counts as much as a cool one. If nothing is missing, answer [].
JSON array on one line: [{{"job":"title of 1 to 4 words","see":"what you would see, under 15 words","from":"medieval|rpg|east|story","weight":"standard|classic|rare"}}]"""
if int(N)>2: msg+='\n\nSeveral readers searched before you; what they found stands under "Already planned as new". Name only what is truly still missing: a trade a historian would expect, or a class or character a player would look for. No creature or race (a job is what somebody does), no variant with another weapon or element, no maker of one small object. [] is a good answer.'
r=ask('You know medieval trades, world history and role-playing games very well, and you read lists carefully.',msg,effort='medium',writes=False)[0]
L=json.loads(re.search(r'\[.*\]',r,re.S).group()); [x.update(skill=S) for x in L]; json.dump(L,open(out,'w'),ensure_ascii=False); print(S,len(L),flush=True)
