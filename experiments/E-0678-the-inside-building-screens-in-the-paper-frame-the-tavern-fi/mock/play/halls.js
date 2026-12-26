// what the other buildings hold (E-0642's accepted contents, brought up to the rulings since; v6's names from E-0648 tiers.txt and E-0667's names): tabs [key, icon, word], crew, toggles [good, name, tier, stock, flow, on, step], upgrades [icon, name, gold, owned] a tier, a tier step first
const tg=(k,n,t,stock,flow,on,lv=1)=>({k,n,t,stock,flow,on,lv}),sup=(t,n)=>['sup'+t,(t===3?'Fine':'Lavish')+' supplies',t===3?203:799,n];
const TOG3=(n,a,b,c,p2,p3,p4,x2=[],x3=[],x4=[])=>[[],[['step',n[2],23,1],['g-'+a[0],a[1],p2,1],...x2],[['step',n[3],102,1],['g-'+b[0],b[1],p3,1],sup(3,1),...x3],[['step',n[4],246,0],['g-'+c[0],c[1],p4,0],sup(4,0),...x4],[['step',n[5],1,0]],[['step',n[6],1,0]]];
window.HL={
warehouse:{names:['','Warehouse','Sturdy Warehouse','Guarded Warehouse','Treasury','Royal Treasury',"Dragon's Treasury"],tabs:[['store','spoil','Stores'],['boxes','boxes','Lootboxes'],['ups','ups','Upgrades']],
soft:{grain:86,meat:41,vegetables:34,bread:28,fruit:19,beer:18,fish:12,cheese:9,milk:31},hard:{wood:120,stone:72,planks:64,hides:37,flax:58,'iron-tools':23,rope:33,leather:52,chains:41,herbs:26},
relics:[['cooking-3-1',3],['crafting-2-1',2],['hp-3-2',3],['mining-2-2',2],['charisma-4-1',4],['farm-2-3',2],['strength-3-1',3],['lore-2-1',2]],pair:[0,2],
box:[['4-1',4,'Raid on Thornwood'],['2-2',2,'The Drowned Mill'],['1-3',1,'A gift of the Orc Horde']],
ups:n=>[[],[['step',n[2],23,1],['bench','Relic Combining Bench',86,1]],[['step',n[3],102,1]],[['step',n[4],246,0],['vault','Hundred-Lock Vault',600,0]],[['step',n[5],1,0]],[['step',n[6],1,0]]]},
// v6: only teaches (the requests are the Contracts Office's, FT-125); a sale is marked and happens at End week (FT-114); the least work left goes first (point 1896)
broker:{names:['','Obedience Classroom','Strict Obedience Classroom','Harsh Obedience Classroom','Obedience School','Royal Obedience School','Legendary Obedience School'],tabs:[['queue','held','Captives'],['ups','ups','Upgrades']],job:'Handler',sk:'intimidation',crew:[['grisa',5.6],['ulf',3.4]],more:1,
tog:[tg('chains','Desk Shackles',2,41,6,1),tg('cages','Detention Cages',3,12,3,1),tg('opium','Opium Burner',4,0,0,0)],pens:12,
cap:[['varro',2,5,'sell'],['skarn',3,6,'sell'],['bjarn',3,0,'sell',1],['fenn',2,2,'keep'],['tarek',3,0,'keep'],['grukka',4,0,'off'],['ursa',2,1,'sell']],asked:['tarek'],
ups:n=>TOG3(n,['chains','Desk Shackles'],['cages','Detention Cages'],['opium','Opium Burner'],59,155,562,[],[['place','A place more',155,1]])},
prison:{names:['','Prison','Stone Prison','Iron Prison','Dungeon','Royal Dungeon','Inescapable Dungeon'],tabs:[['cells','cell','Cells'],['ups','ups','Upgrades']],beds:[0,8,8,12,12,12,12],
held:[['livia',.95,'leadership-2-1'],['holt',1.06],['dorn',.9,'mining-2-1'],['torvi',.82],['sylas',1.1,'lore-4-1'],['rakh',.97],['jaro',.7],['imara',.88,'cooking-3-2'],['ursa',1.02]],
ups:n=>[[],...[2,3,4,5,6].map((t,i)=>[['step',n[t],[23,102,246,1,1][i],i<2?1:0]])]},
museum:{names:['','Exhibit Room',"Explorers' Exhibit Room",'Treasure Exhibit Room','Museum','Royal Museum','Legendary Museum'],tabs:[['prest','prestige','Prestige'],['ups','ups','Upgrades']],job:'Archaeologist',sk:'mining',crew:[['kell',5.8]],
tog:[tg('art','Pinned Sketches',2,14,3,1),tg('runestones','Runestone Circle',3,6,2,1),tg('fine-art','Portrait Wall',4,0,0,0)],stars:41,full:200,
show:['charisma-5-1','lore-4-2','strength-4-1','spirit-4-1','artistry-4-1','melee-3-1','garden-3-1','magic-3-1','leadership-3-1','roguery-3-1','survival-2-1','doctor-2-1','thrifty-2-1','dexterity-2-1'],
ups:n=>TOG3(n,['art','Pinned Sketches'],['runestones','Runestone Circle'],['fine-art','Portrait Wall'],86,203,799)},
// Control from three buildings (point 1784); short, every thrall's Terror falls in proportion (D-1063)
torture:{names:['','Torture Room','Stone Torture Room',"Inquisitor's Torture Room",'Torture Chamber','Royal Torture Chamber','Nightmare Torture Chamber'],tabs:[['control','control','Control'],['ups','ups','Upgrades']],job:'Torturer',sk:'intimidation',crew:[['grisa',5.6],['ulf',3.4]],more:1,gold:186,
tog:[tg('leather','Whip Rack',2,52,5,1),tg('acid','Acid Drip',3,17,2,0),tg('lightning-essence','Shock Coil',4,0,0,0)],others:[['b-yard','Whipping Yard',14],['b-post','Guard Post',0]],
ups:n=>TOG3(n,['leather','Whip Rack'],['acid','Acid Drip'],['lightning-essence','Shock Coil'],59,155,562,[],[['locks','Iron Locks',155,0]])},
// a lesson: one learner, one Trainer, a second from tier III; both keep their own places, which rest meanwhile (points 1054, 1472, D-1244)
pit:{names:['','Thrall Exercise Yard','Walled Thrall Exercise Yard','Harsh Thrall Exercise Yard','Training Pit','Royal Training Pit','Legendary Training Pit'],tabs:[['lesson','teach','Lesson'],['ups','ups','Upgrades']],
tog:[tg('rope','Leashes',2,33,2,1),tg('armaments','Chained Weapons',3,21,-3,1),tg('fine-armaments','Masterwork Weapons',4,0,0,0)],who:'holt',runs:[['marek','smithing',.46]],rail:['livia','dorn','torvi','sylas','rakh','jaro','imara','ursa','varro','skarn','bjarn','fenn','tarek','grukka'],
ups:n=>TOG3(n,['rope','Leashes'],['armaments','Chained Weapons'],['fine-armaments','Masterwork Weapons'],59,155,562,[],[['place','A second trainer',155,1]])},
training:{names:['','Training Hall',"Soldiers' Training Hall","Masters' Training Hall",'War Academy','Royal War Academy','Legendary War Academy'],tabs:[['lesson','teach','Lesson'],['ups','ups','Upgrades']],
tog:[tg('practice-weapons','Sparring Ring',2,19,1,1),tg('books','Fighting Manuals',3,24,2,1),tg('armour','Practice Armor',4,0,0,0)],who:'garrow',runs:[['ilen','nature',.62],['oda','athletics',.2]],rail:['wren','ama','pavo','kesh','liss','rurik','sefa','tilda','ulf','oda','gurda','vashti','corvin','brannoc'],
ups:n=>TOG3(n,['practice-weapons','Sparring Ring'],['books','Fighting Manuals'],['armour','Practice Armor'],59,155,562,[],[['place','A second trainer',155,1]])},
// v5's three controls (points 1138, 1244, 1839); the squad waits here until End week (point 2221)
warroom:{names:['','Map Room',"Captain's Map Room","Commander's Map Room",'War Room','Royal War Room',"Conqueror's War Room"],tabs:[['plan','quests','Quests'],['ups','ups','Upgrades']],squad:['hesk','ilyra','grisa','lyssi'],mix:4,hunt:['recruit','relic'],less:'goods',
ups:n=>[[],[['step',n[2],23,1],['medium','Region Map',86,1],['target','Scout Reports',86,1]],[['step',n[3],102,1],['hard','Danger Map',203,1],['strong',"Informants' Letters",203,1],['drop',"Captain's Orders",203,1]],[['step',n[4],246,0],['night','Nightmare Map',799,0],['super',"Spymaster's Desk",799,0]],[['step',n[5],1,0]],[['step',n[6],1,0]]]},
gate:{names:['','Gate','Stone Gate','Castle Gate','Gatehouse','Royal Gatehouse','Mithril Gatehouse'],tabs:[['gates','prestige','Prestige']],give:[0,10,20,30,40],cost:[0,0,86,203,799,1,1],mats:[,,['bricks','iron'],['steel','glassware'],['machinery','hardwood']]}};
