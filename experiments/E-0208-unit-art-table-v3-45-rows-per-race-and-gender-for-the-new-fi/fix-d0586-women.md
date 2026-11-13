# D-0586 fix pass: women's tables

Fix pass on the six women's tables for D-0586 (brief rule 8 and 11), 2026-11-14. Only the fields these rules need changed; colors, body, clothing_family, archetype_family, keys and `change` are untouched. Every row got `work` (after `gear`) and `transform` (after `work`, empty except on beast-form). table-check: all six women's tables ok; color-check exits 0.

**Ragged rows (designer, mid-pass):** ragged/torn clothing is a valid clothing choice, about one row per table. Each table now has exactly one row with `clothing_subtype` "ragged" (family unchanged), picked for the character it suits; worn words on every other row were reworded to whole.

## Changed rows

**human**
- two-handed-heavy: greatsword "rested on her shoulder" → dropped; "slashed and puffed" doublet / "puffed slashed breeches" → paned and puffed / puffed paned (the landsknecht fashion, now whole).
- beast-form: forearm fur, wolf ears and amber eyes moved out of `gear` (now "a spiked morningstar") into `transform`: a sleek black she-werewolf, long-limbed and lean, silver-grey throat, mane, hooked claws, amber eyes. **Ragged pick** (moon-cursed tough survivor): fur mantle with a ragged edge, tabard skirt with a torn, ragged hem; subtype "chainmail halter and fur mantle" → "ragged".
- throwing: "tip of her tongue showing" → "a quick wink".
- spirit-nature: great stag spirit charging → glowing white fox spirit bounding beside her; name "stag shaman" → "fox-spirit shaman"; twist "stag spirit" → "fox spirit".

