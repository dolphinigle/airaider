"""Authoring source for the Ruins, Settlement, Stronghold, Sanctum and Otherworld drafts."""
import argparse
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
COVERAGE = json.loads((HERE.parent / 'location-coverage.json').read_text())
COVERS = dict(o='outdoor', s='sheltered', i='indoor')
FLOORS = {
    'a': 'pale squared limestone', 'b': 'level larch boards', 'c': 'even fired clay',
    'd': 'smoothed dark basalt', 'e': 'tamped red earth', 'f': 'level river-pebble paving',
    'g': 'smoothed slate flags', 'h': 'honed gray granite', 'i': 'packed fine sand',
    'j': 'flat black glass', 'k': 'weathered oak planks', 'l': 'even green marble',
    'm': 'compacted white gravel', 'n': 'broad sandstone tiles', 'p': 'level bone-white terrazzo',
    'q': 'polished bronze plates', 'r': 'leveled snow crust', 't': 'honed purple stone',
    'u': 'pale ash parquet', 'v': 'seamless cold iron plates', 'w': 'smooth pale porcelain',
}

FOUNDERS = {
    'catfolk-bazaar': ('Catfolk Bazaar', 'knotted silk', 'striped copper', 'pawn tickets'),
    'celestials': ('Celestials', 'cream felt', 'hammered electrum', 'votive discs'),
    'devils': ('Devils', 'dyed oxblood leather', 'red-black iron', 'seal chains'),
    'dragon-throne': ('Dragon Throne', 'cinnabar wool', 'scored brass', 'fired ingots'),
    'eastern-empire': ('Eastern Empire', 'blue cotton', 'blue cloisonné', 'inspection scrolls'),
    'elven-woods': ('Elven Woods', 'green sailcloth', 'pale bentwood', 'carved seed stone'),
    'golems': ('Golems', 'broad flax webbing', 'patched ceramic', 'unglazed clay blanks'),
    'northern-jarldom': ('Northern Jarldom', 'felted gray wool', 'tarred silverwood', 'scrimshaw stock'),
    'orc-horde': ('Orc Horde', 'rust-colored hide', 'beaten copper', 'harness fittings'),
    'southern-isles': ('Southern Isles', 'undyed canvas', 'green copper', 'stamped cargo chits'),
    'western-kingdom': ('Western Kingdom', 'undyed worsted', 'tin-plated iron', 'enameled escutcheons'),
    'wolfkin-tribes': ('Wolfkin Tribes', 'blue-gray buckskin', 'ashwood', 'braided flight jesses'),
    'zombies': ('Zombies', 'unbleached linen', 'white tin', 'milled salt bars'),
}

# A visual mechanism belongs to a single hold. Each row fixes its size, clean before/after
# silhouette, legal room type and ways to deal with it. {hard}/{soft}/{goods} link to the site.
PROPS = {
    'gold': [
        ('coin tray', 'Stash', 'small', 'a shallow {hard} cash tray with a pivoted weighing arm', 'the arm tilted over a row of bright coins in its groove', 'Negotiation,Artistry'),
        ('sealed thimble', 'Stash', 'small', 'a wide {hard} counting cup with a flat painted thumb cap', 'the cap slid sideways, exposing nested coins', 'Roguery,Crafting'),
        ('purse roll', 'Stash', 'small', 'a squat {soft} roll fastened with three {hard} toggles', 'the roll opened to show stitched pockets of coins', 'Tailoring,Roguery'),
        ('coin abacus', 'Stash', 'medium', 'an arched {hard} counting rack with blank counter sleeves', 'the sleeves swung forward with coins showing', 'Crafting,Negotiation'),
        ('tip drum', 'Stash', 'small', 'a flattened {hard} change drum standing on a short stand', 'the hatch on its flat end raised over stacks of coins', 'Roguery,Smithing'),
        ('tax handle', 'Stash', 'small', 'a short {hard} staff stood upright in a round foot, its cap tied with {soft}', 'the cap lifted above a sheaf of coins in the split handle', 'Lore,Roguery'),
    ],
    'lootbox': [
        ('lift locker', 'Lucky find', 'medium', 'a low {hard} locker with a vertical sliding face', 'the face caught at the top, a closed lockbox inside', 'Athletics,Crafting'),
        ('spool cupboard', 'Lucky find', 'medium', 'a squat hourglass cupboard in {hard} with one round door', 'the round door open beside a closed studded case', 'Roguery,Lore'),
        ('tally drum', 'Lucky find', 'medium', 'a flat {hard} reel with a narrow rectangular false cover', 'the cover turned, exposing an intact square box', 'Mining,Crafting'),
        ('travel valise', 'Lucky find', 'medium', 'a bowed {soft} valise with two rigid {hard} ribs', 'its ribs parted around a small closed case', 'Tailoring,Roguery'),
        ('stack vault', 'Lucky find', 'large', 'an upright series of {hard} drawers in a matching footed case', 'one drawer extended with a locked coffer nested inside', 'Smithing,Lore'),
        ('pivot shrine', 'Lucky find', 'medium', 'a triangular {hard} display frame with an inset plaque on a central axle', 'the plaque swung inward, revealing a closed ring-handled box', 'Spirit,Artistry'),
    ],
    'recruit': [
        ('idle carrier', 'Hire', 'medium', 'an adult in a {soft} shoulder wrap, seated on a compact pack with back turned a little', 'the same seated adult offering the folded carrying sash toward the left', 'Leadership,Negotiation'),
        ('stranded artisan', 'Hire', 'medium', 'an adult leaning on a {hard} walking stick, lower face hidden by a {soft} hood', 'the same standing adult holding the stick upright and offering an empty hand left', 'Crafting,Leadership'),
        ('tired interpreter', 'Hire', 'medium', 'an adult in a loose {soft} coat seated with forearms folded and head turned left', 'the same seated adult offering a rolled letter left', 'Lore,Negotiation'),
        ('waiting messenger', 'Hire', 'medium', 'an adult with a {soft} scarf pulled close, sitting sideways on a compact {hard} case', 'the same seated adult raising a plain travel seal toward the left', 'Athletics,Leadership'),
        ('surplus keeper', 'Hire', 'medium', 'an adult with back three-quarters turned, standing in a long {soft} work apron', 'the same standing adult offering an apron badge toward the left', 'Survival,Negotiation'),
        ('unpaid loader', 'Hire', 'medium', 'an adult in layered {soft} with a square empty basket held at the hip, face turned away', 'the same adult turning the empty basket to the left and gesturing with the free hand', 'Athletics,Leadership'),
    ],
    'captive': [
        ('seated runner', 'Captive', 'medium', 'an adult in an oversized {soft} jacket seated on a small {hard} case, eyes under the hood', 'the same seated adult with wrists tied loosely together in front', 'Athletics,Intimidation'),
        ('stooping hoarder', 'Captive', 'medium', 'an adult crouched on a {soft} folded blanket gathering inventory slips, face turned down', 'the same crouching adult with the slips dropped and bound wrists visible', 'Roguery,Intimidation'),
        ('sheltering lookout', 'Captive', 'medium', 'an adult sitting side-on with head behind a broad {soft} collar, stool under their feet', 'the same seated adult with upright back and bound wrists resting on their lap', 'Survival,Leadership'),
        ('defeated handler', 'Captive', 'medium', 'an adult kneeling with back three-quarters turned, in a broad {soft} shoulder cape', 'the same kneeling adult holding bound wrists low in front', 'Animal Handling,Intimidation'),
        ('cornered scrivener', 'Captive', 'medium', 'an adult seated with a {hard} tablet across their lap, forehead hidden by a {soft} hood', 'the same seated adult with the tablet flipped and wrists bound in front', 'Lore,Negotiation'),
        ('waiting quartermaster', 'Captive', 'medium', 'an adult standing with arms folded in a closed {soft} coat and chin turned away', 'the same standing adult with hands together in a loose wrist tie', 'Leadership,Intimidation'),
    ],
    'material': [
        ('peel rack', 'Harvest', 'medium', 'a narrow standing rack of {goods}, each mortised into a {hard} comb', 'two blanks pried out, leaving bright clean slots in the comb', 'Crafting,Mining'),
        ('relic briquette', 'Harvest', 'small', 'a wedged prism of {hard} with flecks of unusual metal along its thick flank', 'a wedge chipped loose to expose a single coherent inclusion', 'Mining,Smithing'),
        ('inlay bowl', 'Harvest', 'small', 'a shallow {hard} basin with a thick rough-crusted inlay', 'one inlay plate lifted and a clean pale hollow underneath', 'Artistry,Alchemy'),
        ('compressed fiber', 'Harvest', 'medium', 'a long upright press cake bound in {soft} with precious fibers showing at both ends', 'one section sliced away, with bound fibers exposed in cross section', 'Tailoring,Nature'),
        ('salt dendrite', 'Harvest', 'medium', 'a forked salt specimen pressed into a short {hard} frame', 'one prismatic fork missing and the fracture clean', 'Nature,Alchemy'),
        ('kiln tally', 'Harvest', 'small', 'a rough round {hard} tile with unusual mineral teeth along the rim', 'the mineral teeth removed from one half of the tile', 'Mining,Artistry'),
    ],
    'goods': [
        ('stock trug', 'Storage', 'medium', 'a long {hard} trug covered by a tightly drawn {soft} wrap', 'the wrap rolled at the side, showing stacks of {goods}', 'Negotiation,Crafting'),
        ('provision hamper', 'Storage', 'medium', 'a tall narrow {soft} hamper with a horizontal {hard} catch', 'the catch open over waxed packets of flour and fruit', 'Cooking,Roguery'),
        ('double canister', 'Storage', 'medium', 'two round {hard} canisters coupled under a {soft} carrying loop', 'both lids flipped, one filled with herbs and the other with {goods}', 'Nature,Negotiation'),
        ('tool sash', 'Storage', 'small', 'a short {soft} sash wound on a solid {hard} form', 'the sash laid over the same form with trade tools in its mesh', 'Tailoring,Smithing'),
        ('shipment cage', 'Storage', 'large', 'a squat {hard} crate with an intricate slatted front', 'its small door open on rows of {goods}', 'Athletics,Crafting'),
        ('freight panniers', 'Storage', 'medium', 'a paired set of tall {soft} panniers connected by a low {hard} yoke', 'one side flap loose over neatly bundled {goods}', 'Animal Handling,Negotiation'),
    ],
    'item': [
        ('pendant frame', 'Cabinet', 'small', 'a flat upright {hard} frame with a narrow {soft} privacy flap', 'the flap folded down and an enamel pendant visible in a recess', 'Artistry,Lore'),
        ('dose caddy', 'Cabinet', 'small', 'a low cylindrical {hard} holder with five closed circular ears', 'one ear turned out, exposing a single gold-banded dose vial', 'Alchemy,Doctor'),
        ('ring case', 'Cabinet', 'small', 'a sculpted {hard} hand display with stub ends held together', 'one stub folded down with a pale stone ring at the knuckle', 'Roguery,Artistry'),
        ('charm muzzle', 'Cabinet', 'small', 'a {hard} model animal head with its mouth shut and a {soft} throat wrap', 'the jaw hinged open around a carved protective charm', 'Animal Handling,Spirit'),
        ('prism journal', 'Cabinet', 'small', 'a horn-shaped {hard} slipcase with a round stopper', 'the stopper set alongside with an embroidered folded journal showing', 'Lore,Tailoring'),
        ('sealed lantern', 'Cabinet', 'small', 'a short-sided {hard} lantern with opaque shutters on three sides', 'the shutters folded back from a polished blue focus stone', 'Magic,Crafting'),
    ],
    'healing': [
        ('herb press', 'Healer', 'medium', 'a knee-high {hard} mortar set in a square standing rack with folded {soft} cloths', 'the pestle on its rest beside green dressing in the exposed bowl', 'Doctor,Nature'),
        ('wash stand', 'Healer', 'medium', 'a tall {hard} ewer in a fitted cradle with a clean {soft} pouch tied at the neck', 'the same ewer tilted, a basin below holding a shallow measure of clean water', 'Doctor,Cooking'),
        ('warming block', 'Healer', 'small', 'a folded packet of {soft} around a flat {hard} block with round feet', 'the same block with the top layer folded back to show spare cloth pads', 'Doctor,Tailoring'),
        ('dressing carrier', 'Healer', 'medium', 'a thin {hard} rack on wheels with six closed {soft} sleeves', 'one sleeve spread over the same rack with dressings stacked inside', 'Doctor,Crafting'),
        ('salve wheel', 'Healer', 'small', 'a capped disk of {hard} with small numbered tabs', 'the tab rolled around to present a fresh layer of pale ointment', 'Alchemy,Doctor'),
        ('recovery stool', 'Healer', 'medium', 'a three-legged {hard} folding stool with a closed padded {soft} box on its seat', 'the padded lid flipped to show soft splints and bandage', 'Doctor,Survival'),
    ],
    'injure': [
        ('split bollard', 'Peril', 'medium', 'a {hard} bollard with a detached jagged top leaning against it', 'the jagged top laid flat in the foot of the same bollard', 'Athletics,Mining'),
        ('brittle spool', 'Peril', 'medium', 'a tall {hard} reel sagging under sheets with sharp chipped edges', 'the loose sheets folded against the frame under an intact band', 'Smithing,Crafting'),
        ('rolling weight', 'Peril', 'large', 'a broad {hard} roller half out of its short stand, its handle bent', 'the roller set back level between the two stops', 'Athletics,Crafting'),
        ('splinter hinge', 'Peril', 'medium', 'a freestanding {hard} shutter with one splintered foot and its panel slanting', 'the panel folded down and supported along its foot', 'Crafting,Athletics'),
        ('overbalanced rack', 'Peril', 'large', 'a stack of {goods} slumped against one side of a {hard} sling frame', 'the stack set upright and the frame level', 'Athletics,Leadership'),
        ('sharp fan', 'Peril', 'medium', 'an open fan of chipped {hard} vanes in a low turning cradle', 'the fan folded into a narrow stack with the sharp edges enclosed', 'Ranged,Smithing'),
    ],
    'strengthen': [
        ('oath drum', 'Arms cache', 'medium', 'a low {hard} drum with woven {soft} fringe and a corded leather head', 'the fringe pinned up and two carved beating sticks laid on its head', 'Leadership,Artistry'),
        ('ribbon standard', 'Arms cache', 'large', 'a three-footed {hard} display pole with its {soft} banner gathered behind it', 'the same banner unfurled flat to reveal its company emblem', 'Leadership,Tailoring'),
        ('balance buckler', 'Arms cache', 'medium', 'a round {hard} buckler standing sideways in a cradle with the grip covered', 'the grip cover turned out to show sound padding and a new brace', 'Melee,Smithing'),
        ('oil ram', 'Arms cache', 'small', 'a ram-shaped {hard} flask with a braided {soft} cover', 'the braid slid back from a clean applicator and a ring of oil wells', 'Melee,Alchemy'),
        ('sighting cord', 'Arms cache', 'small', 'a {hard} drum with a loose {soft} strap and a compact row of worn sights', 'the sights aligned on the drum under its taut strap', 'Ranged,Crafting'),
        ('relay charms', 'Arms cache', 'medium', 'a tiered {hard} stand with its {soft} charm ties bundled together', 'the ties spread along the same stand with their polished ends aligned', 'Spirit,Magic'),
    ],
    'weaken': [
        ('spore basket', 'Foul air', 'medium', 'a woven {hard} pod carrier with ragged dormant yellow growths inside', 'the same carrier capped by a fitted {soft} hood', 'Nature,Alchemy'),
        ('bitter urn', 'Foul air', 'medium', 'a broad cracked {hard} urn with green crust at the rim', 'the cracks covered in {soft} binding with a solid round plug in the rim', 'Alchemy,Crafting'),
        ('mildewed curtain', 'Foul air', 'large', 'a bent {hard} clothes horse with a limp spotted {soft} panel', 'the panel folded and tied into a separate tight bundle on its crossbar', 'Tailoring,Nature'),
        ('pitch jar', 'Foul air', 'small', 'an uncapped {hard} pitcher with hardened purple drips along its lip', 'a fitted {hard} lid sealed over the same marked lip', 'Survival,Alchemy'),
        ('poor draft cowl', 'Foul air', 'medium', 'a freestanding {hard} cone with flaky lined shutters and a {soft} skirt', 'the shutters aligned edge to edge and the skirt tied close', 'Crafting,Smithing'),
        ('salt cure stack', 'Foul air', 'medium', 'a short rack of open {hard} soaking pans with dark crystalline scum', 'the pans nested mouth to mouth with a plug through their loops', 'Cooking,Alchemy'),
    ],
    'gate': [
        ('counterweight arch', 'Gate', 'large', 'a freestanding {hard} trestle with a wide blank barrier held at a diagonal', 'the same barrier hoisted above a clear opening', 'Athletics,Crafting'),
        ('sliding wicket', 'Gate', 'large', 'a stand-alone frame of {hard} with its single panel drawn across', 'the panel slid fully to one side inside the same frame', 'Roguery,Smithing'),
        ('turning screen', 'Gate', 'large', 'an upright {soft} screen held closed by a thick {hard} gate spindle', 'the frame rotated about the spindle to open the leftward way', 'Tailoring,Crafting'),
        ('counting barrier', 'Gate', 'large', 'a pair of {hard} stands joined by a wide rigid bar across the path', 'the bar folded upright against one stand', 'Negotiation,Athletics'),
        ('tabernacle leaf', 'Gate', 'large', 'a portable {hard} frame with broad leaflike panels meeting in the middle', 'the panels hinged back along the outer sides', 'Spirit,Artistry'),
        ('folding barricade', 'Gate', 'large', 'a wide hinged {hard} panel standing in a matched pair of weighted feet', 'the same sections folded to one outer foot', 'Athletics,Leadership'),
    ],
    'wound': [
        ('fever textile', 'Tainted object', 'medium', 'a sodden {soft} roll on a narrow {hard} stand, its far end mottled amber', 'the mottled end folded under a fresh tightly tied cover', 'Doctor,Survival'),
        ('stinging burs', 'Tainted object', 'medium', 'an upright tuft of hooked dark burs in a narrow {hard} drying cup', 'the stalks folded into the cup under a broad cork collar', 'Nature,Animal Handling'),
        ('sore scale', 'Tainted object', 'small', 'a fan of cracked dark scales in a shallow {hard} setting', 'the scales turned flat inside a {soft} wrapping', 'Doctor,Spirit'),
        ('oath thorn', 'Tainted object', 'medium', 'a knot of dark spines held upright in a {hard} clamp', 'the same knot tucked away inside a folded {soft} sleeve', 'Spirit,Nature'),
        ('sour vial rack', 'Tainted object', 'small', 'a low {hard} tray with tall purple vials and warped open caps', 'the same vials with solid {hard} caps pushed down', 'Alchemy,Doctor'),
        ('splitting cinch', 'Tainted object', 'medium', 'a ragged {soft} harness wrapped around a stripped {hard} saddle form', 'the same harness folded under a smooth {soft} cover on the saddle form', 'Tailoring,Animal Handling'),
    ],
}

