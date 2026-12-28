"""The body types: python3 -B bodies.py -> women-bodies.json (who changes), docs/design/body-types.md, and the page's data and pictures in the folder given as argument."""
import contextlib,io,re,collections,os,json,random,sys; OUT=sys.argv[1] if len(sys.argv)>1 else ''
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
V=json.load(open('mature.json')); M={i for i in V if V[i]>=2 or look(i)=='MATURE' and V[i]>0}
bulk=lambda i:open(f'{H}/raw/bulk/{nm(i)}.txt').read().strip().split()[-1].strip('.*') if os.path.exists(f'{H}/raw/bulk/{nm(i)}.txt') else ''
NAMED={'southerner-woman/intimidation-6','catkin-woman/mining-1','orc-woman/smithing-5','northerner-woman/nature-5'}   # Muscular only by the designer's name (2026-12-29); Haiku could not see their line (toned3.py), it only finds candidates
def build(i):   # who shows clear muscle in the splash (toned2.py, else bulk.py): Toned, or Muscular when named
    f=f'raw/toned2/{nm(i)}.txt'; v=re.sub('[^A-Z]','',open(f).read().strip().split()[-1]) if os.path.exists(f) else ''; v=v if v in('MUSCULAR','TONED') else bulk(i)
    return 'MUSCULAR' if i in NAMED else 'TONED' if v in('MUSCULAR','TONED') and (v=='MUSCULAR' or R[i]['body']=='athletic') else ''
be=re.compile(r'belly|heavy-set|plump|soft stomach',re.I); tx=re.compile(r'\b(thick|heavy|massive|powerful|big|sturdy),? (?:\w+,? )?thighs|very wide hips|broad hips',re.I); new={}
for i in (i for i in R if '-woman/' in i):
    b,t=R[i]['body'],R[i]['bodyText']; new[i]='mature' if i in M else 'plump' if b=='thick' else 'muscular' if build(i)=='MUSCULAR' else 'toned' if b=='athletic' or build(i)=='TONED' else 'thick' if b in('curvy','voluptuous') and tx.search(t) and not be.search(t) else b
