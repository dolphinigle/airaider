import re
def rep(f, key, new):
    s = open(f).read()
    # replace the old-entry line(s) for key: from "  'key': {" up to the next line starting with "  '" or " },"
    m = re.search(r"\n  '" + re.escape(key) + r"': \{.*?(?=\n  '|\n \},)", s, re.S)
    assert m, (f, key)
    s = s[:m.start()] + "\n  '" + key + "': " + new + "," + s[m.end():]
    open(f, 'w').write(s)

# ---------- catkin ----------
rep('catkin.mjs', 'two-handed-graceful', """{ from: 'Two-handed', action: 'edit', sub: 'armor over clothes',
    set: { archetype_family: 'holy saint', twist: 'warrior-nun of a cat temple who meditates mid-battle and cuts without opening her eyes',
      personality: 'serene, disciplined, courteous; meditates mid-battle and cuts without opening her eyes', expression: 'a serene face, eyes closed, lips closed' },
    change: 'moved from the old Two-handed row to Two-handed graceful (her nodachi is the graceful two-hander); persona changed from stoic warrior, which three races had on this key (rule 7); look kept' }""")
rep('catkin.mjs', 'throwing', """{ from: 'Throwing', action: 'edit', sub: 'leotard',
    set: { name: 'Catkin circus knife-thrower', gear: 'a bandolier of balanced throwing knives, three fanned in each hand' },
    change: 'chakrams swapped for circus throwing knives: four races\\' Throwing rows threw chakrams (rule 7 look spread); persona and outfit kept' }""")
rep('catkin.mjs', 'holy', """{ from: 'Holy Magic', action: 'edit', sub: 'priestess vestments',
    set: { clothing: 'a fitted white-and-gold sun priestess\\'s robe hugging her bust, waist and hips, a high collar, long fitted sleeves, a gold sunburst collar-piece, a sheer gold half-veil falling behind her cat ears, a soft pink sash, white heeled boots' },
    change: 'nun\\'s habit swapped for sun-priestess vestments: three races\\' Holy rows wore a nun\\'s habit (rule 7 look spread); persona kept' }""")
rep('catkin.mjs', 'artistry', """{ from: 'Performance', action: 'edit', sub: 'short-bottom outfit',
    set: { name: 'Catkin street fiddler', archetype_family: 'delinquent',
      twist: 'busker who fiddles under rich men\\'s windows until they pay her to stop',
      personality: 'cocky, cheeky, shameless; plays beautifully and charges for silence',
      expression: 'a cheeky grin, one fang showing',
      clothing: 'a cropped sapphire velvet waistcoat over a loose off-shoulder white shirt tied at the waist, a bare midriff, a short black skirt slit at the side, sheer black stockings, a feathered cap tilted between her ears, silver-buckled boots' },
    change: 'persona and outfit changed: every race\\'s Artistry row was an idol/diva in a gown (rule 7); colors and fiddle kept' }""")
rep('catkin.mjs', 'roguery', """{ from: 'Roguery', action: 'edit', sub: 'bodysuit',
    set: { name: 'Catkin windowsill burglar', archetype_family: 'lazy / laid-back',
      twist: 'cat burglar who only robs houses with a warm windowsill to nap on first',
      personality: 'languid, sly, unhurried; naps on the job and never gets caught',
      expression: 'a sleepy, sly half-smile',
      clothing: 'a skin-tight violet-and-slate striped bodysuit, a violet half-mask pushed up between her ears, a silver-buckled belt of pouches, soft grey thigh-high boots',
      colors: [['violet', '#7a3ab8'], ['slate grey', '#6a6e78'], ['silver', '#c9ccd6']] },
    change: 'persona and look changed: three races\\' Roguery rows were tricksters in dark bodysuits (rule 7)' }""")

