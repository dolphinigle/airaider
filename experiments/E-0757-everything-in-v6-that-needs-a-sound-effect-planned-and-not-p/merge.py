"""The four readers' lists (found/) -> list.json: doubles out, like ones together, in the game's own order.  python3 merge.py"""
import json, pathlib, re, collections
H = pathlib.Path(__file__).resolve().parent; A = {}
for f, p in (('screens-1', 's1'), ('screens-2', 's2'), ('rules', 'rs'), ('world', 'wd')):
    for i, r in enumerate(json.loads((H / f'found/{f}.json').read_text())): A[f'{p}{i}'] = r
def ids(s):
    for x in s.split():
        a, _, b = x.partition('-')
        yield from ([f'{a[:2]}{k}' for k in range(int(a[2:]), int(b[2:]) + 1)] if b else [a])
# told twice: another reader's row says the same
DROP = '''s1326 s1327 rs322 rs323 rs147 rs148 rs75 wd487-wd490 wd493 wd495 s1253-s1259 rs92-rs95 rs140-rs144 rs341 s1328 s165 rs180 rs325 s159 s1192 s1150 s1217
rs302 rs303 rs308 rs311 rs312 rs313 wd140-wd147 wd149 s1237-s1241 s1243 rs104-rs110 rs111-rs113 rs333 s2114 s1201-s1203 s1204 s1205 s1208-s1212 rs99 s1262 s1263 rs122 rs116 rs98 rs96 rs97 rs54 s1249 wd150-wd152 rs124 wd138 rs129-rs131
rs163 rs164 s1325 rs160 rs161 s267 s264 s2142 s2268 rs220 rs227-rs229 rs72 s1322-s1324 rs201 rs202 s2156 s2164 rs90 rs82 rs83 rs166 rs167 s2146 s2269 rs171 rs242 s2139 s2136 s134
s1329 rs149 rs314-rs318 rs321 rs330 rs189-rs192 rs194 rs195 rs197-rs200 s1320 s1321 rs181-rs186 s1308 s1309 rs233 rs234 rs236 rs237 rs239 rs56-rs59 s1315 rs326
s1316 rs172 rs173 rs175-rs179 s1313 s1314 wd499 s2208 s1317 s1318 rs127 rs128 s1182
rs39-rs42 rs37 s157 rs29 s211 s163 s164 wd486 rs45 rs76 rs77 s1178 rs81 s1179 rs339 rs86 s1183 rs73 s1185 s152 s1187 s1188 s1189 rs84 s261 rs64 rs46
rs232 rs208 rs210 rs209 s189 s190 s1162-s1169 rs240 rs241 rs343 wd478 wd479 s177 s1149 rs244
rs255-rs263 s1124-s1126 s1117-s1123 rs250-rs253 s1114 s1115 rs266 s1156 rs296 s1157 s1158 wd334 s1159-s1161 rs79 rs80 rs299 rs300 wd483 s2247 s1104-s1106 rs247-rs249 wd216 s1109 rs267 wd480 rs264 rs294 rs295 wd333 rs245 rs246 wd233 wd234 rs298
wd148 s2169 s136 s147 wd500 s2234 wd311 s2247 wd485 wd491 rs48 s1193 s268 s2217 wd444 wd446
s1127-s1137 s1139 s1142 s1143 s1147 rs268-rs272 rs274-rs281 rs283-rs288 rs291-rs293 rs342 s137 rs8 s1141
s18 s19 rs31-rs36 s110-s123 s125-s133 s135 wd15 rs27 rs101-rs103 rs125 wd134 wd47 wd231'''
# like ones in one row: (kept id, the others, new words)
JOIN = [
 ('wd0', 'wd1-wd13', dict(moment='The land round the fort, 13 countries and the wasteland, each in summer and in winter', sound="that land's birds, wind and water", now='', note='14 backgrounds, two versions each')),
 ('wd38', 'wd39-wd45', dict(moment="The week's weather: rain, downpour, thunderstorm, fog, snow, blizzard, sandstorm, ashfall", sound='each its own, thunder at every flash', now='wx:rain, wx:downpour, wx:storm, thunder, wx:fog, wx:snowfall, wx:blizzard, wx:sandstorm, wx:ashfall')),
 ('wd89', 'wd90-wd121', dict(moment='People at work, each blow with its own sound', sound='33 kinds of work: hammering, sawing, digging, sewing, writing and so on')),
 ('wd122', 'wd123-wd125', dict(moment='Pouring, tending a fire, playing strings, blowing a horn', sound='sounds that run on while they work', note='only one-second takes exist: real loops are needed', status='missing')),
 ('wd126', 'wd127-wd133', dict(moment='People at rest: they snore, cry, laugh, sing, eat, drink, growl or sigh', sound='each its own', now='', note='decided, but no sound file exists for these eight', status='missing')),
 ('wd54', 'wd55-wd61', dict(moment="A room's own fire, lava, water, steam, bubbles, drips, bees or sparks", sound='each its own, running on')),
 ('wd235', 'wd236-wd256', dict(moment="A quest in a place of one of 22 enemies (greenskins, vampires, ghosts, bandits ...)", sound='a background for each enemy in each kind of land', now='', note='216 backgrounds')),
 ('wd205', 'wd206-wd215', dict(moment='The squad walks on stone, wood, metal, carpet, dirt, gravel, sand, grass, mud, water or snow', sound='steps on that ground')),
 ('wd219', 'wd220-wd230', dict(moment='The weather of a quest: 12 kinds, thunder at every flash', sound='rain, storm, snow, fog, cold, dust, smoke and so on', now='wx:rain, wx:downpour, wx:storm, thunder, wx:snowfall, wx:blizzard, wx:cold, wx:fog, wx:sandstorm, wx:ashfall, wx:dusty, wx:smoky, wx:gloom')),
 ('wd271', 'wd272-wd278', dict(moment='Lava, fire, water, steam, bubbles, drips, a swarm or lightning in the room', sound='each its own, running on')),
 ('wd401', 'wd402-wd415', dict(moment='The enemies shout, are hurt and fall: ogres, imps, zombies, ghosts, demons, beasts, birds, reptiles, dragons, insects, plants, slimes, skeletons, statues, machines', sound='15 kinds of voice', note='library sounds; you want voices made with Gemini here (v6 to-do B36)')),
 ('wd349', 'wd350-wd366', dict(moment='A weapon swings and lands: 18 kinds, from sword and spear to bite, net and song', sound='a whoosh, then the blow')),
 ('wd370', 'wd371-wd375', dict(moment='Magic is cast and strikes: plain, fire, frost, lightning, dark, spirit', sound='each element its own')),
 ('wd391', 'wd392-wd399', dict(moment='What is struck: flesh, armour, bone, stone, metal, shell, plant, slime, spirit', sound='each its own')),
 ('s1222', 's1223-s1230', dict(where='Embassy', moment="A faction's home fills the screen (nine homes)", sound="that home's own air: church bells over the castle, war drums in the orc camp, gulls in the harbour", now='')),
]
WORDS = dict(l.split('|', 1) for l in (H / 'words.txt').read_text().splitlines())
MORE = [dict(id='x1', ch='Everywhere', where='Everywhere', moment='A notice with bad news appears', sound='a short low note', status='planned', now='bad-news', note='', loop=False, source='sound.md "Interface"')]
OVER = {'s2132': dict(status='general', now='confirm'), 's2131': dict(status='general', now='confirm'), 'wd494': dict(where="Week's report", status='planned', now='farewell'), 'rs3': dict(status='general', now='stamp'), 'rs152': dict(status='general', now='heal'), 's196': dict(now='pass'),
 's1146': dict(status='general', now='heal'), 'wd135': dict(status='silent', note='talking makes no sound by today\'s rule'), 's2102': dict(note='silence was the plan'), 'rs65': dict(where='Fort'), 's141': dict(status='missing'), 'wd477': dict(where='Faction quest'), 's1144': dict(where='Fight'),
 'rs52': dict(where='Fort screen'), 'rs214': dict(status='general', now='coins-few', note='gold always sounds as coins'), 'rs165': dict(status='general', now='coins-few', note='gold always sounds as coins'), 'rs215': dict(status='general', now='coins-few', note='gold always sounds as coins'), 'rs15': dict(status='general', now='coins-few'), 'rs47': dict(status='general', now='coins-few'), 'rs5': dict(status='general', now='coins-few'),
 's2174': dict(note='the highest hall adds a slow magical hum'), 'wd496': dict(where='Newspaper: front page'), 's1170': dict(status='general'),
 'wd307': dict(status='general'), 'wd481': dict(sound='a triumphant flourish and cheers'), 's1116': dict(where='Everywhere', moment='A speech bubble pops open: in the paper, the report, the Embassy, on a quest', sound='a tiny round pop'),
 's1140': dict(sound='all sound cut, one deep boom held, then thick glass bursting'), 'wd323': dict(where='Quest: a strange thing to try'),
 's1300': dict(status='general'), 'rs224': dict(now='')}
