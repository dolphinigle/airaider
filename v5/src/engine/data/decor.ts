// The decorations (D-1195, D-1200, D-1206): purely cosmetic pieces for the hold's walkways, no stats and no upkeep. A decoration's
// number n is its place here, from 1; its picture is img/hold/decor/decor-<n>.webp (E-0430 cuts the four sheets of twelve in this
// order: the E-0428 slice's twelve, then E-0430 data.mjs DECOR_MORE). Prestige ladder prizes pay them in this order (base/ladder.ts).

export const DECOR: readonly string[] = [
  'Trophy cup', 'Dragon skull', 'Hero bust', 'Potted palm', 'Weapon rack', 'Lion fountain', 'Telescope', 'Stuffed bear', 'Globe', 'Candelabra', 'Parrot cage', 'Enemy banner',
  'Laurel wreath', 'Black knight armour', 'White stag head', 'Treasure chest', 'Winged lion statue', 'Stained-glass lantern', "Ship's wheel", 'Gilded harp', 'Crystal ball', 'Crossed axes', 'Giant clam', 'Bronze gong',
  'Stuffed crocodile', 'Porcelain vase', 'Model ship', 'Songbird cage', 'Bronze hourglass', 'Stone gargoyle', 'Old map', 'Sword in the stone', 'Velvet throne', 'Lemon tree', "Giant's club", 'Clockwork owl',
  'Snowy owl', 'Dwarven anvil', 'Vine obelisk', 'Dragon egg', 'Sundial', 'Silk daybed', 'Spiral seashell', 'Golden tome', 'Pirate flag', 'Incense burner', 'Stuffed boar', 'Elven armour',
];
/** Decoration n's name (n from 1). */
export const decorName = (n: number): string => DECOR[n - 1] ?? `Decoration ${n}`;