# ---------- elf ----------
rep('elf.mjs', 'two-handed-graceful', """{ from: 'Two-handed', action: 'edit', sub: 'bodysuit',
    set: { name: 'Elf moonblade avenger',
      clothing: 'a skintight indigo bodysuit traced with silver leaf filigree, a long open crimson half-coat split at the back, a crimson sash at her slim waist, fitted black thigh-high boots',
      gear: 'a long slender elven greatsword with a leaf-shaped blade, swung two-handed in flowing arcs' },
    change: 'moved from the old Two-handed row to Two-handed graceful; nodachi and kimono collar swapped for an elven leaf-bladed greatsword, since four races\\' graceful rows carried a nodachi (rule 7 look spread); persona and colors kept' }""")

# ---------- wolfkin ----------
rep('wolfkin.mjs', 'weapon-and-shield', """{ from: 'Weapon and Shield', action: 'edit', sub: 'armor over skimpy wear',
    set: { archetype_family: 'delinquent', twist: 'back-alley shieldmaiden who blocks every blow for you, then bills you for the dent',
      personality: 'rude, steady, mercenary, secretly loyal; blocks every blow for you, then bills you for the dent' },
    change: 'persona changed from tsundere, which three races had on this key (rule 7); look kept' }""")
rep('wolfkin.mjs', 'throwing', """{ from: 'Throwing', action: 'edit', sub: 'bra top under open jacket',
    set: { twist: 'fairground gyaru who bets the crowd a round she can\\'t miss, then quietly pays the whole squad\\'s tab',
      personality: 'flashy, cocky, teasing, generous; bets the crowd a round she can\\'t miss, then quietly pays the whole squad\\'s tab',
      gear: 'a bandolier of steel throwing darts, three between her fingers' },
    change: 'twist changed (it nearly repeated the elf Throwing gyaru), and chakrams swapped for throwing darts since four races threw chakrams (rule 7); outfit kept' }""")
rep('wolfkin.mjs', 'frost-magic', """{ from: 'Frost Magic', action: 'edit', sub: 'leotard',
    set: { archetype_family: 'yandere', twist: 'keeps every love letter she was ever sent frozen in ice, and wants the sender to stay just as still',
      personality: 'cold, composed, possessive; quietly devoted to anyone who ever wrote to her' },
    change: 'persona changed from the kuudere ice queen three races had on Frost (rule 7); look kept' }""")
rep('wolfkin.mjs', 'nature', """{ from: 'Nature', action: 'edit', sub: 'crop top and micro bottoms', set: { gear: 'a bone-handled sickle and a bundle of fresh herbs' },
    change: 'watering can swapped for a sickle and herbs: three races\\' Nature rows carried a watering can (rule 7 look spread); persona and outfit kept' }""")
rep('wolfkin.mjs', 'artistry', """{ from: 'Performance', action: 'edit', sub: 'tight leathers',
    set: { name: 'Wolfkin skald', archetype_family: 'tsundere',
      twist: 'skald who composes saga verses about the captain and swears none of them are about him',
      personality: 'proud, fiery, flustered when caught; sings of battles like she was in love with them',
      expression: 'a flustered glare, cheeks pink',
      clothing: 'a fitted black leather skald\\'s jerkin laced up the front and trimmed in gold knotwork, a ruby sash, skin-tight black leather leggings, a short gold-trimmed fur cape, tall boots' },
    change: 'persona and outfit changed: every race\\'s Artistry row was an idol/diva (rule 7); colors and lyre kept' }""")
rep('wolfkin.mjs', 'negotiation', """{ from: 'Negotiation', action: 'edit', sub: 'cleavage or cutout outfit',
    set: { name: 'Wolfkin market haggler', archetype_family: 'genki',
      twist: 'market haggler who talks so fast the sellers agree just to make her stop',
      personality: 'bubbly, relentless, cheerful; never takes the first price, or the second',
      expression: 'a big, breathless grin mid-sentence',
      clothing: 'a low-cut cream market blouse tied at the waist, a bright burgundy patterned skirt slit at the side, gold coin bracelets, a burgundy headscarf knotted between her ears, sandals',
      gear: 'a brass coin scale and a sack of bargains' },
    change: 'persona and outfit changed: five races\\' Negotiation rows were schemers in fine clothes (rule 7); colors kept' }""")
