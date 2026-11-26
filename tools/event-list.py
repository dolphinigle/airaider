# Events page, "Event list" tab: the list as data; rewrites the tab of docs/design/events.artifact.html (D-1103 points 476-478).
#   python3 -I tools/event-list.py docs/design/events.artifact.html
import html, sys
H, N, O = 'headline', 'news', 'notice'
# building, -10, -50, +10, +50, -100, +100, -100 for 4 weeks
B = [
 ('Farm', 'Scarecrow Toppled', 'Locust Summer', 'Kind Rains', 'Bumper Harvest', 'Blight', 'Miracle Harvest', 'The Great Blight'),
 ('Pasture', 'Broken Fence', 'Stampede', 'Green Grass', 'Calving Season', 'Wolves in the Fold', 'Fat Herds', 'The Cattle Plague'),
 ("Hunter's Lodge", 'Scarce Game', 'Empty Woods', 'Fresh Tracks', 'Great Migration', 'Game Fled', 'Teeming Woods', 'The Silent Forest'),
 ('Work Yard', 'Rotted Timber', 'Flooded Yard', 'Dry Logs', 'Windfall Grove', 'Yard Fire', 'Timber Bonanza', 'The Great Fire'),
 ('Mine', 'Loose Rubble', 'Shaft Collapse', 'Shallow Vein', 'Rich Seam', 'Flooded Shafts', 'Mother Lode', 'The Deep Collapse'),
 ('Workshop', 'Warped Boards', 'Woodworm Scare', 'Seasoned Lumber', "Master Joiner's Visit", 'Tools Stolen', 'Guild Commission', 'The Workshop Burns'),
 ('Tailor', 'Moth Season', 'Dye Spill', 'Fine Flax', 'Silk Caravan', 'Bolt Rot', 'Royal Order', 'The Moth Plague'),
 ('Smithy', 'Damp Coal', 'Cracked Anvil', 'Good Draught', 'Forge Fever', 'Bellows Burst', 'Star-Metal Week', 'The Forge Goes Cold'),
 ('Alchemy Lab', 'Cloudy Vials', 'Volatile Batch', 'Clear Spring', 'Inspired Brew', 'Tainted Reagents', "Philosopher's Week", 'The Lab Explosion'),
 ('Kitchen', 'Smoky Hearth', 'Grease Fire Scare', 'Sharp Knives', "Cook's Inspiration", 'Spoiled Larder', 'Feast Masters', 'The Kitchen Fire'),
 ('Shrine', 'Quiet Prayers', 'Doubt Among the Faithful', 'Pilgrim Visit', 'Blessed Week', 'Desecration', 'Divine Favour', 'The Gods Turn Away'),
 ('Laboratory', 'Static Haze', 'Short-Circuited Coils', 'Charged Air', 'Storm Overhead', 'Coil Meltdown', 'Lightning Harvest', 'The Great Burnout'),
]
NEED = [('Hygiene', 'Mud Season', 'Bath Day'), ('Food', 'Hungry Week', 'Feast Day'), ('Drink', 'Heat Wave', 'Open Cellar'),
        ('Clothing', 'Cold Snap', 'Clothing Drive'), ('Entertainment', 'Dull Week', 'Festival Week'), ('Medicine', 'Cough Season', "Healer's Fair")]
TNEED = [('Food (the Thrall Mess)', 'Lean Rations', 'Charity Bread'), ('Discipline', 'Restless Cells', 'Iron Calm'), ('Wellbeing', 'Damp Cells', 'Fresh Straw')]
R1 = 'a rumour 1 week ahead'
G = []  # (id, title, note, rows, status) row = (name, class, star, forecast, does, tag)
r = []
for b, dm, ds, um, us, dx, ux, cat in B:
    r += [(dm, H, '1★', R1, f'{b} goods −10%, 1 week', ''),
          (ds, H, '2★', R1, f'{b} goods −50%, 1 week', ''),
          (dx, H, '3★', R1, f'{b} goods −100%, 1 week', 'new'),
          (cat, H, '4½★', 'a rumour 2 weeks ahead', f'{b} goods −100%, 4 weeks', 'new'),
          (um, H, '1★', 'none', f'{b} goods +10%, 1 week', ''),
          (us, H, '2★', 'none', f'{b} goods +50%, 1 week', ''),
          (ux, H, '3★', 'none', f'{b} goods +100%, 1 week', 'new')]
