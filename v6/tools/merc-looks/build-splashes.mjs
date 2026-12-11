// Update the current catalog without recomputing its already published mappings.
import { readFileSync, writeFileSync } from 'node:fs';
import { applyMercSplashScenes, mercCatalogJson } from './splash-scenes.mjs';

const catalog = new URL('./looks.json', import.meta.url);
const before = readFileSync(catalog, 'utf8');
const looks = JSON.parse(before);
applyMercSplashScenes(looks);
const after = mercCatalogJson(looks);
if (process.argv.includes('--check')) {
  if (before !== after) throw new Error('Merc splash scene rebuild differs');
} else writeFileSync(catalog, after);
console.log(Object.values(looks).filter(look => look.vignette).length + ' authored merc vignettes');
