# E-0515 tab 9: the framework for designing each event (a proposal), with one worked example a family.
# Usage: python3 frame.py BASE.html OUT.html  (BASE = the live page with tabs 1-8)
import html, sys

E = html.escape
SLOTS = ['♂ only', '♀ only', 'Mixed: A ♂, B ♀', 'Mixed: A ♀, B ♂']

# (family, span, title, star, side, mood, triggers, cast, effect, brief, takes[(title, line, picture)], notes)
EX = [
 ('The company: mood and work', '1★ Morale for everyone, a race or a crew · 4-5★ a whole group’s work ±x% for two weeks',
  'First Snow', 1, 'good', 'slice',
  ['the first week of winter'], 'everyone (the picture shows the company’s mix; {A} is any unit)',
  '+2 Morale, everyone, a week (row 36, 0 WP)',
  'The first snow of the year falls on the fort and the company plays in it. Everyone gains a little Morale.',
  [('Snowball War', 'The yard split into two armies behind the water barrels. {A} led the charge and took a snowball to the ear.', 'the yard at noon; men ducking behind barrels mid-throw, snow in the air'),
   ('Snow on the Wall', '{A} and the night watch stood on the wall catching flakes on their tongues until the supper bell rang.', 'dusk on the battlements; women laughing with their faces up to the snow, torches just lit'),
   ('The Snow Fort', 'By evening someone had built a snow fort by the gate, flags and all. {A} said it would hold till spring.', 'morning; a lopsided snow fort, people packing its walls, a pennant stuck on top'),
   ('Down the Ramp', '{A} found that a shield slides down the gate ramp very fast. Half the company had a go before the Cook made them stop.', 'close on a shield sledding down the ramp, riders yelling, a crowd at the bottom, low sun')],
  ''),
 ('One unit', '1★ a trait or background at its work (±10% a week) or on its own (Morale) · 2-3★ skill and merc XP · 5★ Raise or Add a skill',
  'Dawn Drill', 2, 'good', 'hot',
  ['a Diligent merc', 'a Soldier, Knight or Mercenary (one slot, “A or B or C”)'], '{A}: the merc',
  'merc XP to {A} worth 6% of the company’s week (row 18; about 100 XP at Lv 9)',
  '{A}, a hard worker with a soldier’s past, drills alone before dawn every day this week and gets better for it. {A} gains merc XP.',
  [('Before the Bell', '{A} was at the practice post before the bell every morning this week, shirt off in the cold, swinging till the sun came up.', 'a frosty yard before dawn; a bare-chested man striking a wooden post, breath steaming, one lantern'),
   ('Spear at Sunrise', '{A} ran spear drills on the wall walk every morning. By the end of the week she could do the whole set with her eyes shut.', 'sunrise on the wall walk; a woman mid-thrust with a spear, hair tied back, shirt damp with sweat, orange sky'),
   ('Water at the Post', '{A} drilled at dawn all week. One of the watch brought him a cup of water each morning and stayed to watch.', 'misty morning; a muscular man resting on his sword at the post, a woman of the watch handing him a cup'),
   ('Laps of the Wall', '{A} ran laps of the wall each morning before her drills. The gate guards started counting them out loud.', 'wide, first light; a woman running along the wall top, two yawning men at the gate below')],
  'When derived: one unit, so its gender picks two of the four takes: a man shows take 1 or 3, a woman take 2 or 4 (the other gender appears as onlookers).'),
 ('Pairs and relationships', '1★ a relation step and Morale (friends, rivals, lovers, kin, matching or clashing traits) · 2-3★ a pair’s skill XP or work week',
  'The Family Guard', 2, 'good', 'slice',
  ['kin: a parent and their child'], '{A}: the parent · {B}: the child',
  'skill XP to {B} in {A}’s best weapon skill, worth 6% of the company’s week (row 17; about 48 XP at Lv 9)',
  '{A} teaches their grown child {B} the family’s old guard in the evenings. {B} gains skill XP in {A}’s best weapon skill.',
  [('Grip Higher', 'Every evening {A} stood behind {B} in the yard and moved his hands up the haft. “Higher. Again.”', 'dusk in the yard; a grey-bearded father correcting his grown son’s grip on an axe'),
   ('Stories in the Ash', '{A} drew the old fights in the hearth ash with a stick, and {B} copied each step on the floor.', 'night by the common-room hearth; a mother sketching in the ash, her daughter copying the stance, firelight'),
   ('Down by the River', '{B} landed the move at last, down by the river, and {A} laughed so loud the washers looked up.', 'afternoon on the riverbank; a daughter knocking the blade from her father’s hand, washers on the far bank'),
   ('Flat on Her Back', 'On the last night {B} put {A} on the ground. She lay there grinning and said it was about time.', 'the training ground by lamplight; a mother flat on her back grinning, her son offering a hand')],
  'When derived: an asymmetric pair, so the four takes are father and son, mother and daughter, father and daughter, mother and son, so every pair the company holds has its own picture.'),
 ('Mercs and thralls', '1★ Terror and Morale moments, a thrall’s small work week · 2-4★ Obedience, conversion progress, a thrall’s big week',
  'A Kind Word', 2, 'good', 'mid',
  ['a Kind merc', 'a Fearful thrall'], '{A}: the merc · {B}: the thrall',
  '{B} gains Obedience worth 6% of the company’s week (row 34)',
  '{A}, a kind merc, is patient with {B}, a frightened thrall, all week. {B} settles and gains Obedience.',
  [('Same Bench', '{A} sat on the same bench as {B} at every meal this week and said little. By the end of the week {B} sat down first.', 'the Thrall Mess at noon; a big merc eating beside a thin thrall who watches him sideways'),
   ('A Mended Sleeve', '{A} saw {B}’s torn sleeve and mended it without asking. {B} wore it the next day and worked hard all week.', 'lamplight; a merc woman sewing a sleeve while a thrall woman in rags holds her arm out, nervous'),
   ('Two Buckets', '{A} showed {B} how to carry two buckets on a pole. She stopped spilling, and stopped flinching when he walked by.', 'morning at the well; a merc showing a yoke, the thrall woman trying it, water slopping'),
   ('Bread Through the Bars', '{A} brought {B} the end of the loaf each night. On the fourth night he said thank you.', 'night; a merc woman passing bread through cell bars to a thrall man, a candle on the floor')],
  'Its mirror, “A Hard Hand” (a Cruel merc and a Defiant thrall), raises Terror instead: the same pair kind, the other way.'),
 ('Gifts by story', '1★ a few of one good · 2★ finished and rarer goods · 4-5★ gold, big goods, a lootbox',
  'The Stuck Wagon', 2, 'good', 'mid',
  ['spring', 'the fort’s biome: plains or marsh'], '{A}: any unit (no trigger; the engine picks)',
  'Wine worth 6% of the company’s week (row 1)',
  'A wine trader’s wagon sinks in the spring mud near the fort. {A} helps pull it free, and the trader pays in wine.',
  [('Shoulder to the Wheel', '{A} and two others got their shoulders under the wagon and heaved it out of the mud. The trader paid in barrels.', 'a muddy road, grey morning; men knee-deep heaving a wagon, a merchant shouting'),
   ('The Mules', 'The trader’s mules would not move. {A} talked to them for an hour, and they pulled the wagon out on their own.', 'rain; a woman holding a mule’s head, the wagon tilted in the mud behind'),
   ('Paid in Barrels', 'The wagon came free at dusk. The trader rolled three barrels off the back and called it fair.', 'dusk at the fort gate; barrels rolled down planks, the company cheering'),
   ('A Taste First', '{A} opened one barrel before they went down to the cellar, to check it was good, and poured a cup for everyone who helped.', 'the cellar by candlelight; a cup dipped in an open barrel, someone laughing on the stairs')],
  'A rung below: “A Jug for the Road”, 1★, a few Wine for showing a lost trader the way.'),
 ('Buildings, seasons and biomes', '1★ a building ±10% from its workers · 2★ a building ±100% a week · 3★ the season and the fort’s biome',
  'High Water', 2, 'good', 'slice',
  ['spring', 'the fort’s biome: riverlands or waterside', 'the Farm stands'], 'none (the Farm’s crew in the picture)',
  'the Farm +100% output for a week (row 3; about 6% averaged over the tiers)',
  'The spring flood leaves rich silt on the fields. The Farm makes double this week.',
  [('Black Mud', 'The river went back inside its banks and left the fields black with silt. The Farm crew sowed it all in a week.', 'morning; fields of shining black mud, a crew sowing in rows, the river behind'),
   ('Fish in the Furrows', 'The flood left fish flapping in the furrows. The crew had them for lunch and planted after.', 'noon; workers picking fish out of flooded furrows, laughing'),
   ('Green by Sunday', 'By the end of the week the new rows were already green.', 'evening light over long green rows, one worker leaning on a hoe'),
   ('The Ox Stuck', 'The ox sank to its knees in the soft ground. The crew dug the rows by hand and still finished early.', 'an ox knee-deep in mud, workers with spades around it, clouds breaking')],
  'When derived: no cast, so the four takes are four plain variations, picked by hash; their people follow the company’s mix. Its mirror: “The River Takes the Rows” (2★ bad, the Farm −100% a week).'),
 ('Needs', '1★ a good’s use eased or drained (×0.9, ×1.1) · 2★ a need ×1.5 or eased · 3★ met free a week · 4★ two weeks · 5★ four',
  'The Salmon Run', 3, 'good', 'hot',
  ['autumn', 'the fort’s biome: riverlands or taiga'], 'everyone; {A} is any unit',
  'the Food need met free for a week (row 7; 10.5% at Lv 9) and +1 Morale, everyone, a week (row 36, 0 WP)',
  'The salmon run up the river past the fort. The company eats fish all week and enjoys it: the Food need is met free, and everyone’s Morale lifts a little.',
  [('Waist Deep', 'Half the company stood waist-deep in the cold river all week, grabbing salmon with nets and bare hands.', 'morning river; shirtless men waist-deep, nets, leaping silver fish, spray'),
   ('On the Rocks', '{A} and the others lay on the flat rocks above the falls and speared the fish as they jumped.', 'noon sun; women in wet, rolled-up clothes balanced on rocks with spears, fish leaping at the falls'),
   ('Smoke on the Bank', 'The bank smelled of smoke all week. Every fire had a salmon over it.', 'dusk; a riverbank lined with fires and racks of fish, people eating with their fingers'),
   ('Too Many Fish', 'By the end of the week everyone was sick of salmon, and the food stores had not been touched.', 'close on the mess table heaped with fish, people groaning and laughing')],
  'Rungs: “A Good Catch” (1★, Food use ×0.9 a week) and “The Great Run” (4★, two weeks free). Mirror: “Weevils in the Flour” (3★ bad, Food ×2 a week).'),
 ('Items and potions', '2★ each battle item and Skill XP item by its own story · 3★ a potion below the tier’s star · 4★ at the tier’s own star',
  'Leftovers in the Pot', 3, 'good', 'mid',
  ['a Shaman or Witch', 'the Kitchen stands'], '{A}: the Shaman or Witch',
  'a Healing potion two stars below the tier’s own (row 14; about 12%)',
  '{A}, who knows the old remedies, boils the Kitchen’s leftovers into something strange overnight. It turns out to be a Healing potion.',
  [('Green Steam', '{A} had the Kitchen’s big pot going all night. The steam came out green, and the Cook would not go in.', 'night kitchen; a bearded shaman stirring a cauldron, green steam, the Cook peering round the door'),
   ('One Sip', '{A} took one sip from the ladle, made a face, and said it was ready.', 'a witch at the hearth pulling a face at a ladle, herbs hung overhead, candlelight'),
   ('Nobody Wants to Try', '{A} held the cup out to the room. Nobody would try it until the Medic did, and her cut had closed by morning.', 'the common room; a shaman holding out a cup, a ring of wary faces, one woman stepping forward'),
   ('Corked by Moonlight', '{A} poured the brew into a bottle on the moonlit window sill and corked it. By morning it had turned a clear red.', 'a moonlit window; a woman corking a glowing red bottle, a sleepy man watching from a bench')],
  ''),
 ('Factions', '2★ a little favour ± · 3-5★ more favour and the side-taking moments (all wait on the favour price, row 24)',
  'Envoys at Supper', 3, 'good', 'mid',
  ['a faction’s favour with you is high', 'that faction is at War with another'], '{A}: any unit, the host',
  'favour + with that faction (row 24: its WP price is still owed by me)',
  'Envoys of {faction}, at war with {enemy}, come to supper to sound out the company. {A} hosts them well, and favour with {faction} rises.',
  [('Toast for Toast', '{A} sat with the envoys till late and matched them toast for toast. They rode off singing.', 'a lamplit hall; men in the faction’s colours raising cups with a merc, a war map on the wall'),
   ('The Map on the Table', 'The envoy unrolled a war map on the supper table. {A} pointed out a road their scouts had missed.', 'a candlelit table; a woman envoy and a merc woman leaning over a map, plates pushed aside'),
   ('Banners at the Gate', 'The envoys rode in under banners with a cart of gifts for the hall.', 'morning; riders with banners at the gate, the company lining the wall'),
   ('A Dance After', 'After supper the envoys’ drummer played, and {A} danced with their captain.', 'a torchlit courtyard; a merc dancing with the envoys’ captain, a drummer, people clapping')],
  'Its mirror: “Words at Supper” (a Proud merc insults the envoys, favour −).'),
 ('Quests', '2★ the week’s quest pays ± by its outcome or difficulty · 3★ the next quest’s rewards · 4-5★ windfalls after Hard and Nightmare wins',
  'The Map in the Boot', 3, 'good', 'mid',
  ['the week’s quest won', 'at Hard or Nightmare'], '{A}: one of the squad',
  'next week’s quest rewards +40% (row 11; 12% of the company’s week at Lv 9)',
  'After a hard win, {A} finds a map in a fallen foe’s boot. It leads to a cache, so next week’s quest pays more.',
  [('In the Heel', '{A} pulled the enemy captain’s boots off to keep and found a map folded in the heel.', 'a battlefield at dusk; a merc tugging a boot off a fallen foe, a paper slipping out'),
   ('Hidden Ink', '{A} held the map to the candle and a second road showed up in brown ink.', 'close on a woman holding parchment to a candle, hidden lines showing'),
   ('Which Hill', 'The squad argued half the night over which hill the map meant.', 'a camp tent; the squad crowded round a map, the lamp swinging'),
   ('That One', 'In the morning {A} climbed a tall pine, looked a long time, and pointed.', 'dawn; a merc high in a pine pointing, the others below shading their eyes')],
  ''),
 ('Unknowns and recruits', 'every star, common to rare: a 1★ drifter’s Unknown up to a 5★ recruit who joins outright',
  'The Fair’s Champion', 3, 'good', 'hot',
  ['summer', 'the Colosseum or the Tournament Grounds stands'], '{A}: the company’s challenger',
  'a recruit Unknown at 3★ (row 20)',
  'A travelling fair stops by the fort. Its wrestling champion fights {A}, and afterwards asks to join: a recruit Unknown.',
  [('Three Falls', 'The champion threw every challenger until {A} stepped in. It took three falls, and then the champion asked to join.', 'a fair ring in summer sun; two bare-chested men grappling, seen from behind the crowd on hay bales'),
   ('The Mud Pit', '{A} wrestled the champion in the mud pit and won. The champion shook her hand and asked who was hiring.', 'a mud pit; two strong women locked in a hold, mud flying, the crowd cheering'),
   ('Fair and Square', 'The champion beat {A} fair and square, then asked if the company needed someone who could do that.', 'sawdust ring; a laughing male merc on his back, the champion’s back to us, arms raised'),
   ('Paid the Road Fee', '{A} won the purse off the champion, then paid the champion’s road fee to come along.', 'evening at the fair; a merc woman tossing a coin purse, a broad figure seen from behind shouldering a pack')],
  'When derived, the stranger is drawn from behind, far off or in the crowd, so the Unknown can open as anyone. Rungs: “A Drifter at Supper” (1★ recruit Unknown), “The Hero’s Debt” (5★, a recruit joins).'),
]

