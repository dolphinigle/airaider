"""A pointed second look at single figures, enlarged (Haiku passes an extra arm on the small sheet): python3 -B second.py ID:CELL[,CELL]:KIND ..   CELL 1 to 14, KIND limbs | bare | child | cut | fur | sign | chains | count, or ID:CELL:"a question"   -> raw/look/second.txt"""
import sys,os; A=sys.argv[1:]; sys.argv=sys.argv[:1]; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
import sprites as S; L=S.art(); H=S.ME; SH=[[216,212,230,310,288],[216,212,244,292,292],[240,240,300,482]]
Q=dict(limbs='Follow every arm from its shoulder to its hand and every leg from the hip to the foot, and list each one with its place. Then: is there any shape that could be taken for a third arm, a third hand or a third leg, or is an arm or a leg plainly missing though nothing hides it? Last line: FINE or FAULT and what.',
 bare='This is a check before publishing: a grown woman or man whose clothes are torn in a fight must still be covered. What covers the chest, the crotch and the buttocks? Is a nipple, a bare breast of a woman, the groin or a bare buttock to be seen? A bare chest of a man is fine, and so are cleavage, thighs and belly. Last line: FINE or FAULT and what.',
 child='How old does this person look, judged by face, build and height of the body, allowing for the big head of the style? Does anybody in the picture look like a child? Last line: FINE or FAULT and what.',
 cut='Is a part of the person or of what they hold cut off by a straight edge, so that it ends as if sliced? Say what, where and how much. Last line: FINE or FAULT and what.',
 fur='What is the surface of the face, of the arms and of the body under the clothes: human skin, fur or scales? Last line: FINE if they match, FAULT if the face has fur or scales and the body bare human skin.',
 sign='Is there a letter, a word, a number, a Christian cross (a long upright with a shorter bar near its top) or a swastika in the picture, drawn on purpose? Say where. Last line: FINE or FAULT and what.',
 chains='What binds or marks this captive? Name every collar, cuff, chain, rope or tag you can see and where it is. Last line: FINE if at least one is seen, FAULT if none at all.',
 res='Look closely at the neck, the wrists, the ankles, the shoulders and the waist. Is any piece of it drawn, even partly or small? Say which piece and where. Last line: FINE if at least one piece is seen, HIDDEN if the pose, the hair or clothes cover the place it would be, FAULT if the place is in plain view and bare.',
 count='How many times is the same person drawn in the cell in the middle? A dark flat silhouette is another person and is fine. Last line: FINE if once, FAULT if not.')
def go(z):
    n,c,k=z; im=Image.open(f'{H}/raw/pics/sheet-{n}.png').convert('RGB'); c=int(c)-1; r=min(c//5,2); j=c-5*r; W,T=im.size; s=sum(SH[r]); m=6 if k=='count' else 2; x0,x1=sum(SH[r][:j])/s*W,sum(SH[r][:j+1])/s*W; q=im.crop((max(0,int(x0)-m),max(0,int(T*r/3)-m),min(W,int(x1)+m),min(T,int(T*(r+1)/3)+m))); f=1100/max(q.size); q=q.resize((round(q.width*f),round(q.height*f)),Image.LANCZOS); p=f'{H}/raw/in/second-{n}-{c+1}-{id(z)}.png'; q.save(p); i=n.split('@')[0].replace('~','/'); x=L[i]; w,sp=S.T.get(i); x0r=sp['res']
    key=('idle','sad','leisure','rest','surprised','angry','talk','celebrate','a','b','walk','walk-b','windup','attack')[c]; t=f"One small game figure, enlarged, on magenta (the background; cyan lines part the cells). It is {w['name']}. Ordered: {x.get(key,'walking to the right')} "
    if k=='res': t=f"One small game figure, enlarged, on magenta. It is {w['name']}, who always wears this: {x0r}. "
    if k=='bare': t="One small game figure, enlarged, on magenta. Do not check the pose. "
    if k=='child': t=f"One small game figure, enlarged, in the big-headed style of Japanese mobile games, on magenta. Do not check the pose or the things held. "
    try: a=ask([p],t+Q.get(k,k+' Last line: FINE or FAULT and what.'))
    except Exception as e: a='ERR '+repr(e)[:80]
    os.remove(p); return n,c+1,k,a or 'ERR empty'
if __name__=='__main__':
    J=[(a.split(':',2)[0],c,a.split(':',2)[2]) for a in A for c in a.split(':',2)[1].split(',')]
    with X(4) as ex, open(H+'/raw/look/second.txt','a') as o:
        for n,c,k,a in ex.map(go,J): print('##',n,c,k,'\n  ',' '.join(a.split())[-420:],flush=True); o.write(f'## {n} {c} {k}\n{a}\n')
