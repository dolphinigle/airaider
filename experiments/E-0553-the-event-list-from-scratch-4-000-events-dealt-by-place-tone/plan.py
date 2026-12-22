"""The whole event list in numbers (the designer, 2026-12-22: "list each category of events, ALL OF THEM, so that summed they become the total events you make ...
for things like per personality, do name how many per personality etc, put the math there"). python3 plan.py OUT.html -> checks the sums, writes table/plan.json and the page."""
import json, sys, html
h = html.escape
PERS = 'Brave, Craven, Calm, Wrathful, Humble, Proud, Patient, Reckless, Gregarious, Quiet, Kind, Cruel, Stubborn, Fickle, Zealous, Cynical, Chaste, Lustful, Temperate, Greedy, Honest, Deceitful, Diligent, Lazy'
BACK = 'Soldier, Officer, Knight, Mercenary, Fighter, Jailer, Thug, Bandit, Thief, Assassin, Farmer, Hunter, Nomad, Wanderer, Sailor, Laborer, Freed Thrall, Smith, Craftsman, Engineer, Tailor, Cook, Attendant, Merchant, Scholar, Scientist, Healer, Apprentice, Wizard, Witch, Priest, Monk, Shaman, Noble, Official, Courtier, Entertainer, Artist'
DISP = 'Brainwashed, Captured noble, Charmer, Cheerful survivor, Cold, Defiant, Devoted, Docile, Dramatic, Earnest worker, Enduring, Fearful, Masochistic, Menacing, Obsessive, Resentful, Resigned, Schemer, Serene, Shy, Unruffled, Broken will, Perfectly trained, Content in slavery, Longing, Willing, Blind loyalty, Violent, Gagged defiant, Gagged obedient'
JOBS = "Farm, Pasture, Hunter's Lodge, Work Yard, Mine, Workshop, Tailor, Smithy, Alchemy Lab, Apothecary, Kitchen, Brewery, Shrine, Mage Tower, Scriptorium, Atelier, Mess Hall, Tavern, Bathhouse, Laundry, Infirmary, Common Room, Dormitory, Library, Colosseum, Salon, Tournament Grounds, Museum, Garden, Zoo, Guild Hall, Armory, Port, Torture Chamber, Pillory Hall, Watchtower, Captive Market, Broker's Hall, Inn, Training Ground, Training Pit, Embassy"
FAC = 'Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes, Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde'
PEO = 'northerners, westerners, easterners, southerners, wolfkin, catfolk, elves, dragonkin, orcs'
FOES = 'Insects, Slimes, Ghosts, Cultists, Demons, Devils, Greenskins, Mermen, Zombies, Gargoyles, Plants, Dragons, Skeletons, Eldritch, Vampires, Inquisitors, Ensorcelled thralls, Spirits, Golems, Constructs, Celestials, Bandits, Slavers, Soldiers, Tribesmen, Beasts'
R = []  # (category, what, the things: a list or None, what a thing is called, events each, stars 1-5, a note)
def row(cat, what, things, unit, each, stars, note=''):
    T = things.split(', ') if isinstance(things, str) else None; n = len(T) if T else things
    assert n * each == sum(stars), (what, n * each, sum(stars)); R.append(dict(cat=cat, what=what, names=T, unit=unit, count=n, each=each, stars=list(stars), note=note, total=sum(stars)))
C = "Anybody, any week"
for what, *s in [('One person on an ordinary day', 110, 34, 18, 6, 2), ('Two people together', 100, 28, 10, 2, 0), ('The whole company together: meals, games, evenings', 60, 20, 12, 5, 3), ('A moment with no story: snow, light, a view', 80, 0, 0, 0, 0), ('Animals at the fort', 42, 10, 6, 2, 0),
                 ('Small mishaps and losses', 40, 14, 6, 0, 0), ('Visitors: pedlars, singers, strangers', 36, 20, 16, 9, 4), ('Somebody asks us for help', 8, 10, 14, 9, 4), ('Something found', 8, 8, 12, 9, 4), ('Thieves, cheats and trouble', 4, 8, 13, 8, 3)]: row(C, what, 1, '', sum(s), s)
