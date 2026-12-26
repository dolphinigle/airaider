"""Pointed questions on every sheet of a tier, beside the concept picture: python3 ck4.py <tier> [ids]"""
import sys,os; T=int(sys.argv.pop(1)) if sys.argv[1:] and sys.argv[1].isdigit() else 4; sys.path.insert(0,'.'); import look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
O=lambda i:Image.open(f'raw/pics/t{T}-{i}.png').convert('RGB'); C=Image.open('/mnt/work/airaider/3/docs/img/concept-art/hold/tiers/fort-T%d.jpg'%T).convert('RGB'); k=2016/1500
def c(*b): q=C.crop(tuple(round(v*k) for v in b)); return q.resize((q.width*3,q.height*3))
J=[('deck',(60,300,360,345),'Picture 1: walkway in a concept picture. Picture 2: four walkway strips drawn for it. Is there a red carpet on a pale floor, seen from above, with a darker stone front below, edges level, four strips? What differs from picture 1? 40 words.'),
('curb',0,'Four walkway strips on magenta. Red carpet on pale floor, stone front below, level edges? Any defect, anything repeated or odd? 30 words.'),
('deckb',(60,770,360,815),'Picture 1: cellar walkway in a concept picture. Picture 2: four strips for it. Same stone? No carpet? Level? 30 words.'),
('short',(40,590,400,640),'Picture 1: railing in a concept picture. Picture 2: five railings drawn for it. Turned wooden balusters under a broad handrail in all five, even spacing? What differs? 40 words.'),
('stair',(1100,620,1260,790),'Picture 1: stair in a concept picture. Picture 2: three stairs drawn for it. Red carpet, white stone steps, wooden handrail on turned balusters? Any thick post at start or end? Do they climb from lower left to upper right, side view? 45 words.'),
('out',0,'Five outer wall piers of a white castle on magenta. Each one single pier of one stone? White stone? Defects? 30 words.'),
('rock',(1430,630,1500,800),'Picture 1: earth at the end of a cellar in a concept picture. Picture 2: four pieces drawn for it. Brown earth and rocks beside a slim pale pier? What differs? 35 words.'),
('foot',0,'Five outer wall piers of a white castle and their feet. A moulded white stone base at each? Defects? 30 words.'),
('parts',0,'Name every piece on this sheet, and any fault (magenta hole, cut off, wrong count). 50 words.'),
('yard',0,'Name the five things, how they are drawn, any snow, flag, emblem, stag, gold, or fault. 45 words.'),
('more',0,'Name the seven things, any snow, flag, emblem, stag, gold, or fault. 50 words.'),
('wu-b',0,'Six white stone wall strips, each with one thing on it. Name each from left to right with its direction (flat across or upright), any emblem, gold, stag or fault. 60 words.'),
('wd-b',0,'Six cellar wall strips. Same stone all? Colour? Any fault? 25 words.'),
('wd-c',0,'Six cellar wall strips, each with one thing on it. Name each from left to right with its direction (flat across or upright); any emblem or fault. 60 words.'),
('c-5bs',0,'A castle roof on magenta. Any stag, animal, shield, crest, flag? Anything floating or with sky showing through? Is the foot level? 30 words.')]
if T>4:   # tiers 5 and 6: what was wanted comes from the concept table
    import concept; c_=concept.T[T]; F_=f' Any stag, animal, shield with a sign, crest, flag, anything pink or purple on it, magenta inside a solid part, a part cut off, a wrong count? How pretty, 0-10? 70 words.'
    BOX={5:dict(deck=(700,330,960,540),curb=(200,860,700,915),deckb=(560,1020,960,1085),short=(560,960,960,1080),stair=(860,900,1130,1080),out=(120,520,250,910),rock=(0,900,140,1270)),6:dict(deck=(440,600,860,680),curb=(440,800,860,880),deckb=(840,1000,1240,1090),short=(440,600,860,680),stair=(60,980,300,1090),out=(90,640,270,900),rock=(20,880,150,1300))}[T]
    def J_(i,n,w): return (i,tuple(v/k for v in BOX[i]) if i in BOX else 0,('Picture 1: the place in the concept picture. Picture 2: ' if i in BOX else '')+f'{n} drawn for a fort, on magenta. Wanted: {w}. Is that what is drawn, every one of them, and all of the same make? '+('What differs from picture 1 in material or colour? ' if i in BOX else '')+F_)
    L5=lambda xs:'; '.join(f'{n}) {x}' for n,x in enumerate(xs,1))
    J=[J_('deck','four walkway strips, floor above and front below, edges level,',c_['walk']),J_('curb','four walkway strips, floor above and front below, edges level,',c_['ground']),J_('deckb','four walkway strips, floor above and front below, edges level,',c_['lower']),J_('short','five low railings, evenly spaced,',c_['rail']),J_('stair','three stairs seen from the side, climbing from lower left to upper right, no thick post at the start or end,',c_['stair']),J_('out','five outer walls, each one single pillar, never two side by side,',c_['outer']),J_('rock','four pieces of the far left end of the cellar,',c_['edge']),J_('foot','five outer walls with their feet,',c_['outer']+'; foot: '+c_['footing']),J_('parts','five lanterns, three bands, three posts',c_['lamp']+'; '+c_['wrap']+'; '+c_['newel']),J_('yard','five things for the yard',L5(c_['yard'])),J_('more','seven things for the yard',L5(c_['more']))]
J=[j for j in J if (not sys.argv[1:] or j[0] in sys.argv[1:]) and os.path.exists(f'raw/pics/t{T}-{j[0]}.png')]
with X(6) as p:
    for j,r in zip(J,p.map(lambda j:L.ask(([c(*j[1])] if j[1] else [])+[O(j[0])],j[2]),J)): print('==',j[0],r.strip().replace('\n',' ')[:560 if T==4 else 900])
