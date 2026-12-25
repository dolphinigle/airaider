import json,re
t=lambda f: json.load(open(f))['parse']['wikitext']['*']
def clean(x):
    x=re.sub(r'<ref.*?(/>|</ref>)','',x,flags=re.S); x=re.sub(r'\{\{.*?\}\}','',x,flags=re.S); x=re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]',r'\1',x); return re.sub(r"'''?|<[^>]*>",'',x).strip(' |*')
s=t('names.json'); n=[]
for row in s.split('|-')[1:]:
    m=re.search(r'^\s*[|!]\s*(?:id=[^|]*\|)?(.*)$',row,re.M)
    if m: 
        c=clean(m[1].split('||')[0]); c=re.split(r'[(\n:]|\bsee\b',c)[0].strip()
        if 1<len(c)<40: n.append(c)
print('NAMES',len(n),'; '.join(dict.fromkeys(n)))
s=t('nat.json'); L=[]
for row in s.split('|-')[1:]:
    L+= [clean(x) for x in re.findall(r'\[\[[^\]]*\]\]',row) if ':' not in x]
print('\nNAT',len(set(L)),'; '.join(dict.fromkeys(L)))
s=t('leg.json'); L=[clean(m) for m in re.findall(r'^\*+\s*(\[\[[^\]]*\]\]|[^\[\n–-]{2,40})',s,re.M)]; print('\nLEG',len(set(L)),'; '.join(dict.fromkeys(L)))