SAMPLE = [True]
def card(f, span, t, star, side, mood, trig, cast, eff, brief, takes, notes):
    nopeople = cast.startswith('none')
    one = cast.startswith('{A}: ') and '{B}' not in cast and 'everyone' not in cast
    h = [f'<div class="fx"><h3>{E(f)}</h3><p class="span">{E(span)}</p>',
         f'<p class="ttl"><b>{E(t)}</b> <span class="st">{"★"*star}</span> <span class="{"gd" if side=="good" else "bd"}">{side}</span> · picture: <b>{ {"slice":"slice of life","mid":"middle","hot":"hot"}[mood] }</b></p>',
         '<table class="kv"><tbody>',
         f'<tr><th>Triggers ({len(trig)})</th><td>{"<br>".join(E(x) for x in trig)}</td></tr>',
         f'<tr><th>Cast</th><td>{E(cast)}</td></tr>',
         f'<tr><th>Effects</th><td>{E(eff)}</td></tr>',
         f'<tr><th>The moment</th><td><i>{E(brief)}</i></td></tr></tbody></table>']
    if notes: h.append(f'<p class="note">{E(notes)}</p>')
    if not SAMPLE[0]: h.append('</div>'); return ''.join(h)
    SAMPLE[0] = False
    h += ['<details><summary>Derived later from this concept: its four takes (a sample of the derive pass, not part of the list)</summary>',
         '<div class="tw"><table class="tk stack"><thead><tr><th>Picture</th><th>Offline title</th><th>Offline line</th><th>What the picture shows</th></tr></thead><tbody>']
    for i, (tt, ln, pic) in enumerate(takes):
        slot = f'Take {i+1}' if nopeople else SLOTS[i]
        h.append(f'<tr><td class="sl">{E(slot)}</td><td><b>{E(tt)}</b></td><td>{E(ln)}</td><td><small>{E(pic)}</small></td></tr>')
    h.append('</tbody></table></div></details></div>')
    return ''.join(h)

