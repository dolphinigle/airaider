"""python3 export.py LAND-SEASON...: a joined and checked land into the assets, v6/land-near/<land>-<season>/: its pieces, near.json, and look/ (three views from near.json alone, with their places of the camera in look.json)"""
import sys,os,json,glob,shutil; from PIL import Image
D='/mnt/work/airaider/airaider-data/panorama-all/'; A='/mnt/work/airaider/assets/v6/land-near/'
V={'whole':(4000,-1100,.17),'left':(-1500,-1500,.35),'high':(4000,-5000,.25)}
for n in sys.argv[1:]:
    o,t=D+n+'/',A+n+'/'; J=json.load(open(o+'out/near.json')); shutil.rmtree(t,ignore_errors=True); os.makedirs(t+'look')
    need=set(); [need.update([p['f']]) for l in J['layers'] for p in l.get('pieces',[])]; [need.add(l['under']['f']) for l in J['layers'] if l.get('under')]
    gone=[f for f in need if not os.path.exists(('/mnt/work/airaider/assets/v6/'+f) if f.startswith('land/') else o+'out/'+f)]; assert not gone,gone
    for f in need|{'near.json'}:
        if not f.startswith('land/'): shutil.copy2(o+'out/'+f,t+f)
    for v in V:
        im=Image.open(o+f'look/{v}.jpg'); assert im.size==(1920,1080); im.resize((1280,720),Image.LANCZOS).save(t+f'look/{v}.webp',quality=82)
    json.dump({'what':"The land from near.json alone, without fort, weather or clouds. camera: the middle of the screen in the fort's units from the Gate's middle, y down from the ground floor; scale: points of a screen 1920 x 1080 for one of them.",'views':{v:{'camera':[x-4000,y],'scale':s} for v,(x,y,s) in V.items()}},open(t+'look/look.json','w'),indent=1)
    print(n,len(need),'files',round(sum(os.path.getsize(f) for f in glob.glob(t+'**/*.*',recursive=True))/1e6,1),'MB')