C = "A merc's own nature"
row(C, 'Personality', PERS, 'personalities', 3, (48, 16, 8, 0, 0), 'Each gets two small ones (1★), one good and one bad, and one bigger.')
row(C, 'What they were before', BACK, 'backgrounds', 5, (114, 38, 30, 6, 2))
row(C, 'Body and looks', 'strong, weak, tough, frail, nimble, clumsy, clever, dim, handsome or beautiful, ugly, tall, short, sharp-eyed, scarred', 'traits', 4, (28, 21, 7, 0, 0))
row(C, 'Build', 'Hunk, Muscular, Beefy, Burly, Chubby, Lean, Mature, Slender, Curvy, Voluptuous, Athletic, Thick', 'builds', 2, (12, 12, 0, 0, 0))
row(C, 'Temper', 'Depressive, Pessimist, Optimist, Sanguine', 'tempers', 4, (8, 8, 0, 0, 0))
row(C, 'Where they are in life', 'new to the company, a year with us, the only one of their people, just levelled up, first kill, a master of their skill, in high spirits, in low spirits, away on a loan, in a lesson, no work this week, a 5★ merc', 'situations', 5, (24, 24, 8, 4, 0))
C = 'Two of our people'
row(C, 'What they are to each other', 'friends, best friends, rivals, sworn enemies, lovers, engaged, married, exes', 'relationships', 10, (40, 28, 8, 4, 0))
row(C, 'Family', 'parent and grown child, brothers and sisters', 'kinds', 15, (16, 8, 4, 2, 0))
row(C, 'Opposite personalities', 'Brave and Craven, Calm and Wrathful, Humble and Proud, Patient and Reckless, Gregarious and Quiet, Kind and Cruel, Stubborn and Fickle, Zealous and Cynical, Chaste and Lustful, Temperate and Greedy, Honest and Deceitful, Diligent and Lazy', 'pairs', 5, (36, 18, 6, 0, 0))
row(C, 'Two of the same personality', PERS, 'personalities', 1, (16, 8, 0, 0, 0))
row(C, 'Other mixes of two personalities', 60, 'mixes', 1, (36, 18, 6, 0, 0), 'Only the mixes that give a good story, such as a proud merc and a kind one. There are 264 possible.')
row(C, 'Two different peoples', 36, 'pairs', 1, (24, 12, 0, 0, 0), 'Every pair of the nine peoples once: an orc and an elf, a wolfkin and a catfolk.')
C = 'A merc and a thrall'
row(C, "By the merc's personality", PERS, 'personalities', 4, (48, 32, 12, 4, 0))
row(C, "By the thrall's disposition", DISP, 'dispositions', 3, (60, 24, 6, 0, 0))
row(C, 'By what is between them', 'a guard and a thrall, a healer and a sick thrall, working side by side, a merc who was once a thrall, the same people, old enemies, a master and the thrall who serves them, a teacher and a learner', 'situations', 8, (32, 16, 12, 4, 0))
C = 'The thralls'
row(C, 'One thrall, by disposition', DISP, 'dispositions', 5, (90, 45, 12, 3, 0))
row(C, 'One thrall, by people', PEO, 'peoples', 3, (18, 9, 0, 0, 0))
row(C, 'All the thralls', 'at work, at night, at meals, being punished, a new one arrives, sick or hurt, the weather, plotting or hoping', 'moments', 9, (40, 16, 12, 2, 2))
C = 'Work at a building'
row(C, 'Ordinary and bigger days at a job', JOBS, 'buildings with a job', 9, (210, 126, 42, 0, 0), 'Each building gets five 1★, three 2★ and one 3★.')
row(C, 'Huge days at a job', 32, 'picked buildings', 1, (0, 0, 0, 27, 5), 'Masterpieces, disasters and discoveries, where the building suits one.')
C = 'A need or a comfort in use'
row(C, "Each thing the mercs' needs use", 67, 'things', 1, (67, 0, 0, 0, 0), '10 each for food, drink, washing, clothing, medicine and leisure, and 7 for the bedrooms.')
row(C, "Each thing the thralls' needs use", 42, 'things', 1, (42, 0, 0, 0, 0), '14 each for food, discipline and care.')
row(C, 'Each switch on a building', 99, 'switches', 1, (99, 0, 0, 0, 0), '33 buildings with 3 each, such as Copying at the Library.')
row(C, 'A need going very well or badly', "mercs' food, drink, washing, clothing, medicine, leisure, bedrooms, thralls' food, thralls' discipline, thralls' care", 'needs', 4, (0, 40, 0, 0, 0))
C = 'One of the nine peoples'
row(C, 'In each season (4 seasons × 2)', PEO, 'peoples', 8, (54, 18, 0, 0, 0))
row(C, 'Their customs, food and home', PEO, 'peoples', 8, (45, 18, 9, 0, 0))
C = 'On the quest'
row(C, 'The kind of place', 'wilderness, frozen mountains, caves, waterside, wastes, ruins, settlement, stronghold, sanctum, otherworld', 'kinds of place', 12, (40, 40, 30, 10, 0))
row(C, 'The enemy they met', FOES, 'enemies', 3, (13, 26, 26, 13, 0))
row(C, 'The weather there', 'clear, rain, storm, snowfall, fog, sandstorm, ashfall, gloom, dust, smoke, cold snap', 'weathers', 4, (22, 11, 11, 0, 0))
row(C, 'How it went', 'won, lost, somebody went down, somebody shone', 'outcomes', 10, (12, 12, 12, 4, 0))
row(C, 'On the road', 'setting out, the campfire, a night at an inn, people they met, a detour, the way home', 'moments', 13, (40, 24, 8, 3, 3))
C = 'The whole company'
row(C, 'The seasons', 'spring, summer, autumn, winter', 'seasons', 10, (16, 12, 8, 2, 2))
row(C, 'The land around the fort', 'plains, forest, jungle, riverlands, savanna, hills, mountains, waterside, marsh, taiga, tundra, desert, volcanic', 'lands', 4, (26, 13, 13, 0, 0))
row(C, 'Buildings where nobody works', 'Gate, War Room, Arsenal, Reliquary, Market, Contracts Office, Warehouse, Prison, Thrall Mess, Discipline Yard, Captive Yard', 'buildings', 4, (22, 22, 0, 0, 0))
row(C, 'Our stores', 'far too much of something, almost out of something', 'states', 20, (10, 14, 12, 4, 0))
row(C, 'Our gold', 'rich, nearly broke', 'states', 12, (4, 4, 8, 4, 4))
row(C, 'Holy days, feasts and fight nights', 1, '', 25, (10, 8, 3, 2, 2))
row(C, 'Being well known', 1, '', 25, (0, 5, 8, 8, 4), 'Any time after we are famous; the fame steps themselves are in part 2.')
C = 'The captives'
row(C, 'A captive, by disposition', DISP, 'dispositions', 2, (24, 24, 12, 0, 0))
row(C, 'What is happening to them', 'just brought in, in the cells, in training, a buyer looks, family offers a ransom, sold', 'moments', 15, (36, 36, 18, 0, 0))
C = 'The factions'
row(C, 'How much a faction likes us (5 levels × 2)', FAC, 'factions', 10, (18, 27, 27, 12, 6), 'Hates us, cold, friendly, trusts us, honours us.')
row(C, 'What two factions are doing', 'war, military alliance, trade war, trade alliance, cold war, spy alliance', 'kinds', 10, (12, 15, 15, 12, 6))
C = 'Rare and huge (4★ and 5★ only)'
row(C, 'By theme', 'dragons and great beasts, gods and spirits, old magic, disasters, treasure, armies and sieges, legends who come to us, plagues and curses, the walking dead, kings and queens, monsters from the deep, wonders of the sky', 'themes', 22, (0, 0, 0, 120, 144))
P1 = list(R); R = []
def fixed(what, things, unit, each, versions, when, note='', texts=None, done=''):
    T = things.split(', ') if isinstance(things, str) else None; n = len(T) if T else things
    R.append(dict(what=what, names=T, unit=unit, count=n, each=each, total=n * each, texts=texts or n * each * versions, versions=versions if not texts else None, when=when, note=note, done=done))
