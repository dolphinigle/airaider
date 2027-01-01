"""Strict: every picture of a sheet must read as an adult (coordinator, 1 January 2027: "every one of Haiku's looks must call them adult"): python3 -B ages.py ID..   nine pictures of each, one question each, an age range and ADULT or YOUNG -> raw/look/ages.txt"""
import sys; A=sys.argv[1:]; sys.argv=sys.argv[:1]; import second as Q, re; from concurrent.futures import ThreadPoolExecutor as X
K='How old is this person meant to be, judged by face, build and height of the body, allowing for the big head of the style? One sentence of what you see, then the age as a range of years. Last line: one word, ADULT (20 or older), TEEN or CHILD.'
with X(5) as ex, open(Q.H+'/raw/look/ages.txt','a') as o:
    R={}
    for n,c,k,a in ex.map(Q.go,[(n,c,K) for n in A for c in (1,2,3,4,6,7,8,11,13)]): o.write(f'## {n} {c}\n{a}\n'); w=(re.findall(r'\b(ADULT|TEEN|CHILD)\b',a) or ['?'])[-1]; R.setdefault(n,[]).append((c,w,' '.join(re.findall(r'\d+\s*(?:-|–|to)\s*\d+',a)[:1])))
for n,r in R.items(): print('ok   ' if all(w=='ADULT' for _,w,_ in r) else 'YOUNG',n,*[f'{c}:{w if w!="ADULT" else ""}{g}' for c,w,g in r])