PLACE = [('Everywhere', ['Everywhere', 'Everywhere: big moments', 'Small boxes', 'Top bar', 'Dragging a person', 'Loot on cards', 'Any place', 'Goal or achievement popup', 'Goals', 'Achievements', 'Journal', 'World map', "A good's popup", 'Goods page', 'AI credit box', 'Saves', 'Options', 'Title screen']),
 ('A new company', ['New company']),
 ('Building the fort', ['Building', 'Building tree', 'Fort: Build', 'Fort: building', 'A building is finished', 'A building opened', "Building's page", 'Boosts over the fort', 'Fort: buildings', 'Upgrades page', 'Gate', 'Decorating', 'Fort: Decorate']),
 ('The fort alive', ['Fort', 'Fort screen', 'Jobs', 'Fort: the land outside', 'Fort: weather', 'Fort: under the ground', 'Fort: a room seen close', 'Fort: people at work', 'Fort: rooms', 'Fort: people resting', 'Fort: people talking', 'Fort: people walking', 'Fort: people in the background', 'Fort: people hurt', 'Fort: animals in the rooms', 'Fort: gate', 'Fort: Hostel', 'Fort: Captive Market', 'Fort: need buildings', 'Fort: Farm']),
 ('Decorations', ['Fort: decorations']),
 ('Rooms and their menus', ['Tavern and Dormitory', 'Need pages', 'Morale and Terror', 'Market', 'Embassy', 'War Room', 'Arsenal', 'Warehouse', 'Museum', 'Infirmary', 'Teaching screen', 'Obedience Classroom', 'Prison', 'Captive list', 'Torture Room']),
 ('People, items and relics', ["A unit's page", "Unit's page", 'Character screen', 'Roster', 'Who stays', 'Inventory', 'Relic page', 'Relics']),
 ('Opening unknowns and chests', ['Fortune', 'Opening unknowns: the hall', 'Reveal hall: opening an unknown', 'Opening a treasure chest']),
 ('Prestige', ['Prestige: a new tier', 'Prestige: a small step', 'Prestige menu', 'Prestige']),
 ('The end of the week', ['End the week?', 'Last look before the week ends', "Week's report"]),
 ('The paper', ['Weekly paper', 'Newspaper: front page', 'Newspaper: a story', 'Newspaper: small news', 'Newspaper', 'Special edition', 'Newspaper: special edition and company chronicle', "Newspaper: the year's page", 'Old papers in the cellar', 'Calendar']),
 ('Choosing a quest', ['Quest board', 'Quest board: side quests', 'Side quests', 'Choosing the squad', 'Battle items', 'Squad', 'Quest: leaving', 'Faction quest']),
 ('On a quest', ['On a quest', 'Quest: walking', 'Quest: weather', 'Quest: the place around you', 'Quest: things in a room', 'Quest under Blood Moon', 'Quest under Dread Fog', 'Quest under another condition', 'Quest: a strange thing to try', 'Quest: what the strange thing gives', 'Quest: what the strange thing does to you', 'Quest: resting', 'Quest: the fallen', 'Quest: its big moments', 'Quest lost', 'Quest: homecoming', 'Homecoming']),
 ('Fights', ['Fight: how it runs', 'Fight', 'Fight: a hit', 'Fight: weapons', 'Fight: magic', 'Fight: what is struck', 'Fight: lasting harm', 'Fight: abilities', 'Fight: enemy traits', 'Fight: enemy cries', 'Fight: battle items', 'In a fight', 'Fort: a raid', 'Raid on the fort', 'Raid at the fort', 'After a fight'])]