fixed('We become more famous', 19, 'fame steps', 18, 1, 'We reach a new fame step', '19 steps × 9 lands × 2: one from the faction there and one not about it.', done='written')
fixed('A faction does something for us for the first time', FAC, 'factions', 10, 0, 'Favour 10, 20, 40, 80, 160, 320, 640 or 1000', 'First work, two blueprints, four recruits, three gifts. The early ones are told 3 or 4 ways and the late ones 2, because most games reach the early ones.', texts=225, done='22 in the pilot')
fixed('A building opens', "Inn, Warehouse, Prison", 'buildings', 1, 4, 'The week after we build it')
fixed('The Embassy opens', FAC, 'factions', 1, 4, 'The week after we build it', 'The faction most of our mercs come from sends its envoy.')
fixed('The calendar', 'winter comes, spring returns, the new year', 'days', 8, 1, 'Every year', 'Eight stories each, so eight years pass before one repeats.')
fixed('Raiders are coming', 'bandits, slavers, rogue soldiers, tribal raiders, wild beasts', 'raiders', 5, 4, 'The raid is sighted')
fixed('The raid hit us', 'bandits, slavers, rogue soldiers, tribal raiders, wild beasts', 'raiders', 2, 4, 'We did not stop it in time')
fixed('We owe a faction', FAC, 'factions', 3, 4, 'Favour falls too low', 'We fall into debt, the collectors come, the debt is settled.')
fixed('A captive or thrall escapes', 1, '', 10, 4, 'Now and then, while we hold any', 'Ten ways to get out. Each puts the hunt on the quest board.')
fixed('Two factions start or stop something', FAC, 'factions', 12, 1, 'It begins or it ends', '6 kinds (war, alliances, trade war, cold war) × 2 (begins, ends).')
fixed('Something changes between two of us', 'friends, good friends, best friends, rivals, sworn enemies, drifting apart, making peace, falling in love, engaged, the wedding, trouble, breaking up, divorced, back together, lost family found, family in chains', 'turns', 4, 4, 'It happens between them')
fixed('News from home', PEO, 'peoples', 5, 2, 'Now and then', 'A good letter, a bad letter, homesick, an old comrade, worried for home. One version for a man, one for a woman.')
fixed('A year with the company', 1, '', 4, 4, "A merc's anniversary")
P2 = R
tot1 = [sum(r['stars'][i] for r in P1) for i in range(5)]; n1, n2 = sum(tot1), sum(r['total'] for r in P2); t2 = sum(r['texts'] for r in P2)
CATS = list(dict.fromkeys(r['cat'] for r in P1)); print(tot1, n1, n2, n1 + n2, 'texts', n1 * 4, t2)
for c in CATS: print(f'{sum(r["total"] for r in P1 if r["cat"] == c):5} {c}', [sum(r['stars'][i] for r in P1 if r['cat'] == c) for i in range(5)])
if __name__ == '__main__':
    assert tot1 == [2000, 1000, 500, 300, 200], tot1
    json.dump(dict(random=P1, fixed=P2), open('table/plan.json', 'w'), ensure_ascii=False, indent=1)
    ST = lambda v: ' '.join(f'<span>{i}★ {n:,}</span>' for i, n in enumerate(v, 1) if n)
    def what(r): return f'<b>{h(r["what"])}</b>' + (f'<small>{h(r["note"])}</small>' if r['note'] else '') + (f'<small class=n>{h(", ".join(r["names"]))}</small>' if r['names'] else '')
    def math(r): return f'{r["count"]} {h(r["unit"])} × {r["each"]}' if r['unit'] else 'one group'
    key = lambda i: f'k{i}'; W = {c: sum(r['total'] for r in P1 if r['cat'] == c) for c in CATS}; F = 'Events the game sets off itself'; top = max(max(W.values()), n2)
    bars = ''.join(f'<a href="#{key(i)}"><span>{h(c)}</span><i style="width:{n / top * 100:.1f}%"></i><b>{n}</b></a>' for i, (c, n) in enumerate([*W.items(), (F, n2)]) )
    o = ''
    for i, c in enumerate(CATS):
        P = [r for r in P1 if r['cat'] == c]
        o += f'<section id={key(i)}><h2>{h(c)} <em>{W[c]}</em></h2><table class=stack><thead><tr><th>What it is about<th>The math<th>Events<th>By stars</thead><tbody>' + ''.join(f'<tr><td>{what(r)}</td><td>{math(r)}</td><td class=t>{r["total"]}</td><td class=s>{ST(r["stars"])}</td></tr>' for r in P)
        o += f'<tr class=sum><td>Together</td><td>{" + ".join(str(r["total"]) for r in P) if len(P) > 1 else ""}</td><td class=t>{W[c]}</td><td class=s>{ST([sum(r["stars"][k] for r in P) for k in range(5)])}</td></tr></tbody></table></section>'
    o += f'<section id={key(len(CATS))}><h2>{F} <em>{n2}</em></h2><p>These never come from the weekly draw. Each one comes when its moment comes.</p><table class=stack><thead><tr><th>What it is about<th>The math<th>Events<th>When it comes</thead><tbody>' + ''.join(f'<tr><td>{what(r)}</td><td>{math(r)}</td><td class=t>{r["total"]}</td><td>{h(r["when"])}</td></tr>' for r in P2)
    o += f'<tr class=sum><td>Together</td><td>{" + ".join(str(r["total"]) for r in P2)}</td><td class=t>{n2}</td><td></td></tr></tbody></table></section>'
    page = f"""<!DOCTYPE html><html lang=en><head><meta charset=utf-8><title>All the events</title><meta name="claude:search" content="The full list of event kinds for a fantasy mercenary-company game, with how many events each kind gets and the sums behind every number. A bar for each kind on top, then one table a kind."><meta name=viewport content="width=device-width">
<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600&family=Sofia+Sans+Condensed:wght@800&display=swap"><style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#120d0b);--ink:light-dark(#111,#f6efec);--dim:light-dark(#5c5552,#b5a9a4);--line:light-dark(#ddd6d3,#3a2f2b);--hot:#ff4a1c;--soft:light-dark(#fff0eb,#2a1610)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 'Instrument Sans',system-ui,sans-serif;overflow-x:clip}}main{{max-width:1160px;margin:auto;padding:36px 20px 80px}}
h1,h2,.bars b,.t{{font-family:'Sofia Sans Condensed',Impact,'Arial Narrow',sans-serif;font-weight:800;line-height:1.05}}h1{{font-size:clamp(38px,6vw,52px);margin:0 0 10px}}h2{{font-size:34px;margin:56px 0 10px;display:flex;justify-content:space-between;gap:16px;border-bottom:3px solid var(--ink);padding-bottom:8px}}h2 em{{font-style:normal;color:var(--hot)}}
p{{max-width:68ch;margin:0 0 14px}}.bars{{margin:26px 0 0}}.bars a{{display:grid;grid-template-columns:230px minmax(0,1fr) 52px;gap:12px;align-items:center;color:inherit;text-decoration:none;padding:3px 0}}.bars a:hover span,.bars a:focus-visible span{{text-decoration:underline}}.bars i{{height:26px;background:var(--hot)}}.bars b{{font-size:22px;text-align:right}}
table{{width:100%;border-collapse:collapse}}th{{text-align:left;font-size:14px;color:var(--dim);font-weight:600;padding:6px 14px 6px 0}}td{{border-top:1px solid var(--line);padding:11px 14px 11px 0;vertical-align:top}}td:nth-child(1){{width:50%}}td:nth-child(2){{width:21%}}small{{display:block;font-size:14px;margin-top:2px}}small.n{{color:var(--dim)}}.t{{font-size:22px}}.s span{{white-space:nowrap;margin-right:8px;font-size:15px}}.sum td{{background:var(--soft);border-top:2px solid var(--ink);font-weight:600}}.sum td:first-child{{padding-left:10px}}
@media(max-width:600px){{.bars a{{grid-template-columns:minmax(0,1fr) 48px}}.bars i{{grid-row:2;height:14px}}.bars b{{grid-row:2;font-size:18px}}.bars span{{grid-column:1/-1}}td:nth-child(n){{width:auto}}table{{font-size:15px}}.stack thead{{display:none}}.stack tr{{display:block;padding:10px 0;border-top:1px solid var(--line)}}.stack td{{display:block;border:0;padding:2px 0}}.t::after{{content:' events'}}.sum td{{padding-left:10px}}}}
</style></head><body><main><h1>All the events: {n1 + n2:,}</h1>
<p>{n1:,} are drawn by chance, at most one a week. The other {n2} come when something happens, such as a wedding or a raid.</p>
<p>The {n1:,} by size: {", ".join(f"{t:,} at {i}★" for i, t in enumerate(tot1, 1))}. About 60% are good and 40% bad. Each has four versions, so the people in it can be men, women or both.</p>
<nav class=bars>{bars}</nav>{o}</main></body></html>"""
    open(sys.argv[1], 'w').write(page)
