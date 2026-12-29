"""The held heavy men's splash prompts with the bulge line (unit-art.md section 3, D-0838), placed right after the lower garment's name:
python3 -B body/late_line.py ID... (or --all)  writes prompts/late-<table>~<id>.txt from body/held-prompts/redo-<table>~<id>.txt"""
import re,sys,os,json
ME=os.path.dirname(os.path.abspath(__file__))
LINE=" whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape"
G=r'\b(trousers|breeches|trunks|loincloth|fundoshi|breechclout|shorts|leggings|hose|overall|drawers|towel|diving suit|one-piece|wrap)\b'
def add(t):
    m=re.search(r'He wears (.*?)\. ',t); cl=m[1]
    g=re.search(G,cl,re.I); assert g,cl
    if g[1].lower()=='wrap':  # a hip wrap counts only before any trousers; wrist/ankle/foot wraps never
        g2=re.search(r'\b(trousers|breeches|trunks|loincloth|breechclout|shorts)\b',cl,re.I)
        if g2 or re.search(r'(wrist|ankle|foot|shin|hand|head|leg|calf|forearm)\s+wraps?\b',cl[:g.end()],re.I): g=g2 or g
    new=cl[:g.end()]+LINE+cl[g.end():]
    return t.replace(cl,new,1)
if __name__=='__main__':
    L=json.load(open(ME+'/men-left-to-redraw.json')); ids=[r['id'] for r in L] if sys.argv[1:]==['--all'] else sys.argv[1:]
    for i in ids:
        k=i.replace('/','~'); t=open(f"{ME}/held-prompts/redo-{k}.txt").read(); w=add(t)
        open(f"{ME}/../prompts/late-{k}.txt",'w').write(w)
        print(i,'|',re.search(r'.{0,60}whose crotch',w)[0])