G.append(('prod', 'The director: production', 'Only for buildings that are built (point 478). Seven a building: −10%, −50%, −100% and the 4-week −100% catastrophe; +10%, +50%, +100%. The higher the star, the later it can come and the more of them are bad: the late game is mostly scary, with an occasional good one (RimWorld\'s way).', r, 'reviewed'))
r = []
for n, d, f in NEED:
    r += [(d, H, '1½★', R1, f'{n} used ×2, 1 week', ''), (f, H, '1½★', 'none', f'{n} met free, 1 week', '')]
for n, d, f in TNEED:
    r += [(d, H, '1½★', R1, f'thralls\' {n} used ×2, 1 week', 'new'), (f, H, '1½★', 'none', f'thralls\' {n} met free, 1 week', 'new')]
G.append(('needs', 'The director: needs', 'The mercs\' six needs, and the thralls\' three, which come only once the company holds thralls (point 478).', r, 'reviewed'))
r = [('Blood Moon', H, '2½★', R1, 'all quests: foes +40%, rewards +40%, 1 week', ''),
     ('Dread Fog', H, '2★', R1, 'all quests: the squad starts at half HP, rewards +30%, 1 week', '')]
REG = [('the north (tundra, taiga)', 'Blizzard', 'Thaw Roads'), ('the mountains (mountains, volcanic)', 'Rockfall Season', 'Ore Rush'),
       ('the woods (forest, jungle)', 'Overgrowth', 'Hunting Season'), ('the dry lands (desert, savanna)', 'Sandstorm', 'Caravan Season'),
       ('the waters (riverlands, marsh, waterside)', 'Floods', 'Fishing Fair'), ('the open lands (plains, hills)', 'Bandit Summer', 'Harvest Fair')]
for reg, d, g in REG:
    r += [(d, H, '1½★', R1, f'quests in {reg}: foes +25%, rewards +25%, 1 week', 'new'),
          (g, H, '1½★', 'none', f'quests in {reg}: gold +25%, 1 week', 'new')]
r += [('Foul Weather', '—', '—', '—', 'replaced by the regional dangers', 'cut'), ('Favourable Omens', '—', '—', '—', 'replaced by the regional boons', 'cut'),
      ("Hero's Welcome", '—', '—', '—', 'replaced by the regional boons', 'cut')]
G.append(('quests', 'The director: quests', 'Blood Moon loses its extra foe (point 478). Every danger that makes foes stronger also raises the rewards, by the same share (point 478; Claude\'s reading of "extra rewards"); the balance pass checks it on paper.', r, 'reviewed'))
r = [('Market Closed', H, '1★', R1, 'the Market is closed: no goods to buy or sell, 1 week (was Washed-Out Road)', ''),
     ('Windfall Cart', H, '1★', 'none', 'gives goods worth about one or two mercs\' WP a week, growing with Prestige', ''),
     ('Wandering Sellsword', H, '2★', 'none', 'gives a recruit ticket (needs a free room)', ''),
     ('A Veteran Seeks Work', H, '3★', 'none', 'gives a rarer recruit ticket; from mid Prestige, "drawn by your company\'s name"; rarer', 'new'),
     ('A Famed Blade Arrives', H, '4★', 'none', 'gives a rare recruit ticket; high Prestige only, "your fame reached them"; rare', 'new'),
     ("Peddler's Find", H, '2★', 'none', 'gives a Material ticket (needs the Forge)', 'new'),
     ("Salvager's Prize", H, '3★', 'none', 'gives a rarer Material ticket; from mid Prestige; rarer', 'new'),
     ("A Relic Hunter's Gift", H, '4★', 'none', 'gives a rare Material ticket; high Prestige only; rare', 'new'),
     ('A Deserter Caught', H, '2★', 'none', 'gives a captive ticket (needs a free cell)', 'new'),
     ('A Bounty Delivered', H, '3★', 'none', 'gives a rarer captive ticket; from mid Prestige; rarer', 'new'),
     ('A Notorious Prisoner', H, '4★', 'none', 'gives a rare captive ticket; high Prestige only; rare', 'new'),
     ('Refugees', H, '2★', 'none', 'gives 2 or 3 low-star free recruits (each needs a free room)', 'new'),
     ('Travelling Merchant', '—', '—', '—', 'obsolete: the Market has no worker now', 'cut'), ('Mercenary Caravan', '—', '—', '—', 'removed', 'cut'),
     ('Quiet Road', '—', '—', '—', 'removed', 'cut'), ('Found Cache', '—', '—', '—', 'removed (a free Unknown); replaced by the Material and captive gifts', 'cut')]
