// A small reader and generator for libtcod's namegen .cfg sets (BSD-3-Clause, Jice and Mingos; github.com/libtcod/libtcod,
// data/namegen). Round 3 of E-0418 uses it to test free syllable sets as sources for the non-human races.
// usage: node scripts/tcod-namegen.mjs <file.cfg> "<set name>" [count]   -> prints names
import { readFileSync } from 'node:fs';

const KEYS = { syllablesStart: 's', syllablesMiddle: 'm', syllablesEnd: 'e', syllablesPre: 'P', syllablesPost: 'p', phonemesVocals: 'v', phonemesConsonants: 'c' };
export function parseSets(text) {
  const t = text.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const sets = {};
  for (const m of t.matchAll(/name\s+"([^"]+)"\s*\{([\s\S]*?)\n\}/g)) {
    const body = m[2], set = { rules: [], illegal: [] };
    for (const f of body.matchAll(/(\w+)\s*=\s*"([^"]*)"/g)) {
      const [, k, v] = f;
      const items = v.split(/[,\s]+/).map(s => s.replace(/_/g, ' ').trim()).filter(Boolean);
      if (k === 'rules') set.rules = v.split(',').map(s => s.trim()).filter(Boolean);
      else if (k === 'illegal') set.illegal = items.map(s => s.toLowerCase());
      else if (KEYS[k]) set[KEYS[k]] = items;
      else if (/^customGroup([A-O])$/.test(k)) set[k.slice(-1)] = items;
    }
    sets[m[1]] = set;
  }
  return sets;
}
export function generator(set, rnd) {
  const rules = set.rules.map(r => { const m = r.match(/^%(\d+)(.*)$/); return m ? { p: +m[1] / 100, r: m[2] } : { p: 1, r }; });
  const pick = a => a[Math.floor(rnd() * a.length)];
  return () => {
    for (let tries = 0; tries < 50; tries++) {
      const rule = pick(rules); if (rnd() > rule.p) continue;
      let out = '';
      for (const tok of rule.r.matchAll(/\$(\d+)?([A-Za-z?])|([^$]+)/g)) {
        if (tok[3]) { out += tok[3]; continue; }
        if (tok[1] && rnd() * 100 >= +tok[1]) continue;
        const g = tok[2] === '?' ? (rnd() < 0.5 ? set.v : set.c) : set[tok[2]];
        if (g?.length) out += pick(g);
      }
      const l = out.toLowerCase();
      if (!out || set.illegal.some(x => l.includes(x))) continue;
      return out[0].toUpperCase() + out.slice(1);
    }
    return null;
  };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [file, name, n = 20] = process.argv.slice(2);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const g = generator(parseSets(readFileSync(file, 'utf8'))[name], rnd);
  const out = new Set(); for (let i = 0; i < +n * 5 && out.size < +n; i++) { const x = g(); if (x) out.add(x); }
  console.log([...out].join(', '));
}
