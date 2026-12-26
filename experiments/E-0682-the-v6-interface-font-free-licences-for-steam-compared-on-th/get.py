import urllib.request,urllib.parse,json,os,concurrent.futures as cf
F='merriweather cinzel domine cormorantinfant sourceserif4'.split()
R='https://raw.githubusercontent.com/google/fonts/main/'
def g(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=60) as r:return r.read()
    except Exception as e:return None
def one(f):
    for lic in('ofl','apache','ufl'):
        m=g(f'{R}{lic}/{f}/METADATA.pb')
        if m:break
    else:return f,'none'
    d='gf/'+f;os.makedirs(d,exist_ok=True);open(d+'/METADATA.pb','wb').write(m)
    L=g(f'{R}{lic}/{f}/'+('OFL.txt' if lic=='ofl' else 'LICENSE.txt'));open(d+'/LICENSE.txt','wb').write(L or b'')
    import re;fs=re.findall(r'filename: "([^"]+)"',m.decode());
    for x in fs:
        if 'Italic' in x:continue
        b=g(f'{R}{lic}/{f}/'+urllib.parse.quote(x));b and open(d+'/'+x,'wb').write(b)
    return f,lic,fs
with cf.ThreadPoolExecutor(8) as ex:
    for r in ex.map(one,F):print(*r)
