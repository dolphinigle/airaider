"""The four drawn once more in the cast's own small figure (the designer, 1 January 2027, on "Do these four fit beside the others?": "yes those four should be redone"): adult by face and build, proportions as everybody's.
  python3 -B same.py prompt ID TRY     prompts/sheet-ID@nTRY.txt from same.json {ID: {who, neighbour, poses..}}; then ./same.sh ID TRY draws it: layout, splash, and the neighbour's sheet for the proportions
The present sheets stay raw/pics/sheet-ID.png until the designer has chosen."""
import sys,json; A=sys.argv[1:]; sys.argv=sys.argv[:1]; import sprites as S; n,t=A[1:3]; D=json.load(open(S.ME+'/same.json'))[n]; x={**S.art()[n.replace('~','/')],**{k:v for k,v in D.items() if k in S.T.F or k in('who','torn')}}; p=S.text(x)
def put(a,b):
    global p; assert p.count(a)==1,a; p=p.replace(a,b)
put('and leave its scenery out.','and leave its scenery out. Input 3 is a finished sheet of another character of the same game: take from it only the proportions of the figure (the head against the body, the short legs, the thick outline) and its height in the cell. Nothing of its person, clothes, things or poses.')
put('2.5 heads tall, expressive mature faces, broad compact torsos',D['style'])
put('In every picture the face, the size',D['end']+' In every picture the face, the size')
open(f'{S.ME}/prompts/sheet-{n}@n{t}.txt','w').write(p); print(n,t,len(p.split()),'words')
