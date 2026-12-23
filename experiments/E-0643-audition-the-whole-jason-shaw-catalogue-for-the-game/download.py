import json,sys,os,time,subprocess,urllib.parse
L=json.load(open(sys.argv[1])); out=sys.argv[2]; bad=[]
for e in L:
    p=os.path.join(out,e['file'].replace('/','_'))
    if os.path.exists(p) and os.path.getsize(p)>10000: continue
    h=e['href']
    if h.startswith('http'): u=h.replace('http://','https://')
    else: u='https://audionautix.com/Music/'+h.split('/')[-1]
    u=urllib.parse.quote(u,safe=":/%'()#").replace('#','%23')
    r=subprocess.run(['curl','-sSfL','-m','180','--retry','2','-A','Mozilla/5.0','-o',p+'.part',u],capture_output=True,text=True)
    if r.returncode==0: os.rename(p+'.part',p)
    else: bad.append((e['file'],u,r.stderr.strip())); print('BAD',bad[-1],flush=True)
    time.sleep(.3)
print('done',len(L)-len(bad),'bad',len(bad))
