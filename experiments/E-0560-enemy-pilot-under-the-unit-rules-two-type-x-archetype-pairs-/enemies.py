# E-0560: enemy pilot under the unit rules (D-1103 point 1693): splash concepts for two type x archetype pairs.
import sys,os,glob; sys.path.insert(0,glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','E-0559-*'))[0]); from write2 import prompt
FOE=' They are an enemy the player fights: cool, dangerous and striking to look at, never goofy.'
U={
'b-normal-man':dict(out='a patched fur vest open over a bare chest, a wide belt with a stolen toll purse, rough breeches, wrapped boots.',
 kit='a sledgehammer made from a millstone shard lashed to a cart axle.',
 sub='an attractive Southern man bandit, a toll-bridge breaker: bronze skin, shaved head, thick black beard; a massively muscular bara build with a wide chest and heavy arms; dark eyes; personality: brutal, cheerful bully.'+FOE,
 pose='he heaves the millstone hammer back over his shoulder for a crushing overhead blow, weight sinking onto his front leg, grinning', f=['a lazy, menacing grin','a booming laugh','a roaring scowl','eyes bulging, mouth open'],
 set='a rickety wooden toll bridge over a rocky gorge at midday, a smashed toll gate, a cart of stolen barrels, river spray below.'),
'b-normal-woman':dict(out='a cropped hide vest, a red sash knotted at the hip, fitted trousers, heavy boots, iron knuckle rings.',
 kit='a ram-headed iron maul.',
 sub='an attractive Western woman bandit, a cart-tipper: fair skin, a short blonde braid, freckles; a tall, powerfully muscular adult woman with broad shoulders and strong thighs; ice-blue eyes; personality: loud, reckless, loves a brawl.'+FOE,
 pose='she swings the ram-headed maul low and sideways at full force, hips twisted, braid flying, teeth bared in a fierce grin', f=['a cocky smirk','a wild laugh','a furious snarl','eyes wide, mouth open in surprise'],
 set='a muddy forest road in afternoon rain, an overturned merchant cart, spilled apples and broken crates, dark pines.'),
'b-elite-man':dict(out='a long stained warden\'s coat with the sleeves torn off, a ring of iron keys at the belt, bare muscular arms wrapped in chain, tall boots.',
 kit='a ship\'s anchor swung on a heavy chain.',
 sub='an attractive Northern man, the gaol-breaker: a former prison warden who freed his prisoners and now leads them; fair skin, long red hair, a braided beard; a huge, heavily muscled hunk; pale green eyes; personality: calm, grim, merciless.'+FOE,
 pose='he swings the anchor on a short chain at shoulder height beside him, about to let it fly, chain taut, his stance wide and braced', f=['a cold, patient stare','a slow, satisfied smile','a hard, cold glare','eyes snapping wide'],
 set='the burned-out courtyard of a broken border gaol at dusk, smashed cell doors, smoke, an open gate onto moorland.'),
'b-elite-woman':dict(out='a sleeveless robe of rough brown wool belted with rope, wrapped hands, bare feet.',
 kit='a cracked bronze bell swung on a thick rope.',
 sub='an attractive Eastern woman, the bell-wrecker: a runaway bell-ringer turned bandit; East Asian features, light skin, a shaved head; an athletic, powerfully built adult woman with strong shoulders and arms; calm dark eyes; personality: serene, utterly ruthless.'+FOE,
 pose='she spins and hurls the bell on its rope in a wide arc, one foot lifted, robe flaring, face calm', f=['a serene, half-closed gaze','a small, knowing smile','a cold, still glare','eyes flying wide'],
 set='a ruined mountain watchtower courtyard in morning mist, broken stone lanterns, a fallen bell frame, pine trees.'),
'b-boss-man':dict(out='a stolen nobleman\'s crimson coat with gold buttons, open over a bare scarred chest, a sash of stolen medals, high boots.',
 kit='a gallows beam with a frayed rope hanging from it, carried on his shoulder as a club.',
 sub='an attractive Western man, the King of the Gallows Road, bandit lord: fair skin, long dark hair, a short beard, a cruel handsome face; a towering, massively muscular hunk; grey eyes; personality: theatrical, cruel, charming.'+FOE,
 pose='he plants the gallows beam on his shoulder and spreads his free arm wide in a mocking bow toward the viewer', f=['a mocking half-smile','a grand, delighted laugh','a cold, murderous glare','eyes wide, brows high'],
 set='a crossroads gallows on a hill at sunset, a red sky, crows on the crossbeam, a bandit camp\'s fires below.'),
'b-boss-woman':dict(out='a stonecutter\'s heavy hide apron over a sleeveless linen top, wrapped forearms, thick boots, a belt of iron wedges.',
 kit='a huge stone-splitting wedge hammer and a slab of granite strapped to her back as a shield.',
 sub='an attractive orc woman, Mother Quarry, bandit queen of the quarries: green skin, tusks, a grey-streaked black topknot; an immense, powerfully muscular adult woman; amber eyes; personality: proud, protective of her own, merciless to others.'+FOE,
 pose='she brings the wedge hammer down two-handed onto a boulder, splitting it, shards flying', f=['a stern, appraising look','a proud, toothy grin','a thunderous scowl','eyes wide, tusks bared in shock'],
 set='a deep open quarry at dusk, terraced grey cliffs, wooden cranes and ropes, cut blocks, torches being lit along the ledges.'),
'i-normal-a':dict(out='no clothes: a sleek green and gold carapace.', kit='its own two scythe-blade forearms.',
 sub='a giant needle mantis the size of a tall man, lean and elegant, glossy green carapace with gold edging, huge faceted gold eyes, sharp mandibles, folded translucent wings.'+FOE,
 pose='it lunges forward low and fast, both scythe arms flashing out in a scissor strike, wings half spread', view=', so its long head shows clearly', f=['a still, alien stare','head tilted, mandibles parted','mandibles flared wide','eyes and head jerking back'],
 set='tall golden grass on a windy hillside in late afternoon, seed heads blowing, a broken fence post.'),
'i-normal-b':dict(out='no clothes: a black and amber striped carapace.', kit='a long curved stinger and slim barbed forelegs.',
 sub='a giant skitter-wasp the size of a large dog, slim black and amber striped body, smoky wings, long antennae, sharp mandibles, a long curved stinger, clever compound eyes.'+FOE,
 pose='it darts in sideways in mid-air, stinger curled forward to strike, wings a blur, legs tucked', view=', so its long head shows clearly', f=['a cold, alert stare','antennae perked up','mandibles flared wide','antennae shooting straight up'],
 set='a sunlit orchard of gnarled apple trees, a smashed grey paper nest hanging from a branch, fallen fruit.'),
'i-elite-a':dict(out='no clothes: a mottled, moss-covered carapace.', kit='long jointed legs tipped with hooked claws.',
 sub='a trapdoor spider ambusher, a long-legged spider the size of a horse, mottled brown and moss-green, eight glinting black eyes, a hinged trapdoor of earth and moss above its burrow.'+FOE,
 pose='it bursts up out of its hidden burrow, throwing the mossy trapdoor open, front legs raised high to strike, soil spraying', view=', so its fangs show clearly', f=['eight black eyes, perfectly still','fangs flexing slowly','fangs spread wide in threat','all eight eyes going wide'],
 set='a dim forest floor of ferns and moss at twilight, roots and fallen leaves, a few fireflies.'),
'i-elite-b':dict(out='no clothes: an iridescent blue carapace.', kit='a long spear-like barbed tail and hooked forelegs.',
 sub='a dragonfly lancer, a huge dragonfly the length of a canoe, iridescent blue and silver body, four glassy veined wings, a barbed lance of a tail, huge green compound eyes.'+FOE,
 pose='it dives steeply out of the sky at the viewer, tail lance driven forward, wings swept back', view=', so its eyes show clearly', f=['a calm, glittering stare','head cocked, mandibles parted','mandibles open in a hiss','head jerking back, eyes flashing'],
 set='a reed marsh at sunrise, mist over still water, tall reeds and lily pads, a pink sky reflected below.'),
'i-boss-a':dict(out='a draped mantle of shimmering silk over her human upper body, worn like a gown and covering her chest; silk bands on her arms.', kit='long silk threads spun from her hands, and her eight spider legs.',
 sub='the Silk Widow, an arachne queen: the upper body of a beautiful adult woman with grey skin, long white hair and six red eyes, joined at the waist to the huge body of a black and crimson spider; elegant and terrifying.'+FOE,
 pose='she rises up on her back legs over a web strung between ruined pillars, arms spread as she flings silk lines at the viewer, front legs raised', f=['a cold, regal gaze','a slow, cruel smile','a hissing snarl, fangs bared','all six eyes going wide'],
 set='a ruined marble hall in a jungle at night, vast webs strung between broken columns, cocooned shapes, cold moonlight.'),
'i-boss-b':dict(out='no clothes: plated bronze and black carapace segments.', kit='dozens of hooked legs and a pair of venom-tipped fangs.',
 sub='the Thousand-Step Duelist, a colossal centipede rearing up taller than a house, bronze and black plated segments, hooked legs moving in waves, glowing amber venom at its fangs.'+FOE,
 pose='it rears its front third high and coils to strike down, fangs wide, legs rippling', view=', so its fanged head shows clearly', f=['a still, alien stare','fangs flexing, head tilted','fangs wide, venom dripping','head snapping back'],
 set='a collapsed mine gallery lit by glowing amber crystals, broken timber props and an overturned ore cart, dust in the air.'),
}
here=os.path.dirname(os.path.abspath(__file__))
CREATURE={'i-normal-a','i-normal-b','i-elite-a','i-elite-b','i-boss-b'}
for k,u in U.items():
    t=prompt(u, adult=k.startswith('b-') or k=='i-boss-a')
    t=t.replace('4 shocked and flustered, comically:','4 shocked:')
    t=t.replace('show the whole figure from head to feet','show the whole figure from the top of the head to the lowest foot or leg tip')
    if k in CREATURE:
        t=t.replace('four chest-up portraits of the same character','four head-and-shoulders portraits of the same creature, its head filling most of the square').replace('the portrait ends at the chest','the portrait ends just below the head').replace(' with its hair, ears, horns and anything on it',' with its antennae, horns and anything on it')
    open(os.path.join(here,'prompts',k+'.txt'),'w').write(t)
print(len(U))