**elf**
- two-handed-heavy: great axe "dragged or rested across her shoulders" → dropped.
- beast-form: antlers, bark forearms, green eyes moved from `gear` (now "twin bearded hatchets") to `transform`: an antlered Wild Hunt beast, lithe, pale-grey hide veined green, thorned bark claws, a leaf mane, blazing green eyes.
- spirit-nature: towering oak spirit rising behind → small fox-sized oak spirit of bark and leaves scampering at her side.
- animal-companion: white stag → tall silver-grey deerhound; name "Elf stag warden" → "Elf deerhound warden"; twist and personality "her stag" → "her deerhound".
- athletics (work row): rope "over one shoulder" → dropped.
- survival: **ragged pick** (wilderness scout who won't sleep under a roof); ragged leaf-draped cape kept; subtype → "ragged".

**orc**
- beast-form: horns, ember veins, tail moved from `gear` (now "a huge spiked greatclub") to `transform`: an ember demon, broad-shouldered and curvy, obsidian hide cracked with ember veins, curling horns, black claws, spiked tail, molten-orange eyes.
- spirit-nature: huge glowing boar spirit → glowing green spirit serpent coiling around her hips (boar-tusk charms on the outfit kept).
- animal-companion: huge black bear → big striped tiger with the cream chest blaze; twist, personality, expression "her bear" → "her tiger".
- athletics (work row): tow-rope "over her shoulder" → dropped.
- survival: **ragged pick** (castaway); torn shirt and frayed cut-offs kept; subtype → "ragged".

**catkin**
- fire-magic: "scorched" dress with a "ragged hem" → whole fuchsia leather dress with a hem cut in flame-shaped points; subtype → "flame-hemmed cut-out leather dress" (the charred-black and rusted-iron colors stay).
- blood-magic: **ragged pick** (gutter witch who bleeds first); torn, hacked-short slip-dress kept; subtype → "ragged".
- spirit-nature: "great" white tiger spirit → white tiger spirit (tiger size).
- draconic: long dragon spirit following her → slender ribbon-like spirit dragon, no bigger than a tiger, coiling around her.

**wolfkin**
- two-handed-heavy: great axe "rested on her shoulder" → dropped.
- blood-magic: **ragged pick** (pack exile, tough survivor); ragged wolf-pelt cloak kept; subtype → "ragged".
- fae: "short ragged-petal skirt" → "short skirt of layered petals".
- smithing (work row): scorched jerkin → soot-stained jerkin (subtype too).
- spirit-nature: wind spirits and thunderheads → small whirling wind spirits and a crackling little storm cloud.
- throwing: the lusty knife-thrower's "tongue at the corner of her fangs" kept: the one tongue-out in the women's tables (a lusty tease, in character).

**dragonkin**
- two-handed-graceful: ivory "slashed" sleeves → paned sleeves (subtype too).
- throwing: "tongue touching one fang" → "one fang showing".
- blood-magic: "licking one fang" → "one fang bared".
- smithing (work row): scorched bodice → soot-stained bodice.
- spirit-nature: towering lava-and-stone mountain spirit → hound-sized lava-and-stone salamander spirit crawling at her side. **Ragged pick** (volcano hermit who survived the eruption; no row had worn words before): bodysuit scorched and torn away at the midriff and down one thigh, shawl with a ragged, singed hem; subtype "lava-veined bodysuit" → "ragged".
- animal-handling (work row): naps against her oxen → her sheep.
- leadership (lusty sadist commandant): untouched apart from work/transform.

## Left as is (judged within the rules)
- human unorthodox-spirit's life-size marionette, elf mask dancer's ghostly dancer, orc ancestor drummer's ghostly ancestors, the fae illusions: human-sized spirits, not bigger than a tiger.
- Horses only in a persona, not as a companion in `gear`: orc bow (steppe horse-archer), catkin unorthodox-ranged (horse-hunter), elf polearm (curries her mare), wolfkin animal-handling (horse trainer), orc animal-handling (rides the fair bull). The pose writer should not draw the horse or bull into the cell. elf polearm and orc bow got animal-handling as work, which may invite a horse into the work pose.

## Work picks (fight-style rows; work-skill rows use their own key)
- **human**: two-handed-heavy → athletics, two-handed-graceful → survival, polearm → cooking, weapon-and-shield → smithing, dual-wield → intimidation, single-weapon → nature, unarmed → athletics, beast-form → survival, unorthodox-melee → leadership, bow → roguery, crossbow → crafting, throwing → artistry, firearm → leadership, unorthodox-ranged → survival, fire-magic → alchemy, frost-magic → tailoring, lightning-magic → negotiation, dark-magic → alchemy, elemental-magic → lore, blood-magic → negotiation, unorthodox-magic → lore, fae → roguery, holy → doctor, spirit-nature → nature, faith → lore, draconic → smithing, animal-companion → animal-handling, unorthodox-spirit → tailoring
- **elf**: two-handed-heavy → smithing, two-handed-graceful → cooking, polearm → animal-handling, weapon-and-shield → smithing, dual-wield → artistry, single-weapon → athletics, unarmed → doctor, beast-form → survival, unorthodox-melee → negotiation, bow → nature, crossbow → roguery, throwing → crafting, firearm → survival, unorthodox-ranged → alchemy, fire-magic → cooking, frost-magic → doctor, lightning-magic → intimidation, dark-magic → alchemy, elemental-magic → nature, blood-magic → doctor, unorthodox-magic → artistry, fae → negotiation, holy → roguery, spirit-nature → cooking, faith → lore, draconic → lore, animal-companion → animal-handling, unorthodox-spirit → crafting
- **orc**: two-handed-heavy → intimidation, two-handed-graceful → doctor, polearm → leadership, weapon-and-shield → athletics, dual-wield → negotiation, single-weapon → crafting, unarmed → athletics, beast-form → nature, unorthodox-melee → cooking, bow → animal-handling, crossbow → lore, throwing → survival, firearm → negotiation, unorthodox-ranged → survival, fire-magic → roguery, frost-magic → tailoring, lightning-magic → lore, dark-magic → alchemy, elemental-magic → smithing, blood-magic → doctor, unorthodox-magic → artistry, fae → roguery, holy → doctor, spirit-nature → nature, faith → cooking, draconic → leadership, animal-companion → animal-handling, unorthodox-spirit → artistry
- **catkin**: two-handed-heavy → crafting, two-handed-graceful → nature, polearm → leadership, weapon-and-shield → smithing, dual-wield → athletics, single-weapon → roguery, unarmed → intimidation, natural-weapons → cooking, unorthodox-melee → roguery, bow → survival, crossbow → athletics, throwing → artistry, firearm → alchemy, unorthodox-ranged → animal-handling, fire-magic → cooking, frost-magic → negotiation, lightning-magic → doctor, dark-magic → tailoring, elemental-magic → alchemy, blood-magic → intimidation, unorthodox-magic → artistry, fae → lore, holy → cooking, spirit-nature → nature, faith → animal-handling, draconic → artistry, animal-companion → survival, unorthodox-spirit → lore
- **wolfkin**: two-handed-heavy → leadership, two-handed-graceful → athletics, polearm → doctor, weapon-and-shield → negotiation, dual-wield → roguery, single-weapon → tailoring, unarmed → intimidation, natural-weapons → survival, unorthodox-melee → nature, bow → artistry, crossbow → crafting, throwing → roguery, firearm → smithing, unorthodox-ranged → survival, fire-magic → artistry, frost-magic → lore, lightning-magic → alchemy, dark-magic → tailoring, elemental-magic → lore, blood-magic → doctor, unorthodox-magic → lore, fae → nature, holy → doctor, spirit-nature → athletics, faith → survival, draconic → roguery, animal-companion → artistry, unorthodox-spirit → crafting
- **dragonkin**: two-handed-heavy → intimidation, two-handed-graceful → smithing, polearm → negotiation, weapon-and-shield → leadership, dual-wield → tailoring, single-weapon → athletics, unarmed → cooking, natural-weapons → survival, unorthodox-melee → nature, bow → crafting, crossbow → crafting, throwing → roguery, firearm → lore, unorthodox-ranged → alchemy, fire-magic → cooking, frost-magic → artistry, lightning-magic → artistry, dark-magic → roguery, elemental-magic → lore, blood-magic → alchemy, unorthodox-magic → lore, fae → tailoring, holy → leadership, spirit-nature → mining, faith → doctor, draconic → artistry, animal-companion → negotiation, unorthodox-spirit → crafting

Spread: at most 3 fight-style rows per work skill per table. Across races no key gets one trade in more than 3 of 6 tables (e.g. animal-companion: animal-handling ×3, survival, artistry, negotiation; holy: doctor ×3, roguery, cooking, leadership).
