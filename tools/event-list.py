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
     ('Dread Fog', H, '2★', R1, 'all quests: the squad starts at half HP, rewards +100%, 1 week (D-1129: half HP is twice the threat)', '')]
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
     ('Windfall Cart', H, '1★', 'none', 'gives goods worth about one or two mercs\' WP a week (a merc\'s WP at the quests\' world level, point 505)', ''),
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
r = [('Raiders Sighted', H, '3★', 'the card is the warning', 'deals the raid: a threat card due in about 4 weeks, one try. Bandits, on the raid clock (from about week 10, every 10-14 weeks: point 515)', 'new'),
     ('Debt Collectors', H, '3★', 'the card is the warning', 'a faction in debt takes the raid\'s turn: the same threat card, half the time with that faction\'s weird mod (easy with the answering merc, maybe impossible without). About once in 18 weeks a debtor, whatever its debt; the debt stays', 'new'),
     ('Raided', H, '3★', 'none', 'the raid left or lost: 2 times its pay in gold taken (point 638), into debt if the gold held is short (point 515); gives everyone the "Raided" moodlet (−10, fading over 8 weeks)', 'new'),
     ('Raid Beaten', '—', '—', '—', 'cut (point 485): its only effect was the ladder; a win writes its memory like any quest', 'cut')]
G.append(('raids', 'Threats (raids)', 'Threats are special quests with a consequence: raids, a debtor\'s raid and the escape attempt, nothing else (points 481-485). An extra card on the board, one per live threat; answering one is the week\'s one send. Its level comes from Prestige, as every quest\'s; the ladder is cut. A raid sits at the world level, at the board\'s top open difficulty (point 501). The card is the warning, one try (point 486). Done (point 487).', r, 'reviewed'))
r = [('Escape Attempt', H, '3★', R1, 'a captive or thrall breaks out: deals a threat card to catch them, easy or medium, due in 3 weeks; from the director\'s pool, about once in 24 weeks; left or lost, they are gone. Only while the company holds captives or thralls', 'new')]
G.append(('cells', 'Captives and thralls', 'Accepted with the escape attempt only (point 479; the ransom offer is out). Its threat is the one event that can cost a unit, accepted (point 482).', r, 'reviewed'))
r = []
for s, w in [('War', 'combat quests'), ('Military Alliance', 'combat quests'), ('Trade War', 'goods and relic requests'), ('Trade Alliance', 'goods and relic requests'), ('Cold War', 'loans and captive sales'), ('Intelligence Alliance', 'loans and captive sales')]:
    r.append((f'{s} between A and B', H, '3★', '3 weeks', f'condition: {s}, 8-12 weeks: +0.5 of the two factions\' work a week ({w})', 'new'))
r += [('A conflict ends', N, '2★', 'none', 'the winner, told as flavour', 'new'), ('An alliance ends', N, '1★', 'none', 'none', 'new'),
      ('A gift from a faction', N, 'the prize\'s', 'none', 'gives a lane\'s prize: goods, gold or items (the value lane), recruits or captives of its kind (the second lane), or a blueprint (a race\'s search, its T5 blueprint)', 'new'),
      ('New standing', O, '1★', 'none', 'a ladder step reached ("the Jarldom counts you friends"); names the lane reward that starts', 'new'),
      ('Out of favour', O, '1★', 'none', 'below 10: the faction posts no work until back at 10', 'new'),
      ('In debt', H, '3★', 'none', 'below −10, mostly from taking the other side\'s work in a conflict: "they may come to collect" (Debt Collectors), and only the Embassy repays it', 'new'),
      ('Debt settled', N, '2★', 'none', 'back above −10: no more Debt Collectors', 'new')]
G.append(('factions', 'Factions', 'Relation events about one in 24 weeks, 8-12 weeks each; nobody picks a side: a conflict side\'s quest gives 30% free favour and costs the other side 20%, an alliance\'s gives each ally 10% (point 489); gifts are one event; standing changes are small notices; raids only from −10 (point 488).', r, 'reviewed'))
r = [('Became friends / good friends / best friends', O, '2★ / 2½★ / 3★', 'none', 'none; a step up only, a step down is silent', ''),
     ('Became rivals / nemeses', O, '2★ / 3★', 'none', 'none', ''),
     ('Drifted apart', O, '1★', 'none', 'a friendship lost; none', 'new'),
     ('Buried the hatchet', O, '2★', 'none', 'a rivalry ended; none', 'new'),
     ('Fell in love', O, '3★', 'none', 'gives both: Fell in love (+10, 6 weeks)', ''),
     ('Engaged', N, '3★', 'none', 'sets the wedding 4 weeks later', ''),
     ('Wedding', H, '5★', '4 weeks (the engagement)', 'gives both: Got married (+20, 24 weeks); the rest: At the wedding (+3, 4 weeks)', ''),
     ('A couple in trouble', O, '1★', 'none', 'once, when a couple falls under its break-up line; none', 'new'),
     ('Broke up', O, '3★', 'none', 'gives Dumped (−15, 12 weeks) to the one left, Broke it off (−5, 6 weeks) to the other', ''),
     ('Divorced', N, '4★', 'none', 'gives Divorced (−20, 24 weeks) to the one left, Broke it off to the other', ''),
     ('Made up', O, '3★', 'none', 'none (exes back together, once)', ''),
     ('Kin found', O, '2★', 'none', 'a new hire is kin of a merc', ''),
     ('Kin in chains', N, '3★', 'none', 'a new captive is kin of a merc: gives that merc Kin in chains (−5, while held)', 'new')]