# Complete each hold with thirteen mechanisms so no terrain reuses one.
EXTRA_PROPS = {
    'gold': [
        ('tip saucer', 'Stash', 'small', 'a narrow {hard} saucer balanced upside down on a painted cone', 'the saucer upright on its cone holding five copper coins', 'Negotiation,Roguery'),
        ('woven till', 'Stash', 'medium', 'a triangular {soft} market sling pinned across a narrow beam stand', 'its upper edge unpinned with coin packets caught in the sagging sling', 'Tailoring,Negotiation'),
        ('turning pig bank', 'Stash', 'small', 'a broad {hard} bank shaped like a sitting pig with two pointed legs', 'the pig rolled halfway on those legs with coins showing between split cheeks', 'Artistry,Crafting'),
        ('hollow flagstaff', 'Stash', 'medium', 'a footed {hard} flagstaff tipped with a squat flag furled in {soft}', 'the hollow staff end opened over a cylindrical coin packet', 'Roguery,Tailoring'),
        ('four-lid candlestick', 'Stash', 'small', 'a squat unlit {hard} candlestick with four brush caps behind it', 'its front cap hinged up around two copper coins', 'Smithing,Artistry'),
        ('bell purse', 'Stash', 'small', 'a pear-shaped {soft} purse inside an unlit three-footed bell frame', 'the pear purse inverted with coins resting in its own open mouth', 'Tailoring,Roguery'),
        ('hinged cash tile', 'Stash', 'small', 'a freestanding {hard} paving sample with a blank hinged square on one face', 'the hinged square raised to show coins in a shallow cutout', 'Mining,Roguery'),
    ],
    'lootbox': [
        ('lashing pump', 'Lucky find', 'medium', 'a squat {hard} pump dummy leaning against a bundle of thick {soft}', 'its shell swung left from the stand to reveal a closed box still strapped inside', 'Athletics,Crafting'),
        ('pillar basket', 'Lucky find', 'medium', 'a wide-topped plaited basket that rises above a short leg brace', 'the upper braid slipped down around a closed narrow strongbox', 'Tailoring,Animal Handling'),
        ('capstone stool', 'Lucky find', 'medium', 'a three-legged {hard} stool with a separate curved saddle seat', 'the saddle seat resting against its leg with a sealed parcel chest in the empty crown', 'Smithing,Crafting'),
        ('wedged sledge', 'Lucky find', 'large', 'a low goods sledge in faded {soft} with an immovable-looking standing cargo bundle', 'the cargo wrap split along its top to reveal a closed lidded travel box', 'Athletics,Animal Handling'),
        ('leaf-jaw cupboard', 'Lucky find', 'medium', 'a split oval {hard} cupboard whose top seam resembles two pressed leaves', 'the leaf-jaw halves spread around an intact red-bound coffer', 'Nature,Crafting'),
        ('folding chest rest', 'Lucky find', 'medium', 'a peaked {soft} cover fixed to two folding crossed legs', 'the peak lifted and propped with a short stick, one closed chest on the rest', 'Survival,Roguery'),
        ('blank crown case', 'Lucky find', 'medium', 'a round crown display with empty hooks above a thick sloping base', 'the sloping base revolved, presenting a squat closed box in a deep wedge recess', 'Lore,Artistry'),
    ],
    'recruit': [
        ('weary watch hand', 'Hire', 'medium', 'a broad adult gate steward perched side-on against a shield-shaped travel bundle with head down', 'the seated adult raising an unmarked key cord away from the bundle toward the left', 'Leadership,Negotiation'),
        ('unhorsed drover', 'Hire', 'medium', 'a tall adult in a hooked {soft} cape standing behind a small rolled saddle with their face turned away', 'the standing adult passing a loose fold of reins over the same saddle', 'Animal Handling,Leadership'),
        ('loose train guard', 'Hire', 'medium', 'an adult leaning sideways on a narrow {hard} chest with their face tucked into a thick collar', 'the adult facing left with their chest still supporting one arm and a rolled charter offered', 'Intimidation,Negotiation'),
        ('unhoused cook', 'Hire', 'medium', 'an adult in a long {soft} apron seated cross-legged behind a closed copper cooking pot facing left', 'the adult lifting the pot cover to show a clean inside and offering it with a palm up', 'Cooking,Negotiation'),
        ('shop hand between houses', 'Hire', 'medium', 'an adult sitting on their heels sorting tied {soft} bundles with face angled down', 'the kneeling adult holding one tied bundle out toward the approaching party', 'Tailoring,Negotiation'),
        ('tender outside the shrine', 'Hire', 'medium', 'an adult leaning on a plain one-footed lectern in a plain robe with head turned away', 'the adult turning toward the left, offering a folded tabard from the lectern', 'Spirit,Leadership'),
        ('tired bearer', 'Hire', 'medium', 'an adult crouching beneath a small {hard} handcart upright on one wheel, head under a low cloth veil and both hands close to the cart', 'the crouching adult lifting the veil with a raised elbow and reaching toward the left with an open palm, beside the same upright handcart', 'Athletics,Negotiation'),
    ],
    'captive': [
        ('route spy turned over', 'Captive', 'medium', 'an adult squatting with back three-quarters turned and one hand holding a small marked mirror', 'the squatting adult with the small mirror set beside a wrist tie in front', 'Roguery,Intimidation'),
        ('arrears broker cornered', 'Captive', 'medium', 'an adult standing before the left edge of an upright drain case, arms folded high against the chest and hands tucked inside the broad sleeves', 'the standing adult against the same case, reaching both forearms straight forward to the left, hands together in a plainly visible rope wrist tie', 'Negotiation,Leadership'),
        ('separated keeper', 'Captive', 'medium', 'an adult kneeling and bent forward over one side of a standing {hard} basket', 'the kneeling adult with the basket turned aside and wrists tied over their closed coat', 'Athletics,Intimidation'),
        ('lookout behind a folding board', 'Captive', 'medium', 'an adult seated on a low stool, body hidden partly behind a small painted notice board', 'the seated adult with the board slanted back so a wrist tie is visible in front', 'Ranged,Negotiation'),
        ('route judge caught off duty', 'Captive', 'medium', 'an adult sitting back on the broad curve of a plain underarm saddle, face angled away', 'the adult sitting back on the same saddle with wrists tied at the near side', 'Animal Handling,Intimidation'),
        ('failed counterfeiter', 'Captive', 'medium', 'an adult on one knee behind an empty {hard} plate propped vertically, high collar covering jaw', 'the kneeling adult with the {hard} plate leaned against their knee and wrists loosely tied in front', 'Artistry,Roguery'),
        ('corner runner', 'Captive', 'medium', 'an adult leaning back against a short bundle of upright hollow reeds, boot planted on a low case', 'the leaning adult with hands brought together in front in a plain wrist tie beside the same reeds', 'Athletics,Survival'),
    ],
    'material': [
        ('joint pearl', 'Harvest', 'small', 'a white joint-shaped stone balanced tightly between paired iron pads', 'the white joint cracked and one polished pearl removed from its hollow', 'Mining,Artistry'),
        ('briar amber', 'Harvest', 'medium', 'a fossil-colored amber growth wound around a {hard} miniature fork', 'one ring of the amber lifted away from the fork exposing a clean pale cross section', 'Nature,Alchemy'),
        ('skinned plate', 'Harvest', 'medium', 'a series of gnarled bark slabs set upright inside a {hard} square rim', 'one bark slab peeled to show a sound layer of metal-blue wood', 'Nature,Crafting'),
        ('rune crystal', 'Harvest', 'small', 'a forked short crystal with trapped vein markings held upright in a {soft} collar', 'one fork wrapped loosely beside the still-standing crystal', 'Magic,Mining'),
        ('dried nacre bloom', 'Harvest', 'medium', 'an upright pod of layered shells clamped in a three-footed {hard} base', 'one whole layered shell loosened and standing upright against the pod', 'Nature,Artistry'),
        ('filigree sand block', 'Harvest', 'small', 'a layered angular sand block with visible chains of reddish metallic grains', 'the block folded open along two cut sides with a continuous metal strip showing', 'Mining,Smithing'),
        ('tallow wood slab', 'Harvest', 'medium', 'an overripe slab of {hard} with silky bands piled atop each other on a shallow trestle', 'the upper band lifted to show a bright stable vessel-grade sheet', 'Alchemy,Crafting'),
    ],
    'goods': [
        ('freight tablet rack', 'Storage', 'medium', 'a {hard} stair-rack with shut tabs staggered over each low box', 'a stepped tab lifted over three bundles of good {goods}', 'Negotiation,Smithing'),
        ('raised cooper roll', 'Storage', 'medium', 'three loose barrels tied upright with {soft} webbing to a bent wood frame', 'the large barrel cover turned down behind its contents of dry grain', 'Athletics,Cooking'),
        ('blue cargo hose', 'Storage', 'medium', 'a thick woven carrier tube in {soft}, bent at one end and closed with a slotted footplug', 'the footplug pulled out over neatly bound gear of the same weave', 'Tailoring,Negotiation'),
        ('wax apron pocket', 'Storage', 'small', 'a folded shop apron standing alone in a stiff triangle around a narrow {hard} board', 'three apron flaps spread over the board displaying bundles of {goods}', 'Crafting,Tailoring'),
        ('nested tray trolley', 'Storage', 'large', 'an upright two-wheeled frame with four trays fitted flat across the front like shutters', 'the trays all pivoted to the left with plain wares in each', 'Athletics,Crafting'),
        ('cut grain bowl', 'Storage', 'medium', 'a long {hard} bowl with one half split into measuring sections and bound shut', 'the divided half separated with grain and dried fruit visible beneath', 'Negotiation,Cooking'),
        ('supply bell', 'Storage', 'medium', 'an upright bell-shaped crock surrounded by short strips of {soft}', 'a strip pulled forward with a bundle of {goods} attached to the free end', 'Survival,Roguery'),
    ],
    'item': [
        ('boxed telescope', 'Cabinet', 'small', 'a square short telescope case wedged into a solid angled {hard} stand', 'the slide cap resting on the stand and a faceted sight gem visible behind', 'Ranged,Artistry'),
        ('rose compass', 'Cabinet', 'small', 'a deeply carved compass rose set into a short hollow column', 'the needle plate lifted to reveal a gapped brass sundial pendant', 'Roguery,Survival'),
        ('script tile fan', 'Cabinet', 'medium', 'a stiff fanned assembly of pale tiles joined by a narrow {hard} spine', 'two tiles flipped backward to uncover a tightly bound miniature ritual book', 'Lore,Magic'),
        ('ring of ampoules', 'Cabinet', 'small', 'a tall {soft} sleeve stretched over six glass cylinders on a stand', 'the sleeve laced down to reveal a single crystal vial in the center', 'Doctor,Alchemy'),
        ('forked shell locket', 'Cabinet', 'small', 'two shell halves standing upright in a split {hard} rack', 'one shell half opened on a bright blue locket in its hollow', 'Nature,Spirit'),
        ('armorer trophy study', 'Cabinet', 'medium', 'a layered {hard} display resembling a bent arm and palm', 'the palm opened like a lid to release a small sound grip charm', 'Melee,Smithing'),
        ('dose bladder case', 'Cabinet', 'small', 'a narrow pressed {soft} envelope with a stiff round bulge near the top', 'the envelope corners peeled back with a cleanly bound red dose vial inside', 'Alchemy,Tailoring'),
    ],
    'healing': [
        ('mender basket', 'Healer', 'medium', 'a set of stiff {soft} loops folded around a small wooden oval with a handle', 'the woven loops parted to show bandage rolls supported by the wooden oval', 'Doctor,Tailoring'),
        ('soft cedar bench', 'Healer', 'large', 'a raised cedar bed frame bearing an intact {soft} stretcher panel across a wide lower drawer', 'the drawer pulled left with clean replacement pads laid above its contents', 'Doctor,Athletics'),
        ('spouted broth pot', 'Healer', 'medium', 'a footed {hard} soup bowl with a raised spout sealed by a flat stub', 'the flat stub hinged back and clear broth visible in an inset drinking bowl', 'Cooking,Doctor'),
        ('angled berry stone', 'Healer', 'small', 'a grooved {hard} wedge with faded berry-deep lines and rolled clean cloths', 'one groove wet and purple beside a short clean stone pestle', 'Nature,Cooking'),
        ('medicine comb', 'Healer', 'medium', 'an arched rack holding dull bottles tight between blunt {hard} teeth', 'two of the teeth released to expose a distinct plain corked treatment bottle', 'Doctor,Alchemy'),
        ('linen wind flap', 'Healer', 'large', 'an upright {soft} three-leg wind screen with one low shelf hidden under its thick roll', 'the roll unfolded across the shelf revealing worn but clean medical dressings', 'Tailoring,Survival'),
        ('arm splint lever', 'Healer', 'medium', 'a short {hard} stand supporting an adjustable slatted arm cradle in a tight fold', 'the slats eased apart to show bright padding and soft arm ties', 'Crafting,Doctor'),
    ],
    'injure': [
        ('split ceramic drum', 'Peril', 'large', 'a large {hard} drum deformed by an outward crack on one side', 'the cracked half detached and lying cradled in its unbroken half', 'Athletics,Mining'),
        ('tipping column heads', 'Peril', 'medium', 'three carved triangular column heads together on a tilt in a bent transport trolley', 'the trolley braked flat with each head seated below its raised stop', 'Athletics,Crafting'),
        ('thorn sail', 'Peril', 'large', 'a compact upright stand with stiff thorny branches bowed against a torn {soft} panel', 'the branches folded back inside a newly bunched section of the same panel', 'Nature,Tailoring'),
        ('suspension eggs', 'Peril', 'medium', 'three gray stone weights hanging close together on a creaking upright stand', 'each weight settled into its own recessed pocket in the foot of the stand', 'Magic,Crafting'),
        ('sagging jar stand', 'Peril', 'large', 'a short {hard} cart with its clay jars wedged together on the slumped high side', 'the jars packed side to side along the level lower shelves', 'Athletics,Roguery'),
        ('crazed ice lattice', 'Peril', 'medium', 'a freestanding brace holding wide sharp-edged jagged blue slabs', 'the slabs stacked flat within the same brace with the points enclosed', 'Survival,Nature'),
        ('top-heavy wax slab', 'Peril', 'large', 'an enormous slab of hardened wax tilted on one corner inside a thin frame', 'the slab set against the frame in one stable arc with its upper wedge seated', 'Spirit,Crafting'),
    ],
    'strengthen': [
        ('tool-anointing stride', 'Arms cache', 'small', 'a three-legged {hard} dish with a fat cork and coiled polishing cloths', 'the three-legged dish uncorked and a leather applicator folded over its lip', 'Melee,Smithing'),
        ('jess clasp keeper', 'Arms cache', 'medium', 'a narrow scissoring rack whose empty hooks surround a squat {soft} bundle of reins', 'the bundle unrolled around clearly separated leather grips and metal rings', 'Animal Handling,Tailoring'),
        ('picked-bristle quiver', 'Arms cache', 'medium', 'a flared {hard} quiver attached to a weighted foot, with its mouth hidden by a bristle wreath', 'the bristle wreath pulled aside to show upright practice arrows and spare fletching', 'Ranged,Nature'),
        ('colored handstone', 'Arms cache', 'small', 'a smooth split stone wedged in a springy {hard} base and wrapped at the top', 'the patterned top uncovered beside a small fan of polished votive tokens', 'Spirit,Magic'),
        ('brazen ration box', 'Arms cache', 'medium', 'a slightly hinged copper ration oven with a wide round blank lid', 'the round lid propped open above four separate squares of food wrapped in bright cloth', 'Cooking,Leadership'),
        ('rolled oath floor', 'Arms cache', 'medium', 'a partly rolled {soft} tablet-carpet standing inside a small rigid frame', 'the same tablet-carpet drawn flatter against its frame to show lines of raised silver oaths', 'Leadership,Lore'),
        ('support sleeve press', 'Arms cache', 'medium', 'a small {hard} press with two curly fingers holding worn sleeve braces', 'the curly fingers unfolded to expose fitted fresh braces at the sides', 'Smithing,Tailoring'),
    ],
    'weaken': [
        ('dry bitter sponge', 'Foul air', 'small', 'a blackened sponge-like lump in a flat {hard} bowl wearing a fine open ring', 'the fine ring lowered with a damp cloth lying flat over the lump', 'Nature,Alchemy'),
        ('black feather lash', 'Foul air', 'medium', 'a feather-filled forked stand with rotten down clinging to the rib of its open {soft} strap', 'the down held in a narrow cloth pouch still looped round the fork', 'Animal Handling,Tailoring'),
        ('broken pickling hoops', 'Foul air', 'medium', 'a squat barrel bowed at the sides with one rusted broken green hoop', 'the barrel upright with a sound hoop visible on its edge and a capped mouth', 'Cooking,Smithing'),
        ('mold net yoke', 'Foul air', 'large', 'a high light wooden yoke stretched by a layered green-gray net', 'the net rolled tightly against one arm with the other arm bare', 'Nature,Tailoring'),
        ('curdled lantern guts', 'Foul air', 'small', 'an unlit {hard} lamp sitting sideways with ropy resin at a split seam', 'the lamp set upright and its seam wrapped in a solid black binder', 'Alchemy,Smithing'),
        ('bad salt table', 'Foul air', 'medium', 'a short green copper table with overgrown salt cakes in its rimmed recesses', 'the same table with the salt cakes stacked under a clean thick lid', 'Cooking,Survival'),
        ('acrid paper pod', 'Foul air', 'medium', 'a glazed {hard} egg shape with torn treated-paper pinwheels jutting out from a slit', 'the slit capped with rings of plain wax binding around the captive paper', 'Artistry,Alchemy'),
    ],
    'gate': [
        ('lift basket hurdle', 'Gate', 'large', 'a heavy woven wicker hurdle on one vertical track inside a footed {hard} stand', 'the wicker hurdle raised with its lower frame above a clear passage', 'Athletics,Animal Handling'),
        ('collapsible lattice wicket', 'Gate', 'large', 'a coarse diamond lattice joined to two tall levered arms and a short base', 'the diamond lattice collapsed accordion-fashion around one arm', 'Roguery,Crafting'),
        ('rotating gap drum', 'Gate', 'large', 'a hollow split drum turned sideways inside a frame with heavy weighted feet', 'the split drum turned to face the left to reveal a wide transverse passage', 'Athletics,Smithing'),
        ('stacked weight stair', 'Gate', 'large', 'three broad solid treads stacked above one another in a stand with bent brackets', 'the stacked treads spread sideways into a broad footed stair', 'Athletics,Mining'),
        ('paired leaf handles', 'Gate', 'large', 'a pair of nested oval wooden frames rotated together between two tapered posts', 'the oval frames spread out like a book with a clear opening left', 'Nature,Crafting'),
        ('braid-drop barrier', 'Gate', 'large', 'a tall pair of bronze poles with a fitted row of plaited rope loops across a swaying {soft} panel', 'the rope loops gathered and the {soft} panel folded neatly into a lower rail slot', 'Tailoring,Roguery'),
        ('suspended pin rack', 'Gate', 'large', 'a stout {hard} letterbox frame with a row of solid short pins heavy enough to block its opening', 'the row of pins drawn together up the frame above an open gap', 'Smithing,Athletics'),
    ],
    'wound': [
        ('cauterized bark patch', 'Tainted object', 'medium', 'a pale bark plaque with black spiky edges on a footed rack', 'the black edges covered with plain linen while the plaque stays upright', 'Nature,Doctor'),
        ('cobbler rash wheel', 'Tainted object', 'medium', 'a broad {hard} stand carrying a pegged circular shoe last smeared with dark pitch', 'the wheel covered across its face by a clipped round patch', 'Tailoring,Alchemy'),
        ('mottled whitecap', 'Tainted object', 'small', 'a bell fungus with lurid stripes set in a low {hard} display cutout opposite a wax cup', 'the same fungus fully capped by the inverted wax cup', 'Nature,Doctor'),
        ('flaking curse tokens', 'Tainted object', 'small', 'a ring of bright {hard} tokens hanging on a dark curled footed stand', 'the ring still suspended within a short hinged cloth guard folded around the tokens', 'Spirit,Lore'),
        ('irritant reed head', 'Tainted object', 'medium', 'one dried oversized reed head standing in a triangular copper stand with a stiff spotted sheath', 'the spotted sheath tucked into a straight cylinder slid down the same stem', 'Nature,Tailoring'),
        ('clasp of burrs', 'Tainted object', 'small', 'an old horseshoe clasp with dirty vegetable burs set in each hollow on a round stand', 'the clasp bound in a clean sheet of {soft} held along the stand by a single buckle', 'Doctor,Animal Handling'),
        ('shuttered fever jar', 'Tainted object', 'medium', 'a tall angular {hard} jar with dark glass inserts and a short loop of ragged {soft}', 'the dark inserts slid shut with the now-rolled {soft} loop tucked into its cleft', 'Doctor,Alchemy'),
    ],
}