G.append(('market', 'The director: Market and visitors', 'Each free ticket has rarer versions, rarer to happen and locked behind higher Prestige; their text says your Prestige drew them (point 478). Each needs its own: a free room, the Forge, a free cell.', r, 'reviewed'))
r = [('Rumour', N, '1★', '—', 'news only: "word is, next week: Shaft Collapse". Posted for every bad event, as far ahead as its forecast (point 478)', 'new')]
G.append(('rumours', 'Rumours: the forecast as an event', 'A forecast is itself an event, news only, never a popup (point 478). Every bad event has one.', r, 'reviewed'))
r = [('Winter Comes', H, '2★', 'on the calendar all year', 'condition: Winter, the gatherers\' food −100%, 3 weeks', ''),
     ('Spring Returns', N, '1★', 'on the calendar', 'Winter\'s condition ends', 'new'),
     ('The New Year', N, '1★', 'on the calendar', 'the front page: "Year N in review", the year\'s rarest memories', 'new')]
G.append(('cal', 'The calendar', 'Winter as an event and a condition (point 478: "a good idea").', r, 'reviewed'))
r = [('The Inn Opens', H, '3★', 'none', 'gives two recruit tickets', ''),
     ('Market Day', '—', '—', '—', 'cut (point 479): its gift was the Travelling Merchant\'s stall, now obsolete', 'cut'),
     ('The Warehouse Opens', H, '3★', 'none', 'gives one Uncommon consumable', ''),
     ('The Embassy Opens', H, '3★', 'none', 'gives +10 favour with the faction of the race your mercs are most of (a random one on a tie)', 'new')]
G.append(('keys', 'Milestones (once a game)', 'v5\'s three, plus the Embassy (point 478).', r, 'reviewed'))
r = [('Raiders Sighted', H, '3★', '2 weeks', 'deals the raid, a special quest due in 2 weeks; the raider is a faction in debt, or bandits', 'new'),
     ('Raid Beaten', N, '3★', 'none', 'the next raid comes a step harder', 'new'),
     ('Raided', H, '3★', 'none', 'the raid left or lost: gold taken; gives everyone the "Raided" moodlet', 'new')]
r = [('Escape Attempt', H, '3★', R1, 'a captive or thrall breaks out: deals a special quest to catch them, due in 1 week; left or lost, they are gone. Only while the company holds captives or thralls', 'new')]
G.append(('cells', 'Captives and thralls', 'Accepted with the escape attempt only (point 479; the ransom offer is out). It is the one event that can cost a unit, through its special quest: an exception to "no unit lost to an event", for the designer to confirm.', r, 'reviewed'))
G.append(('raids', 'Raids and special quests', 'To go through later, one category at a time (point 478).', r, 'later'))
r = []
for s, w in [('War', 'combat quests'), ('Military Alliance', 'combat quests'), ('Trade War', 'goods and relic requests'), ('Trade Alliance', 'goods and relic requests'), ('Cold War', 'loans and captive sales'), ('Intelligence Alliance', 'loans and captive sales')]:
    r.append((f'{s} between A and B', H, '3★', '3 weeks', f'condition: {s}, 10 weeks: +0.5 of the two factions\' work a week ({w})', 'new'))