S = []
S.append('<section id="s-frame" hidden><h1>How each event is designed: the framework</h1>')
S.append('<p class="lede">Your ask: “pls give propose the framework for designing these events, e.g., what concepts, how to make varied, how many variations per event if any, then give example for each family”. Then your note: “rmb just the concepts from which we later derive image, ai instructions, etc” (point 1502). So the list holds <b>concepts</b>; the pictures, the AI’s instructions and the offline texts are made from each concept in a later pass. Then (point 1503): “"answer line" is not needed, remove. guaranteed should be very small number. can have several effects form the reward list if it matches the event lore. wtf is "art mood"? mirror doesnt always exist”. A proposal; the examples follow the rules you set (triggers, rewards by story, four pictures, how hot the pictures are).</p>')

S.append('<h2>1. What one event is: its concept</h2><p class="note">Every event on the list is one concept with these parts. Nothing else is written for the list.</p>')
S.append('<div class="tw"><table class="kv wide"><tbody>' + ''.join(f'<tr><th>{a}</th><td>{b}</td></tr>' for a, b in [
 ('Family and star', 'One of the 11 families; the star its effect is worth (3 / 6 / 12 / 25 / 50% of the company’s week).'),
 ('Good or bad', 'About 60% of the value good.'),
 ('Rolled or guaranteed', 'Nearly all are rolled each week. <b>Guaranteed</b> events are very few, only the key milestones (my guess: 10-20 in the whole list). One names its cause (“the week after the Warehouse opens”) and still takes that week’s slot.'),
 ('Triggers', 'Up to three, each one condition read from game data: a unit’s traits, kin, a relation, the season, the fort’s biome (one or a pair), a building standing, a quest’s outcome. One slot may say “A or B”.'),
 ('Cast', 'Who it is about: none, one unit ({A}), a pair ({A} and {B}), or a group. A role with no trigger is any unit, picked by the engine.'),
 ('Effects', 'One or more rows of the reward list, as many as the story calls for (a salmon run feeds the company and cheers it). Their values add up to the event’s star. Shown as chips; the text never has to explain the numbers.'),
 ('The moment', 'A few plain sentences: what happens, why, and how it leads to the effect. “The first snow of the year falls on the fort and the company plays in it. Everyone gains a little Morale.”'),
 ('Picture: slice of life, middle or hot', 'How hot its pictures are drawn, your split from tab 7 (point 1494: “33% slice of life, 33% hot/sexy, 33% is middle ground”), picked by what the moment suits: a salmon run waist-deep in the river is hot, a stray dog slice of life.'),
 ('Links', 'Its <b>rungs</b> (the same story bigger or smaller, at another star), its <b>mirror</b> (a bad twin, only where the story has one; most events have none) and a <b>chain</b> (a later event that remembers it), where it has them.'),
]) + '</tbody></table></div>')