json.dump({i:n for i,n in sorted(new.items()) if n!=R[i]['body']},open('women-bodies.json','w'),indent=0)
WO=[('curvy','Curvy','An hourglass: full bust, clear waist, round hips. The commonest woman.','Everything in balance; nothing is very big.','a curvy hourglass build: a full bust, a clear waist, round hips'),
('slender','Slender','Tall and willowy: long legs, narrow waist, slim arms.','No big curves and no clear muscle.','a tall, willowy build: long legs, a narrow waist, light muscle'),
('voluptuous','Voluptuous','A very full bust first, with wide hips and a soft waist.','The bust is what you notice. In Thick it is the legs.','a voluptuous build: a very full bust, wide hips, soft strong thighs'),
('thick','Thick','Full, strong thighs and wide hips, with a flat stomach.','A little heavier in the legs than Curvy, never huge. No belly.','a thick build: full strong thighs, wide hips, a clear waist, a flat stomach'),
('plump','Plump','Soft and heavy all over: a round belly, full cheeks, soft arms.','She has a belly. It is the women\'s Chubby.','a plump, soft build: a round belly, full cheeks, broad hips and soft thighs'),
('toned','Toned','Slim, firm and fit: a flat stomach with only a hint of muscle.','Most women with muscle are Toned.','a toned build: slim, firm and fit, a flat stomach with only a hint of muscle, slim firm arms'),
('muscular','Muscular','Clean muscle: defined abs, visible muscle on arms and legs. Still sexy.','Never hyper-muscular. A full six-pack is always Muscular; Toned has only hints.','a muscular build: clean, clearly visible muscle on the arms and legs, defined abs, a sexy, feminine figure'),
('mature','Mature','A woman in her late thirties to fifties, seasoned and still beautiful.','Her face shows it: lines at the eyes and mouth, or grey in the hair. Any figure.','a mature build: a seasoned woman in her forties, fine lines at the eyes and mouth, a full womanly figure')]
MO=[('hunk','Hunk','Tall and athletic: hard muscle, abs, narrow waist.','Big, but still slim at the waist.','an athletic hunk build: hard muscle, sculpted abs, strong shoulders, a narrow waist'),
('bara','Muscular','Towering: huge chest, thick arms and thighs, sculpted abs.','Bigger everywhere than a Hunk. Always abs, never a belly.','a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs'),
('musclegut','Beefy','A Muscular man\'s huge, hard arms, shoulders and chest, but with a big round belly.','Look at the arms: as big and hard as a Muscular man\'s. A belly with soft arms is Chubby, just fat.','a musclegut build: huge, hard, clearly defined arms, shoulders and chest, with a big round belly'),
('bear','Burly','Huge and heavy: barrel chest, thick arms, soft middle, often hairy.','Broad and soft over strength; less cut than Beefy.','a huge bear build: a broad barrel chest, thick arms, a heavy soft middle'),
('chubby','Chubby','Soft and round: a big soft belly, full cheeks.','Hardly any muscle to see.','a chubby build: a big soft belly, full cheeks, little visible muscle'),
('lean','Lean','Slim and wiry: tight muscle, long limbs.','Thin but hard. A Slender man is smoother.','a lean build: wiry muscle, long limbs'),
('slender','Slender','Slim and graceful: long legs, narrow waist, a dancer\'s light muscle.','Elegant, not wiry.','a slender build: long legs, a narrow waist, a dancer\'s light muscle'),
('mature','Mature','An older man, forties to fifties, solid and strong.','His face shows it: lines, grey hair or beard.','a mature build: an older, solid, strong body')]
ORD={'woman':['curvy','slender','voluptuous','thick','plump','toned','muscular','athletic','mature'],'man':[m[0] for m in MO]}; cnt={}
for g in('woman','man'):
    for k in('merc','thrall'):
        w=[i for i in R if f'-{g}/' in i and ('/thrall-' in i)==(k=='thrall')]; a=collections.Counter(R[i]['body'] for i in w); n=collections.Counter(new.get(i,R[i]['body']) for i in w); 
        if g=='woman':   # the designer's shares, 2026-12-29: curvy, slender, voluptuous as before; Athletic is 1% Muscular, the rest Toned; the old Thick is 1% Plump, the rest Thick; Mature are 20 new mercs. Thick and Plump: thick-split.json
            o=round(.01*len(w)); add=20 if k=='merc' else 0   # 20 NEW mature mercs, nobody replaced ("just ADD a few instead of replacing. like add 20 spread across")
            n=collections.Counter(curvy=a['curvy'],slender=a['slender'],voluptuous=a['voluptuous'],mature=add,muscular=o,toned=a['athletic']-o,plump=o,thick=a['thick']-o)
        if g=='man':   # the designer, 2026-12-29: "beefy, burly, lean, slender should all just have equal %."; WHO moves is not chosen yet
            T3=['musclegut','bear','lean','slender']; s=sum(n[x] for x in T3)
            for q,x in enumerate(T3): n[x]=s//4+(q<s%4)
            d=round(.02*len(w))-n['chubby']; n['chubby']+=d; n['hunk']-=d   # "increase chubby to 2%. take it from hunk"
        cnt[g,k]=(len(w),a,n); N2=sum(n.values()); assert N2==len(w)+(20 if (g,k)==('woman','merc') else 0)
        print(g,k,len(w),{b:(a[b],n[b],round(100*n[b]/N2,1)) for b in ORD[g] if a[b] or n[b]})
