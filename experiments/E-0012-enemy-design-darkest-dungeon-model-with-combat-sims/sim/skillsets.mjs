// E-0012 sim: skill groups (E-0011's recruit sets). Its own module so engine.mjs can read them without importing abilities.mjs (whose CLI imports the engine).
export const WEAPON = new Set(['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing']);
export const MAGIC = new Set(['Fire', 'Frost', 'Lightning', 'Holy', 'Dark']);