S.append('<h2>2. Derived later from each concept</h2><p class="note">A later pass makes these from the concept, by fixed rules, so the list stays light and the rules can change without rewriting it: the AI’s description (point 1500), the AI’s instructions at each showing, the four picture prompts and the four offline texts. The rules for the four takes:</p><ul class="note">'
 '<li><b>Four pictures, picked by the cast’s genders:</b> ♂ only, ♀ only, and the two mixed ones (role A ♂ with B ♀, A ♀ with B ♂). A one-unit event uses its unit’s gender and shows the other gender as onlookers, so a man gets take 1 or 3 and a woman take 2 or 4. A company-wide event shows the company’s mix. An event with no cast has four plain variations, picked by hash.</li>'
 '<li><b>Four takes, not four copies.</b> Each take is a different beat of the moment (the start, the peak, the after, a quiet aside) and differs from the others in at least two of: the beat, the place in the scene, the framing (wide, close, over the shoulder), the light (dawn, noon, dusk, night, lamplight, weather).</li>'
 '<li><b>Each take has its own offline text,</b> written to match its picture: a title of 2-4 words and a line of 1-2 plain sentences (15-35 words), the cast as {A} and {B}. It says what happened, in plain words; no clever lines.</li>'
 '<li><b>With the AI on,</b> the AI gets the AI description, the cast (names, races, traits, relation) and the shown take’s title, line and picture description. It writes a new title and line for this cast that fits the picture. So the offline takes are also the AI’s examples.</li></ul>')

