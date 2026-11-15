import json, re, sys, collections
R='/home/irvan/airaider/'
E=R+'experiments/E-0293-voice-sets-251-archetype-and-gender-sets-on-openai-realtime-/'
A=json.load(open(R+'v5/src/engine/data/archetypes.json'))['archetypes']
def slug(n): return re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-')
want={}
for a in A:
    for g in (['man','woman'] if a['gender']=='any' else [a['gender']]):
        want[f"{slug(a['name'])}--{g}"]=(a['name'],g)
MEN={'ash','echo','cedar','verse','ballad','alloy'}; WOM={'coral','marin','sage','shimmer','alloy','ballad'}
STY={'cockney','southern','scottish','australian','russian','uk','posh-uk','slow','very-fast','raspy','smoker'}
ACC={'cockney':'cockney','southern':'southern','scottish':'scottish','australian':'australian','russian':'russian','uk':'british|english|uk','posh-uk':'posh|received pronunciation|upper-class british|aristocratic british'}
BAN=r'\b(kid|kids|kiddo|child|children|teen|teenage|loli|little girl|little boy|schoolgirl|schoolboy|underage|young girl|young boy|daddy\'s girl|hoarse|scream|screaming|irish|new york|french|italian|german|booming|reedy|bright|whisper|whispering|quiet|quietly)\b'
ORD=r'\b(stay|careful|keep up|behind me|follow|formation|move|lead|watch out|stick close|stay close|hurry|let me lead|on me|eyes open|heads up|be careful|go go)\b'
probs=collections.defaultdict(list); seen=set(); voices=collections.Counter()
for f,g in [('sets-men.json','man'),('sets-women.json','woman')]:
    for s in json.load(open(E+f)):
        i=s['id']; P=probs[i]
        if i in seen: P.append('dup id')
        seen.add(i)
        if i not in want: P.append('id not an archetype pair')
        elif want[i][1]!=g: P.append('wrong file gender')
        v=s.get('voice'); voices[(g,v)]+=1
        if v not in (MEN if g=='man' else WOM): P.append(f'voice {v} for {g}')
        d=s.get('direction','')
        if 'adult' not in d.lower(): P.append('no adult in direction')
        for k in ('job','quest','thanks'):
            L=s.get(k,[])
            if len(L)!=2: P.append(f'{k} has {len(L)}')
            for t in L:
                n=len(re.findall(r"[A-Za-z0-9']+",t))
                if not 1<=n<=3: P.append(f'{k} {n} words: {t!r}')
                if k=='quest' and re.search(ORD,t,re.I): P.append(f'order? quest {t!r}')
                if k=='job' and re.search(ORD,t,re.I): P.append(f'order? job {t!r}')
        so=s.get('sounds',{})
        if list(so)!=['base','happy','angry','surprised','hurt','attack']: P.append(f'sounds keys {list(so)}')
        for k,t in so.items():
            if len(re.findall(r"[A-Za-z']+",t))>3: P.append(f'sound {k} long {t!r}')
        c=s.get('cues',[])
        if len(c)!=12: P.append(f'{len(c)} cues')
        st=s.get('style',[])
        for t in st:
            if t not in STY: P.append(f'style {t}')
            if t in ('raspy','smoker') and g=='woman': P.append(f'{t} on woman')
            if t in ACC and not re.search(ACC[t],d,re.I): P.append(f'accent {t} not in direction')
            if t=='slow' and not re.search(r'slow',d,re.I): P.append('slow not in direction')
            if t=='very-fast' and not re.search(r'fast|auctioneer|rapid',d,re.I): P.append('very-fast not in direction')
            if t in('raspy','smoker') and not re.search(t if t=='raspy' else 'smok',d,re.I): P.append(f'{t} not in direction')
        if sum(t in ACC for t in st)>1: P.append(f'two accents {st}')
        if 'slow' in st and 'very-fast' in st: P.append('slow and fast')
        blob=' '.join([d]+c+s.get('job',[])+s.get('quest',[])+s.get('thanks',[]))
        for m in set(re.findall(BAN,blob,re.I)): P.append(f'banned word {m!r}')
        # accent words in direction without the tag
        for t,rx in ACC.items():
            if t not in st and re.search(rx,d,re.I) and not (t=='uk' and 'posh-uk' in st): P.append(f'direction says {t} but no tag')
missing=sorted(set(want)-seen)
print('sets',len(seen),'wanted',len(want),'missing',missing)
print('voices',dict(voices))
n=0
for i,P in probs.items():
    if P: n+=1; print(i,'|',' ; '.join(P))
print('sets with notes',n)
