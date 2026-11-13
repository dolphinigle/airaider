# D-0586 fix pass: men's tables

Fix pass on the six men's tables for D-0586 (brief rule 8 and rule 11): `work` and `transform` added after `gear` on every row, Beast form split into `transform`, big companions and spirits shrunk to tiger size or smaller, shoulder carries removed from `gear`, worn-out garments reworded to whole ones. Per the designer's follow-up ruling, each table keeps exactly one ragged look (`clothing_subtype` "ragged"; family unchanged). The men's tables had no tongue-out expressions, so none changed. Colors, body, families and `change` are untouched. `table-check.mjs` (all tables) and `color-check.mjs` exit 0.

## human-man

- ragged pick: intimidation (chain bruiser): his regimental coat with the sleeves torn off stays as is; subtype regimental coat worn open → ragged
- polearm clothes: slashed landsknecht doublet → paned doublet (in subtype too)
- firearm clothes: battered tricorne → weathered tricorne
- beast-form: the claws/eyes/hackles moved from gear to transform (a horned wolf-beast with a wolf-grey pelt, black horn-and-bone claws and gold eyes); gear → bare fists
- spirit-nature companion: a storm of spirit ravens → a pair of spirit ravens
- draconic companion: living green dragon spirit (no size given) → hound-sized, coiling round his sword arm
- animal-companion companion: giant war-hound → big war-hound
- athletics shoulder: pine caber over one shoulder → a pine caber

Work (fight-style rows): two-handed-heavy → intimidation; two-handed-graceful → athletics; polearm → cooking; weapon-and-shield → leadership; dual-wield → survival; single-weapon → artistry; unarmed → athletics; beast-form → doctor; unorthodox-melee → crafting; bow → nature; crossbow → crafting; throwing → roguery; firearm → negotiation; unorthodox-ranged → animal-handling; fire-magic → tailoring; frost-magic → leadership; lightning-magic → smithing; dark-magic → intimidation; elemental-magic → alchemy; blood-magic → roguery; unorthodox-magic → artistry; fae → negotiation; holy → doctor; spirit-nature → lore; faith → lore; draconic → leadership; animal-companion → animal-handling; unorthodox-spirit → mining

## elf-man

- ragged pick: unorthodox-melee (scythe reaper): the ragged black hip-cloak stays; subtype → ragged
- two-handed-heavy clothes: doublet with sleeves torn off → sleeveless doublet
- athletics clothes: shirt with sleeves torn off → sleeveless shirt
- artistry clothes: slashed puff sleeves → paned puff sleeves
- alchemy clothes: scorched apron → work-stained apron
- beast-form: the antler-bone/talons/antler crown moved to transform (a lean stag-beast with a sleek brown pelt and green eyes); gear → bare fists in blood-red wrist straps
- spirit-nature companion: huge spirit bear rearing behind → spirit badger bristling at his feet (name Elf badger-spirit shaman; twist: his badger spirit is grumpier than he is); his bear-pelt cloak stays
- animal-companion companion: giant eagle at his side → eagle on his gauntleted arm
- unorthodox-spirit companion: life-sized marionette knight → waist-high marionette knight
- unorthodox-ranged: twist 'races his horse' → 'sprints after it'; name outrider → Elf boomerang runner (no horse in the picture)

Work (fight-style rows): two-handed-heavy → cooking; two-handed-graceful → tailoring; polearm → survival; weapon-and-shield → leadership; dual-wield → negotiation; single-weapon → artistry; unarmed → cooking; beast-form → athletics; unorthodox-melee → nature; bow → crafting; crossbow → crafting; throwing → artistry; firearm → roguery; unorthodox-ranged → athletics; fire-magic → intimidation; frost-magic → lore; lightning-magic → roguery; dark-magic → roguery; elemental-magic → alchemy; blood-magic → doctor; unorthodox-magic → lore; fae → negotiation; holy → leadership; spirit-nature → nature; faith → doctor; draconic → survival; animal-companion → survival; unorthodox-spirit → artistry

## orc-man

- ragged pick: beast-form (boar-blood berserker): the trousers shredded to ragged shorts by the change stay; subtype → ragged
- firearm clothes: pantaloons cut off ragged → cut off at the knee
- dark-magic clothes: ragged hooded capelet → patched hooded capelet
- crafting clothes: shirt with one sleeve torn away → one-shouldered shirt
- beast-form: the tusks/mane/talons moved to transform (a boar-beast: coarse black bristle, ivory tusks, red eyes); gear → bare fists
- spirit-nature companion: huge spirit stag → spirit wolf loping beside him (name Orc wolf-spirit shaman, twist follows)
- draconic companion: dragon spirit roaring up from his crown → small dragon spirit coiled round his horn crown
- animal-companion companion: giant boar he rides → stocky tusked warthog he charges beside (name Orc warthog charger, twist and personality follow)
- unorthodox-spirit companion: huge ancestor ghost → ghost half his size

