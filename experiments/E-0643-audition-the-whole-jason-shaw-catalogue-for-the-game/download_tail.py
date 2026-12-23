"""Finish the catalogue from the end of the list with 3 connections, beside download.py. usage: download_tail.py cat.json out_dir"""
import json,sys,os,subprocess,urllib.parse
from concurrent.futures import ThreadPoolExecutor
L=json.load(open(sys.argv[1])); out=sys.argv[2]
def get(e):
    p=os.path.join(out,e['file'].replace('/','_'))
    if os.path.exists(p) or os.path.exists(p+'.part'): return
    u=urllib.parse.quote('https://audionautix.com/Music/'+e['href'].split('/')[-1],safe=":/%'()")
    r=subprocess.run(['curl','-sSfL','-m','120','--retry','2','-A','Mozilla/5.0','-o',p+'.tail',u],capture_output=True,text=True)
    if r.returncode==0: os.rename(p+'.tail',p)
    else: print('BAD',e['file'],r.stderr.strip())
with ThreadPoolExecutor(3) as x: list(x.map(get,reversed(L)))
print('files',len([f for f in os.listdir(out) if f.lower().endswith('.mp3')]))