S.append('<h2>3. How the list stays varied</h2><p class="note">Variety comes in three layers.</p><ol class="note">'
 '<li><b>Across the list (the concepts): ideas first.</b> Each concept is a moment worth showing, not a slot to fill. To keep a family from repeating itself, the writers get a different <b>kind of moment</b> and <b>setting</b> for each concept:'
 '<br><small>Kinds: a mishap, a win, a tender moment, a rivalry, a prank, a custom or ritual, a find, a lesson, a memory of home, a contest, a secret, a visitor, the weather, a scare, pride in work, a feast.<br>'
 'Settings: the yard, the wall walk, the gate, the kitchen hearth, the mess hall, the common room, the bathhouse, the stables, the cellar, the roof, the well, the river, the fields, the road, the market, the shrine, the training ground, the cells, a camp on the quest, a battlefield, the fair.<br>'
 'Tones: funny, warm, proud, tense, sad, hot.</small></li>'
 '<li><b>A duplicate check.</b> Two events in one family with the same kinds of trigger and the same effect row are flagged; one is rewritten or cut.</li>'
 '<li><b>Within an event (derived):</b> the four takes above.</li>'
 '<li><b>At each showing:</b> the real cast (names, races, traits), the AI’s new title and line, and the cast’s sprites in the corner. The painted people beyond the cast come from all nine peoples, with orc women less often. A repeat waits 20 weeks at 1-2★ and 50 at 3-5★.</li></ol>')