PALETTES = {
    'ruins': ('scuffed edges and patchy gray patina', 'a chipped'),
    'settlement': ('clean parallel bands of dye or paint', 'a painted'),
    'stronghold': ('thick and dark reinforced edges', 'a riveted'),
    'sanctum': ('thin gilt or ivory ornamental edges', 'an embossed'),
    'otherworld': ('an unusually pale inner seam and a deep saturated outer color', 'an inlaid'),
}

# Distinct texture and silhouette cues visible at room scale, in both art states.
MOTIFS = {
    'Receipt': 'saffron triangle', 'Meridian': 'crossed bronze arcs', 'Chancery': 'round red seal',
    'Maker': 'dented dragon mouth', 'Rainmark': 'blue droplet inside a square', 'Headwater': 'open hazel leaf',
    'Colossus': 'pair of clay knuckles', 'Keel': 'charred white ship rib', 'Lapstone': 'black zebra bar',
    'Bellport': 'scalloped copper corner', 'Model': 'stepped gray battlement', 'Hollowcry': 'curved black horn',
    'Whiteward': 'blue bowl on white tin', 'Tithewick': 'triple copper cat paws', 'Hospice': 'wide brass palm',
    'Leasewick': 'red stamp with a horn-shaped tooth', 'Pottery': 'crimson kiln triangle', 'Census': 'blue striped paper tab',
    'Samara': 'pale maple seed pair', 'Warpweight': 'open square and blue cog', 'Netstead': 'gray willow shuttle',
    'Drover': 'looped red horn', 'Sailblock': 'salt-white pulley loop', 'Livery': 'small red fox on a shield',
    'Blackwing': 'tapered black claw', 'Evacuation': 'chalk-white shutter tied with a knot',
    'Lockwheel': 'blue nine-tooth disc', 'Pinion': 'bronze visor ring', 'Proof': 'black brass hinge',
    'Dentil': 'red-edged square brass tooth', 'Bridgeleaf': 'blue folding fan', 'Drawbough': 'slotted willow wedge',
    'Pinblock': 'white circle with broad flat arms', 'Shieldloom': 'gray shield with a colored leather border',
    'Hitchhorn': 'crossed ox horns', 'Mastchain': 'green copper chain shoe', 'Shieldcheek': 'clipped silver chevron',
    'Winggate': 'black hooked talon', 'Limewall': 'black handle on a lime-white slab',
    'Lastweight': 'blue copper scale dish', 'Vowel': 'three upright silver organ reeds', 'Emberwrit': 'notched red horn',
    'Omenkiln': 'red clay half-mask', 'Inkdelta': 'black handpainted river fork', 'Huskcradle': 'split walnut-colored seed',
    'Negative': 'white oval and its hollow mate', 'Heelrune': 'stone paw heel', 'Skinbeat': 'bound copper and red drum ring',
    'Reefrose': 'green compass star', 'Fieldhonor': 'square wax shield', 'Moltwing': 'long pale shed feather',
    'Shutmouth': 'quiet terracotta face', 'Secondglass': 'double copper sunburst', 'Stilldawn': 'radiant white wing',
    'Unyear': 'red tile with blank date squares', 'Noonsphere': 'bright sphere under crossed brass rings',
    'Stillrain': 'row of three glazed blue droplets', 'Insideyear': 'two red leaves and one white',
    'Voidmold': 'white cutout hands', 'Twicewinter': 'doubled blue ice keels', 'Horizonhide': 'red circle crossed by chalk bars',
    'Moonwake': 'green moon tied by a silver rope', 'Shieldrealm': 'enameled hawk paw', 'Rootless': 'detached pale birch twig',
    'Funeralring': 'two interlocked white salt rings',
}


