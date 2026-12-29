import re,glob,collections,statistics as st
T=[open(f,encoding='utf-8-sig',errors='ignore').read() for f in glob.glob('/tmp/claude-1000/s/986768924743/scratchpad/fe/dl/x/m/**/*.txt',recursive=True)]
E={'通常':'normal','笑':'smile','怒':'angry','苦':'pained','照':'blush','汗':'sweat','キメ':'cool','驚':'surprised','怯':'scared','焼':'x','幸':'joy','真剣':'serious'}
turns=voiced=0; use=collections.defaultdict(collections.Counter); emo=collections.defaultdict(lambda:collections.defaultdict(collections.Counter)); txt=collections.defaultdict(list); wl=[]; two=0; pages=0; em=collections.Counter(); kinds=collections.Counter()
for t in T:
    for x in re.findall(r'SE_VOICE_([A-Z_]+?)_?([A-Z]*)_?\d*\|',t): pass
    for m in re.finditer(r'MID_[^:\n]*: (.*)',t):
        cur={}
        for part in re.split(r'(?=\$Ws)',m[1]):
            w=re.match(r'\$Ws([^|]*)\|',part)
            if not w: continue
            who=w[1]; e=re.search(r'\$E([^|]*)\|',part)
            if e: cur[who]=e[1].split(',')[0]
            text=re.sub(r'\$[A-Za-z]+(?:[^|$\n]*\|)*?','',part)
            clean=re.sub(r'\$(?:W[a-z]|E|S[a-z]{2}|w|N[a-z]|t|G|F[a-z]|c|R|a|b|l|n)[^|$]*(?:\|\d*)?\|?','',part.split('$k')[0]); clean=clean.replace('\\n',' ').split('|')[-1].strip()
            vs=re.findall(r'\$Sv[pj e]*(?:SE_VOICE_)([A-Z_0-9]+)',part)
            if not clean and not vs: continue
            turns+=1; pages+=part.count('$k'); 
            if vs:
                voiced+=1; two+=len(vs)>1
                for v in vs[:1]:
                    q=re.match(r'(.+?)_EVT_(\d+)$',v)
                    if q: use[q[1]][int(q[2])]+=1; ee=cur.get(who,'通常'); emo[q[1]][int(q[2])][ee]+=1; em[ee]+=1; txt[q[1],int(q[2])].append(clean)
print('speaker turns',turns,'voiced',voiced,round(voiced/turns,3),'with two clips',two,'boxes',pages)
C={k:v for k,v in use.items() if sum(v.values())>=300}; n=[len(v) for v in C.values()]
print(len(C),'characters; clips each: median',st.median(n),min(n),max(n)); print(sorted((len(v),k) for k,v in C.items()))
print('faces',{E.get(k,k):round(v/sum(em.values()),3) for k,v in em.most_common(9)})
top=[sum(x for _,x in v.most_common(10))/sum(v.values()) for v in C.values()]; print('share of the 10 most used',round(st.median(top),2))
pur=[max(emo[k][i].values())/sum(emo[k][i].values()) for k in C for i in C[k] if C[k][i]>=10]; print('a clip goes with one face: median',round(st.median(pur),2))
import sys
for who in ('SERENA','LISSA','LIZ','CHROM','RONKUU','TIAMO'):
    if who in C:
        print('\n##',who)
        for i,c in sorted(C[who].items()): print(i,c,'/'.join(f'{E.get(a,a)}{b}' for a,b in emo[who][i].most_common(3)),'|',' ~ '.join(s[:42] for s in dict.fromkeys(txt[who,i]))[:260])
print('\n@@@')
# what the line does, by simple words, over all characters' clips: does a clip keep to one job?
R=[('question',r'\?\s*$'),('laugh',r'(?i)\b(ha ha|hee hee|heh|hah|teehee|tee hee|hehe)'),('hesitate',r'^(\.\.\.|Um|Er|Uh|W-|I-|Hmm|Hm)'),('exclaim',r'!\s*$'),('sigh',r'(?i)\*sigh\*|alas|sorry'),('thanks',r'(?i)thank'),('agree',r'(?i)^(yes|yeah|right|of course|sure|very well|okay|all right|indeed|understood)'),('refuse',r'(?i)^(no\b|never|stop|don.t)')]
tot=collections.Counter(); n=0; first=collections.Counter()
for k,L in txt.items():
    for s in L:
        n+=1
        for a,r in R:
            if re.search(r,s): tot[a]+=1
        w=re.match(r"[\W]*([A-Za-z'\-]+(?: [a-z']+)?)",s); 
        if w: first[w[1].lower()]+=1
print({a:round(b/n,3) for a,b in tot.items()}); print(first.most_common(70))
other=collections.Counter(re.sub(r'_?\d+$','',re.sub(r'^(PLAYER_)?[A-Z]+?_','',v)) for t in T for v in re.findall(r'SE_VOICE_([A-Z_0-9]+)\|',t)); print(other.most_common(25))
