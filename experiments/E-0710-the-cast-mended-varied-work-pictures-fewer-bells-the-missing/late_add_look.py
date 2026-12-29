"""Haiku on the nine added splashes: every fault that made them be drawn again, and the usual rules -> raw/look/add-<id>.txt"""
import json,os,sys; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); from hk import ask; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
def go(i):
    n=i.replace('/','~'); f=f'raw/pics/{n}.png'
    if not os.path.exists(f): return n,'NO IMAGE'
    im=Image.open(f).convert('RGB'); o=f'raw/in/al-{n}.png'; im.crop((0,0,int(im.width*.745),im.height)).save(o); p=open(f'prompts/{n}.txt').read(); s=p[p.index('Dynamic action shot'):].split('\n')[0] if 'Dynamic action shot' in p else p.split('\n')[1][-420:]
    v=ask([f,o],'Picture 1: a game sheet, a painted scene and a column of four portraits on magenta. Picture 2: the painted scene alone. It should show: '+s+' Short lines. 1: count the main man\'s arms, hands, legs; any extra, missing or joined wrongly? 2: list EVERY other person in the scene, near and far, and for each: plainly a grown adult, or could it be a child or teenager? 3: every animal: grown or young (kid, calf, piglet, lamb)? 4: any Christian cross (also a red cross on cloth, armour or a banner), church, church tower, bell, blood, letters, or anybody riding? 5: are there four portraits of the same man on flat magenta, whole? 6: is the body heavy and big as a strong, solid man, not obese? 7: does the scene show what it should? Last line: OK, or WRONG and the plain fault.'); os.remove(o); open(f'raw/look/add-{n}.txt','w').write(v); return n,v
if __name__=='__main__':
    with X(5) as e:
        for n,v in e.map(go,sys.argv[1:] or json.load(open('body/late-add.json'))): print('##',n,'\n'+v,flush=True)