Work (fight-style rows): two-handed-heavy → athletics; two-handed-graceful → doctor; polearm → leadership; weapon-and-shield → cooking; dual-wield → roguery; single-weapon → negotiation; unarmed → survival; beast-form → intimidation; unorthodox-melee → crafting; bow → crafting; crossbow → roguery; throwing → athletics; firearm → artistry; unorthodox-ranged → animal-handling; fire-magic → smithing; frost-magic → survival; lightning-magic → intimidation; dark-magic → alchemy; elemental-magic → lore; blood-magic → doctor; unorthodox-magic → artistry; fae → nature; holy → lore; spirit-nature → nature; faith → leadership; draconic → tailoring; animal-companion → animal-handling; unorthodox-spirit → cooking

## catkin-man

- ragged pick: natural-weapons (feral raider): the ragged breechclout stays; subtype → ragged
- two-handed-graceful clothes: frayed scarf → fringed scarf
- lightning-magic clothes: scorched cuffs and knees → leather-patched cuffs and knees
- leadership clothes: battered plate, dented breastplate → campaign-worn plate, scuffed breastplate
- unarmed shoulder: prize belt slung over one shoulder → a prize belt
- fae (cell fit): three copies of himself → glamour after-images of himself
- spirit-nature companion: great spirit lion → spirit lion (lion is at the tiger limit)
- draconic companion: dragon spirit (no size given) → serpent-long dragon spirit coiling round his arms

Work (fight-style rows): two-handed-heavy → leadership; two-handed-graceful → survival; polearm → athletics; weapon-and-shield → crafting; dual-wield → roguery; single-weapon → negotiation; unarmed → athletics; natural-weapons → survival; unorthodox-melee → cooking; bow → artistry; crossbow → leadership; throwing → cooking; firearm → alchemy; unorthodox-ranged → alchemy; fire-magic → doctor; frost-magic → survival; lightning-magic → smithing; dark-magic → lore; elemental-magic → artistry; blood-magic → intimidation; unorthodox-magic → roguery; fae → roguery; holy → doctor; spirit-nature → leadership; faith → lore; draconic → cooking; animal-companion → negotiation; unorthodox-spirit → crafting

## wolfkin-man

- ragged pick: blood-magic (blood-moon hexer): the ragged short cape stays; subtype → ragged
- elemental-magic clothes: leathers scorched in four colours, battered gorget → streaked in four colours, scuffed gorget
- smithing clothes: sleeves burned away, scorched tatters → soot-smudged sleeveless shirt
- firearm shoulder: musket on his shoulder → musket in one paw
- athletics shoulder: towing rope over one shoulder → coiled towing rope
- animal-handling shoulder: saddle slung over one shoulder → a saddle
- spirit-nature companion: spirit wolves circling him → two spirit wolves curled at his feet
- animal-companion companion: huge bear → big wolverine (twist and personality follow)

Work (fight-style rows): two-handed-heavy → athletics; two-handed-graceful → negotiation; polearm → intimidation; weapon-and-shield → mining; dual-wield → smithing; single-weapon → cooking; unarmed → tailoring; natural-weapons → athletics; unorthodox-melee → artistry; bow → lore; crossbow → leadership; throwing → artistry; firearm → alchemy; unorthodox-ranged → survival; fire-magic → alchemy; frost-magic → cooking; lightning-magic → intimidation; dark-magic → doctor; elemental-magic → leadership; blood-magic → nature; unorthodox-magic → artistry; fae → animal-handling; holy → doctor; spirit-nature → doctor; faith → crafting; draconic → smithing; animal-companion → survival; unorthodox-spirit → crafting

## dragonkin-man

- ragged pick: two-handed-heavy (tyrant): the cloak stitched from torn enemy banners stays; subtype → ragged
- firearm clothes: sleeves torn off → sleeveless
- lightning-magic clothes: scorched boots → soot-stained boots
- spirit-nature gear: spirits from the moss 'on his shoulders' → 'on his scales' (not a carry, but the check read it as one)
- unorthodox-magic (cell fit): copies of himself → his reflection flickering in every shard
- draconic companion: vast ancestor dragon rising behind → small ancestor dragon perched on his wing pauldron, arguing in his ear

Work (fight-style rows): two-handed-heavy → intimidation; two-handed-graceful → artistry; polearm → leadership; weapon-and-shield → leadership; dual-wield → negotiation; single-weapon → smithing; unarmed → athletics; natural-weapons → intimidation; unorthodox-melee → mining; bow → survival; crossbow → lore; throwing → athletics; firearm → crafting; unorthodox-ranged → alchemy; fire-magic → artistry; frost-magic → negotiation; lightning-magic → crafting; dark-magic → roguery; elemental-magic → mining; blood-magic → intimidation; unorthodox-magic → tailoring; fae → cooking; holy → athletics; spirit-nature → nature; faith → survival; draconic → lore; animal-companion → animal-handling; unorthodox-spirit → negotiation

## Left as is

- Horses named only in a twist or a trade, never as a companion in `gear`: elf animal-handling (sworn to a warhorse), catkin mining (carries pit ponies), the drover, wrangler and horse-dealer rows. The pose writer should not draw a horse for these.
- Feats in a twist that are not in the picture: orc two-handed-heavy (wrestles a bear every spring), dragonkin bow (shot the king's stag).
- Spirit packs at or below hound size: wolfkin fae (spectral hounds at heel), catkin unorthodox-spirit (ghost cats), the tiger companion (catkin, at the limit).
