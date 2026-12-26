"""page.html + the kit + the fort's plan -> raw/page/index.html"""
import json, os; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page'; J = lambda f: json.load(open(f'{H}/raw/kit/{f}.json'))
B = '-below'
FORT = {(0,0):'smithy',(1,0):'taproom',(2,0):'gate',(3,0):'cookhouse',(4,0):'laundry',
 (0,1):'archery-range',(1,1):'map-room',(2,1):'guild-hall',(3,1):'dormitory',(4,1):'farm',
 (1,2):'mage-s-study',(2,2):'reading-room',(3,2):'garden',(2,3):'shrine',
 (0,-1):'warehouse'+B,(1,-1):'prison'+B,(2,-1):'brewhouse'+B,(3,-1):'wash-house'+B,(4,-1):'quarry'+B,
 (0,-2):'thrall-mess'+B,(1,-2):'arena'+B,(2,-2):'torture-room'+B,(3,-2):'herbalist'+B,(1,-3):'relic-room'+B,(2,-3):''}
KIND = {'smithy':'workshops','woodshop':'workshops','sewing-room':'workshops','alchemy-lab':'workshops','cookhouse':'workshops','farm':'gatherers','garden':'gatherers','quarry'+B:'gatherers','dock'+B:'gatherers','taproom':'morale','brewhouse'+B:'workshops','wash-house'+B:'morale','laundry':'morale','dormitory':'morale','mess-hall':'morale','common-room':'morale','infirmary':'morale','archery-range':'quest','map-room':'quest','mage-s-study':'quest','arena'+B:'quest','training-hall'+B:'quest','guild-hall':'prestige','shrine':'prestige','relic-room'+B:'prestige','reading-room':'prestige','prison'+B:'captives','torture-room'+B:'captives','thrall-mess'+B:'captives'}
STAIRS = [[0,1.0,0],[0,3.98,1],[1,2.02,0],[2,2.98,1],[-1,2.0,1],[-2,3.0,0],[-3,2.0,1]]
DECOR = [[0,0,.2,.6],[1,0,1.12,.7],[7,0,3.3,.6],[2,1,.22,.75],[4,1,2.2,.7],[6,1,3.85,.6],[5,2,1.25,.7],[3,2,3.6,.6],[0,2,2.82,.6],[7,-1,.2,.6],[3,-2,1.2,.6],[5,-3,1.2,.7]]
HANG = [['stake-0',2,1.38,-40,'land',1.05],['stake-1',2,1.62,-40,'land',1.05],['stake-0',2,3.38,-40,'land',1.05],['stake-1',2,3.62,-40,'land',1.05],['banners-0',2,1.5,110,'hang',.92],['banners-0',2,3.5,110,'hang',.92],['pennon',0,2,60,'hang',.62],['pennon',0,3,60,'hang',.62],['banners-3',1,.12,300],['banners-2',2,3.95,760],['banners-3',1,4.92,300]]+[['banners-6' if k%3 else 'banners-5',0,x,752,'land',.95] for s in (0,1) for k,x in enumerate((-.15,-.41,-.72,-.98,-1.24,-1.55) if not s else (5.15,5.41,5.72,5.98,6.24,6.55))]+[['banners-4',0,5.12,757,'land',.6],['banners-4',0,-.85,757,'land',.7]]
if __name__ == '__main__':
    P, h = J('people'), open(H + '/page.html').read(); Image.open(H + '/../../docs/img/concept-art/hold/tiers/fort-T1.jpg').save(O + '/k/concept.webp', quality=88)
    for n in ('strips2',): Image.open(f'{H}/raw/plan/{n}.png').resize((836, 470)).save(f'{O}/k/plan-{n}.webp'); Image.open(f'{H}/raw/pics/{n}.png').convert('RGB').resize((1254, 706)).save(f'{O}/k/drawn-{n}.webp', quality=88)
    for k, v in {'/*DATA*/null': {'kit': J('kit'), 'people': P}, '/*FORT*/{}': {f'{c},{f}': r for (c, f), r in FORT.items()}, '/*KIND*/{}': KIND, '/*STAIRS*/[]': STAIRS, '/*DECOR*/[]': DECOR, '/*HANG*/[]': HANG, '/*UPS*/[]': [r for r in P['rooms'] if not r.endswith(B)], '/*DOWNS*/[]': [r for r in P['rooms'] if r.endswith(B)]}.items():
        assert h.count(k) == 1, k; h = h.replace(k, json.dumps(v, separators=(',', ':')))
    for n in ('HOW', 'KIT'):
        f = f'{H}/{n.lower()}.html'; h = h.replace(f'<!--{n}-->', open(f).read() if os.path.exists(f) else '')
    open(O + '/index.html', 'w').write(h); print(len(h)//1024, 'KB')
