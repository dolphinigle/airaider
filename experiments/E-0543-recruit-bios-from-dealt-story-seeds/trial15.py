"""E-0543 round 13: real engine rolls (real.mts): the top skills only, every trait, four backgrounds offered by the skills, the AI picks one and writes the trade.
usage: trial13.py <tag> <seed>"""
import json,re,sys,os,hashlib,subprocess,concurrent.futures as cf
exec(open('new-backgrounds.py').read().split("new={")[0])   # old: today's backgrounds and their skills
old.pop('Artisan')
NEW={'Craftsman':['Crafting','Smithing','Tailoring'],'Tailor':['Tailoring','Negotiation','Artistry'],'Engineer':['Crafting','Smithing','Mining','Alchemy'],'Wanderer':['Survival','Nature','Athletics','Lore'],'Jailer':['Intimidation','Leadership','Doctor'],'Artist':['Artistry','Crafting'],'Scientist':['Alchemy','Lore','Doctor'],'Official':['Leadership','Negotiation','Lore'],
 'Nomad':['Animal Handling','Survival','Ranged'],'Hermit':['Nature','Spirit','Alchemy'],'Healer':['Doctor','Nature','Spirit'],'Mystic':['Spirit','Magic','Lore'],'Spy':['Roguery','Negotiation','Intimidation'],'Treasure Hunter':['Mining','Roguery','Survival'],'Rebel':['Leadership','Ranged','Intimidation'],'Steward':['Cooking','Leadership','Tailoring'],'Circus Performer':['Animal Handling','Artistry','Athletics'],'Champion':['Athletics','Melee','Ranged']}