G.append(('rel', 'Relationships', 'Only status changes post an event, each naming the interaction that tipped it; a step down within a tie is silent; only the wedding pops up (point 491). About one notice every 2-3 weeks.', r, 'reviewed'))
r = [('An interaction', O, '1★', 'none', 'the relationship interaction itself (±6 opinion, rolled on chemistry; no Morale): the one that tips a status is named in its notice, and one a week is the paper\'s moment of the week; the AI writes its line from the two mercs\' data and the place', 'new'),
     ('Letter from Home', N, '1½★', 'none', 'a merc with off-screen kin: gives "Letter from Home" (+3, 3 weeks)', 'new'),
     ('Bad News from Home', N, '1½★', 'none', 'a merc with off-screen kin: gives "Bad News" (−3, 3 weeks)', 'new'),
     ('Homesick', N, '1½★', 'none', 'the only one of their race, 12 weeks or more in the company: gives "Homesick" (−3, 3 weeks)', 'new'),
     ('An Old Comrade', N, '2★', 'none', 'a merc\'s origin faction sends word: gives "News from Home" (+3, 3 weeks)', 'new'),
     ('Worried for Home', N, '2★', 'none', 'a merc whose origin faction enters a conflict: gives "Worried" (−3, while the conflict runs)', 'new'),
     ("Rivals' Brawl, Drinking Contest", '—', '—', '—', 'cut (point 492): they are interactions, one event written by the AI', 'cut')]
G.append(('moments', 'Merc moments', 'Pair moments are the relationship interactions, one event that moves opinion only; the AI writes the shown ones from the mercs\' data (examples, traits) and the place. Solo moments: 1 in 3 a week, a merc not again within 6 weeks, ±3 Morale (point 492).', r, 'reviewed'))
r = [('Joined the company', O, 'the recruit\'s star', 'none', 'none (Kin found posts its own notice)', ''),
     ('Won over', O, 'the unit\'s star', 'none', 'a captive becomes a merc; none', 'new'),
     ('A captive taken', O, 'the captive\'s star', 'none', 'none (Kin in chains posts its own news)', ''),
     ('Became a thrall', O, 'the unit\'s star', 'none', 'none', ''), ("A skill's new star", O, 'the star\'s', 'none', 'none', ''),
     ('A year with the company', O, '2★', 'none', 'one per merc per year of service; none', 'new'),
     ('Left, sold, freed or dismissed', O, 'the unit\'s star', 'none', 'gives A friend is gone (−5, 12 weeks), Heartbroken (−15, 12), Family is gone (−10, 12) to those tied; Good riddance (+3, 6) to rivals', ''),
     ('Died, a level-up, an injury', '—', '—', '—', 'cut (point 493): no unit dies (D-1112); level-ups too frequent; injuries are in the report and the memories', 'cut')]
G.append(('company', 'The company', 'Notices only: the player did it or it is slow growth (point 493).', r, 'reviewed'))
r = [('Lights in the Sky', H, '1★', 'none', 'an aurora: gives everyone "Lights in the Sky" (+3, 1 week)', 'new'),
     ('A Bard Passes Through', H, '1★', 'none', 'gives everyone "A Good Song" (+3, 1 week)', 'new'),
     ('Warm Spell', H, '1★', 'none', 'not in winter: gives everyone "Warm Spell" (+3, 1 week)', 'new'),
     ('Blossom Week', H, '1★', 'none', 'spring only: gives everyone "Blossom Week" (+3, 1 week)', 'new'),
     ('A Holy Day', H, '1½★', 'none', 'one race present in the company: gives them "Holy Day" (+5, 2 weeks)', 'new'),
     ('Grey Week', H, '1★', R1, 'endless drizzle: gives everyone "Grey Week" (−3, 1 week)', 'new'),
     ('Howling Nights', H, '1★', R1, 'gives everyone "Howling Nights" (−3, 1 week)', 'new'),
     ('Bad Dreams', H, '1★', R1, 'gives everyone "Bad Dreams" (−3, 1 week)', 'new'),
     ('The Dread Hum', H, '1½★', R1, 'one gender: gives them "Dread Hum" (−5, 2 weeks)', 'new'),
     ('Payday Grumbles, A Good Season', '—', '—', '—', 'cut (point 494): triggered, not random', 'cut')]
G.append(('mood', 'Company mood', 'Random company-wide mood gains and losses, as RimWorld\'s aurora or psychic drone: minor headlines from the director\'s pool, about one every 4-6 weeks, good and bad evenly; the bad forecast by a rumour (point 494).', r, 'reviewed'))

PROPOSED = '''<section>
<h2>Event categories: ideas and their fate</h2>
<p class="note">Point 480 settled Claude's ideas (point 479). The categories above are fleshed out one by one next.</p>
<div class="scroll"><table>
<thead><tr><th>Category</th><th>What it is</th><th>Status</th></tr></thead><tbody>
<tr><td><b>Company mood</b></td><td>Company-wide moodlets from the life of the base: Payday Grumbles (everyone −3 after a short pay week); A Good Season (everyone +3 after many wins).</td><td><span class="tag new">kept</span> to flesh out with the others</td></tr>
<tr><td><b>Personal quests</b></td><td>A merc's own story as a special quest (their kin, origin, past).</td><td>future, after 1.0 (FT-045)</td></tr>
<tr><td><b>Great events</b></td><td>Rare, 4★ to 5★, company-wide for several weeks; mostly scary.</td><td>postponed (point 479)</td></tr>
<tr class=cut><td><b>Monster outbreaks, the board, festivals, fame, rival companies, market prices, teachers, finds, omens</b></td><td>Claude's other ideas.</td><td>cut (point 480)</td></tr>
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
