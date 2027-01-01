"""python3 reword.py LAND-SEASON...: new prompts from words.py for pieces already cut; near pieces (f, m) drawn with the old words go to raw/old and are drawn again, in the Forest the close layer too (point 4439: everything in its true size)"""
import sys,os,glob,json,words as w
D='/mnt/work/airaider/airaider-data/panorama-all/'
for n in sys.argv[1:]:
    l,s=n.split('-'); o=D+n+'/'; J=json.load(open(o+'pieces.json')); k=0; os.makedirs(o+'raw/old',exist_ok=True)
    for p in {p['id'] if p['kind']!='w' else f"w-{p['sheet']}":p for p in J}.values():
        i=p['id']; t=p['kind']; f=o+f'prompts/{i}.txt'
        if not os.path.exists(f): continue
        q=open(f).read(); new=w.meadow(l,s) if t=='m' else w.front(l,s) if t=='f' else w.whole(l,s) if t=='w' else w.big(l,s) if t[0]=='b' else w.far(l,s,{'a':'far','d':'middle','c':'close','g':'ground'}[t])
        if w.NOPATH in q: new+=w.NOPATH
        open(f,'w').write(new)
        if t in 'fm' or (l=='forest' and t=='c'):
            for g in glob.glob(o+f'raw/pics/{i}.*'): os.replace(g,o+'raw/old/'+os.path.basename(g)); k+=1
    if k: [os.path.exists(o+x) and os.remove(o+x) for x in('drawn','joined','looked')]
    print(n,k,'to draw again')