pc=lambda x,t:f'{100*x/t:.1f}%'
MORE={}; EX=dict(woman=dict(mature=['southerner-woman/crafting-5','orc-woman/polearm-1'],toned=['orc-woman/two-handed-heavy-1','easterner-woman/bow-3'],muscular=['southerner-woman/intimidation-6','northerner-woman/nature-5'],thick=['orc-woman/fire-3','westerner-woman/mining-1']),man=dict(hunk=['wolfkin-man/two-handed-graceful-4','easterner-man/lore-2'],bara=['wolfkin-man/two-handed-heavy-5'],musclegut=['northerner-man/athletics-5','orc-man/smithing-5'],bear=['southerner-man/mining-3','northerner-man/crafting-1'])); r=random.Random(11); SK=('revealing','skimpy','skintight','body-hugging')
for g,T in(('woman',WO),('man',MO)):
    for b,*_ in T:
        c=[i for i in R if f'-{g}/' in i and '/thrall-' not in i and new.get(i,R[i]['body'])==b and splash(i) and any(s in str(R[i].get('clothingFamily')) for s in SK)]
        if b=='mature' and g=='woman': c=[i for i in c if look(i)=='MATURE'] or [i for i in R if '-woman/' in i and new[i]=='mature' and look(i)=='MATURE']
        if b in('toned','muscular') and g=='woman': c=[i for i in c if build(i)==b.upper() and os.path.exists(f'raw/toned2/{nm(i)}.txt') and 'COVERED' not in open(f'raw/toned2/{nm(i)}.txt').read()]
        if b=='toned':   # the 24 biggest arms by toned3.py, for the designer to name any Muscular one
            sc=lambda i:(lambda q:sum(map(int,q)) if all(x.isdigit() for x in q) else 0)(open(f'raw/toned3/{nm(i)}.txt').readline().split()) if os.path.exists(f'raw/toned3/{nm(i)}.txt') else 0
            MORE[b]=sorted([i for i in R if new.get(i)=='toned' and sc(i)],key=lambda i:(-sc(i),i))[:24]
        r.shuffle(c); e=EX[g].get(b,[]); e=[i for i in e if new.get(i,R[i]['body'])==b]
        for i in c:
            if len(e)<2 and i not in e and i.split('-')[0] not in [j.split('-')[0] for j in e]: e.append(i)
        EX[g][b]=e
if OUT:
    from PIL import Image
    D={}
    for g,T in(('women',WO),('men',MO)):
        s=g[:-2]+'an'; m,t=cnt[s,'merc'],cnt[s,'thrall']; D[g]=[]
        for b,n,see,tell,p in T:
            P=[]
            for i in EX[s][b]:
                f=f"{b}-{i.replace('/','-')}.webp"; im=Image.open(splash(i)).convert('RGB'); im.thumbnail((760,1140),Image.LANCZOS); im.save(OUT+'/'+f,quality=86); P.append([f,R[i]['name'],im.width,im.height])
            more=[]
            for i in []:   # the candidates' list is off the page (the designer: "for toned/muscular, no need to do anything then.")
                f=f"more-{i.replace('/','-')}.webp"; im=Image.open(splash(i)).convert('RGB'); im.thumbnail((760,1000),Image.LANCZOS); im.save(OUT+'/'+f,quality=84); more.append([f,R[i]['name'],im.width,im.height])
            D[g].append(dict(more=more,id=b,n=n,see=see,tell=tell,pics=P,merc=[m[1][b],m[2][b],m[0],sum(m[2].values())],thrall=[t[1][b],t[2][b],t[0],sum(t[2].values())]))
    json.dump(D,open(OUT+'/data.json','w'),ensure_ascii=False)
def tab(g,T):
    m,t=cnt[g,'merc'],cnt[g,'thrall']; return '| Body | What you see | How to tell it apart | Words for the painter | Mercs | Thralls |\n|---|---|---|---|---|---|\n'+'\n'.join(f'| **{n}**{f" (`{b}`)" if n.lower()!=b else ""} | {s} | {d} | "{p}" | {m[2][b]}, {pc(m[2][b],sum(m[2].values()))} | {t[2][b]}, {pc(t[2][b],sum(t[2].values()))} |' for b,n,s,d,p in T)
