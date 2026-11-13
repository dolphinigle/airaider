import json, glob, sys
D = glob.glob('/home/irvan/airaider/experiments/E-0208-*/table')[0]
W = {
 ('human-woman','cooking'): dict(
  name="Human lusty camp cook", archetype_family="lusty",
  twist="camp cook who pays the men in pie to chop her firewood shirtless under her kitchen window, and sends back any who keep their shirts on",
  personality="bawdy, shameless, generous; hollers compliments at every bare back in camp and licks the spoon while she watches",
  expression="a hungry, wolfish grin, one brow cocked, chin propped on her hand",
  clothing="a white off-shoulder blouse slipping low off both shoulders, a cherry-red corset bodice laced tight, a mint frilled apron tied at her waist over a short red skirt hitched up at one hip, white thigh-high stockings, red flats",
  gear="a wooden spoon she points at the men like a judge's gavel, and a warm pie balanced on one hand",
  ch="persona onee-san -> lusty: pays the men in pie to chop wood shirtless; apron and blouse worn looser"),
 ('elf-woman','crossbow'): dict(
  name="Elf lusty watchtower sniper", archetype_family="lusty",
  twist="volunteers for every watch post that overlooks the river where the men bathe, and wolf-whistles down through her crossbow scope",
  personality="shameless, playful, unabashed; centuries old and still ogling, calls out a running commentary on every bather",
  expression="a wide, delighted leer, one eye squinting down a brass spyglass",
  clothing="a cropped brown leather jerkin laced half-open over a leaf-green bandeau, a bare toned midriff, short leaf-green leather shorts with a bolt belt, a hooded green half-cloak thrown back, brown laced thigh-high boots",
  gear="a heavy crossbow fitted with a brass sighting scope, a spyglass hung on a cord round her neck",
  ch="persona kuudere -> lusty: ogles the bathing men from the watch post; scope and spyglass added, jerkin worn half-open"),
 ('orc-woman','spirit-nature'): dict(
  name="Orc lusty bone-reader shaman", archetype_family="lusty",
  twist="casts the spirit bones for every handsome recruit, and somehow the spirits always say he sleeps in her yurt tonight",
  personality="earthy, bawdy, brazen; winks through every ritual and swears the spirits are never wrong",
  expression="a slow, knowing grin and a wink, tusks bared",
  clothing="a woven grass-and-bead bandeau top, a short hide skirt slit high and hung with boar-tusk charms, painted green spirit marks curling over her shoulders and hips, bare feet",
  gear="a tusk-topped staff, a handful of carved spirit bones rattling in her fist, a huge glowing boar spirit at her side",
  ch="persona kuudere -> lusty: rigs her spirit-bone readings to send recruits to her yurt; spirit bones added, skirt slit"),
 ('catkin-woman','lightning-magic'): dict(
  name="Catkin lusty storm witch", archetype_family="lusty",
  twist="storm witch whose hair and tail crackle with static whenever a big, brawny man walks past, and she points at it and says \"see, that one\"",
  personality="brazen, playful, thirsty; purrs out loud at broad shoulders and never pretends otherwise",
  expression="a flushed, toothy grin, ears perked, sparks in her eyes",
  clothing="a skin-tight sleeveless cobalt storm-silk top with a keyhole at the bust, skin-tight black leggings with electric-yellow zigzag seams down the legs, an open cropped black jacket with yellow trim slipping off one shoulder, black laced boots to the knee",
  gear="a sparking storm orb floating above her palm, her hair and tail fluffed up with crackling static",
  ch="persona genki -> lusty: static crackles in her hair and tail when a brawny man passes; keyhole top, static in gear"),
 ('wolfkin-woman','throwing'): dict(
  name="Wolfkin lusty knife-thrower", archetype_family="lusty",
  twist="throws a knife into the tent-pole of whichever man she has claimed for the night, and the whole camp bets on whose pole is next",
  personality="loud, bawdy, shameless; runs the betting herself and never bets against her own arm",
  expression="a cocky, hungry smirk, tongue at the corner of her fangs",
  clothing="a cropped sunny-yellow bolero with teal sleeves over a white silk bandeau, short teal breeches, teal stockings with white tops, heeled yellow boots, a leather garter on her thigh holding spare knives",
  gear="a bandolier of slim throwing knives, one already raised to throw, a betting slate on her belt",
  ch="persona hot-blooded -> lusty: claims a man by knifing his tent-pole while the camp bets; darts become throwing knives, thigh garter added"),
 ('dragonkin-woman','leadership'): dict(
  name="Dragonkin crop-wielding commandant", archetype_family="lusty",
  twist="lusty sadist commandant who calls the company's men her hoard and makes each one kneel and beg for his place in it, riding crop tapping her palm",
  personality="domineering, teasing, thrilled; loves making the men squirm and beg, and blushes hotter the more they do; flushed and breathless the whole time she gives orders",
  expression="always flushed: a heated, half-lidded, blushing smirk, cheeks pink, lips parted, the thrill showing on her face",
  clothing="a fitted pine-green officer's tunic unbuttoned to the sternum and tailored close over her bust and waist, dark-red epaulettes, a dark-red sash across the chest, a black sword belt, fitted black riding breeches hugging her hips and thighs, tall black heeled riding boots, black leather gloves",
  gear="a black leather riding crop, a slim officer's sabre at her hip",
  ch="persona kuudere -> lusty (sadist blend, designer: a lusty sadist is a gacha staple, always blushing): crop-wielding commandant who makes the men beg; tunic unbuttoned, heeled boots, crop added"),
}
M = {
 ('human-man','blood-magic'): dict(
  twist="shameless blood-mage rake who ogles every barmaid, bets the camp he'll wake in a new tent each night of the march, and seals the wager with a cut palm and a wink",
  personality="bawdy, decadent, shameless; brags about his conquests over the fire and takes every bet on the next one",
  expression="a slow, hungry smirk, eyes roaming, one brow raised",
  ch="lecher pushed to openly lusty: ogles barmaids, bets on a new tent each night"),
 ('catkin-man','bow'): dict(
  twist="rooftop archer who wolf-whistles at every woman in the square and shoots her an arrow with his tent's direction tied to it",
  personality="thirsty, cocky, shameless; keeps a notch on his bow for every arrow that got an answer; a dead shot",
  expression="a hungry, lopsided grin, one eye closed to aim",
  gear="a tall yew longbow notched along the grip, a quiver at his hip, a ribbon-tied note on the nocked arrow",
  ch="lecher pushed to openly lusty: wolf-whistles from rooftops, arrows tell women where his tent is, notches on his bow"),
 ('dragonkin-man','smithing'): dict(
  twist="smith who sets up his forge at the busiest corner of camp on purpose, flexes for every woman who passes, and bets his hammer he'll have three invitations before the iron cools",
  personality="bawdy, proud, shameless; ogles right back and calls out to anyone who lingers",
  expression="a sly, sweaty, hungry grin, one brow cocked at a passer-by",
  ch="lecher pushed to openly lusty: forges in public to show off, bets on invitations"),
}
def apply(table, key, d):
    p = f'{D}/{table}.json'; rows = json.load(open(p))
    r = next(x for x in rows if x['key']==key)
    ch = d.pop('ch')
    r.update(d)
    if r['action'] != 'new': r['action'] = 'edit'
    r['change'] = (r['change'] + '; ' if r['change'] else '') + 'lusty: ' + ch
    open(p,'w').write(json.dumps(rows, indent=1))
for (t,k),d in {**W, **M}.items(): apply(t,k,d)