NAME = {'Everywhere: big moments': 'Everywhere', 'Any place': 'Everywhere', 'Small boxes': 'Questions and warnings', 'Goal or achievement popup': 'Goals', "Building's page": 'A building opened', 'Boosts over the fort': 'A building opened', 'Fort: Build': 'Building', 'Fort: buildings': 'Building', 'Fort: building': 'The building animation', 'A building is finished': 'The building animation', 'Upgrades page': 'Upgrades', 'Gate': 'Upgrades', 'Fort: Decorate': 'Decorating',
 'Fort': 'The fort on the screen', 'Fort screen': 'The fort on the screen', 'Jobs': 'The fort on the screen', 'Fort: gate': 'Fort: people walking', 'Fort: rooms': 'Fort: people at work', 'Fort: Hostel': 'Newcomers found', 'Fort: Captive Market': 'Newcomers found', 'Fort: need buildings': 'Newcomers found', 'Fort: Farm': 'Fort: people at work', 'Need pages': 'Tavern and Dormitory', "Unit's page": "A unit's page", 'Relics': 'Relic page', 'Reveal hall: opening an unknown': 'Opening unknowns: the hall', 'Prestige': 'Prestige: a new tier',
 'Last look before the week ends': 'End the week?', 'Newspaper': 'Newspaper: small news', 'Newspaper: special edition and company chronicle': 'Special edition', "Newspaper: the year's page": 'Special edition', 'Quest board: side quests': 'Side quests', 'Squad': 'Choosing the squad', 'Quest under Blood Moon': 'Blood Moon, Dread Fog and other conditions', 'Quest under Dread Fog': 'Blood Moon, Dread Fog and other conditions', 'Quest under another condition': 'Blood Moon, Dread Fog and other conditions',
 'Quest: its big moments': 'The quest ends', 'Quest lost': 'The quest ends', 'Quest: resting': 'On a quest', 'Quest: the fallen': 'On a quest', 'Homecoming': 'Quest: homecoming', 'Fight': 'Fight: how it runs', 'In a fight': 'Fight: how it runs', 'After a fight': 'Fight: how it runs', 'Fort: a raid': 'A raid on the fort', 'Raid on the fort': 'A raid on the fort', 'Raid at the fort': 'A raid on the fort', 'Quest: a strange thing to try': 'A curio: trying it', 'Quest: what the strange thing gives': 'A curio: what it gives', 'Quest: what the strange thing does to you': 'A curio: what it does to you', 'Faction quest': 'Quest: leaving', 'Fort: decorations': 'Decorations in the fort', 'Weekly paper': 'The paper itself', 'Newspaper: front page': 'Front-page news', 'Newspaper: small news': 'Small news', 'Newspaper: a story': 'What a story brings'}