rep('wolfkin.mjs', 'alchemy', """{ from: 'Alchemy', action: 'edit', sub: 'cleavage or cutout outfit',
    set: { name: 'Wolfkin love-potion brewer', archetype_family: 'femme fatale',
      twist: 'sells love charms to both sides of every romance in camp',
      personality: 'sly, flirtatious, mercenary; enjoys the chaos her potions cause',
      expression: 'a sly, teasing grin' },
    change: 'persona changed: she and the human Alchemy row were both chuunibyou mad alchemists (rule 7); look and potions kept' }""")

# ---------- orc ----------
rep('orc.mjs', 'two-handed-graceful', """{ from: 'Two-handed', action: 'edit', sub: 'travel robe',
    set: { gear: 'a nagamaki: a long curved blade on a long wrapped grip, swung two-handed with calm finesse' },
    change: 'moved from the old Two-handed row to Two-handed graceful; nodachi swapped for a nagamaki since four races\\' graceful rows carried a nodachi (rule 7 look spread); persona and outfit kept' }""")
rep('orc.mjs', 'fire-magic', """{ from: 'Fire Magic', action: 'edit', sub: 'midriff top', set: { archetype_family: 'schemer' },
    change: 'family relabeled femme fatale -> schemer (her candle shrine to ruined rivals is a schemer\\'s), since four races had a femme fatale on Fire (rule 7); look kept' }""")
rep('orc.mjs', 'survival', """{ from: 'Survival', action: 'edit', sub: 'crop top and micro bottoms',
    set: { name: 'Orc castaway', archetype_family: 'airhead',
      twist: 'cheerful castaway who survived two years on an island and still talks to the coconut she named',
      personality: 'sunny, scatterbrained, tough as old rope; can live off anything',
      expression: 'a sunny, sun-squinting grin',
      clothing: 'a sun-faded torn sailor\\'s shirt knotted under her bust, a bare midriff, frayed canvas cut-off shorts, a rope belt, a sand-colored bandana, bare feet',
      colors: [['sun-faded blue', '#6a9ac0'], ['sand', '#e0cca0'], ['coral', '#e8705a']],
      gear: 'a fishing spear and a hatchet' },
    change: 'new persona and look: three races\\' Survival rows were tough survivors in hide crop tops (rule 7)' }""")
rep('orc.mjs', 'tailoring', """{ from: 'Tailoring', action: 'edit', sub: 'midriff top',
    set: { archetype_family: 'brat',
      clothing: 'a fitted dusty-rose tailor\\'s waistcoat buttoned low over a black lace bra top, a bare toned midriff, high-waisted cream trousers, a tape measure around her neck, black heeled boots' },
    change: 'family relabeled ojou-sama -> brat (she sneers, then bills you), and the corset swapped for a tailor\\'s waistcoat: three races\\' Tailoring rows were ojou-samas in corsets (rule 7)' }""")
rep('orc.mjs', 'artistry', """{ from: 'Performance', action: 'edit', sub: 'one-shoulder shift',
    set: { name: 'Orc marble sculptor', archetype_family: 'gruff grump',
      twist: 'sculptor who carves the company\\'s heroes in marble and refuses to flatter a single one',
      personality: 'gruff, blunt, devoted to her craft; honest to the point of insult',
      expression: 'a gruff squint, chisel raised',
      clothing: 'a teal linen shift tied at one shoulder, baring the other, dusted with marble, a coral sash, the skirt slit to the hip, a short leather apron, gold bangles, sandals',
      gear: 'a mallet and chisel and a half-carved marble bust' },
    change: 'persona and trade changed to a sculptor: every race\\'s Artistry row was an idol/diva singer or dancer (rule 7); colors kept' }""")