BG={**old,**NEW}
T=json.load(open('/home/irvan/airaider/4/v5/src/engine/data/pools/trades.json')); T.pop('Artisan')
T.update({'Craftsman':['carpenter','potter','cooper','toy maker','glassblower','saddler','clock maker','basket weaver'],'Tailor':['dressmaker','hat maker','court tailor','sail mender','costume maker','weaver'],'Engineer':['bridge builder','siege engineer','mill builder','mine planner','dam builder','lock designer'],'Wanderer':['mountain guide','pilgrim','letter carrier','map maker','traveling peddler','explorer'],'Jailer':['prison guard','torturer','thrall master','interrogator','dungeon keeper','galley overseer'],'Artist':['portrait painter','sculptor','tattooist','mural painter','mask carver','book illustrator'],'Scientist':['astronomer','school teacher','anatomist','university lecturer','inventor','naturalist'],'Official':['tax officer','town governor','court clerk','mayor','census taker','customs inspector'],'Nomad':['horse herder','caravan rider','reindeer herder','camel driver','falconer'],'Hermit':['forest hermit','cave dweller','lighthouse keeper','mushroom forager'],'Healer':['village healer','midwife','bonesetter','herb woman'],'Mystic':['fortune teller','dream reader','exorcist','oracle'],'Spy':['court informant','double agent','message thief','undercover guard'],'Treasure Hunter':['tomb explorer','shipwreck diver','relic dealer','ruin digger'],'Rebel':['peasant leader','pamphlet writer','resistance fighter','mutineer'],'Steward':['castle steward','banquet planner','head butler','inn manager'],'Circus Performer':['lion tamer','acrobat','knife thrower','strongman'],'Champion':['arena fighter','wrestler','tournament archer','prize boxer']})
TH={'what':[x for x in json.load(open('themes.json'))['what']],'who':json.load(open('themes.json'))['who'],'end':['badly','well','unsettled','secret','funny','costly','worth it','regret','proud of it','unfair','deserved','surprising','ongoing','forgotten by others','misunderstood']}
AI={'Roguery':'Roguery (locks, traps and sneaking)'}
STAR=lambda s:'extremely gifted' if s>=4.5 else 'very good' if s>=3.5 else 'good' if s>=2.5 else 'average'
H=lambda k:int(hashlib.md5(k.encode()).hexdigest(),16); P=lambda k,xs:xs[H(k)%len(xs)]
SEED=sys.argv[2]
QK=['something {he} wrongly believes about {his} own talent','something {he} expects everyone else to be able to do as well as {him}','something {he} still does because of what happened','something {he} wrongly believes about other people because of what happened']
def run(x):
    nm=x['name']; k=nm+SEED; first=nm.split()[0]; he,him,his=('he','him','his') if x['gender']=='man' else ('she','her','her')
    sk=sorted(x['skills'],key=lambda q:-q[1]); top=[q for q in sk if sk[0][1]-q[1]<=1][:3]; names=[q[0] for q in top]
    fit=[b for b in BG if names[0] in BG[b]]; off=H(k+'off')%10==0
    pool=[b for b in BG if not set(BG[b])&set(names)] if off else fit
    # best skill first; a background that also has another of the top skills counts four times
    pool=sorted(pool,key=lambda b:H(k+b)%10**6/10**6/(4 if len(set(BG[b])&set(names))>1 else 1)); opts=pool[:4]
    def ex(b): a=T[b]; return ', '.join(dict.fromkeys(a[H(k+b+str(i))%len(a)].lower() for i in range(3)))
    u=x['user']
    u=re.sub(r', once an? [^.,]*(?=\.|, now)','',u,count=1); u=re.sub(r' How they (were met|came to the company): [^\n]*','',u)
    u=re.sub(r'^They (already know|fight with|also know)[^\n]*\n','',u,flags=re.M)
    g=lambda n:{'Melee':'Melee (close combat)','Ranged':'Ranged (bows and thrown weapons)','Magic':'Magic (battle spells)','Spirit':'Spirit (holy, nature and spirit powers)','Athletics':'Physical labor (hauling, climbing)','Lore':'Lore (old writing and riddles)','Doctor':'Doctor (wounds and sickness)','Nature':'Nature (plants and weather)','Artistry':'Artistry (art, song and show)','Roguery':'Roguery (locks, traps and sneaking)'}.get(n,n)
    u=u.replace('\nbackground:','\nWhat they are best at: '+'; '.join(f"{g(n)}, {STAR(s)}" for n,s in top)+'.\nbackground:',1)
    u=re.sub(r'^background: .*$',lambda _:"background: the one of these that makes the best story with their skills and traits: "+'; '.join(opts)+f".\ntrade: {his} exact former job, one to three everyday words, of the background taken; some examples: "+'; '.join(f'{b}: {ex(b)}' for b in opts)+'.',u,count=1,flags=re.M)
    u=re.sub(r'(with what they do, ).*?(, worked in)',lambda m:m[1]+names[0]+m[2],u)
    th=f"{P(k+'w',TH['what'])}; {P(k+'o',TH['who'])}; {P(k+'e',TH['end'])}"
    f=x['found']; way={'met at the Inn':'met at the Inn','bought':'bought at the Captive Market',"came for the":f"joined because {he} had heard of the company",'sent by':'sent by the Elven Court'}
    way=next((v for a,v in way.items() if f.startswith(a)),f)
    qn=H(k+'q4')%4; quirk=qn>0; small=qn<3; Q=json.load(open('quirks.json'))['small' if small else 'big']; three='; '.join(Q[H(k+'z'+str(i))%len(Q)] for i in range(3)); role='a thrall of the company now' if x['held'] else 'a mercenary of the company now'
    b=(f"gist: one plain line of ten to twenty-two words that sums up {first}'s story, as you would sum up a person to a friend: one particular thing that happened, easy to picture. Build it from who {he} is: the trade, the skills above, and whichever of the traits matter ({', '.join(x['traits'])}); around this loose theme, in your own words: {th}.\n"
       f"bio: that same story told in full, as a game wiki would write it: two to four short sentences, thirty to sixty words, everyday words, only facts, each following from the one before, and what it left {him} like. "
       +(f"It also mentions one {'small everyday ' if small else ''}quirk of {his}, put plainly, once: one of these if it suits {him}, or another of the same size that suits {him} better: {three}. " if quirk else '')
       +f"{he.capitalize()} is {role} ({way}); say how {he} joined only where it is part of the story. Anyone else goes by a role.")
    u,n=re.subn(r'^bio: .*$',lambda _:b,u,flags=re.M); assert n==1
    u=re.sub(r'The bio fits in two hundred eighty characters(, the speech in a hundred forty)?\.','',u)
    u=re.sub(r"^(Bio: A border guide|Another captive's bio).*\n?",'',u,flags=re.M)
    u+="\n\nAnswer with one JSON object only, every field named above as a key, with the keys \"background\", \"trade\", \"gist\" and \"bio\" in this order among them."
    p=subprocess.run([os.path.expanduser('~/.local/bin/claude'),'-p','--model','haiku','--system-prompt',x['system'],'--output-format','json','--tools',''],input=u,capture_output=True,text=True,env=dict(os.environ,MAX_THINKING_TOKENS='0'),cwd='/tmp')
    t=json.loads(p.stdout)['result']
    try:j=json.loads(re.search(r'\{.*\}',t,re.S)[0])
    except Exception:j={'gist':'?? '+t[:400]}
    return dict(x=x,top=top,opts=opts,off=off,th=th,three=three,quirk=quirk,small=small,way=way,j=j,prompt=u)
D=json.load(open('raw/real.json'))
with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(run,D))
json.dump(R,open(f'raw/{sys.argv[1]}.json','w'),indent=1)
for r in R:
    x=r['x'];j=r['j']; print(f"## {x['name']}, {x['race']} {x['gender']} | {r['way']} | was: {x['oldBackground']}\n  all skills {x['skills']} -> dealt {r['top']}\n  traits {x['traits']}\n  offered {r['opts']}{' OFF' if r['off'] else ''} -> {j.get('background')} / {j.get('trade')}\n  theme {r['th']}{' +QUIRK'+(' small' if r['small'] else ' belief') +': '+r['three'] if r['quirk'] else ''}\n  GIST {j.get('gist')}\n  BIO {j.get('bio')}\n")