r += [('A conflict ends', N, '2★', 'none', 'the winner, told as flavour', 'new'), ('An alliance ends', N, '1★', 'none', 'none', 'new'),
      ('A gift from a faction (the value lane)', N, 'the prize\'s', 'none', 'gives the value lane\'s prize (goods, gold, items)', 'new'),
      ('A gift from a faction (the second lane)', N, 'the prize\'s', 'none', 'gives recruits or captives of the faction\'s kind', 'new'),
      ('A blueprint from a faction', N, '4★', 'none', 'gives a race\'s search, or the faction\'s T5 blueprint', 'new')]
G.append(('factions', 'Factions', 'To go through later (point 478).', r, 'later'))
r = [('Became friends', O, '2★', 'none', 'none', ''), ('Became good friends / best friends', O, '2½★ / 3★', 'none', 'none', ''),
     ('Became rivals / nemeses', O, '2★ / 3★', 'none', 'none', ''), ('Fell in love', O, '3★', 'none', 'gives both: Fell in love (+10, 6 weeks)', ''),
     ('Engaged', N, '3★', 'none', 'none', ''), ('Wedding', N, '5★', 'none', 'gives both: Got married (+20, 24 weeks); the rest: At the wedding (+3, 4 weeks)', ''),
     ('Broke up', O, '3★', 'none', 'gives Dumped (−15, 12 weeks) to the one left, Broke it off (−5, 6 weeks) to the other', ''),
     ('Divorced', N, '4★', 'none', 'gives Divorced (−20, 24 weeks) to the one left, Broke it off to the other', ''),
     ('Made up', O, '3★', 'none', 'none (exes back together, once)', ''), ('Kin found', O, '2★', 'none', 'a new hire or captive is kin of someone in the company', '')]
G.append(('rel', 'Relationships', 'To go through later (point 478).', r, 'later'))
r = [("Rivals' Brawl", N, '2★', 'none', 'two rivals: gives both "Bruised" (−3, 2 weeks)', 'new'),
     ('Drinking Contest', N, '2★', 'none', 'two friends: gives both "Good Night" (+3, 2 weeks)', 'new'),
     ('Letter from Home', N, '1½★', 'none', 'a merc with off-screen kin: gives "Letter from Home" (+3, 3 weeks)', 'new'),
     ('An Old Comrade', N, '2★', 'none', 'a merc\'s origin faction sends word: gives "News from Home" (+3, 3 weeks)', 'new'),
     ('Homesick', N, '1½★', 'none', 'a merc long away from their people: gives "Homesick" (−3, 3 weeks)', 'new')]
G.append(('moments', 'Merc moments', 'To go through later (point 478).', r, 'later'))
r = [('Joined the company', O, 'the recruit\'s star', 'none', 'none', ''), ('A captive taken', O, 'the captive\'s star', 'none', 'none', ''),
     ('Became a thrall', O, 'the unit\'s star', 'none', 'none', ''), ("A skill's new star", O, 'the star\'s', 'none', 'none', ''),
     ('Left, sold, freed or died', O, 'the unit\'s star', 'none', 'gives A friend is gone, Heartbroken or Family is gone to those tied; Good riddance to rivals', '')]
G.append(('company', 'The company', 'Notices. To go through later (point 478).', r, 'later'))