rep('orc.mjs', 'negotiation', """{ from: 'Negotiation', action: 'edit', sub: 'open-front top',
    set: { name: 'Orc smuggler queen', archetype_family: 'femme fatale',
      twist: 'smuggler queen who seals every deal with a kiss on the cheek and a knife under the table',
      personality: 'charming, dangerous, generous to her crew; never bluffs',
      expression: 'a sly, charming smile, one brow raised',
      clothing: 'a loose ivory silk shirt open to the sternum and knotted at the waist, a deep-emerald leather corset belt, tight black trousers, cuffed boots, gold hoop earrings and arm cuffs',
      gear: 'a smuggler\\'s ledger and a dagger tucked in her boot' },
    change: 'persona and outfit changed: five races\\' Negotiation rows were schemers in fine clothes (rule 7); colors kept' }""")
rep('orc.mjs', 'intimidation', """{ from: 'Intimidation', action: 'edit', sub: 'latex suit', set: { archetype_family: 'gentle giant' },
    change: 'family relabeled delinquent -> gentle giant (scary on the job, sweets for the kids), since four races had a delinquent on Intimidation (rule 7); look kept' }""")
rep('orc.mjs', 'lore', """{ from: 'Lore', action: 'edit', sub: 'midriff top', set: { gear: 'a crystal-tipped pointer and an unrolled star chart' },
    change: 'books and quill swapped for a star chart: three races\\' Lore rows carried an armful of books and a quill (rule 7 look spread); persona and outfit kept' }""")
rep('orc.mjs', 'animal-handling', """{ from: 'Animal Handling', action: 'edit', sub: 'crop top and micro bottoms',
    set: { clothing: 'a short brown leather halter vest laced over her bust, a bare soft midriff, fringed buckskin shorts, leather chaps over worn riding boots, a red bandana, a straw hat' },
    change: 'gingham shirt and denim swapped for buckskin and chaps: four races\\' Animal Handling rows wore the same gingham-and-denim farm look (rule 7)' }""")
rep('orc.mjs', 'roguery', """{ from: 'Roguery', action: 'edit', sub: 'bodysuit',
    set: { archetype_family: 'mysterious',
      twist: 'phantom thief nobody has seen unmasked, who leaves a carved tusk charm where each prize was',
      personality: 'silent, theatrical, elusive; known only by her calling card',
      clothing: 'a fitted midnight-green bodysuit from neck to ankle with copper buckles, a hood up over her hair, a bone-white tusk mask, straps around both thighs, soft boots, a short cape',
      colors: [['midnight green', '#1c3a32'], ['bone mask', '#ece6d8'], ['copper', '#b8733a']] },
    change: 'persona changed (four races\\' Roguery rows were the same steal-it-and-give-it-back trickster) and colors and mask changed so it no longer echoes the human cat burglar (rule 7)' }""")

# ---------- dragonkin ----------
rep('dragonkin.mjs', 'two-handed-graceful', """{ from: 'Two-handed', action: 'edit', sub: 'bodysuit',
    set: { name: 'Dragonkin zweihander blade-saint', archetype_family: 'chuunibyou',
      twist: 'self-crowned Blade Saint who names every stance and holds a pose before each cut',
      personality: 'grandiose, graceful, deadly serious about her own legend',
      expression: 'a solemn, theatrical stare down the blade',
      clothing: 'a fitted crimson doublet-bodysuit from collar to ankles with ivory slashed sleeves, a short open ivory half-cape, a crimson sash, black lacquered thigh-high boots',
      gear: 'a long zweihander with a flamed blade and parrying hooks, swung with a dancer\\'s finesse' },
    change: 'moved from the old Two-handed row to Two-handed graceful; persona, outfit and weapon changed: three races were stoic and four carried a nodachi on this key, and her twist repeated the catkin row (rule 7); colors kept' }""")
rep('dragonkin.mjs', 'fire-magic', """{ from: 'Fire Magic', action: 'edit', sub: 'cleavage or cutout outfit',
    set: { archetype_family: 'tsundere', twist: 'hot-headed witch whose fires flare heart-shaped whenever she is flustered, which she denies',
      personality: 'fiery, flirtatious, easily flustered; denies every heart-shaped flame' },
    change: 'persona changed from femme fatale, which four races had on Fire (rule 7); look kept' }""")
