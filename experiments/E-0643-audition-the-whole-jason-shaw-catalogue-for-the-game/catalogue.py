import re,html,glob,json,sys
d=sys.argv[1]; T={}
for f in sorted(glob.glob(d+'/g_*.html'))+[d+'/p_new_stuff.php.html']:
    s=open(f,errors='replace').read()
    for b in re.split(r'<!-- song -->|(?=<div class="single-song">)',s):
        t=re.search(r'<h3>(.*?)</h3>',b,re.S); m=re.search(r'href="([^"]+\.mp3)"',b,re.I)
        if not(t and m):continue
        def fld(n):
            x=re.search(n+r':</td>\s*<td>(.*?)</td>',b,re.S)
            return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',x[1]))).strip() if x else ''
        url=html.unescape(m[1]).split('/')[-1]
        e=T.setdefault(url.lower(),{'file':url,'href':m[1],'title':re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',t[1]))).strip(),'genre':fld('Genre'),'tempo':fld('Tempo'),'mood':fld('Mood'),'pages':[]})
        e['pages'].append(re.sub(r'.*/._|\.html|\.php','',f))
L=sorted(T.values(),key=lambda e:e['title'].lower()); json.dump(L,open(sys.argv[2],'w'),indent=0)
print(len(L))
for e in L: print(e['title'],'|',e['genre'],'|',e['tempo'],'|',e['mood'],'|',e['file'])