PROPOSED = '''<section>
<h2>Event categories: ideas</h2>
<p class="note">Point 479: as many category ideas as possible now. Each is one family of events, with a first example or two. Claude's, for the designer to keep or cut.</p>
<div class="scroll"><table>
<thead><tr><th>Category</th><th>What it is</th><th>First examples</th><th>Status</th></tr></thead><tbody>
<tr><td><b>Great events</b></td><td>Rare, 4★ to 5★, company-wide for several weeks; mostly scary.</td><td>The Long Night; Famine Year; A Golden Age</td><td>postponed (point 479)</td></tr>
<tr><td><b>Monster outbreaks</b></td><td>An enemy type spreads for some weeks: more of its quests on the board, paying more, and tougher.</td><td>The Spider Brood Spreads; The Dead Walk in the North</td><td>idea</td></tr>
<tr><td><b>Personal quests</b></td><td>A merc's own story turns up as a special quest: their kin, their origin, their past. Winning rewards that merc most.</td><td>Avenge my Brother; Bring Back my Father's Sword</td><td>idea</td></tr>
<tr><td><b>The board</b></td><td>Changes to the week's work itself.</td><td>A Busy Season (one more quest card); A Rich Contract (one card pays double); A Nightmare Bounty (a nightmare special quest with a big prize, no consequence)</td><td>idea</td></tr>
<tr><td><b>Festivals</b></td><td>Fixed dates on the calendar, one or two a season, each a company-wide good week.</td><td>Midsummer Fair (Entertainment met free); Harvest Festival (Food met free); the Winter Vigil</td><td>idea</td></tr>
<tr><td><b>Fame</b></td><td>The world answers your Prestige, good and bad: the gated tickets are one; more of the same kind.</td><td>A Bard Sings of You (better recruits for some weeks); Challengers at the Gate (a duel special quest); Pilgrims of the Famous</td><td>idea</td></tr>
<tr><td><b>Rival companies</b></td><td>Another mercenary company works the same land.</td><td>A Rival Takes the Contract (a quest card gone); A Rival Hires Away (a merc gets an offer to leave, kept by a raise, as an offer on the board)</td><td>idea</td></tr>
<tr><td><b>Market prices</b></td><td>One good's price moves for a few weeks.</td><td>Iron Shortage (iron sells ×2); A Glut of Grain (grain sells ×½)</td><td>idea (price moves were dropped once for trade events, point 391)</td></tr>
<tr><td><b>Teachers and training</b></td><td>Someone passes through who teaches.</td><td>A Master Swordsman Visits (Skill XP in one skill for everyone in training, 1 week)</td><td>idea</td></tr>
<tr><td><b>Finds</b></td><td>Things turn up around the base or on the road.</td><td>An Old Map (a quest's loot one tier up); A Buried Strongbox (gold)</td><td>idea</td></tr>
<tr><td><b>Company mood</b></td><td>Company-wide moodlets from the life of the base.</td><td>Payday Grumbles (everyone −3 after a short pay week); A Good Season (everyone +3 after many wins)</td><td>idea</td></tr>
<tr><td><b>Omens</b></td><td>Strange signs that foretell something, flavour first, sometimes a rumour of a great event.</td><td>A Comet Over the Hills; The Wells Run Red</td><td>idea</td></tr>
</tbody></table></div>
</section>
'''

def render():
    total = sum(1 for g in G for x in g[3] if x[5] != 'cut')
    new = sum(1 for g in G for x in g[3] if x[5] == 'new')
    out = f'<p class="lede">Every event in the game, by who posts it: {total} events, {new} of them new. Each has a class (how loudly it shows), a star (how big; its memory\'s rarity), a forecast (a rumour, for bad events), and what it does. The director\'s groups, the calendar and the milestones are reviewed (point 478); the rest is to go through one category at a time.</p>\n'
    for gid, title, note, rows, status in G:
        n = sum(1 for x in rows if x[5] != 'cut')
        badge = '<span class="tag new">reviewed</span>' if status == 'reviewed' else '<span class="tag">later</span>'
        out += f'<section>\n<h2>{html.escape(title)} <span class="n">{n}</span> {badge}</h2>\n<p class="note">{html.escape(note)}</p>\n<div class="scroll"><table>\n<thead><tr><th>Event</th><th>Class</th><th>Star</th><th>Forecast</th><th>What it does</th></tr></thead><tbody>\n'
        for nm, cl, st, fc, do, tag in rows:
            t = f' <span class="tag {tag}">{tag}</span>' if tag else ''
            cls = f'<span class="c {cl}">{cl}</span>' if cl != '—' else '—'
            out += f'<tr{" class=cut" if tag == "cut" else ""}><td><b>{html.escape(nm)}</b>{t}</td><td>{cls}</td><td>{html.escape(st)}</td><td>{html.escape(fc)}</td><td>{html.escape(do)}</td></tr>\n'
        out += '</tbody></table></div>\n</section>\n'
    return out + PROPOSED, total, new

if __name__ == '__main__':
    p = sys.argv[1]
    t = open(p).read()
    a = '<div class="tabpane" id="list" role="tabpanel" hidden>\n'
    s = t.index(a) + len(a)
    e = t.index('<footer>')
    body, total, new = render()
    t = t[:s] + body + '</div>\n' + t[e:]
    open(p, 'w').write(t)
    print(total, new)