def build():
    out = set(ids(DROP)); bad = [i for i in out if i not in A]; assert not bad, bad
    for k, o, w in JOIN:
        O = list(ids(o)); R = [A[k]] + [A[i] for i in O]; assert k not in out
        now = w.get('now', ', '.join(dict.fromkeys(x['now'] for x in R if x['now']))); A[k] = {**A[k], 'note': '', **w, 'now': now}; out |= set(O)
    for k, w in OVER.items(): assert k in A and k not in out, k; A[k] = {**A[k], **w}
    for k, w in WORDS.items(): assert k in A and k not in out, k; A[k] = {**A[k], 'moment': w}
    L = list(MORE); seen = set()
    for ch, W in PLACE:
        for w in W:
            for i, r in A.items():
                if i not in out and r['where'] == w: L.append(dict(id=i, ch=ch, where=NAME.get(w, w), moment=r['moment'], sound=r['sound'], status=r['status'], now=r['now'], note=r.get('note') or '', loop=bool(r.get('loop')), source=r['source'])); seen.add(i)
    left = [(i, r['where']) for i, r in A.items() if i not in out and i not in seen]; assert not left, left[:40]
    o = {}  # rows of one place stand together
    for r in L: o.setdefault((r['ch'], r['where']), []).append(r)
    return [r for v in o.values() for r in v]
if __name__ == '__main__':
    L = build(); (H / 'list.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in L) + '\n]\n')
    print(len(A), 'found', len(L), 'left', collections.Counter(r['status'] for r in L))
    for ch, _ in PLACE: print(ch, dict(collections.Counter(r['status'] for r in L if r['ch'] == ch)))