def mv(k): t,a,n=cnt['woman',k]; return [(b,a[b],n[b],pc(a[b],t),pc(n[b],sum(n.values()))) for b in ORD['woman']]
doc=f'''# The body types: what each one looks like

**The core document for bodies: the men's 8 and the women's 8, one definition each. PROPOSED on 2026-12-28 for the designer (E-0710); the women's Toned, Muscular, Plump and Mature are their wish, the definitions and numbers are *Claude's*.** Pages that name a body (unit-art.md, the art tables, the icons, the game's `BODY_LOOK`) follow this one once it is accepted.

A body is what a stranger sees first, before clothes and face. Every merc and thrall has exactly one. It has no effect in a fight; it is a trait on the card, and events may ask for it.

**How to choose one**

- Go by the picture: what is the first thing you notice?
- **Mature goes first.** If the face clearly shows age, the body is Mature, whatever the figure.
- Then a belly: Plump for a woman; Beefy, Burly or Chubby for a man.
- Then clear muscle: a full six-pack or big defined arms are Muscular, only a hint of muscle is Toned. Then what is largest: the bust is Voluptuous, the thighs are Thick.
- Everybody is a grown adult and attractive in every body. No body is a joke.

## Women

{tab('woman',WO)}

**The shares are the designer's** (2026-12-29): "lets keep the merc distribtuion of 37.3, 27.4, 23.0. we just split the athletic one so that 9% is toned, 1% muscular. for plump, we take from thick, so 1% plump, 1.3% thick. for mature, we take from voluptuous 1%." The thralls are split the same way (*Claude's reading*). Then for Mature: "just ADD a few instead of replacing. like add 20 spread across": 20 new mature mercs, and Voluptuous keeps its number. For Thick: "go through it one by one (since only 43) and split it between the thick and plump": all 74 read, `thick-split.json` in E-0710; everybody who stays Thick is drawn again with a flat stomach.

## Men

{tab('man',MO)}

**Beefy, Burly, Lean and Slender men get equal shares** (the designer, 2026-12-29: "beefy, burly, lean, slender should all just have equal %."): 132 or 133 mercs each (from 236, 142, 87 and 64), 96 or 97 thralls each (from 170, 102, 67 and 46). So 113 mercs and 79 thralls leave Beefy and Burly for Lean and Slender. **Chubby goes up to 2%, taken from Hunk** ("increase chubby to 2%. take it from hunk"): mercs 11 to 36, thralls 10 to 26. Which men change is not chosen yet; they need new splashes and sheets.

Rules that stay in [unit-art.md](unit-art.md): the mix by race, body hair, the bulge, heights, no mature catkin or wolfkin men and very few mature dragonkin men. Women have no such limit.

## The women's mix, old to new

| Body | Mercs before | Mercs after | Thralls before | Thralls after |
|---|---|---|---|---|
'''+'\n'.join(f'| {x[0].capitalize()} | {x[1]} ({x[3]}) | {x[2]} ({x[4]}) | {y[1]} ({y[3]}) | {y[2]} ({y[4]}) |' for x,y in zip(mv('merc'),mv('thrall')))+'''

Nobody is added. Which women change is not chosen yet; `women-bodies.json` in E-0710 is only a list of candidates. Toned and Muscular are labels only, no picture changes ("for toned/muscular, no need to do anything then."); Muscular starts with the four the designer named: Desert pit brawler, Catkin blasting-powder miner, Orc jewelled-knife maker, Nordic rye-field overseer. Thick as drawn on the Orc fire-burst leaper and the European ore-sledge hauler is "borderline thick which is good enough"; thicker tests were "too thick".

**NIKKE for comparison** ([E-0048](../../experiments/E-0048-archetype-and-body-type-census-of-live-a-hero-and-nikke/README.md), 179 women): curvy 38%, slender 29%, voluptuous 23%, athletic 8% (by their descriptions lean and toned, not muscular), thick 1%. Plump was looked for (as "soft") and found on nobody. Mature and muscular women had no group of their own.
'''
open('../../docs/design/body-types.md','w').write(doc); print({g:{b:[R[i]['name'] for i in e] for b,e in EX[g].items()} for g in EX})