# Each scene lists cover, walking surface, its name, and its individually composed backdrop.
# The section before scenes supplies the setting, map silhouette, secondary residents and palette.
SITES = r"""
@ruins/catfolk-bazaar | The sunken receipt hall | hills | collapsed courthouse reopened as a feline pawn market | ribbed ledger walls, flat copper cat weights, saffron tally pennants | a sundial courtroom where the pawnbroker hangs weighed debts from the gnomon | roofless half-round courthouse with one upright pillar and striped market roofs | Bandits, Gargoyles, Constructs, Slavers | Receipt
om Clerks' breach / a split west wall reveals intact ranks of tiny ledger niches and one broken bronze cat-headed lamp.
sc Paving auction / four low rows of hanging trade slates sit under the sagging remnant of a ceiling arch.
ia Counter ring / oval limestone booths stand separated by low iron bars below pale balance pans.
on Blocked ramp / two diagonal courses of fallen masonry cross behind a raised auction desk.
sg Pigeon gallery / copper birds perch over a wall of shallow ruin niches under a narrow remnant roof.
ii Sealed register / vertically stacked record tubes line an intact glazed brick vault.
sm Tumbler lane / striped flyweights hang from a heavy timber rack beneath a low colonnade.
oa Ripped calendar / a giant wall calendar is split across two exposed sections of stepped exterior wall.
in Salvage scales / a full width weighing beam hangs at ceiling height between two carved stone barrels.
og Fog docket / square open-air writing desks stand below a cracked blind wall with a single open oculus.
oa Gnomon court / a giant sundial needle rises above pin-striped debt drapes and chests of weighted coin.
ic Axle tribunal / a half-wheel of bronze counterweights hangs from chain galleries above bundled silver receipts.
@ruins/celestials | The fallen firmament | mountains | a collapsed star observatory seized by a celestial honor guard | brass meridian bands, split marble wings, silver lens shutters | a horizontal observatory dome with a suspended crown of dented halos | white dome broken into wedges on a lone mountain spur | Gargoyles, Spirits, Golems | Meridian
oh Broken zenith / a detached half dome rests open to the sky beyond a neat line of survey stones.
sa Wing library / carved feather tablets stand in high wall slots under the remnants of a roof.
oh East sightline / pairs of bronze V-sights climb a bare wall toward the mountain horizon.
im Clock well / ropes crisscross above a shuttered well, framed behind the path by nested white piers.
sl Parallax room / three lens rings align across marble brackets under a sagging canopy.
oa Dusk dial / a many-fingered sundial shadow crosses an outer colonnade of square columns.
sh Fallen horizon / a forty-foot scored brass band props up a fragment of painted ceiling.
ip Lens apse / pale saucer lenses fill the niches of a tall curved wall.
om Wing quarry / broken stone pinions stand butt-down in a courtyard cut into the hillside.
ig Bearing gallery / dark notches run over a wheel on paired white supports in a windowed vault.
oa Halo platform / a half dome cradles hanging dented halos above folded electrum screens and vow chests.
il White compass / four bronze sighters surround a compass star in an upright clerestory broken down the middle.
@ruins/devils | The ash chancery | volcanic | a roofless deed office where devils have reopened the town accounts | scorched filing partitions, oxblood wax bowls, forked deed chains | a collapsed archive with a tilted marble bargaining table inside its surviving cage | black courthouse skeleton with a lone crimson roof tile tower | Cultists, Ghosts | Chancery
od Notary's breach / the broken face of a black wall shows stacked white deed slabs in deep cubbies.
sg Wax loggia / an iron loop canopy shades broad shallow bowls of set red wax on a low bench.
ie Silent deposition / two enormous stone desks face each other under a surviving ribbed ceiling.
ot Burnt registry / a stair of fallen book ledges climbs an outer wall of red-veined slate.
ij Foreclosure run / vertical screw shutters seal a string of low vault windows in a black stone gallery.
sd Lien shed / stiff blank warrants hang from wrought forks beneath a two-post slate awning.
od Cooling yard / orange brick chimneys lean against each other beyond a pool of set slag.
sb Mislaid seals / parallel rows of unmarked stamp handles fill pale shelves behind a half-height rail.
oh Procession stones / flat red wax discs sit in triangular stacks atop an exterior ruin wall.
id Closed testimony / a shallow slab witness booth survives at one end of an open ceiling crack.
od Debt cage / a tilted stone bargaining table sits inside tall bars above bundles of coin pressed into slabs.
it Final account / a sheet iron pen hangs from an iron chain, poised above trade chests in a caved-in deed court.
@ruins/dragon-throne | The shattered kiln city | volcanic | dragon wardens have occupied a ruined brickworks after its hillside split | oversized maker stamps, soot-black clay ribs, rows of old bellows | a semicircle of opened kilns around the brass furnace throne | broken arched kiln mouths climbing a black slope | Dragons, Constructs, Golems | Maker
od Split flue / several clay chimneys open like flowers where a seam in the bluff has parted.
sc Maker loggia / roof purlins lean on rows of tall stamps with unused dragon-shaped heads.
id Decant vault / two smooth angled chutes run through a soot-streaked brick alcove.
oc Glaze court / fallen yellow panels of mosaic lie wedged into the remains of an exterior arcade.
sh Rebuilt stack / uneven flue segments lie on timber saddles under a squat roof made of tile shards.
ie Temper house / mold frames fill the face of an intact clay oven under rows of small vents.
og Blind nozzles / the oval mouths of old leather bellows alternate with brick buttresses along an open wall.
sd Clayworm shed / ribbed clay pipes coil through two round openings in a crumbling partition.
od Slag pillars / fractured black pillars hold up a horizontal slab beyond a row of copper strike plates.
ic Flask stair / stone jugs sit in angled wall pockets above a closed hatch in a roofed gallery.
od Kiln throne / open semicircular oven mouths frame a brass throne and racks of stamped tribute.
ic Stamp hall / inverted maker stamps hang in a towering dark hall over finished ingots and bundled wool.
@ruins/eastern-empire | The cracked rain archive | riverlands | imperial alchemists occupy an abandoned hydraulic record school | warped paper aqueduct charts, blue inspection beads, porcelain overflow mouths | a sheltered survey theater below a giant overturned rain gauge | scalloped blue tiles scattered around a round observation court | Golems, Spirits | Rainmark
of Dry siphon / two huge porcelain lips face an empty stone receiving well outside a loose wall.
sw Gauge veranda / marked blue rain tubes hang under the sole intact curved awning.
iw Carbon stacks / dense vertical racks of charcoal rubbings fill a low red-painted archive.
om Float basin / whittled float markers sit along the dry lip of a vast porcelain tank behind the paving.
sf Mill cistern / a huge clay wheel with cutout paddles stands beneath two narrow roof ribs.
ic Hanging abacus / strings of blue malachite beads hang in alternating rows over survey drawers.
oa Stepped catchment / wall channels zigzag down the broken backs of staggered tiled roofs.
sw Index screen / short alphabet plaques hang from a slanted lintel below a paper shade.
of River calendar / two tall plaques marked with flood bands flank a stone model boat.
iw Intake ledger / a large cutaway crock polished by water hangs above a clay chart wall.
sw Broken measure / an overturned rain gauge balances over stepped seating and bundles of enamel survey tools.
oa Flood witness / the cracked blue shell of a cistern exposes its upright porcelain measuring ribs and dry strongboxes.
@ruins/elven-woods | The seed aqueduct | forest | elven wardens cultivate seedlings inside a collapsed municipal aqueduct | stone sluice faces, hazel trellises, leaf-framed seedbeds | the channel's vaulted headworks lined with seven carved seed stones | mossy aqueduct arches rising above a grove of green nursery roofs | Plants, Spirits, Gargoyles | Headwater
of Gate roots / a broad scalloped sluice is closed by roots branching through crumbled masonry.
sb Thimble nursery / thimble-shaped terracotta pots hang off a rail in the shadow of a low arch.
ig Resin room / sealed amber trays fill shallow wall recesses behind a hollow wooden duct.
oa Acorn span / a crown of old white aqueduct stones frames a green water stripe far behind the path.
sh Badger culvert / two perfectly round stone pipe ends sit below a curved leaf mat shelter.
if Graft tubes / clear bronze cylinders hold woven roots on a rear wall behind a line of ceramic lids.
ob Coppice breaks / a broken row of arches climbs up the bank beside leaning wooden sapling shields.
sc Fibrous screen / a lattice of pale living roots hangs inside a roofed bay held upright by wicker hoops.
of Blue pore / mint green tile squares frame a leaking aperture at the rear of an open retaining wall.
im Throat gauge / a copper triangle hangs in a high dry head race, above squat sample bowls beside the rear wall.
sg Stone of shoots / seven tall seed stones lean under a vaulted aqueduct arch over seed chests and bundled bows.
oa Birch siphon / two huge white root bulbs embrace an open bridge abutment above guardian racks of inlaid seed tins.
@ruins/golems | The pieced colossus | desert | clay and stone golems salvage an abandoned city of giant ceramic statues | ceramic finger sections, glaze tally plates, mounds of black joint sand | an open earthen casting bed framed by the upright halves of a giant statue | terracotta feet, hands and heads clustered around a dry trench | Constructs, Slimes | Colossus
oi Heel court / two colossal ceramic shoes stand against a cracked kiln wall with open sky above.
sc Neck racks / bands of immense terracotta neck segments lie on stout timber saddles under mat shade.
ip Ear room / hollow ears in three colors fill a windowless row of round stone holes.
on Brow field / a tiled statue face split at the brows rests upright among squared pillars.
sd Lug shed / half-cast ceramic hoops hang from a roof beam over slotted lifting forks.
ic Turning vault / a huge blank bead rests on a stone turning bench facing the open rear doorway.
od Black joint / ridges of glassy dark sand gather behind upright finger joints under sky.
sh Wet clay shop / clay casting shells stand open below scales of rusted roof plates.
oc Shoulders in rows / three carved shoulders face each other at the inside angle of an exterior wall.
iq Glaze stamp hall / flat white disks hang by their centers over a raised inking table.
on Split Pupil / immense hollow statue halves frame stacked clay tribute at the rim of a dry casting bed.
id Kneecap mold / the wedge halves of a massive kneecap mold flank a shelf of glazed ingots.
@ruins/northern-jarldom | The burnt moot ship | tundra | jarldom crews convene inside the beached wreck of an ancient assembly ship | carbonized ribs, whale-rib benches, blue moot pennons | the raked prow with a rebuilt stone voting ring at its back | a burnt clinker hull with three bleached uprights on white ground | Ghosts, Tribesmen, Southern Isles | Keel
or Bilge spurs / giant charred wooden hooks stand upright along the exposed half of the hull.
sb Pinned oath board / rows of blank verdict tokens line a reconstructed roof beam.
ig Stored rudder / the thick black rudder leans inside a store of white steering tillers.
ob Salted ribs / rough charred ribs curve overhead in broken arches between the path and the sky.
sh Whale seat / two pale whale bones lean together under a low roof of ship planks.
ir Black clinker room / overlapping dark hull plates form most of the windowed rear wall.
om Trestle wake / wheeled ship supports stand tilted far behind an exposed line of pale stone.
sk Furling loft / long packed sail rolls lie on raised poles under a gray wool shade.
or Shattered tiller / a wide knotty blade stands among broken barrel rings on the bright snow.
ig Scrimshaw hold / carvings of fishermen fill bone bands along a plain squared chamber.
ob Vote prow / a stone voting ring stands at the raked bow with bundled axes and horn chits on its benches.
sh Windward verdict / nine hooped judgment stones stand below a reconstructed stern post dripping old rope.
@ruins/orc-horde | The toppled racecourse | savanna | orcs run a draft-beast muster in a ruined chariot track | flaked zebra shields, chariot axle bundles, painted lap stones | the broken finish arch over a high bench of tribute yokes | wide dust oval with two freestanding brown arches and an orange tent | Greenskins, Beasts, Bandits, Tribesmen | Lapstone
oe Lap clapper / two upright painted lap stones flank a long wooden beam rising into open air.
se Wheel apron / iron banded wheel rims overlap in staggered rows under a leather sunshade.
id Lap officials' box / racing icons are ghosted onto a wall behind a tilted row of wicker chairs.
om Yoke break / long ox yokes lean against the open remains of a bronze ticket gate.
sn Earth-roller shed / a tapering stone roller and wedge handles fill the open front of a low roof.
ie Shade basin / a dish of thick yellow glaze stands on a rear wall between covered sling racks.
oc Zebra gate / half-painted dark panels run across the flank of a shattered grandstand.
sk Gutter reach / behind the track stand two small portable retaining frames under a stone canopy.
oe Whip pylon / a tall round marker wrapped in red leather rises from among fallen carved horse panels.
ig Tack cellar / high shelves of empty bridle supports stand behind a low hanging sand screen.
on Finish arch / two long arch segments shelter a high array of tribute yokes and stacked chariot hubs.
oe Outer lap pole / red and ochre cloths hang halfway up a pair of striped stone pylons over surrendered shields.
@ruins/southern-isles | The stranded bell port | waterside | island crews salvage a harbor district stranded by a vanished tide | bronze bell frames, dry scallop marks, shorn sail fringes | the old tidal signal court with a huge split sea bell and recovered cargo | a ring of green mooring stones on a wide tidal flat beside a blue channel | Mermen, Ghosts, Catfolk Bazaar | Bellport
om Dry ferry sign / faded tide letters run down three lengths of bare pier crane standing beyond grit.
sk Sea sleeve / long waxed leather windsocks hang below a cramped roof made of bent hull planks.
ig Glass anchor bins / three shallow chambers hold faded glass floats in rows of green rings.
on High water cord / a straight line of thick white cord connects the heads of freestanding wharf posts.
sf Barge cradle / crooked oak uprights hold a model river barge beneath remnants of a ribbed canopy.
iw Dry sounder room / bronze plummets hang on graduated ropes before pale wall tiles.
of Capstan mouth / a split drum stands on its end behind the remains of a broken quay seal.
sb Barnacle shutter / shutter panels mottled with old white shells lean beneath a short slate roof.
oh Chain root / chain links as wide as a man run up a broken stone pier gate into open air.
ig Old bell molds / a vertical register of terracotta bell shells fills the back of a low dark vault.
on Split sea bell / the two halves of an immense verdigris bell stand behind the signal court's salvage benches.
sk Cargo boom / a giant oscillating harbor arm sits fixed over a mound of wrapped cargo within an absent wharf wall.
@ruins/western-kingdom | The stone siege nursery | hills | royal sappers study old sieges in the remains of a military school | chipped miniature walls, bow scoring plaques, metal footbridge models | an old training auditorium behind a crumpled miniature gatehouse | fractured oval masonry yard with white siege models on terraces | Soldiers, Gargoyles, Golems | Model
oa Breaching lessons / shoulder-high practice walls stand in a line with different fissures marked in charcoal.
sk Winch classroom / half a roof shades a line of bare gears mounted over sample pegs.
ig Model gate / four miniature portcullises hang in shallow teaching alcoves behind the room.
om Arrow histogram / scored marble plates stand behind a broken range wall with the sky visible above.
sh Sump pump / wooden pump models with slotted pedals stand under fractured stone lintels.
iv Scored shield stack / overlapping practice shields form bands of light and shadow up a rear workshop wall.
oc Quarry samples / freestanding chest-high cutaway arch models hold themselves up without ceiling stone.
sa Bow room breach / two unstrung walnut bows rest in an old wall pocket with clipped ceiling rib.
of Practice bridge arch / white miniature bridge arches rise behind a slit drain in the remains of a teaching yard.
ig Quiet cadet span / high dovetailed training blocks are displayed against an intact schoolroom wall.
om Gate trial / crumpled model gate walls frame a grandstand seat stacked with captured royal blazons.
iq Storm ladder court / miniature trestle ladders ascend toward a high jury platform surrounded by practice arms.
@ruins/wolfkin-tribes | The mute echo towers | taiga | wolfkin hawkers have turned abandoned signal towers into a training course | charcoal wing marks, empty basalt sound horns, birch hawk perches | the last whole signal ring guarding a painted migration map | three hollow dark signal pillars with white birch gantries | Beasts, Spirits, Elven Woods | Hollowcry
og Low echo / a broken black stone horn rests with its hollow opening toward the training yard.
sb Feeder arch / behind the path, square feed trays fit into a high birch crosspiece beneath half a vault.
id Echo repair / stone samples fill wall nests around a blank cone mold hanging three feet up.
oh Half whistle / the intact lip of a basalt instrument rises above an outer wall broken down in steps.
sk Hawk canopy / empty bow-shaped perches stand under a linen canopy hung within sparse columns.
ig Muted stone / rows of felted pads stuffed into resonators face a row of smooth black stone tiles.
ob Wing angle / folded panels carved with wing shapes rise from a slanted table against a daylight wall.
sh Birthing ledge / empty hawk boxes sit in notches deep in a shady wall behind the route.
om Scout ridge / a fragment of fluted tower casts a narrow stripe on the bare outside face of the court.
iv Map palette vault / gray-blue pigments fill the stacked niches of a narrow rectangular lookout room.
og Echo longring / a full stone ring frames the painted migration map and racks of braided flight gear.
sb Last hawk post / upright birch markers surround a black resonator and wrapped falconry tribute beneath broken rafters.
@ruins/zombies | The bleached infirmary | plains | corpse-callers occupy a derelict linen hospital emptied in a hurry | white tin patient tags, broken partition screens, blue bowl marks | an intact bell ward where folded cases surround a giant quarantine clapper | bleached squared hospital shell and blue round quarantine marker | Skeletons, Cultists, Slimes, Eastern Empire | Whiteward
om Admission cracks / pale empty admission plaques lean in rows against a demolished plaster wall.
sc Last washing line / stiff white linens hang from two short poles beneath broken roof laths.
iw Sorters' tiers / white bins marked with blue bowl circles fill a boxy rear alcove.
oa Capped drain / capped earthenware drain pipes project horizontally from a ruined outside wall.
sk Bolster aisle / leaning linen bolsters fill cupboard slots under a fractured plank roof.
ig Dose cups / copper medicine cups alternate with empty tubes in pale washed wall niches.
oc Carbolic gate / white glazed ceramic posts with chipped blue disks flank a wide outdoor passage.
sa Broken dividers / pale floor screens now hang flat along a broken row of ceiling hooks.
ow Linen oven mouth / a huge square drying oven opens into an unroofed yard beside pale stone stools.
ig Milk-white ward / high panels of frosted glass separate a row of abandoned iron bed frames.
ia Clapper ward / the raised ward bell's quarantine clapper towers over folded linen cases and white-tin supplies.
oa Firebreak wall / three padded stretcher frames stand upright beneath a roofless flare of blue ceramic and reclaimed tin.
@settlement/catfolk-bazaar | Purrwick by night | riverlands | a cramped toll village whose catfolk fences trade through shuttered houses | hinged striped shutters, copper roof cats, triple wax customs seals | the old tithe house's rolling midnight auction benches | dense village threaded by a crooked main street under long copper gutters | Bandits, Slavers, Soldiers, Southern Isles | Tithewick
of Bent Toll Turn / two short rows of brass boot scrapers flank a long banded tollboard between brick fronts.
sk Switchback awnings / copper cat rainspouts project above slanted awnings of blue and bare canvas.
ic Four-cup keeper / deep merchant drawers fill the wall behind a long counter with four carved measures.
oa Ratcatcher crossroads / timber cross streets line up behind high plaster eaves and square bait tins.
sb Exchange shutters / half-folded striped shutters hang open on brass claws beneath a straight balcony.
ip Tithe counting room / saucer-shaped high arches frame a long oval table with parallel brass cup holders.
om Copper roof walk / low streets meet a plaster house wall under several staggered rows of cat spouts.
sc Oiled gate porch / panels of different wood and sheen alternate under a square gable.
if Stair receipt hatch / tiny arched ledgers nest under the plastered underside of a broad staircase.
sa Moonstall corner / a wide-open folding cabinet presents empty oblong velvet recesses beneath an oak awning.
ic Rolling tithe benches / midnight auction benches sit at staggered angles over coin drawers in a crowded old tithe house.
oa Eaves of three seals / three broad red wax discs are set into a central clock tower surrounded by stacks of mixed contraband.
@settlement/celestials | The brass hospice | hills | a hillside almshouse quarter under celestial wardens and their choir | brass order signs, cream pennant ladders, glazed sound tiles | a seven-sided assembly porch beneath a sundial shaped like a hand | clusters of white hospice houses joined by brass-roofed lanes | Inquisitors, Eastern Empire | Hospice
oa Pilgrim's measurements / lines of brass yard rules mark the heights of the village receiving doors.
su Bell palm / hand-shaped brass plaques stand upright in the sheltered choir porch.
iw Clay vowel room / green, blue and white vowel-shaped tiles fill the back of music school niches.
oh Laundry forks / red clay laundry troughs sit among groups of four tally posts by the inn.
sp Hour stall / an elongated yellow vase hangs from the center of a roof of shallow arches.
il Soft echo hall / broad felt curtains separate a row of curved seats in a small arts hall.
of Footbridge houses / narrow houses stand at intervals around a shallow drainage street behind the walk.
sa Bed roll arcade / thick blankets stand boxed in the stone arches near the village well.
om Hymn terrace / rows of tuning stones ascend away from the path in a compact open square.
ic Pantry thresholds / tiny iron doors for baking boards ring the rear of a communal pantry.
sh Noon palm / a sundial shaped like an open brass hand rises over offering chests in a seven-sided wooden porch.
oa Copper hospice roof / a white gable of raised brass order signs meets two terraces of tribute cloth.
@settlement/devils | Writwick houses | plains | a workshop village held by the devils' rent covenants | red-stamped rent boards, horn-shaped gears, soot-marked oven facades | the covered rent tribunal with an overhead chain of brass house tags | close-packed soot-black row houses beside a vast rust-red lease shed | Cultists, Ensorcelled thralls, Slavers | Leasewick
og Brass tenant row / small brass house numbers and rusted carrying hooks repeat over low red doorframes.
se Oven blinds / oval vents sit between half-timbered walls under a roof of distorted oven tiles.
id Shared chimney / parallel copper channels climb the wall into an enormous understair shared flue.
oc Credit garden / flat wax plaques etched as colored house fronts stand upright in a paved village square.
sq Door of writs / a raised wooden porch has twin grooves for iron contract rods beneath each side wall opening.
ig Red rent bins / metal bins shaped like high backed seats fill a narrow store beside a masonry stair.
oe Latch lane / every house has a different wide keyway framed by a dark door plate.
sc Penny weigher / brass pans have been yoked back onto a fat timber turning mechanism under the long roof.
iv Broken gears / a series of pointed iron cogs rests in cross-cut masonry stocks.
ib Widow eaves / pale brackets shaped like hooked fingers support a red-cord tenant rack.
iq Lease tribunal / a draped upper chain of brass house tags crowns tall boxes of collected rents behind a docket desk.
od Replevin yard / two blank braces carry the huge silhouette of a town key over square bundles of seized stock.
@settlement/dragon-throne | The red potters' row | volcanic | a pottery village with dragon guilds controlling heat and clay quotas | kiln triangles, brass tap handles, crimson potter's aprons | the roofed guild square where fire priests hang accepted wares in a huge ring | rows of terracotta chimneys surrounding a wide red guild apron | Constructs, Golems | Pottery
oc Handle stair / triangular red pots stand in pairs on squared racks behind a shallow yard.
sd Heat cooper / angled nested kilns show copper door pulls under a long soot-toned canopy.
iq Tall jigger / flat brass potter dies lie against the shoulders of green tall turning frames.
od Broken glaze / tipped barrel sections with mixed-color glazed lids gather before a low outdoor wall.
sc Rectory stoop / crimson aprons hang on a row of short bent copper rails under an inn roof.
iw Narrow water gauge / an open porcelain water sleeve is nailed beside rows of mold templates.
oe Bisque crossing / flat empty dishes stand in thick stacks around a fall of slotted town bricks.
sh Imperial cutoffs / long racks of discarded pot lips follow the lockstep arches of a roofed side lane.
oa Brass scuttle yard / pot-shaped coal scuttles form an uneven silhouette before red chimneys.
ig Numbered saggar room / gray stoneware cylinders stand three high around a broad packing bench.
sc Guild circle / brass horns support a hanging ring of accepted wares over clay tribute on red benches.
od The firing mast / soot-black chimneys angle inward over a ring of metal racks stacked with plated ingots.
@settlement/eastern-empire | The silk census ward | riverlands | imperial census officials control a village built around a striped silk market | paper resident tabs, open dye frames, tiled blue foot baths | the tally inn theater with colored taxpayer ribbons hanging from the balconies | neat blue roof rows around a long striped silk market | Soldiers, Inquisitors, Constructs | Census
of Slate enrolment / polished gray resident plaques hang by blue cords above glimmering low steps.
sa Housecloth run / angular blue awnings shade a row of crisp paper residencies pinned to squares.
iw Traveler's wash / walled porcelain wash troughs stand one after the other under a low roof.
on Dyer crossroads / flat folds of color hang upright on tall frames staggered across a courtyard.
sk Census-school veranda / low square desks hold blank counting boards against a long narrow gallery.
if Blue ankle room / shallow blue foot baths form raised alcoves along a painted inn wall.
oc Residency gnomons / four-height sticks frame individual miniature door models in a market square.
sw Dye wheel porch / two broad stain-marked wheels overlap under an upturned shingle roof.
oc Silk hearth alley / rounded chimney shoulders and bolts of dry white cloth look onto a gap between two houses.
ig Coat stamp room / rectangular cotton backings are hung over tiled benches behind a light screen.
iu Tally inn theater / colored taxpayer ribbons fall from three balconies above bolts of tax silk and counters.
ow Silk inspection square / widely clipped silk rectangles form a hanging rectangle around surplus blue display drums.
@settlement/elven-woods | Samara houses | forest | forest settlers use wing-shaped seed screens to shelter a hillside weaving hamlet | paired maple seed plates, branch frame doorways, narrow paper wind vanes | a split-trunk dance house with seven tiers of seed screens and gathering baskets | bent wooden roofs stepping around a maple with doubled seed-shaped leaves | Plants, Spirits, Wolfkin Tribes | Samara
ob Paired arch / carved maple seeds overlap across a bowed entrance between two lean houses.
sc Candleberry eaves / thin wicker drying towers occupy round recesses under a tinted roof.
iu Shuttle workshop / broad ivory shuttle frames stand three deep behind open paper partitions.
of Egg shell lane / empty hand-painted eggshell husks form a long decorative line beside uneven high rooflines.
sb Wind loom porch / curved wood splits into two bands under a high paper whorl.
il Cupped mold shop / four slotted pale-wood cups sit upright alongside open bands of kiln-fired leaves.
oe Drilled maple court / a tall maple branch screen stands before layered balconies with pressed maple seeds.
sk Vane crossing / thin veined paper vanes hang above a half-width covered footway.
om Spindle step / narrow door fronts with pale double spindles wrap around a huge root rise in the square.
ia Weather cabinet lane / pigment drawers are sheltered under the round wood shutter of a weather cabin.
iu Split trunk dance house / seven tiers of seed screens rise from the shell of a standing maple trunk over baskets of spun cloth.
oc Swale of three wings / triple wing-shaped seed pavilions face each other above stock tied in angular wooden looms.
@settlement/golems | The spindle village | plains | golems inhabit a model mill village kept running by copper weights | holed spindle bricks, joining charts, blue wheel guards | a clockwork mill square enclosed by four unturning waterwheels | round wheel shapes and square uninhabited brick cottages around a dark mill | Constructs, Western Kingdom | Warpweight
oc Aggregate court / open white clay hoppers on short piers alternate with spare door frames.
sb Quaker wheel shed / two upturned wheels hang on an axle over small spare bearings.
ic Hook loom / metal threads twist vertically on several upright rigid wooden looms in a brick shop.
oa Offcut lane / upright rectangular offcut plates stack to different heights near low cottage roofs.
sh Warp porch / drawn horizontal thread crosses three ranks of sill supports in a narrow blind roof.
iv Bearing cottage / wide vertical rollers stand in square bays painted dusty red.
od Dry water branch / two roofless mill bays are divided by long iron penstock handles.
sg Joiner's ferry / blocky foot shapes sit on three-foot template mounts in a roofed passage.
oc Eye brick crossing / coarse head-sized clay rings form geometric screens across a chimney square.
ia Clamp measure ward / small jaws and braces are hung on the rear wall in labeled blue rows.
ob Static water square / four immobile waterwheels rise above working stones and raw spindle packages.
iv Assembly hospice / pale casting tables flank a tall balance arm with bins of blue wheel parts behind.
@settlement/northern-jarldom | The gray netstead | taiga | a jarldom logging and net village folds around a retired fish-drying scaffold | wool net shades, tarred scaffolds, fur strip weather marks | a pentagonal feast hall roofed with enormous willow net-shuttles | gray timber longhouses arranged around an open pentagonal yard | Tribesmen, Beasts, Southern Isles | Netstead
ob Lag horse square / sawn timber shoulders stand on carpenters' horses among dark low house gables.
sk Willow shade / patterned willow shuttles are threaded through gaps in a roof of fog-colored netting.
ig Net charm cabinets / short bone hooks stick out of felt sleeves in diamond patterns along the back.
or Drover pockets / tall open sled cradles cluster at one gap between heavy pine house roofs.
sb Cod hoop bay / pale hoops hang along a raised rear lintel under a gray wooden shingle shade.
ic Capped tar station / four triangular stands hold buckets of set pitch inside a dark drying room.
oe Fur mark lane / marked vertical strips of winter hides alternate with cedar steps between doors.
sh Weight peg portico / chunky disc weights hang in rows on a mottled pale peg rail.
om Net burial rings / five broken drums of stored netting lie in a crescent beyond the lane.
ik Blue lamp store / unlit glazed blue pot lights sit at measured intervals in square cabin holes.
iu Willow net hall / net shuttles as large as beams support a pentagonal feast roof over chests of winter ivory.
oh Brace and mast / a pair of diagonal poles support stock racks hung with flat packed net wall skins.
@settlement/orc-horde | The smoke drovers' end | savanna | orc drovers have lined a roadside hovel town with cattle horns and smoked leather | looped horn rails, red hide canopies, bell-branded doors | an enormous bellroof market beside its tally fence of horn hooks | broad red fabric and dark cattle runs packed behind low orange houses | Greenskins, Beasts, Slavers, Catfolk Bazaar | Drover
oe Horn hairpin / curved paired horn rails form a tight turn before the wall of a cattle shed.
sc Red calf awning / upright leather offcuts frame narrow calf-sized pens under folded tentcloth.
ig Salt slab smokehouse / dark slabs of cured salt tile the shelves between unlit brick vents.
om Low bell crossing / differently sized terracotta bells stand in awkward lines across a drovers' square.
sk Braid leather lean-to / red and gray braid rolls hang off three straight rods under a hide roof.
iv Empty feed nibs / heavy rectangular feeding scoops are propped against the back of a tall cattle kitchen.
oc Branded door row / copper bell shapes hang within rough ring-shaped carved door marks along a busy exterior wall.
sh Saddle grate / short stirrup-shaped metal grates flank the stacked chimney stones under hide.
oe Bone washers / set rows of pale round washers separate two slanted fences at the edge of town.
ib Quiet butcher rack / empty black wood packing hooks stand over separate short oak trays.
sq Bellroof market / a thick great bell hangs well above the tally fence and bundles of leather tribute.
oc Soot caravan gap / tiered burnt-copper caravan roofs surround the tusked drovers' bench and stacks of cuffs.
@settlement/southern-isles | The sail block houses | waterside | a southern rope-making neighborhood turns used sail blocks into every dwelling's facade | window-length pulley rows, salt-warped boarding, seam-stamped awnings | a big sailmaking quadrangle roofed by a four-pocket canvas float | knot-shaped blocks and cream awnings along a narrow shore street | Mermen, Catfolk Bazaar | Sailblock
ob Hanging snatch blocks / three sizes of pulley block hang from the balconies above a crooked lane.
sf Bolt shade / wide folded canvas bolts are suspended in slings beneath parallel rows of shade beams.
ia Spin shop / rows of small pole tops stick out of a wall-aligned hemp spinning rack.
ok Free line crossing / thick wound rope forms small cloth-covered pylons between high sailor cottages.
sc Bent coaming / salt-warped boat trim and hoop fiddles shade the back of an outdoor cutting table.
iu Repair linen hall / narrow hand nets are pegged between the boards of a high windowless room.
of Four cleat stairs / bronze mooring hooks span a row of wooden outdoor steps in a central alley.
sb Tension loom / blank upright canvas panels stretch taut under a short pitched sailhouse roof.
og Tar-paint lane / small gray brushes hang from rope loops on the sunny side of a tar shop.
ik Pattern bottle desk / narrow green bottles hold rolled sail diagrams in high square capboard slots.
sk Four pocket sail court / a giant canvas float hangs pocketed beneath a square roof over bundles of sailcloth and ring boxes.
oa Blockhouse tip / a lighthouse profile in the rear wall is formed entirely from overlapping pulley blocks and shipping crates.
@settlement/western-kingdom | The foxed ribbon borough | plains | kingdom patrols run a ribbon guild town whose goods mark family banners | iron parcel hooks, narrow colored strips, mock escutcheon doors | the round livery hall decked with banners and armor cases | clay roof brick homes radiating out from a circular fenced livery hall | Soldiers, Inquisitors, Bandits | Livery
oc Parcel hook end / wedge-shaped shops support rows of unusual 'S' parcel hooks across their lintels.
su Reed trade porch / long reeds in variegated dye bands stand next to little round curling weights.
ig Spindle smutch / a squat ribbon cabinet and three sizes of stiff brush occupy the rear of a low shop.
oa Painted ward doors / the columns of an open street spell out civic districts in shields and colored heraldic bands.
sb Bunting weave arcade / small steplooms with varied diagonal ties stand beneath stained elm rafters.
ic Guide ribbon wall / parallel wire arms support long ribbons of changing widths only at their ends.
of Parcel square / stowed antique parcel barrows have rounded frame parts hung in rows behind a granite planter.
sg Packet ramp shelter / rectangular green marker stones form a semicircle well behind the pitched arcade roof.
oh Foxed finials / ivory fox details stand in front of the gables along a little court of red painted poles.
ia Shield room of registers / tall lidded shields lean in wall recesses alongside numbered cloth censuses.
iu Livery wall / banners run around a sunken ring in the rear of the round livery hall above armor cases and dyed ribbons.
oa Guildhorse court / two upright horse stands wear stitched blankets as they face a mock gate of sculpted coats.
@settlement/wolfkin-tribes | The blackwing rooftops | forest | wolfkin have roofed a carpenter's town in broad falconry lofts | hooked roof pegs, black painted shingle tips, high feeding boards | a three-arched rooftop loft facing the keeper's stock of flying hoods | staggered dark roofs with three broad open falconry platforms | Beasts, Elven Woods, Tribesmen | Blackwing
ob Talon tie corner / black hooked roof pegs descend along the face of alternating crooked houses.
sk Pin shade / aligned polished pegs supported on pale struts line a narrow falconer's porch.
ig Feed hopper kitchen / three broad gray trays hang against faint bird marks painted on the back wall.
om Beak parade / model beaks in different woods line the cracked stone walls of a small street square.
sb Looped jess shop / pale flight ties hang in half-circles across a row of open wood frame backs.
ic Hawkers' anteroom / half-closed pursuit charts stand across a line of broad open pigeonholes.
of Slate wings lane / narrow black slate steps climb behind a wooden siding faced with pale pitch loops.
sh Claw resting bars / three hooked wooden bars frame an outdoor workshop under curved black shingles.
oe Overlapping wing signs / large matte silhouettes in different widths hang from linked house eaves.
ik Passage of leather / finished flying hoods sit over wooden head forms in a narrow long cupboard.
sb Three arches aviary / broad roof arches divide a falconry loft with baskets of polished hoods and feasting tally boards.
og Sparrow watch / a single high octagonal cupola stands beyond stacked roost poles and wing-shaped shield offerings.
@settlement/zombies | The folded shutters | marsh | a village's evacuation hooks and quarantine screens survive around the dead residents | tied white shutters, pale fishless troughs, open roof alarms | a black warning loft with chalk-white evacuation ribbons and untaken swaddled goods | sealed wood houses wound around a white shuttered bell tower | Skeletons, Ghosts, Cultists | Evacuation
of Netless trough / brackish stone troughs end in rounded corners below tied white window shutters.
sk Last wattle porch / woven sheep hurdles rotate behind a shaded line of upturned buckets.
ig Evacuee numbers / wall pegs hold chalked circular house lists in a damp old boot room.
oe Cold eaves / unpainted shutters have been tied in woven figure-eights across every roof base.
sb Drain hangers / overturned wash troughs hang beside a folded wattle stall roof.
iw Basin store / a grid of empty milky basins is inset along the rear of a white-tiled wash room.
om Marsh house spine / rows of dark stilts run up the three faces of an old high house behind the lane.
sc Unclaimed saddle / a packed linen saddle rests between two closed blue roof shutters.
of Moss clock lane / chalk-white clock hour plaques hang independently from a bare wall of boards.
ia Quiet linen press / closed smooth shutters stand behind a vast blank linen pressing table.
iq Alarm loft / black signal boards overlook stacks of abandoned goods tied with white evacuation ribbons.
ok Drained stockade / wide pale quarantine panels meet in a triangle around winter stores in sealed tin.
@stronghold/catfolk-bazaar | The fort of nine locks | desert | catfolk black-market wardens control a cliff fort engineered to compartmentalize goods | nested brass gate hardware, blue bar codes, copper cat sill plates | a circular lockwheel tower controlling nine inner portcullises | a many-sided sandstone fort with blue doors at widely staggered heights | Bandits, Slavers, Constructs | Lockwheel
on Underbolt trenches / thick brass slide bars disappear into slots between two broad sloping walls.
si Shade of round holes / three small iron grilles rest upright under an angled roof of perforated brass.
iq Airlock span / two concentric rings of blue-painted gate teeth show only through their upper housings.
om Frayed relief road / punched metal pass tokens hang from slanted stone markers before a crenellated wall.
sn Hasp corridor / blank hasp-shaped plates hang edge to edge under a ribbed sandstone gallery.
ig Transit shelves / rear cupboards contain rows of iron shipping cases at sharply descending heights.
oi Slot glass yard / beyond the route two fine white sand tables hold sliced models of recent trespass mechanisms.
sc Key profile vault / the cut profiles of copper keys rise beside an upside-down locksmith bench framed by sandstone.
on Catch spring court / paired stair-shaped watch towers expose large compressed springs in black painted wall pockets.
ia Seal inspection / narrow shelves of domed copper inspection tags step up into an enclosed stone chamber.
iq Nine-tooth lockwheel / an immense yellow wheel with nine cut teeth stands above guarded contraband stacks.
on Accounting motte / a stepped sandstone keep with blue barred windows overlooks satchels of house tags.
@stronghold/celestials | The white pinion bastion | mountains | a celestial flight guard occupies an icy fort with long wing braces | white pinion-shaped buttresses, hanging visor rings, bronze wind gates | a ring-shaped takeoff court with a bronze spear chandelier | double mountain walls held by conspicuous white wing-shaped braces | Gargoyles, Inquisitors, Western Kingdom | Pinion
oh Windgate hangers / the square bronze wind gate sits low behind the ends of two long bright wing braces.
sa Helmet rings / broad visor rings hang from straight roof struts above narrow trays of pale felt.
iq Pectoral lockers / trapezoid shield plates nest with narrow gaps in tall close-fitting stone frames.
or East brace gap / two long white flying buttresses overlap in the pale exterior angle of a tower.
sb Feather saddle rack / rows of feather-shaped copper saddle clamps sit open under a narrow gray roof.
iw Flight tab room / upright ribbed tags hang all along an oval stone inner door frame.
oa Aerie walls / a large rectangular pattern of black vents blankets the rear wall between thin blue iron rods.
sm Double rake balcony / the fanned ends of iron tools sit under two sloping rows of pinion ribs.
oh Open signal tine / empty marker teeth of graduated size cap the strip behind a low snowy bastion wall.
il Cadence gallery / white down-shaped boards line up behind the narrow bench in a long green marble drill room.
oq Spear crown court / a heavy ring of bronze blunted spearheads hangs above tribute stands and flight armor racks.
ia Pinion ring vault / massive white braces rise inward to a large circular stone opening ringed with bundled provisions.
@stronghold/devils | The clauseworks | volcanic | a devil garrison defends the red industrial fort where dangerous bargains are stamped | notched clause rods, fire-brick seal pylons, black brass hinges | a tiered proof court with a hinged enactment plaque and imp galleries | red slag blocks interlocked with giant iron hinge housings along a black ridge | Demons, Cultists, Golems | Proof
od Overstrike approach / square red towers lean inward above the dog-eared heads of six brass clause rods.
sv Hinge throat / wide black hinges follow the underside of two faceted arch halves held slightly open.
ij Correction vault / narrow slots along the rear feed into calibrated brass guide blocks and straight iron handles.
og Proof wall / square red stamps fit into each embrasure across the broad side of a roofless court.
sc Judgment chain / long angular chains guide a dose of heavy red seal tiles along a covered stone ramp.
iv Warranty drum / number channels have been cut into a great dark rim inside a close-sided engine chamber.
od Cinder saddle / a paired jig of black arch supports borders one bright bank of cold cinder below the outer wall.
st Annex notches / notched brass guard rods stand in a diminishing row under a purple slate canopy.
oh Gate of counterparts / four narrow sliding panels in rigid black frames sit at different heights behind the outer road.
ii Packed notices / dense upright red plaques can be seen behind netted doors in an orderly stone gallery.
iv Enactment plaque / the hinged red proof tile stands open behind racks of signed tributes and tiered imp galleries.
od Black exception arch / a sculpted iron half-wheel drapes over compact hoards of collected fees in the broad approach court.
@stronghold/dragon-throne | The brass tooth redoubt | volcanic | dragon wardens command a squat industrial fort where fortifications double as casting molds | brass dentil-shaped hoard walls, quench hoods, red lap seams | a brass-toothed throne gantry backed by old ingot plaques | crenellated brass keep sitting low in a black volcanic hollow | Dragons, Constructs, Soldiers | Dentil
od Swarf guard lane / smooth low brass dentils alternate with deep dark spaces under a pair of basalt towers.
sq Quenched blades / broad blunt blade forms sit in crimson painted cooling slots beneath a pitched metal cover.
ih Mold brace passage / staggered cast-iron bolts join the wall ribs behind blocks of unused plinths.
oc Pincer apron / immense forked tong arms rise behind the redoubt wall sockets.
sv Pipework / rows of flattened hexagonal metal tubes climb toward low ribs under a sheet-metal roof.
iq Porous baffle room / stacked brass honeycomb sections face the squared opening to a black chamber.
og Cutter's gate / a roofless sequence of rising red lap seams borders a large shadowy buttress.
sd Rivet treads / carved rectangular molds open side-on along a covered red control booth.
oh Sinkwell plugs / tall-headed brass plugs stand in oblong racks on the sheltered side of the outer wall.
id Ingot assay / geometric metal samples fill low wide shelves below an inverted copper balance.
iq Tooth throne gantry / squared brass teeth across a heavy throne beam hang over racks of graded ingots.
od Hollow anvil / a giant casting anvil opens like a two-leaf shell above plated gear and stamped storage jars.
@stronghold/eastern-empire | The moving tally fortress | riverlands | imperial spear guards have turned a mobile bridge citadel into a checkpoint | blue folding spans, white throat plates, reed-backed pass flags | an open command wing with a stored bridge leaf upright like an enormous fan | two low blue forts around a pair of massive folded bridge leaves | Soldiers, Constructs, Golems | Bridgeleaf
of Ferry abutment / four riverward columns form straight vertical blue stripes on the near side of an unseen channel.
sw Pass shutters / porcelain scan plates line the front of a closed booth under reed-backed sails.
iv Hinge shaft loft / a slanted set of massive iron axles disappears at different heights into the rear wall.
oa Twin folds road / two bright blue bridge leaves lie braced against short square towers above an outdoor switch yard.
sk Peg lane watch / dark olive wooden pins run up a broad arcade post between deep window apertures.
ic Reed seal armory / vertical rows of yellow pass flags wait on high wavering slots behind a painted dish.
of Upper counting horns / pairs of folded bridge beams enclose the silhouettes of two roofless guard huts.
sa Righting bracket / opposite supports hang like wooden hands from an L-shaped central canopy.
ow Porcelain throats / hollow white funnels protrude from the glazed wall as the tall water chain descends behind.
ig Inner pass drum / a painted drum the size of a shield shows rows of bright white stamps mounted in high grooves.
iv Fan leaf command / an upright stored bridge leaf spreads above the blue tally command box and tribute racks.
of Seal pylons / two hollow step towers display imperial truck seals facing chests of stamped bridge gear.
@stronghold/elven-woods | The weirleaf stockade | forest | archers control the forest outflow using a fortified living weir | slotted willow wedges, overlapping leaf screens, branching drawbars | a tower grown from interlaced willow ribs around banks of green war fletching | flowering green weir wall broken by two slender living towers | Plants, Wolfkin Tribes, Beasts | Drawbough
of Net sluice bend / canted hazel slats narrow to two green doors behind overlapping flat leaf silhouettes.
sb Moss rung shelter / built-in ladder branches run under a slate of broad moss behind a woven parapet.
iu Wicker tension hall / dense tan basket strips rise through open slots along the edge of a bowed room.
oc Low willows / two rows of young trunks alternate with low leaf-shaped shields above a dry branch ditch.
sh Drawbar porch / branching levers are held at different angles by an oak wedge line under living leaf shade.
il Hardened root room / exposed root joints hold round metallic green guard stones in a tall rear wall.
ob Flying stitch yard / horizontal green stitches cross wide pale fence plates one branch at a time.
sf Leverview stand / tied willow baskets hang under a wide view hood beyond the pale waterway markers.
oh Water mark posts / rough notch bars stand in front of the bent rear boughs of a roofless lookout.
ic Closed seed chestroom / long narrow seed boxes fill the lower center of tall amber wall slots in a warm room.
iu Willow rib tower / interlaced ribs frame dark green banks of fletching and wrapped carved seed tribute.
of Broad weir crossing / huge vertical willow lath panels raise into a tower over a spillway and pulled green loot carts.
@stronghold/golems | The quarried bolt | mountains | iron and stone golems assemble among the huge sliding blocks of a quarry fortress | quarry circles, hinge pins the size of pillars, white block templates | an assembly balcony behind a gigantic half-seated gate pin | heavy square gray fort walls with giant exposed gate pins | Constructs, Gargoyles, Dragon Throne | Pinblock
oh Giant pin run / pillar-sized gate pins cradle stacked grooves cut by hard tools.
sv Square track cover / broad charcoal plates ascend in the image beneath a low lintel of matching braces.
ig Yellow layout room / squares painted on the upright back wall line up beside standing stone casting forms.
om Plumb rock yard / four huge strings with stone weights hang at different heights off upright protrusions.
sh Profile bridge / tall unworked granite rail blocks sit under a short roof with a single horizontal cut.
iv Round door hall / flattened circular door shapes are stacked in open square slots along the bolted back wall.
od Hollow footing / five channeled gray block ends stand behind a line of bare iron footings.
sc Mullion store / plate steel templates lean in different directions across a squat rear shelving wall.
oh Bolt crown gap / a crescent of short basalt guard pillars fit against the shoulders of an immense socket stop.
iq Survey coil / two coiled bronze tapes hang from a tensed stone scale in the vault's rear.
iv Half seated pin / an immense silver gate pin slides into a horizontal hinge behind raw tribute ingots on storage boards.
oh Jacked false gate / two stone shackles hold a huge unseated plate above carved block weights and moving aids.
@stronghold/northern-jarldom | The shieldloom palisade | tundra | jarldom wall crews lash screens of shields to beams that bend in snow | vertical hide lace, rows of painted bucklers, gray shield sails | a timber ring where painted old shields fill a great roof with snow-white spokes | round wall of colored shields beyond a gray sled park | Tribesmen, Soldiers, Western Kingdom | Shieldloom
or Double latch run / two tall black latches frame a wall of leaning gray shield sails and snow-dusted poles.
sk Spare lacing arch / broad strip ends curl beneath the shade of a rolled hide lintel.
iu Dark boss pocket / horizontal rows of round bronze shield bosses punctuate a low wooden armory wall.
or Sled moat poles / tall bent sled backs line up across the rear of the open yard near sparse grey guard poles.
sb Painted grip bay / smooth birch grips are sorted by length beneath a narrow suspended roof.
ig Iron flap store / layered weights and stiff iron flaps hang shoulder height inside a thick low room.
oh Crooked drum stitch / discarded outer shield hides are stitched to a back fence between widely spaced towers.
sh Winter clamp awning / arch-shaped snow clamps sit open on a roofed brace at the highest point of the wall.
ob Slack strap edge / tails of yellow straps hang at angles of different lengths against the fence face.
ic Powder horn shutters / short squared shutters hide racks of bone containers in the little clay store.
sk Moot shield ceiling / painted shields fill a round timber roof among pale spokes over chest rows of gray winter tribute.
or Shear wall / two high rakes of blue shields frame tied timber carts and a carved jarl's seat.
@stronghold/orc-horde | The bent-horn corral | savanna | an orc war corral made by knitting wagon tongues and spare cattle yokes into a wall | doubled oxhorns, lashed wagon beams, copper hook plates | a central animal-shaped ram of bent wood and fitted oxhorn | thorn stockade with a giant bent horn over the west gate | Greenskins, Beasts, Slavers | Hitchhorn
oe Curved hitch approach / bowed wagon tongues end in painted double horn clamps along a dark thorn wall.
sk Jumbo yoke porch / pale ox yokes overlap in upright tracks beneath the low shoulder of a harsh-hide canopy.
id Tusk key cell / rough copper plates with inward points surround short local guard hatches.
oc Clay wheel niche / high clay rims in shades of yellow are hung from the blunt tips of four thorn posts.
sh Lash repeat gallery / layers of tied rope lie across flat angled end grain behind a cloth curtain front.
ig Blue guard shutters / three copper hook plates frame blocky shutters along the back wall of the store.
om Old trough turn / bare dark trough halves rest end up behind piles of stowed wagon beams.
sd Hook fowler / an iron pole cage hangs upright under a low awning at the rear of the most heavily braced watch.
oh Round stock yard / wide horn tips repeat at unevenly stepped heights along the inner wall shoulder.
ib Harness turnstile / thick wood sockets sit in tall triangular yoke stands around a long narrow fitting table.
oe Ox ram yard / fitted oxhorns and bent wagon timbers shape an animal-headed ram over stockpiled tribute tacks.
sh The drovers' hutch / a huge two-tiered horn rack stands beneath a red shelter and suspended captured saddles.
@stronghold/southern-isles | The lane of chained masts | waterside | tide-callers defend a bay with a floating fort anchored by derelict masts | angled mast stays, green copper chain shoes, cream strand screens | a circular chain capstan tower backed by confiscated figureheads | white pitched guard roofs amid chained masts along a curving breakwater | Mermen, Soldiers, Bandits | Mastchain
ok Open chain shoe / wide green copper shoes lean behind looped mast stays above the thick rampart boards.
sf Capstay lean-to / spare shackles hang across two deep ladders under a narrow row of frayed canvas.
ig Shroud set room / more than a dozen carved wooden shrouds hold black bands of different widths.
of Stud ring concourse / pale round stones form low rear arcs around the main pier buttresses.
sc Guard parrel booth / tall green bronze fittings are stocked in low covered work bays along the rear.
ia Confiscated keys / long green door hasps sit sealed inside thick glazed cabinets at four staggered heights.
oh Black line route / huge chained masts form a row of pale diagonal crossbars behind the route.
sb Reef flap shelter / canvas practice flaps hang in numbered sets under a short heavy sail roof.
om Still anchors / square peaked housings protect the long studs of three giant vertical anchor stocks.
ic Moorer's abacus / rows of green-blue counting slugs are suspended on wall lines over a narrow innermost recess.
iq Capstan figurehead court / the huge circular capstan arm is crowned with confiscated figureheads and guarded ring crates.
of Chained tidegate / broad mooring links run diagonally through two guard masts over racks of seized cargo.
@stronghold/western-kingdom | The faceted shield keep | plains | kingdom knights built a polygonal keep whose defenses echo their steel shields | angled arrow cheeks, painted heraldic shutters, bright escutcheon brackets | an eight-sided hall with a freestanding revolving heraldic shield | octagonal white castle with angled shield wings of different widths | Soldiers, Northern Jarldom, Inquisitors | Shieldcheek
oa Outer arrow cheek / each shallow alcove in the low limestone wall repeats two outward angled cheek faces.
sk Penner screens / tall flat heraldic panels stand under a narrow plain plank roof behind a file of pale door posts.
iv Bracket vault / paired black escutcheon brackets hold rows of unpainted shield practice boards.
om Spurs stair court / long spurred forms shadow a wide open court of short square watch walls.
sg Angle brace balcony / hand-wide brass ribs alternate diagonally under a shelter carried by stout shields.
ih Withdrawn shutter hall / rows of high window toggles project from a wide recessed wall below the gallery.
of Forecourse shield pockets / high angled webs of masonry line three sides of an open forecourt.
sa Boot register / white tilting bins hold iron foot coverings along one wall of a covered supply porch.
og Bannerets crossing / small heraldic shutters alternate black and yellow down the rear corner of a sunny lane.
ic Closed lance trough / blank knobs in separate paint colors mark the sheath line of a tall reddish hall.
iu Revolving shield hall / an octagonal white chamber frames one immense rotating shield above armored tribute cases.
oa Graded wall seat / three distinct shield wings project from a high dais flanked by clamped records and silver regalia.
@stronghold/wolfkin-tribes | The winggate palisade | taiga | wolfkin scouts guard a chain of platforms linked to a hinged living wing gate | wing profile flaps, dark talon rails, spruce observation shutters | an open wedge-shaped bastion backed by a hinged polished wing | dark spruce stockade with open branch platforms and a tall asymmetric gate | Tribesmen, Beasts, Elven Woods | Winggate
ob Carved wing drop / tall spruce posts bear wingtip profiles at their joints beside a pale pivot casing.
sk Three talon rail / curled black claw slats hold red signal patches under a narrow pitched roof.
ig Lookout slots / pairs of pale slanted shutters stand half open to the square eyeholes of the inner wall.
om Picket shoulder / short notched dark shadows overlap white wood slats within the wide exterior angle.
sh Brood store porch / all along the rim of the shelter large empty brood baskets lie on matching birch fingers.
ic Pine resin hinges / dark circular hinge wraps are held flat on an open wooden armature.
oh Scratching pole yard / high shaved posts form groups of three amid wider upright lengths of bark.
sb Short flight trestle / long polished wood profiles with false wing panels pass into dark roof pockets.
oc Hide marking court / muted blue marks decorate thin square boards wedged in long frame uprights.
iv Bolt hood room / greenish flight hoods hide metal hinge bolts lined up by their spines in the rear.
ob Wing hinge bastion / a hinged polished wing fits into the gatehouse outline over stacks of hunting tribute and cut perches.
sh Talon watch pinnacle / a black crown of hooked spruce rails circles the high watch platform above wrapped hides.
@stronghold/zombies | The sealed field citadel | plains | the dead occupy a quarantine fort built from enormous segmented lime doors | pale sealed fire windows, black drop handles, long folded quarantine frames | a five-ring disinfecting rotunda occupied by the corpse-callers | white segmented walls with high black shutters and a pale rotunda | Skeletons, Slimes, Cultists | Limewall
oa Lime intake / a broad blade-shaped lip above the rear windows carries dark seals in a repeating pattern.
sb Shutter comb / narrow spruce shutter slats bend down in a long row under a thick cap roof.
ig Open store slots / folded quarantine frames sit diagonally against separate windows in a gray storage gallery.
om Long lime flank / black iron handles stand upright at each pale segment boundary above a crop of chalk blocks.
sc Desiccator arch / opaque dome lids rise behind small glazed vents in a low covered walk.
iw Tin strap assay / broad bands of white tin wrap each thick glazed wall arm of a marked dose stall.
of Draw handles yard / paired black handles stand tall beside crumbly groups of quarantine panels.
sg Fold cloth support / blank white wall cloths stand on short racks in a shaded lean-to.
oa Two-tone firing wall / narrow blue stripes run straight along the raised angle of a cooled brick intake.
ic Stretcher footroom / tall empty metal frames stand on end over rows of clay-lidded bins.
iw Ring disinfection / five overhead wrought hoops surround white-masked examination cases and clustered lime tribute.
oa Main cordon hold / broad segmented lime doors rise around one gate staff and racks of lidded coffin braces.
@sanctum/catfolk-bazaar | The oath of the last weight | desert | a holy guild of catfolk arbiters weighs contracts beneath a shrine of scales | lapis scale trays, copper oath weights, striped votive rugs | a suspended balance altar large enough to shade a whole worship court | sandy cloister with an immense copper balance between thin blue pillars | Spirits, Celestials | Lastweight
on Weight steps / rows of polished tear-shaped oath weights line high pierced stone behind the path.
sp Gathered rugs / heavy striped rugs stack in alternating alcoves of the shaded portico.
iq Buttered beam / small blue dishes flank polished balance beams across a gilded wall.
oi Cat and measure / upright cats of pale stone hold lapis measure plates under their chins in an open shrine wall.
sn Pardon nook / two clay benches stand open under blue shade against a low pierced partition.
ic Tempered vow chest / flat drawn vellum forms a fine band beneath narrow shelves of blank oath tags.
om Pilgrim's empty hands / raised copper palms on short posts form nested loops near one bare arch.
sw Circuit of pans / copper lips of different heights curve behind a small roof marked with lapis squares.
oa Blue rung refuge / three broad bare backlit temple niches lap over a short run of blue pillars.
ia Clerk of neutral weights / contrasting stone cubes hang from weights labeled on a slightly curved rear wall.
oq Equinox balance altar / a huge copper beam and lapis dishes hang above precious offerings spread on tall rear benches.
il Split scale chapel / two half-dishes balance in an open limestone nave flanked by folded striped tribute.
@sanctum/celestials | The silver vowel chapel | hills | a celestial choir guards a wind organ built into a temple ridge | five ranks of silver organ pipes, white feather engravings, cream hymn cloths | a winged choir apse framed by the organ's iridescent throat | five rows of long silver pipes within white temple wings | Spirits, Gargoyles, Inquisitors | Vowel
om Gapped octave / five short pipe tips stand apart in a rear arc of high arched masonry.
sa Hanging note porch / narrow letter-shaped bronze badges hang from white pleated pennants under a pale roof.
iw Throat edit room / half a plate of scored pipes is fixed before a bright plaster wall.
oa Half-shell stair / hollow ends of pale horn pipes point upward from a row of gently curved temple steps.
sq Wind hood walk / open-woven intake hoods float on hooks below an angled copper roof.
ig Choir list wall / fine tablet slots hold white numbered choir masks by their backs.
oh Countervoice garden / five narrow shell-shaped pavilions angle inward around the exposed shrine altar.
sb Cream pinion canopy / the lower edge of the shade is embroidered with a broad pattern of cream feathers.
ow Pipe bed square / a dry geometric water bed holds silver pipe joints arranged as lilies.
il Silent upper register / dull brass levers in a pale central rear frame face down into a group of small pipe elbows.
iq Choir throat / the organ's gilded oval throat crowns a flight of white apse plates over chests of votive discs.
oa Last breath wall / ranks of silver pipes line an open wall with blue hymn parcels and clipped winged fittings.
@sanctum/devils | The ember notary | volcanic | a monastery of devil notaries sanctifies dangerous wills in cold volcanic stone | hollow red seal tabernacles, rows of black styluses, waxed oxblood veils | a black altar surmounted by a giant horned seal and chains of deed packets | six black cupels under the shadow of a red horned seal temple | Cultists, Eldritch, Demons | Emberwrit
od Witness niches / hollow red seals stand in small arch-shaped niches in the temple's rough black front.
sv Veil hooks / oxblood leather panels hang stiffly from hook rows along a low stone eave.
iq Cold thurible store / fat perforated brass bowls sit upright on hooks lined down a dim wall.
og Wax patient court / blunt scales and flat strips of red wax crowd the base of a clean outside wall.
sc Parchment stile / long black styluses pass through one notch each in a staggered wooden deck behind a narrow awning.
it Signer's place / long stone booths show yellow vein lines next to deep square openings in a closed hall.
od Unset signets / large red tooth-shaped clay signets stand in naked frames by one half-open exterior shrine door.
sh Brass docket screen / matching drawers hang backwards through a bare panel of square black brass grids.
om Horn stand terrace / three heavy black supports cradle curved horn staves in an open court.
iv Red recess bay / old indented seals face bright buckles in the assigned niches of a black rectangular alcove.
ij Witness horn altar / a black altar raises a giant horned seal over deed packets chained to red tribute tiles.
od Tabernacle for one clause / hollow red cabinets converge above iron-stamped tribute and a single wide wax cruse.
@sanctum/dragon-throne | The kiln-host oracle | volcanic | dragon fire priests read fired ceramics in a shrine of arched thermal chambers | slip-painted omen masks, brass lid scales, cinnabar row cloth | a domed offering oven hung inside with upside-down brass divining pans | broad circular red dome beside five low conical clay shrines | Dragons, Spirits, Constructs | Omenkiln
oc Omen inlet / red clay mouths shaped like half masks open into an outer court beneath brass dome clips.
sd Unturned open pans / enormous divining pans tilt sideways below the pitch of a covered kiln bench.
iw Sagger chapel / pale bottle-shaped containers fill the angling ranks of a closed blue-and-white apse.
oe Cinnabar roof pins / clusters of red spikes stand shoulder to shoulder before the priestly kiln hull.
sh Omen strip arcade / fired strips marked with narrow faces hang down the rear half of a thick shelter.
iq Slip masks room / three overlapping rows of copper panels carry baked pale faces at the back wall.
od Fired wheel basin / a massive yellow clay turning wheel leans within an unroofed cradle.
sc Weighted rim porch / the half-visible fronts of little plug jars are capped with carefully placed rim weights.
og False cowl / an unused priests' cowl stand rises light against a deep black exterior wall.
ia Brass lid pocket / worn small round lid handles punctuate a tight row of sealed tile shelves.
iq South offering oven / upside-down brass divining pans line the dome above metal offerings and glazed jars.
od Omen kiln of both vents / two black vent mouths face outward from a broad dais ringed with omen molds and prepared ingots.
@sanctum/eastern-empire | The ink river temple | riverlands | an imperial temple makes water maps for physicians and supplicants | black ink sluices, blue paper fans, porcelain reed palettes | a broad rain pavilion containing an ink-dark map table shaped like a river's watershed | long blue paper roofs and ink-black miniature tributaries over pale ground | Spirits, Elven Woods | Inkdelta
of Black confluence posts / tall double tubes form two angled bands feeding into a single porcelain sample bowl.
sw Fan basket veranda / paper fans hang upright from short pointed blue poles across a broad roof.
ig Long ink breaks / brick niche shelves hold rough bowls in black and deep blue descending steps.
oc Small sluice pattern / round white lips align diagonally into a vase set behind a series of rear trim stones.
sa Consultation eaves / clean tablets are hung by their sides at three positions on a wide wooden board.
iw Shelves for reed marks / a row of broad porcelain reeds stands shoulder high at the end of a blue reading room.
of Dried brush stand / rake-shaped brush holds lean gently outward along the river-facing altar wall.
sb Basin lecture porch / flat white porcelain reed palettes fill a line of writing ledges under cloth.
oa Sandbar model yard / a set of square white basins contains arrangement after arrangement of glazed river bars.
ig Dam postcard hall / many carved miniature dams rest upright against the rim of a gray stone map cabinet.
sw Watershed table / a river-shaped ink map table fills the high rain pavilion with a dark rim of map gifts and lidded medicine chests.
of River mouth lectern / split porcelain arms bear a white river mouth model over rolled drawings and blue tribute racks.
@sanctum/elven-woods | The cradle of fallen seeds | forest | druids keep their shrine in a folded circle of old seed husks | nut-shell niches, bowed root walls, clasped green seed forms | a vaulted germination room under an upside-down husk as wide as the shrine | round seed-shaped shrine with pale ribbed interior visible through one side | Plants, Spirits, Wolfkin Tribes | Huskcradle
oe Banded shell row / a braided root wall rises above a planed line of dark walnut shells.
sb High seed shelves / transparent amber husks standing upright form a honey-colored rear edge under a pale root overhang.
iu Tiny root room / thin branches emerge through the holes of an old polished planting wall.
om Hush garden / tiny square boards stand separate among clustered twisted shell fragments.
sf Splinter pod shade / wide split pods sit under a rope rack supported by crooked seed twigs.
ig Renewal chamber / deep half shells hang from straight wooden racks at different heights.
ob Crown cup wall / cup-shaped hollows stand in spinning groups along one sunlit wall section.
sh Segment porch / a broad empty shell panel leans high behind a row of carved root stools beneath leaf shade.
oc Yellow cotyledons / a double row of young pale leaf forms turns out of a white-faced root divide.
il Ash germination niche / lime green leaves etched backward into a wall enclose an old wide seed tray.
iu Vault of the upside-down husk / the immense husk ceiling frames racks of choice seed stock and pale seed boxes.
ob Growth prayer bend / an upright fan of ancient golden roots encloses low tribute terraces layered with folded seed cloth.
@sanctum/golems | The quiet mold temple | desert | golems tend smooth casting patterns as if they were ancestral relics | paired ceramic casting halves, chalk seam marks, hollow kneeling stools | a pale chamber with a suspended negative mold of enormous fingers | six white ceramic temple vaults surrounding a missing central cast | Constructs, Gargoyles | Negative
on Bivalve gate / multiple circular ceramic disk halves point out of the backs of upright clay blocks.
sc Fitting shelf porch / white objects with paired hollow halves sit on low rails beneath a squared low roof.
ip Temple of rings / polished ceramic lip shapes overlap in white on gray grit within a narrow interior wall.
oi Cut template edge / stone templates fit in high arcs around an unroofed bench of smooth white clay.
sh Ghost of the lip / tooled half bowls hang from an open lattice shelter over shaped blank patterns.
iw Hollow domes / six drilled ceramic domes line the back of a white hall open along its top.
om Slip labels court / chalk seam marks fly through raised pale blocks like bent bars.
sg Patched ear molds / four broad ceramic covers rest in an uneven line under a narrower stone slab.
oc Grit assembly row / small half-mold stones stand deliberately open on an outdoor bench below two short watch posts.
iv Retired pour slot / worn hinged ceramic scoops are suspended inside a chamber paneled with black iron.
ip Negative finger apse / the negative mold of giant fingers floats above the chamber's chests of attributed casting relics.
oc Empty thumb temple / wide bas-relief thumbs are clustered on a tilted tower over wrapped ancestral patterns.
@sanctum/northern-jarldom | The winter heel of thunder | tundra | jarldom rune keepers conduct winter rites around stone castings of great frost-beast tracks | pale fur loops, enormous heel stones, iron rune bands | a roofless frost shrine wrapped around the last complete footprint stone | pair of gray heel outlines bookending a low stone roof in snow | Spirits, Tribesmen, Golems | Heelrune
or Heelstone bend / a pair of sloping pale stones frame one enormously tall rear heel imprint.
sb Carved paw bench / a group of dark pegs carved as paw imprints nest beneath the covered watch.
ig Quiet rune cut / inside a gray hall, deep bands of pale iron ring low stone benches behind the path.
or Toe trough / four curved vertical granite braces poke above a shallow stone mark in a snowy hollow.
sk Winter hide porch / thick fur loops hang from an upturned branch under a low open shelter.
ic Cold stamp cabinet / shelves of rune punches ascend into a closed bay below broad red stone treads.
oh Test mark fields / pale imprints are set as oval plaques at different heights across an exterior wall.
sh Scrimshaw rest / carved bone strips sit end up on wood under a rough stone shade.
ob Plaster toe cores / spare rounded core pieces line the back of a bare rectangular shrine.
ir Snow read room / blue lines mark the edges of pale rock templates in a cave-like pale windowed building.
or Old thunder footprint / a full spread of stone toe marks encloses the throne niche and offered gray fur bundles.
oh Heelstone lodge / an oversized heel stone makes a tilted roof over a long pile of slotted rune boxes.
@sanctum/orc-horde | The shrine of borrowed beats | savanna | orc drummers call war-beast spirits in a temple roofed like a drum | copper skin braces, red hide rings, crossed clubs in offering niches | a huge suspended drum head in one open ochre shrine shell | ring of ochre drums and upright copper braces within a low red wall | Greenskins, Spirits, Beasts | Skinbeat
oe Borrowed beat posts / equal rows of upright skins leap from low copper racks on both sides of a pale wall.
sc Crossed club rest / wrapped offerings sit between crossing hardwood club shapes beneath a two-sided shelter.
ig Tension harp wall / thick copper hawsers descend across a red-painted interior wall to separate pegs.
oc Skin cut table / a circular hide disc leans against the outside of a flat bench shaded only by the rear shrine wall.
sb Half ring hides / three large empty red loops hang down from a wide split ceiling board.
id Rich striker room / four polished and heavy beat sticks hang from narrow iron brackets inside a rough round cell.
om Drum shell end / a roofless wall of empty hoop shells follows two arcs above short grass.
sf Copper hinge shrine / old green hinges ascend a broad yellow frame inside a low ceremonial shelter.
oe White ear court / upright pale shields decorated with a single dark ear silhouette form a ribbed wall.
ic Copper drum base / raised copper scoops lie upside down in shallow wall niches behind an unused percussion platform.
od Hanging drum altar / an enormous drum head suspended on copper braces overlooks ranks of bundled hide and captured bells.
sh Skin ring cupola / broad red hide rings overlap over a wide rack of carved offerings at the crowded rear of the shrine.
@sanctum/southern-isles | The reef compass shrine | waterside | tide-callers keep a harbor votive shrine that teaches safe channels | coral soundings, green copper tide roses, white reef plates | a crescent chart apse crowned by the great compass rose of wrecked ships | pale reef shrine with a crescent roof and turquoise route dial | Mermen, Ghosts, Eastern Empire | Reefrose
of Star sounder / angled low staves carry different sizes of carved coral triangles by the quay shrine's far rim.
sk Mooring vow porch / long canvas covenant strips hang spaced beneath a weathered roof end.
iw White cut reef / flat porous white plates stand upright in individual shelf slots with small painted numbers above.
on Rim mark wall / broad tide-marked slabs follow two adjacent rises in the exterior garden walls.
sc Current dial hood / green copper tide roses turn on shallow posts below the inner ends of a sun canopy.
ig Shoal chapel / bright smooth stones serve as abstract reef models under a wide carved green fan.
oc Corsair candles / unlit waterproof candle caps are arranged loose under pale stone windbreaks in open air.
sb Wax brand shelter / orange compass knots hang as tally beads from the wooden shoulder of a short roof.
of Last sand anchor / fluked anchor shapes form a green-blue row along a smooth exterior alcove side.
ia Sealed lead offerings / blank shaped leads stand on brown strips in a long limestone gallery.
iq Chart crescent / a compass rose made of wreck fittings rises above chart boxes and stacked votive panels.
oa Reef threshold ring / rugged shell growth forms a huge compass edge sparing a smooth middle at the rear behind green tribute drums.
@sanctum/western-kingdom | The candle of field honors | hills | kingdom retainers kneel in a wax chapel devoted to field banners | clipped heraldic wax, tally buckles, plain linen fenders | a processional nave with rows of encaustic war honors behind its lectern | white peaked chapel flanked by straight rows of square dark banners | Inquisitors, Soldiers, Celestials | Fieldhonor
oa Pressed chevron approach / clay plaques with gently raised field signs line the high exterior wall.
sb Low buckle roof / hollow bronze rectangles hang in matching rows under gray outdoor gable facets.
iu Shield candle molds / split tall wooden tubes stand inside rows of wax tray shelves.
om War-wreath path / separate half-circle holders face each other beside a roofless square temple wall.
sg Blow-out porch / chipped pale wooden fenders shield rows of dark candle stands below a stiff canvas roof.
ic Heraldic arm / one gold-colored metal arm carries clipped wax tiles in a tall painted square bay.
of Oathwater gate / broad pale stone jugs with squared handles mark gaps in a low line of masonry.
sa Farrier honor arch / horseshoe-shaped votive badges fill a panel mounted beneath one end of an awning.
og Wax trickle stacks / broad faceted drip casts stand in a sequence of diminishing thickness before empty stone apertures.
ig Rolls of lost arms / packaged linen fenders hang by narrow bands along a rear wall marked with simple coats.
iu Wax war honors / raised encaustic shield emblems cover a tall processional wall over trays of offered unlit wax.
oa Pennant votive court / folded field pennants point upward from behind an eight-sided bronze offering box.
@sanctum/wolfkin-tribes | The chapel of falling wings | taiga | wolfkin pilgrims tie their loss and gratitude to the shapes of molted raptor feathers | empty nest circles, layered wing boards, prey-shaped stones | a high airy rafter hall whose supports resemble interlocking outspread wings | two wide spread wing roofs on white trunks round a small stone shrine | Beasts, Spirits, Elven Woods | Moltwing
ob Unoccupied crown / several empty wicker nest circles lean back in a high curve behind the open path.
se Feathertip shelter / ashwood tips cross at near right angles under tight strips of pale hide.
ig Hawk tally / polished tally bones stand narrow end out across the top of a low wall of bird marks.
om White hare stones / carved prey-shaped stones occupy shelves between bare birch trunks in the open chapel base.
sb Flight strip veranda / gray wing boards narrow to a slender point beneath a curved lane roof.
iu Slipped quill box / feather shapes wrapped in blue-gray buckskin fill broad wall bins striped light and dark.
of Stirrup pool / rope stirrups dangle above separate little slate basins with pale wing etchings.
sh Wind ribbon beam / blank messenger straps hang looped from a lintel in an open hut.
oc Loft of strange eggs / odd pale stone eggs rest on copper rings on a wall of squat trunks.
ig Feather trade room / narrow shelves hold short footed racks of inlaid shaft fragments.
iu Interlocked wing hall / the rafter ends resemble interlocked outspread wings above tribute baskets of flight gear.
of Last empty circle / giant bare nest hoops frame the shrine keeper's bench and shelves of woven mourning cloth.
@sanctum/zombies | The chapel of shut mouths | marsh | corpse-callers hold long funerary vigils in a flood-proof bone-white chapel | closed terracotta mourning faces, weighted ledger fringes, tin shroud tabs | a low domed shrine ringed by silent clay mourners | white domed chapel with a ring of terracotta faces above marsh channels | Ghosts, Skeletons, Cultists | Shutmouth
of Lament tabs / white tin shroud tabs hang from straight wires over the retaining wall well behind the path.
sg Chin wedge / carved terracotta mourning heads stand blunt side forward under a gray roof.
ip Closed chalk lists / blank pale slabs with bare name grooves stand in staggered rows along one cold room wall.
oa Ash trough wall / wide shallow pans of fine pale ash sit on a stone bench below thick dome ports.
sc Muffled lath walk / waves of thick linen form circles around bare timbers under the covered way.
iw Burial pin archive / small white pins and tin pads fill paired wall recesses beside empty cloth spools.
om Mouthless watch / raised ceramic silhouettes of closed faces pattern a row of high tomb caps.
sb Cleansing weights / black-to-white lengths of pendulum weights hang under the work awning.
oh Boneware corner / white ceramic sticks stand in flared bowls near the base of a pale stone panel.
ig Last list well / a deep reading cabinet has its pale slate face split between two tin clips.
ip Clay mourner dome / rows of silent terracotta mourners face the corpse-callers' altar and shrouded tribute cases.
oa Quiet descent / sweeping white mourning stairs rise behind a field of upright clay circles and salt boxes.
@otherworld/catfolk-bazaar | The house of second reflections | desert | catfolk fences pawn reflections in a sand-colored exchange with freestanding mirrors | copper sunburst borders, striped folding mirrors, paper reflection tickets | a long casino cashier booth where a fan of mirrors reflects a second booth | giant zigzag mirror panes rising over pale flat roofs and striped sails | Eldritch, Ghosts, Bandits | Secondglass
oj Broken double / an opaque copper mirror frame holds two contradictory silhouettes of a neighboring tower.
si Folded glass lanes / double-faced striped shutters hang beneath a steel arch relabeled by reflection tickets.
iq Mirror inlay booth / narrow silver screen shapes are inset upside down into the counter walls.
om Empty sky frame / four staggered frameless reflections contain separate patches of cloud against their clear sides.
sn Turn the pawnshop / several square copper mirrors face opposite directions on a single shelter beam.
ig Borrowed doors / closely packed alternations of white shop doors and painted mirror copies make a striped wall.
oa Unspooled shadows / long solid copper disks cast two sharp arcs toward fixed short signposts in the background.
sj Spun ticket rail / closely spaced paper tags are threaded along low mirror spikes under a small roof.
oi Roof in glass / an upside-down red market roof hangs distinctly inside the rear amphitheater's mirrors.
iw Plain loan / polished white brickwork around a rectangular cabinet goes from buff to blue in each reflection.
iq Second cashier / a fan of mirrors shows a doubled booth and twin stacks of sealed pawn ledgers.
oj Glass plaza / alternate sections of striped pavilion bend into a short mirror labyrinth enclosing valuable trade cases.
@otherworld/celestials | The horizon of wings | mountains | a celestial vigil builds wings of stone around a single unchanging sunrise | pale fan vanes, gold sunrise plates, sealed bronze horizons | a high watch platform with an enormous radial set of folded stone wings | tall white stone wing arcs framing a fixed amber sun | Gargoyles, Spirits | Stilldawn
oh Unbroken sightline / two parallel bronze panels frame a narrow glimpse of a sunrise fixed between distant rocks.
sq Sun plate canopy / toy-sized gold sun plates hang from alternate points of a face-on white wing roof.
ia Open primaries room / five steadily rising white feathers are cut into a thick pale wall around tall open windows.
om Daybreak pools / each geometric gold-foiled dish on raised blocks catches a different cut of the sun.
sa Noon fan booth / fan-shaped vertical columns support a slim curved brass shelter as wide as a room.
iw Bronze horizon wall / a single low engraved line runs above bronze shelves set at varying angles to the light.
oa Petal braces / four white vanes end in open curls at the rear of an exposed span.
sh Swallow shadow span / the shade is shaped in a long slender wing held over engraved hearing beds.
or Folded whites / through a gap in the outer wall a setback cliff shows folded white spurs in different lights.
il Votive strut watch / a fan of gilded open shelves holds silvery plates against deep green marble.
ia Dawn wheel / folded stone wings radiate over the guard platform around grouped gold voting plates and wrapped electrum bars.
oh Sunrise helm / curved white slab fins enclose a bronze observation seat and offering racks facing permanent sunrise.
@otherworld/devils | The court of unwritten years | volcanic | devils collect unlived years in a courthouse of suspended calendar blocks | hanging clay month tiles, iron calendars without numbers, long red notary cords | a judicial gallery surrounded by serried calendars moving backward through an iron frame | jagged red calendar shapes aligned around an open dark courtroom | Eldritch, Cultists, Ghosts | Unyear
oj Loose month / very large blank clay date tiles hang at alternating heights with no ordinary nail heads.
sv Tally claws / rusty brass claws hold thin octagonal date plates under a heavy rafters' rack.
it Framed forfeit / grids of closed black stone squares have small circular windows in only their lower corners.
om Empty year court / four enormous panel-sized blank calendars stand around the rear of a rough open court.
sd Century shade / knotting red notary cords divide layers of old black canopies through the whole upper half.
iq Vacated week / the pale negative shapes of seven narrow chairs show on the inside of the copper wall.
od Red time lip / projecting clay rectangles along the rear range lighten in color in regular sequence.
sk Upright minutes / iron sticks of ten lengths hang from cloth tags below low wooden rafters.
og Forgotten pledge / high dark date slats shadow an outdoor vendor's unusually long writing cage.
ia Negative desk / a white stepped desk cutout leaves the volume directly above it black.
it Receding calendar court / immense hanging calendars ascend backward along an iron frame above seals and house-tag tribute.
od Unlit century throne / a three-layer red notarial canopy spans a dark upright clock face, pawn chests stored around the chair.
@otherworld/dragon-throne | The bellows of noon | volcanic | dragon priests guard an orrery forge where one brass sun bakes model worlds | scarlet bellows fins, banded clay planets, brass meridian rings | an immense armillary sun over alloy tribute and the priest-captain's shade | brass concentric rings around a single hot gold sphere on black rock | Dragons, Constructs | Noonsphere
od Model orbit yard / dotted bronze arcs curve away behind a row of cold half-round floor molds.
sq Scarlet air scoop / a layered red bellows fin forms a windlit canopy above red valve molds.
iv Cold country sphere / four banded clay planets lie behind adjoining hollow openings of the metal workshop wall.
oj Sun disk stock / brass fragments shaped as clipped sun disks stand apart on irregular rows of pegs.
sc Planet shield shade / dark spherical side covers hang under a little vault the width of a globe.
iq Rim scrolls / huge brass meridian rings are set side by side along the back wall like lifted maps.
oc Middle daylight / radius points on tall distant gate wings highlight a diagram of planetary shadows on mounded clay.
sd Cupped rings / a column of open clay cups rises beneath a paved brass shade made of worn strips.
oh Sun valve apron / thick radial spokes around black globes form a fan behind the large forge entrance.
iw Meridian ball store / small spherical shapes with sundial-style fins line the rear shelving below vertical copper teeth.
iq Armillary chamber / an enormous golden sun in concentric brass rings overhangs tribute ingots and heavy lacquered helmets.
oj Noon side shield / wild crescents of copper shield a high solar seat surrounded by segmented model worlds.
@otherworld/eastern-empire | The pavilion of suspended rain | riverlands | court physicians collect motionless rain above a strange glazed palace | blue raindrop porcelain, paper flood calendars, black seal rods | a blue silk examination dais under a ceiling of hanging porcelain raindrops | broad floating blue roofs over spiral paths of porcelain rain | Spirits, Celestials | Stillrain
ow First drops / strings of solid glazed raindrops stop in a perfectly level row well behind the path.
su Threaded flood awning / blue roof folds wrap around glass pegs holding paper flood scales.
ig Sketched shower / one wall of translucent gray tile is vertically striped with upside-down reed-pen strokes.
of Sheared rainfall / three narrow crystal sheets descend on a bias into wide porcelain cups outside the palace wall.
sw Receding eaves / seven narrow lines of cut blue roof tiles step back independently behind a rank of rain plugs.
ia Last dry physician / fine hair-reed bundle shapes lean under a pale stone clinic canopy at the back of a clean hall.
om Water bird seals / white piles of carved duckbill stamps point outward from the holes of a freestanding glazed arch.
sb Umbrella stem corridor / lacquered umbrella stems hang downward directly from a slatted wooden ceiling.
oc Dry interval / blue clay slivers of glazed raindrops glint in recesses between plain black seal rods.
iw Indigo throat / an oval unlit opening in a white wall ends in lines of glazed rods tilted left.
iu Still rain dais / a ceiling of porcelain raindrops hangs over the blue silk examination dais and muted flood tribute.
ow The physician's cloud / a low cloud-shaped carved porcelain arch encloses cabinets of dry medicines and record fans.
@otherworld/elven-woods | The tree of inside seasons | forest | elven wardens tend an immense tree whose roots and crown hold different seasons | amber leaf scales, green seed nests, pale branch spirals | an upside-down chair crowned by snow-white spring blossoms inside the tree | hollow vertical tree marked with alternating amber, white and green foliage | Plants, Spirits, Wolfkin Tribes | Insideyear
ob Spring root / young soft green shoots flower on a descending root fan well behind the foreground lane.
sr Warm winter stripe / a cold white branch lies rooflike above alternate sections of heavy green seed baskets.
iu Inner autumn / flattened red leaves rise edge-to-edge at the rear from a great open stem shape.
oe Branch thaw line / rows of dry seed spirals align into snow-streaked maple posts beside a tall split trunk.
sb Cold moss awning / a canopy built from a hinged twig has one mossy side completely iced.
il Green sap hearth / flattened green sap discs rest in deeply recessed bulb-shaped nests in a close heartwood vault.
om Hollow crown / red bark plates float in a ring around an upright nesting pattern backed by dark forest silhouettes.
sf Fallen shadows / long leaf-shaped holes pierce pale shelter bark near open staggered pads of flattened birch.
oc Spent winter branch / a branch ends in white stones shaped like folds of frost beyond an outdoor forest opening.
ig Joined seasons cabinet / brown, green and pearl-white roots wind over separate bays laden with wood colors.
iu Spring snow seat / an upside-down chair and white spring blossoms crown the warden's inner hall above offerings of carved seed stones.
oe Amber crown bridge / a colossal thin amber crown leans over precious bark boxes on a bare rear root shelf.
@otherworld/golems | The quarry of missing shapes | desert | golems guard a city of cutouts and the negative space left by departed stone giants | white chalk outlines, unmarked terracotta frames, bright void seams | a suspended mold showing an empty golem shape as tall as the tower | squared cutout city of pearl plaster and tall negative silhouettes | Constructs, Eldritch, Gargoyles | Voidmold
oi Empty weight / a square freestanding block has the cutout of a weight shape turning on an off-center axis.
sc Noon seam / pale vertical joints in a thick ceramic backup glow white under a chipped roof beam.
ip Arms without hands / rows of open arm outlines ascend a white wall past many empty broad-nosed shelves.
om Missing ring yard / cutout rings bracket rectangles of sky in stepped choices over gray upright plates.
sh Block mold shouldering / three open shelves hold negative shapes of hollow carved blocks below a heavy canopy.
iw White pocket hall / two groups of unmarked terracotta pockets run into each other at the ceiling's corner.
oc Bare interlace / a pair of cut-brick wall diagrams show another distinct pattern through each opening.
si Hole watch / square long slots in a pale overhead shade are oriented to resemble a tired stone face.
on Low pressure line / carved pressure marks stand in bent frames behind a pair of free-standing knee shapes.
iv Joining rig / thick block frames held on adjustable rails fit around the void of a great shoulder joint.
ip Golem absence / a vast suspended empty golem outline is encircled by tribute molds and half-filled casting cups.
oq Lower hole throne / a squared brass gate cutout is nested in an immense white casting frame above collected form blocks.
@otherworld/northern-jarldom | The cairns of twice winter | tundra | jarldom crews guard a valley where cold gray sunlight falls between snow and an inverted glacier | pale ice keels, rope rune crowns, doubled drift ridges | a roofless jarl's seat beneath two colossal ice keels | white cairns between an upright valley and a raised inverted glacier | Ghosts, Spirits, Wolfkin Tribes | Twicewinter
or Drift bracket / two straight blue ice ridges cross closely in front of a far smoke-gray horizon.
sk Frozen lead steps / tightly spun rope runefaces hang shallow beneath a frame of green boat trim.
ig Last summer's draw / felt-covered ice implements sit in little gray shelters through a thick inner partition.
oh Drift falls upward / a pillar of heavy snow trails up toward a distant overlip of dense gray ice.
sb Gap seam / two frozen smooth bands cross near the top of the shelter above pegs like little gray frost wedges.
ir Snow held inside / local foot shapes are ringed with a narrow ice border high on the wall of a frozen hall.
og Winter notch stones / rectangular patches of shadow line up between open cairns on three different blue levels.
sh Leaning northern masts / two brown mast fragments lean under a low thin lid of snow hardpack.
ob Twice blind trough / an upside-down white riverbed is visible through a tall four-post gap far beyond the markers.
ic Gray frost armory / precise bands of riveted frost plates stack over a group of pale antler switches.
or Double keel seat / two huge ice keels overhang a low jarl's throne and white-cut scrimshaw tribute.
sh Upward drift hearth / inverted snow folds around a clean rectangular black opening beside bundles of fine fur.
@otherworld/orc-horde | The drumskin horizon | savanna | orcs hold a stretched yellow land between round walls the size of giant drum heads | reddish hide moons, copper hoop ribs, drums striped with white chalk | two facing drum heads enclosing a central trophy yard | warm orange plain studded with huge red upright circular hides | Greenskins, Beasts, Spirits | Horizonhide
oe Hide moon edge / the circle of a taut hide presses against tips of copper pins arranged like a ridge.
sc Glazed striking shades / short bent sticks stand under folded pieces of orange sky-colored hide.
ig Calf drums room / calf-sized drums with chalk stripes stand edge forward behind a broad perforated divider.
om Finger chalk wall / enormous chalk handprints cover the centers of tilted rear drum heads.
sb Hoop rail tunnel / a row of yellow hoops arranged large to small follows a canopy of connected sticks.
iv Red wall trumpet / a dented metal mouth flares sideways at the back of a narrow tall chamber.
oc Amber signal posts / torn white flags poke through long poles stuck like drumsticks into the distant round wall.
sd Split-hide lean-to / copper ribs break open the edge of a warm rusty tarp while curved hide drops in stripes.
oh Model shell radius / flat bronze shells stand in a measured arc under a wide open sky.
ia Head stitch den / rust-orange thongs thread through raised loops in a high thin hide wall.
oe Twin drum trophy yard / two huge taut drum heads face each other above red prize stands and rows of copper fittings.
oq Giant ear basin / a copper ear silhouette dominates the skyline over an upended drum throne and stock of tribute horns.
@otherworld/southern-isles | The low moon flotilla | waterside | tide-callers sail under coils of still water held high by a low stranded moon | hanging water arcs, green moon halyards, curved salt planchets | a capstan court sheltering the last hooked canoe under a translucent crescent | broad crescent water wall over a flotilla of luminous green boats | Mermen, Ghosts, Spirits | Moonwake
ok Sky rockpool / two detached cups of saltwater hover over familiar low ropes beside the outer ship waist.
sf Drift canvas lean / windswept hems hang just below a drift of suspended copper boat nails.
iw Moon salt plates / pale planchets of speckled salt stand on two paired open racks in a snug ship cabin.
of Lasso tide / wide curves of trailing water wind across mooring frames away behind the planked deck.
sb Green rope awning / moon-marked knots dangle along the underside of an old wooden boat used as a shelter.
iq Copper moonrise / green crescent-shaped capstan ends hang above a round brass inlay in a low quiet room.
on Peak shoals / raised shoal wedges out to sea cast steep shadows against one another through the still water.
sc Detached wash rail / a row of water-beaded rails holds narrow white buckets across a covered port.
om Salt weather helm / three upright pale stone helms mark off a tall crescent of bright blue sky.
ig Moon cargo closet / flat white circle plates are stored in crescent racks on all three high cabin walls.
ok Crescent capstan / a huge translucent crescent shelters the hooked canoe above green capstan chests and moon-marked cargo.
of Hanging estuary / a roofless crescent of suspended water encloses an upright tide seat backed by cut salt tribute.
@otherworld/western-kingdom | The heraldry inside the shield | hills | knights occupy a painted kingdom contained in a wide armored shield | geometric enamel hills, heavy iron edging, large flat animal crests | a mock silver court shadowed by a hinged wing of the shield's own heraldic beast | huge cutaway shield surrounding enameled fields and six bright towers | Soldiers, Golems | Shieldrealm
ol Slant green field / huge flaking panels tilt independently against curved bands of cold iron trim.
sq Herald hawk shelter / a cream enameled hawk wing forms a rigid awning over carved emblem stools.
iv Crown clamp room / different open iron braces rise around square polished panels at the back of a long bay.
oh Three fixed crowns / gold crowncut silhouettes balance high on round plaques across the distant enamel landscape.
sa White edge fur / speckled tiles with raised fur crests curve behind the path within a low arch.
iw Black ermine stripe / white strips of carved ceramic hold many overlapping black insignia in a green room.
oc Single heraldic beast / a copper beast crest traverses high panels in front of a pale wall the width of the yard.
sg Under embossed paws / short black claws rise like shield staves below cream tiles and wide gaps in the roof.
om Riveted sun / a fragment of polished tin forming the lower half of a sun is riveted into a pale standing pane.
ia Field motto coffin / stiff strips engraved with short markings lie in a narrow enclosed panel room.
iv Heraldic wing court / a hinged beast wing rises behind an immense pale throne and stacks of enameled escutcheons.
ol Divided field / two gold walls like the quarters of a crest enclose stacked court livery and boxed shield rivets.
@otherworld/wolfkin-tribes | The wind's empty roosts | taiga | wolfkin hawkers track a phantom migration through closely spaced floating roosts | detached birch perches, pale wing markers, spiral trail ropes | three stacked nest rings with no trunk and a low chief's watchperch | long spiraling line of empty birch perches across blue-gray sky | Beasts, Spirits, Elven Woods | Rootless
ob First pale hold / detached birch perches are staggered against a dark forest wall far behind the route.
sg Wing ticket canopy / small flight shapes are staked to the ends of loops hanging from shale roof tiles.
ig Empty jess hall / the loops of dark leather divide the angles of a flat gray rear wooden wall.
of Thread of roosts / upward white poles trace an uneven line against deep open sky above a river bank.
sb Friction shelter / a spiral trail rope is wound around three pairs of slanted polished canopy arms.
ia Southward marks / long vanes of bone grow into a narrow frame within a pale stone lookout.
om Long neck wind / three huge pale and dark wing boards tilt out of reach, with the distant sky visible between them.
sk Knot of black ash / short black rope rings surround tired blue feathers under a raised shingle shed.
oe Alighting marks / heavy light rectangles resembling wing spans sit against a low trackside bluff.
iv Frame of talons / hanging black shapes like spread talons silhouette the rear lath of an open slotted room.
ob Trunkless nest ring / three stacked nest rings hover above a chief's wooden watchperch and piles of falconer's tribute.
of Unclaimed flight staff / a vast slanting white staff with carved wing stays points over gift baskets toward empty sky.
@otherworld/zombies | The salt funeral loop | marsh | the dead repeat their procession in a ring of mirrored salt roads | white torus bridges, mirrored shrouds, stamped salt medallions | a corpse-callers' dais between two giant overlapping white processional loops | white intersecting salt rings standing beside black marsh water | Ghosts, Skeletons, Eldritch | Funeralring
ow Salt gates / broad white arch rings overlap in four positions against sharp black wall peaks.
sf Wrapped procession / awnings trimmed with short mirror tiles shade straight rows of white carrying bands.
ip Blue name duplicates / chalk-white name bars appear repeated across two separate walls of a dim rear lane.
om Repeated bridge / a pair of rear salt bridge arches look identical down to the holes cut under the uprights.
sh Linen salts / salt-encrusted bands are wound around loose tin rails beneath an uneven patchwork canopy.
ig Kept bier wheels / pale wheels with one black spoke sit against the square uprights of a broad burial chamber.
of Black water curve / a line of upright salt plaques sweeps behind the path towards a bend of distant dark water.
sb Small loop shelter / slim white loops indicate separate resting stalls beneath a ribbed wooden roof.
oa Tin weather hook / white tin hooks seem doubled in alternating etchings along a broad low temple face.
iw Hollow tally masks / open masks of clean pressed salt sit raised in a pattern on a white rear wall.
ip Overlapping funeral dais / two huge white processional loops overlap above chests of shrouds and salt grave markers.
oa Return crossing / the last procession arch nests through itself beyond low piles of burial tins and wrapped leaves.
"""


