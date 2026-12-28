# Damage types: the core document

The six damage types: what each one is, and its colour. Every effect, crit, number, icon and card that shows a damage type takes its colour from here. Asked for in D-1103 point 3338.

**State: the six types are settled (D-0633); the concepts and the colours below are Claude's draft, shown in the live demo, and wait for the designer.** Demo: https://claude.ai/artifact/8huQdz3czv4Az4CBvBLEuG (E-0716 reads the colours out of the table below).

## The six

| Type | What it is | Colour | Main | Light | Deep |
|---|---|---|---|---|---|
| Physical | A real thing hitting a body: a blade, an arrow, a fist, teeth. No magic in it. | Steel | `#b3b1ac` | `#ffffff` | `#5d5a55` |
| Fire | Heat that burns and spreads: flames, sparks, hot metal, explosions. | Orange-red | `#f5431a` | `#ffc46b` | `#9c1d06` |
| Frost | Cold that freezes and makes things crack: ice, snow, a freezing wind. | Ice blue | `#3fd0ff` | `#e9fbff` | `#117aad` |
| Lightning | The power of a storm: one sudden strike that jumps from thing to thing. | Strong blue | `#2450f5` | `#a9bcff` | `#1730a0` |
| Dark | Power nobody should touch: shadow, curses, rot and fear. It eats at life and mind. | Purple | `#a02ac8` | `#d9a0ff` | `#4a0f63` |
| Spirit | The strength of a soul, or of something that watches over you: gods, ancestors, nature spirits, fairies, dragons. Holy light is only one kind of it. | Gold | `#ffc93a` | `#fff3c2` | `#b07a10` |

- **Main** is the type's colour. **Light** is for hot centres and glints, **Deep** for shadows and edges.
- **There are only these six.** Blood, poison, water, wind and the rest are ways an attack can look; the attack still counts as one of the six.
- **The names the player reads** are the ones above (D-0635). Some pages and code still say Storm for Lightning, and Chaos for Dark.

## Who deals which

- **Melee and Ranged:** Physical, unless a mod changes it (combat.md).
- **Magic:** Fire, Frost, Lightning or Dark, chosen when the merc is made and kept for life.
- **Spirit:** always Spirit, whatever the style (Holy, Fae, Nature, Faith, Draconic and the others).

## Who resists it, who is weak to it

Copied from [enemy-types.md](enemy-types.md), which rules. Weak takes twice the damage, Resist takes half. Bandits, Beasts, Greenskins, Slavers, Soldiers and Tribesmen have neither.

| Type | Resist it | Weak to it |
|---|---|---|
| Physical | Ghosts, Insects, Slimes, Orc Horde, Western Kingdom | Cultists, Eldritch, Fae, Gargoyles, Wolfkin Tribes |
| Fire | Cultists, Demons, Devils, Catfolk Bazaar, Dragon Throne | Insects, Plants, Spirits, Vampires, Elven Woods |
| Frost | Mermen, Zombies, Elven Woods, Northern Jarldom, Wolfkin Tribes | Demons, Dragons, Golems, Inquisitors, Slimes |
| Lightning | Dragons, Gargoyles, Plants, Skeletons, Southern Isles | Constructs, Mermen, Dragon Throne, Eastern Empire, Western Kingdom |
| Dark | Eldritch, Ensorcelled thralls, Inquisitors, Vampires, Eastern Empire | Celestials, Catfolk Bazaar, Northern Jarldom, Orc Horde, Southern Isles |
| Spirit | Celestials, Constructs, Fae, Golems, Spirits | Devils, Ensorcelled thralls, Ghosts, Skeletons, Zombies |

## Where the colour goes

- **On a hit:** the trail, the burst and the sparks.
- **On a crit:** also the coloured comic lines and the edge of the number. The black and white lines and the white digits are the same for every type.
- **Never colour alone:** where the type matters to a choice (a card, a quest's Weak and Resists), its name or icon is there too.
- **Not these:** the green Weak and red Resists tabs, the health bars and the damage a merc takes keep their own colours.

## Why these colours

- **Spirit is gold and Dark is purple** because the v6 pictures already show holy light and dark magic that way.
- **Lightning is blue, not yellow,** so that it is never mistaken for Spirit's gold; the v6 pictures show blue lightning a little more often than yellow. It is much deeper than Frost's pale ice blue.
- **Physical is steel:** most attacks are Physical, so the plainest colour belongs to the commonest hit, and a coloured one means something.
- They start from v5's effect colours (`v5/src/web/stage/fx.ts`, `EL`), made stronger so that the six are told apart at a glance.
