# python3 show.py <text>   prints what was read on the screens whose name holds the text: number, box, label (L = a whole list)
import json,glob,os,sys
R=os.environ.get('READ',os.path.dirname(os.path.abspath(__file__))+'/raw/read')
for p in sorted(glob.glob(R+'/*')):
    n=os.path.basename(p)[:-5].replace('~','--'); n=n.rsplit('.',1)[0].replace('screens--','')
    if any(a in n for a in sys.argv[1:]):
        d=json.load(open(p)); print('##',n)
        if isinstance(d,dict): print(d); continue
        print('; '.join(f"{i}{'L' if e.get('kind')=='list' else ''} {','.join(str(round(v)) for v in e['box'])} {e.get('label','')[:46]}" for i,e in enumerate(d)))