def parse_sites():
    for section in SITES.strip().split('\n@'):
        header, *features = section.lstrip('@').splitlines()
        ident, location, biome, line, signs, lair, map_look, secondary, tag = (
            value.strip() for value in header.split('|')
        )
        yield ident, location, biome, line, signs, lair, map_look, secondary, tag, features


ROOM_TYPES = (
    ('Gate', 'Peril', 'Stash', 'Foul air'),
    ('Lucky find', 'Storage', 'Hire', 'Cabinet'),
    ('Stash', 'Storage', 'Captive', 'Cabinet'),
    ('Harvest', 'Peril', 'Foul air', 'Tainted object'),
    ('Healer', 'Hire', 'Captive', 'Arms cache'),
    ('Lucky find', 'Harvest', 'Stash', 'Tainted object'),
    ('Gate', 'Arms cache', 'Storage', 'Peril'),
    ('Hire', 'Healer', 'Lucky find', 'Harvest'),
    ('Gate', 'Cabinet', 'Foul air', 'Tainted object'),
    ('Arms cache', 'Healer', 'Captive', 'Peril'),
)


def build(entry, draft):
    ident, location, biome, line, signs, lair, map_look, secondary, tag, features = entry
    terrain, enemy_slug = ident.split('/')
    founder, soft, hard, goods = FOUNDERS[enemy_slug]
    finish, mark_style = PALETTES[terrain]
    motif = MOTIFS[tag]
    materials = dict(soft=soft, hard=hard, goods=goods)
    curios = []
    group = tuple(PALETTES).index(terrain)
    founder_position = tuple(FOUNDERS).index(enemy_slug)
    for hold_index, (hold, base_choices) in enumerate(PROPS.items()):
        choices = base_choices + EXTRA_PROPS[hold]
        # Thirteen is prime. Each stride visits every mechanism exactly once per terrain.
        stride = (hold_index + group * 3) % 12 + 1
        choice = (founder_position * stride + hold_index * 2 + group * 3) % len(choices)
        name, kind, size, closed, opened, skills = choices[choice]
        person = hold in {'recruit', 'captive'}
        closed = closed.format(**materials)
        opened = opened.format(**materials)
        if person:
            adult = 'adult woman' if (group + founder_position + (hold == 'captive')) % 2 == 0 else 'adult man'
            closed = closed.replace('adult', adult, 1)
            opened = opened.replace('adult', adult, 1)
            costume = f'{soft} with a small fabric patch shaped as {motif}'
            closed = f'{closed}. Clothing in {costume}, side-on toward the left.'
            opened = (f'{opened}. The same {adult} keeps the {costume} '
                      'and the same side-on stance facing left.')
        else:
            marking = f'{mark_style} {motif}'
            closed = f'{closed}. With {finish} and {marking}, side-on facing left.'
            opened = (f'{opened}. The {name} keeps its finish, base, height and left-facing side view, '
                      f'with {marking} visible.')
        curios.append({
            'name': f'{tag} {name}', 'holds': [hold], 'type': kind,
            'form': 'person' if person else 'object', 'size': size,
            'look': closed, 'opened': opened,
            'skills': skills.split(','),
        })
    rooms = []
    for number, feature in enumerate(features):
        codes, caption = feature.split(' ', 1)
        name, scene = caption.split(' / ', 1)
        cover, floor = COVERS[codes[0]], FLOORS[codes[1]]
        hosts = ['fight']
        if number < len(ROOM_TYPES):
            hosts.append('curio')
        else:
            hosts.append('boss')
            scene += ' Leave the rear center of the walking ground clear for the loot the game places there.'
        rooms.append({
            'name': name,
            'look': f'The walking ground is {floor}, flat across the full width and filling the bottom quarter through the bottom edge. Beyond its far edge, {scene}',
            'cover': cover,
            'hosts': hosts,
            'curioTypes': list(ROOM_TYPES[number]) if 'curio' in hosts else [],
        })
    return {
        'locationType': draft['type'], 'enemy': founder, 'location': location,
        'line': line, 'signs': signs, 'lair': lair, 'biome': biome, 'mapLook': map_look,
        'lean': draft['lean'], 'enemies': [founder, *secondary.split(', ')],
        'rooms': rooms, 'curios': curios,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('id', nargs='*', help='only write these location IDs')
    args = parser.parse_args()
    sites = list(parse_sites())
    expected = {cell['id']: cell for cell in COVERAGE['locations'] if cell['status'] == 'draft'
                and cell['id'].split('/')[0] in {'ruins', 'settlement', 'stronghold', 'sanctum', 'otherworld'}}
    requested = set(args.id) or set(expected)
    selected = [site for site in sites if site[0] in requested]
    if requested != {site[0] for site in selected} or len(requested) != len(selected):
        raise ValueError('missing or duplicate authored draft cells')
    for site in sites:
        ident = site[0]
        if ident not in requested:
            continue
        data = build(site, expected[ident])
        destination = HERE / (ident + '.json')
        destination.parent.mkdir(exist_ok=True)
        destination.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')
    print(f'{len(requested)} LOCATION concept drafts')


if __name__ == '__main__':
    main()