S.append('<h2>4. How many versions</h2><ul class="note">'
 '<li><b>Each event: one concept</b>, from which the derive pass makes one AI description and four takes (four pictures, four offline titles and lines). No separate concepts per race or biome: those are trigger slots (“riverlands or taiga”), and the AI and the sprites show the race.</li>'
 '<li><b>Rungs:</b> one story at two or three sizes, each its own concept at its own star, with its own four takes. These are where you asked for them: Needs from 1★ up, Unknowns and recruits from common to rare. Gifts use them too.</li>'
 '<li><b>Mirrors:</b> only where the story has one, a good event may have a bad twin with the same trigger (High Water and The River Takes the Rows).</li>'
 '<li><b>My proposal:</b> rungs and mirrors make up at most a quarter of the list. Of 2,000 events, about 1,500 are then distinct moments.</li>'
 '<li><b>Cost:</b> 2,000 events are 8,000 pictures, about $64 at medium on the Batch API. 1-2★ pictures skip the per-image check. First the 2,000 concepts, written by agents a family at a time and checked by a script (at most three triggers, every trigger and effect from the lists, the duplicate check); you read them. Then the derive pass: the AI descriptions, 8,000 offline lines and the picture prompts.</li></ul>')

S.append('<h2>5. Guaranteed events</h2><p class="note">Very few: only the key milestones. They are on the list with the rest, marked with their cause, and written the same way: a concept. The engine already has one, “The Warehouse Opens” (a trader leaves a gift on the first shelf: an item, 3★). Others follow the same pattern: the week after a key building opens, the first thrall, the first year.</p>')