rep('dragonkin.mjs', 'dark-magic', """{ from: 'Dark Magic', action: 'edit', sub: 'cleavage or cutout outfit', set: { archetype_family: 'femme fatale' },
    change: 'family relabeled sadist -> femme fatale (a hex-princess who makes suitors duel), since three races had a sadist on Dark (rule 7); look kept' }""")
rep('dragonkin.mjs', 'nature', """{ from: 'Nature', action: 'edit', sub: 'cleavage or cutout outfit',
    set: { archetype_family: 'sweetheart', twist: 'gentle gardener who presses a flower for every comrade and remembers which is whose',
      personality: 'gentle, warm, attentive; remembers every comrade\\'s favorite flower',
      expression: 'a soft, sweet smile', gear: 'a flower basket and pruning shears' },
    change: 'persona changed from airhead, which three races had on Nature, and the watering can swapped for pruning shears (rule 7); outfit kept' }""")
rep('dragonkin.mjs', 'artistry', """{ from: 'Performance', action: 'edit', sub: 'crop top and micro bottoms',
    set: { name: 'Dragonkin court painter', archetype_family: 'sadist',
      twist: 'court painter who paints her rivals ugly and hangs the portraits in the mess tent',
      personality: 'vain, spiteful, gifted; flatters friends and immortalizes enemies at their worst',
      expression: 'a smug, cruel little smile',
      clothing: 'a paint-smeared cropped crimson artist\\'s smock tied under her bust, a bare midriff, tiny black shorts, gold armlets, a black beret tilted between her horns, bare feet',
      gear: 'a long brush and a palette dripping bright paint' },
    change: 'persona and trade changed to a painter: every race\\'s Artistry row was an idol/diva singer or dancer (rule 7); colors kept' }""")
rep('dragonkin.mjs', 'negotiation', """{ from: 'Negotiation', action: 'edit', sub: 'office suit',
    set: { archetype_family: 'lazy / laid-back', twist: 'unhurried broker who never haggles, she simply waits until you offer more',
      personality: 'unhurried, smooth, patient as a dragon on a hoard; lets silence do the haggling',
      expression: 'a lazy, patient half-smile' },
    change: 'persona changed from schemer, which five races had on Negotiation (rule 7); look kept' }""")
rep('dragonkin.mjs', 'intimidation', """{ from: 'Intimidation', action: 'edit', sub: 'tight leathers',
    set: { archetype_family: 'kuudere',
      clothing: 'a sleeveless black dockworker\\'s leather vest laced over her bust, red leather belts crisscrossing her hips, tight black leather pants, iron-toed boots, a coil of rope over one shoulder',
      gear: 'a heavy iron cargo hook on a chain wrapped round her fist' },
    change: 'family relabeled delinquent -> kuudere (a deadpan dock boss), since four races had a delinquent on Intimidation; studded bustier and spiked chain swapped for dock gear, since three races had them (rule 7)' }""")
rep('dragonkin.mjs', 'animal-handling', """{ from: 'Animal Handling', action: 'edit', sub: 'crop top and micro bottoms',
    set: { clothing: 'a laced green dirndl bodice cropped under her bust over a white puffed-sleeve blouse, a bare midriff, a short green skirt, white stockings, a cowbell on a red ribbon at her throat, sturdy boots',
      colors: [['alpine green', '#3a6a3a'], ['white', '#f4f3ef'], ['ribbon red', '#c0282d']] },
    change: 'peasant blouse and denim swapped for an alpine dirndl: four races\\' Animal Handling rows wore the same farm-girl denim look (rule 7)' }""")
rep('dragonkin.mjs', 'doctor', """{ from: 'Doctor', action: 'edit', sub: 'revealing uniform',
    set: { clothing: 'a sleeveless mint surgeon\\'s tunic with a deep neckline cut short at the thigh, a grey leather apron with bandage pouches, rolled bandages on her forearms, white stockings, grey boots' },
    change: 'open white coat swapped for a sleeveless surgeon\\'s tunic and apron: four races\\' Doctor rows wore an open white coat (rule 7)' }""")