S.append('<h2>6. One concept a family</h2><p class="note">Values at a Lv 9 company. {A} and {B} are the cast’s names. Pictures: 3 slice of life, 5 middle, 3 hot here. The first card also shows, folded, what the derive pass would make from it.</p>')
for x in EX: S.append(card(*x))
S.append('</section>')
SEC = ''.join(S)

CSS = ('<style>#s-frame h2{font:700 24px/1.2 \'Space Grotesk\',sans-serif;margin:34px 0 10px}#s-frame ul.note,#s-frame ol.note{padding-left:22px}#s-frame li{margin:6px 0}'
 '#s-frame .fx{border:1px solid var(--line);border-radius:10px;padding:4px 16px 12px;margin:18px 0}#s-frame .span{color:var(--mut);font-size:14px;margin:0 0 8px}'
 '#s-frame .ttl{font-size:17px;margin:6px 0 10px}#s-frame .st{color:#e8c25a}#s-frame .gd{color:#8fd19e}#s-frame .bd{color:#f08a80}'
 '#s-frame table{border-collapse:collapse;width:100%;font-size:14px}#s-frame th,#s-frame td{padding:6px 9px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}'
 '#s-frame .kv th{color:var(--mut);font-weight:600;width:150px;white-space:nowrap}#s-frame .tk th{color:var(--mut);font-weight:600}#s-frame td.sl{white-space:nowrap;color:#cfc8b8}'
 '#s-frame td small{color:var(--mut)}#s-frame .tw{overflow-x:auto}'
 '@media(max-width:700px){#s-frame .kv th{width:auto;white-space:normal}}</style>')

base = open(sys.argv[1], encoding='utf-8').read()
TABS = "['list','hot','samples','mocks2','mocks','rarity','value','draft']"
assert TABS in base and 'id="t-list"' in base and 's-frame' not in base
out = base.replace('<nav><a href="#list"', '<nav><a href="#frame" id="t-frame">9 · The framework</a><a href="#list"', 1)
out = out.replace('</style><script>new MutationObserver', '</style>' + CSS + '<script>new MutationObserver', 1)
out = out.replace('<section id="s-list" hidden>', SEC + '<section id="s-list" hidden>', 1)
# the new tab is the default; the old default (list) becomes a named tab
out = out.replace("['hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'list'", "['list','hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'frame'")
out = out.replace("for(const k of " + TABS, "for(const k of ['frame'," + TABS[1:])
assert out.count('s-frame') > 3 and "x:'frame'" in out
open(sys.argv[2], 'w', encoding='utf-8').write(out)
print('ok', len(out))
