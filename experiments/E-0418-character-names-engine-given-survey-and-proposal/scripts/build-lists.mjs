// Build the name lists (round 2 of E-0418) from the fetched sources in raw/ into lists/*.json, printing every drop by reason.
// usage: node scripts/fetch-wikidata.mjs; node scripts/wikt.mjs raw/wikt <categories...>; node scripts/build-lists.mjs
// Deterministic: a fixed seed for the letter chain. Light: a few seconds on one core.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import * as F from './filters.mjs';
import { SEEDS, TRAIN } from './seeds.mjs';
import { COMPOUNDS, CATFOLK_HOUSES } from './compounds.mjs';

const HERE = new URL('..', import.meta.url).pathname;
const RAW = HERE + 'raw/', OUT = HERE + 'lists/';
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.json')) rmSync(OUT + f);

// ---------- sources ----------
const parseCsv = text => {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.slice(1);
};
const MALE = 'Q12308941', FEMALE = 'Q11879590', MAN = 'Q6581097', WOMAN = 'Q6581072';
const SOURCE_NOTE = {};
function load(src) {
  // wikt:<stem> | wd:given-<lang>:m|f | wd:family-<lang> | cit:<country>:m|f | citfam:<country>
  const [spec, capN] = src.split('@');
  if (capN) { const out = [...load(spec)]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out.slice(0, +capN); }
  const [kind, a, b] = src.split(':');
  if (kind === 'wikt') { const f = RAW + 'wikt/' + a + '.json'; return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : (console.warn('missing', f), []); }
  if (kind === 'wd') {
    const f = RAW + 'wd/' + a + '.csv'; if (!existsSync(f)) return (console.warn('missing', f), []);
    const rows = parseCsv(readFileSync(f, 'utf8'));
    if (!b) return rows.map(r => r[0]);
    return rows.filter(r => r[1]?.endsWith(b === 'm' ? MALE : FEMALE)).map(r => r[0]);
  }
  if (kind === 'cit') { const rows = parseCsv(readFileSync(RAW + 'wd/citizens-given-' + a + '.csv', 'utf8')); return rows.filter(r => r[1]?.endsWith(b === 'm' ? MAN : WOMAN) && (a !== 'iran' || +r[2] >= 2)).map(r => r[0]); }
  if (kind === 'citfam') return parseCsv(readFileSync(RAW + 'wd/citizens-family-' + a + '.csv', 'utf8')).map(r => r[0]);
  if (kind === 'gen') return GENERATED[a + ':' + b] ?? [];
  throw new Error(src);
}

// Chinese given names are made from one or two name syllables, so the list is built that way from common ones (pinyin, no tones).
const CN_MEN = ['wei', 'jian', 'jun', 'hao', 'ming', 'qiang', 'gang', 'lei', 'tao', 'bin', 'long', 'peng', 'yong', 'jie', 'chao', 'kai', 'feng', 'bo', 'cheng', 'dong', 'liang', 'xiang', 'zhi', 'guo', 'an', 'rui', 'sheng', 'wen', 'kang', 'hai', 'zhen', 'quan', 'shan', 'wu', 'heng', 'tian', 'rong', 'song', 'xuan', 'ze', 'hang', 'yu', 'hong', 'jin', 'ping', 'de', 'li', 'zhong', 'shi', 'xiong', 'biao', 'yi', 'chen', 'fei', 'bao', 'kun', 'lin', 'nan', 'qi', 'shu'];
const CN_WOMEN = ['mei', 'li', 'na', 'ying', 'yan', 'ting', 'jing', 'xiu', 'lan', 'hua', 'fang', 'juan', 'xia', 'hui', 'qing', 'yun', 'lian', 'min', 'ling', 'yue', 'xue', 'lu', 'yao', 'qian', 'shu', 'wan', 'xi', 'jiao', 'rou', 'ning', 'fei', 'ya', 'ai', 'chun', 'dan', 'qiong', 'si', 'zhu', 'bing', 'yu', 'xin', 'yi', 'lei', 'hong', 'jia', 'ru', 'ke', 'shan', 'tong', 'yin', 'mu', 'yun', 'qiao', 'he', 'die', 'pei', 'xuan', 'zi', 'lu', 'jun'];
const GENERATED = {};
{
  const make = syl => { const out = new Set(syl.map(F.normalize).map(s => s[0].toUpperCase() + s.slice(1)));
    for (const a of syl) for (const b of syl) if (a !== b) out.add(a[0].toUpperCase() + a.slice(1) + b); return [...out]; };
  GENERATED['cn:m'] = make(CN_MEN); GENERATED['cn:w'] = make(CN_WOMEN);
}

// ---------- the human strands ----------
const HUMAN = [
  { race: 'northern', strand: 'nordic', title: 'Northern human, Nordic strand', intl: true,
    men: ['wikt:Norwegian_male_given_names', 'wikt:Swedish_male_given_names', 'wikt:Danish_male_given_names', 'wikt:Icelandic_male_given_names', 'wikt:Old_Norse_male_given_names', 'wd:given-icelandic:m', 'wd:given-oldnorse:m'],
    women: ['wikt:Norwegian_female_given_names', 'wikt:Swedish_female_given_names', 'wikt:Danish_female_given_names', 'wikt:Icelandic_female_given_names', 'wikt:Old_Norse_female_given_names', 'wd:given-icelandic:f', 'wd:given-oldnorse:f'],
    family: ['wikt:Norwegian_surnames', 'wikt:Swedish_surnames', 'wikt:Danish_surnames'] },
  { race: 'northern', strand: 'slavic', title: 'Northern human, Slavic strand', intl: true, familyNoFeminine: true,
    men: ['wikt:Polish_male_given_names', 'wikt:Czech_male_given_names', 'wikt:Slovak_male_given_names', 'wikt:Slovene_male_given_names', 'wikt:Serbo_Croatian_male_given_names', 'wikt:Russian_male_given_names', 'wd:given-russian:m', 'wd:given-ukrainian:m', 'wd:given-bulgarian:m', 'wd:given-belarusian:m'],
    women: ['wikt:Polish_female_given_names', 'wikt:Czech_female_given_names', 'wikt:Slovak_female_given_names', 'wikt:Slovene_female_given_names', 'wikt:Serbo_Croatian_female_given_names', 'wikt:Russian_female_given_names', 'wd:given-russian:f', 'wd:given-ukrainian:f', 'wd:given-bulgarian:f', 'wd:given-belarusian:f'],
    family: ['wikt:Polish_surnames@3000', 'wikt:Czech_surnames@2500', 'wikt:Slovene_surnames', 'wikt:Serbo_Croatian_surnames', 'wikt:Russian_surnames'] },
  { race: 'western', strand: 'castle', title: 'Western human, Castle strand (old English and Norman)', familyWordsOk: true,
    men: ['wikt:Old_English_male_given_names', 'wikt:Old_French_male_given_names', 'wikt:Middle_English_male_given_names', 'wikt:English_male_given_names_from_Germanic_languages', 'wikt:English_male_given_names_from_Old_English', 'wd:given-oldenglish:m'],
    women: ['wikt:Old_English_female_given_names', 'wikt:Old_French_female_given_names', 'wikt:Middle_English_female_given_names', 'wikt:English_female_given_names_from_Germanic_languages', 'wikt:English_female_given_names_from_Old_English', 'wd:given-oldenglish:f'],
    family: ['wikt:English_surnames_from_Old_English', 'wikt:English_surnames_from_Middle_English', 'wikt:English_surnames_from_Old_French', 'wikt:English_surnames_from_Norman'] },
  { race: 'western', strand: 'romangreek', title: 'Western human, Roman and Greek strand', familyNoFeminine: true,
    men: ['wikt:Latin_male_given_names', 'wikt:Ancient_Greek_male_given_names', 'wd:given-latin:m', 'wd:given-ancientgreek:m'],
    women: ['wikt:Latin_female_given_names', 'wikt:Ancient_Greek_female_given_names', 'wd:given-latin:f', 'wd:given-ancientgreek:f'],
    family: ['wikt:Latin_cognomina', 'wikt:Latin_nomina_gentilia', 'wd:family-greek'] },
  { race: 'eastern', strand: 'japanese', title: 'Eastern human, Japanese strand', minLen: 2,
    men: ['wd:given-japanese:m'], women: ['wd:given-japanese:f'], family: ['wd:family-japanese'] },
  { race: 'eastern', strand: 'chinese', title: 'Eastern human, Chinese strand', minLen: 2,
    men: ['wd:given-chinese:m', 'gen:cn:m'], women: ['wd:given-chinese:f', 'gen:cn:w'], family: ['wd:family-chinese'] },
  { race: 'eastern', strand: 'korean', title: 'Eastern human, Korean strand', minLen: 2, joinHyphen: true,
    men: ['wd:given-korean:m'], women: ['wd:given-korean:f'], family: ['wd:family-korean'] },
  { race: 'southern', strand: 'persian', title: 'Southern human, Persian-style strand',
    men: ['wd:given-persian:m', 'wd:given-tajik:m', 'wd:given-kurdish:m', 'cit:iran:m'], women: ['wd:given-persian:f', 'wd:given-tajik:f', 'wd:given-kurdish:f', 'cit:iran:f'],
    family: ['wd:family-persian', 'citfam:iran'] },
  { race: 'southern', strand: 'polynesian', title: 'Southern human, Polynesian-style strand', intl: true,
    men: ['wikt:Hawaiian_male_given_names', 'wd:given-hawaiian:m', 'wd:given-maori:m', 'wd:given-samoan:m', 'wd:given-tongan:m', 'cit:samoa:m', 'cit:tonga:m', 'cit:tuvalu:m', 'cit:cookislands:m'],
    women: ['wikt:Hawaiian_female_given_names', 'wd:given-hawaiian:f', 'wd:given-maori:f', 'wd:given-samoan:f', 'wd:given-tongan:f', 'cit:samoa:f', 'cit:tonga:f', 'cit:tuvalu:f', 'cit:cookislands:f'],
    family: ['wikt:Hawaiian_surnames', 'citfam:samoa', 'citfam:tonga', 'citfam:tuvalu', 'citfam:cookislands'] },
];

// International names (Kevin in a Norwegian list, John among Samoan citizens): Wiktionary's English given names, unless the name
// also stands in an old, closed source of the strand (Old Norse, Icelandic), which proves it belongs there.
const ENGLISH_GIVEN = new Set(['English_male_given_names', 'English_female_given_names', 'English_unisex_given_names'].flatMap(s => load('wikt:' + s)).map(n => F.normalize(n).toLowerCase()));
const proof = srcs => new Set(srcs.flatMap(load).map(n => F.normalize(n).toLowerCase()));
const PROOF = {
  nordic: proof(['wikt:Old_Norse_male_given_names', 'wikt:Old_Norse_female_given_names', 'wikt:Icelandic_male_given_names', 'wikt:Icelandic_female_given_names', 'wd:given-oldnorse:m', 'wd:given-oldnorse:f', 'wd:given-icelandic:m', 'wd:given-icelandic:f']),
  slavic: proof(['wikt:Russian_male_given_names', 'wikt:Russian_female_given_names', 'wd:given-russian:m', 'wd:given-russian:f', 'wd:given-ukrainian:m', 'wd:given-ukrainian:f', 'wd:given-bulgarian:m', 'wd:given-bulgarian:f', 'wd:given-belarusian:m', 'wd:given-belarusian:f']),
  polynesian: proof(['wikt:Hawaiian_male_given_names', 'wikt:Hawaiian_female_given_names', 'wikt:Hawaiian_given_names', 'wd:given-hawaiian:m', 'wd:given-hawaiian:f', 'wd:given-maori:m', 'wd:given-maori:f', 'wd:given-samoan:m', 'wd:given-samoan:f', 'wd:given-tongan:m', 'wd:given-tongan:f']),
};
const PERSIAN_OWN = proof(['wd:given-persian:m', 'wd:given-persian:f', 'wd:given-tajik:m', 'wd:given-tajik:f', 'wd:given-kurdish:m', 'wd:given-kurdish:f']);
const NOT_PERSIAN = new Set(['turkish', 'azerbaijani', 'armenian', 'hebrew', 'arabic'].flatMap(l => [...load('wd:given-' + l + ':m'), ...load('wd:given-' + l + ':f')]).map(n => F.normalize(n).toLowerCase()).filter(n => !PERSIAN_OWN.has(n)));
// Polynesian words are open syllables from a small set of consonants (Hawaiian, Maori, Samoan, Tongan): a name built otherwise came in with a citizen list
const POLYNESIAN_SOUND = /^((ng|wh|[fghklmnprstvw])?[aeiou])+$/i;
const CASTLE_FAMILY = new Set(HUMAN[2].family.flatMap(load).map(n => F.normalize(n).toLowerCase()));

let REAL = new Set();
// ---------- the checks ----------
// Family names that are English words but read as names first (common Korean family names).
const FAMILY_WORD_OK = new Set(['Park', 'Song', 'Moon', 'Min']);
// A family name a strand owns outright (the common Korean and Chinese ones) stays there when another list also has it.
const OWNER = Object.fromEntries([['kim', 'eastern-korean-family'], ['lee', 'eastern-korean-family'], ['park', 'eastern-korean-family'], ['choi', 'eastern-korean-family'], ['jung', 'eastern-korean-family'], ['kang', 'eastern-korean-family'], ['cho', 'eastern-korean-family'], ['yoon', 'eastern-korean-family'], ['jang', 'eastern-korean-family'], ['lim', 'eastern-korean-family'], ['han', 'eastern-korean-family'], ['shin', 'eastern-korean-family'], ['seo', 'eastern-korean-family'], ['kwon', 'eastern-korean-family'], ['hwang', 'eastern-korean-family'], ['ahn', 'eastern-korean-family'], ['song', 'eastern-korean-family'], ['yoo', 'eastern-korean-family'], ['hong', 'eastern-korean-family'], ['jeon', 'eastern-korean-family'], ['ko', 'eastern-korean-family'], ['moon', 'eastern-korean-family'], ['yang', 'eastern-korean-family'], ['son', 'eastern-korean-family'], ['bae', 'eastern-korean-family'], ['baek', 'eastern-korean-family'], ['heo', 'eastern-korean-family'], ['nam', 'eastern-korean-family'], ['noh', 'eastern-korean-family'], ['ha', 'eastern-korean-family'], ['kwak', 'eastern-korean-family'], ['sung', 'eastern-korean-family'], ['cha', 'eastern-korean-family'], ['joo', 'eastern-korean-family'], ['woo', 'eastern-korean-family'], ['min', 'eastern-korean-family'], ['ryu', 'eastern-korean-family'], ['na', 'eastern-korean-family'], ['jin', 'eastern-korean-family'], ['jo', 'eastern-korean-family'], ['byun', 'eastern-korean-family'], ['gil', 'eastern-korean-family'], ['yeo', 'eastern-korean-family'], ['chae', 'eastern-korean-family'], ['won', 'eastern-korean-family'], ['pyo', 'eastern-korean-family'], ['tak', 'eastern-korean-family'], ['gong', 'eastern-korean-family'], ['im', 'eastern-korean-family'], ['ma', 'eastern-korean-family'], ['gu', 'eastern-korean-family'], ['ji', 'eastern-korean-family'], ['eom', 'eastern-korean-family'], ['ok', 'eastern-korean-family'], ['do', 'eastern-korean-family'], ['seok', 'eastern-korean-family'], ['sun', 'eastern-korean-family'], ['li', 'eastern-chinese-family'], ['wang', 'eastern-chinese-family'], ['zhang', 'eastern-chinese-family'], ['liu', 'eastern-chinese-family'], ['chen', 'eastern-chinese-family'], ['zhao', 'eastern-chinese-family'], ['huang', 'eastern-chinese-family'], ['zhou', 'eastern-chinese-family'], ['wu', 'eastern-chinese-family'], ['xu', 'eastern-chinese-family'], ['hu', 'eastern-chinese-family'], ['zhu', 'eastern-chinese-family'], ['gao', 'eastern-chinese-family'], ['lin', 'eastern-chinese-family'], ['he', 'eastern-chinese-family'], ['guo', 'eastern-chinese-family'], ['luo', 'eastern-chinese-family'], ['zheng', 'eastern-chinese-family'], ['liang', 'eastern-chinese-family'], ['xie', 'eastern-chinese-family'], ['tang', 'eastern-chinese-family'], ['feng', 'eastern-chinese-family'], ['deng', 'eastern-chinese-family'], ['cao', 'eastern-chinese-family'], ['peng', 'eastern-chinese-family'], ['zeng', 'eastern-chinese-family'], ['xiao', 'eastern-chinese-family'], ['tian', 'eastern-chinese-family'], ['dong', 'eastern-chinese-family'], ['pan', 'eastern-chinese-family'], ['yuan', 'eastern-chinese-family'], ['cai', 'eastern-chinese-family'], ['jiang', 'eastern-chinese-family'], ['yu', 'eastern-chinese-family'], ['du', 'eastern-chinese-family'], ['ye', 'eastern-chinese-family'], ['cheng', 'eastern-chinese-family'], ['wei', 'eastern-chinese-family'], ['su', 'eastern-chinese-family'], ['lu', 'eastern-chinese-family'], ['ding', 'eastern-chinese-family'], ['ren', 'eastern-chinese-family'], ['shen', 'eastern-chinese-family'], ['yao', 'eastern-chinese-family'], ['cui', 'eastern-chinese-family'], ['zhong', 'eastern-chinese-family'], ['tan', 'eastern-chinese-family'], ['fan', 'eastern-chinese-family'], ['liao', 'eastern-chinese-family'], ['shi', 'eastern-chinese-family'], ['xia', 'eastern-chinese-family'], ['qiu', 'eastern-chinese-family'], ['fu', 'eastern-chinese-family'], ['hou', 'eastern-chinese-family'], ['bai', 'eastern-chinese-family'], ['qin', 'eastern-chinese-family'], ['meng', 'eastern-chinese-family'], ['long', 'eastern-chinese-family'], ['wan', 'eastern-chinese-family'], ['duan', 'eastern-chinese-family'], ['lei', 'eastern-chinese-family'], ['qian', 'eastern-chinese-family'], ['yin', 'eastern-chinese-family'], ['yi', 'eastern-chinese-family'], ['chang', 'eastern-chinese-family'], ['kong', 'eastern-chinese-family'], ['mao', 'eastern-chinese-family'], ['hao', 'eastern-chinese-family'], ['xiong', 'eastern-chinese-family'], ['qiao', 'eastern-chinese-family'], ['wen', 'eastern-chinese-family']]);
const report = {};
function check(name, ctx) {
  // ctx: { kind: 'men'|'women'|'family', strand, h (human strand def) or fantasy race, fantasy, voice }
  const r = F.oneWord(name); if (r) return r;
  const min = ctx.kind === 'family' ? 2 : (ctx.h?.minLen ?? 3), max = ctx.kind === 'family' ? 11 : 9;
  if (name.length < min) return 'too short';
  if (name.length > max) return 'too long';
  const checks = [F.leading(name), ctx.kind !== 'family' ? F.gender(name, ctx.kind, ctx.strand) : null, F.religious(name), F.famous(name),
    ctx.kind !== 'family' ? F.modern(name, ctx.strand) : null, F.readsWrong(name, { anywhereOnly: !!ctx.h?.houses })];
  for (const c of checks) if (c) return c;
  if (!(ctx.kind === 'family' && ctx.h?.familyWordsOk) && !FAMILY_WORD_OK.has(name) && F.englishWord(name)) return 'an English word';
  if (ctx.kind === 'family' && ctx.h?.familyNoFeminine && /(a|ova|eva|ina|ska|cka|ia)$/.test(name.toLowerCase())) return "a woman's form";
  if (ctx.h?.intl && ctx.kind !== 'family' && ENGLISH_GIVEN.has(name.toLowerCase()) && !PROOF[ctx.strand]?.has(name.toLowerCase())) return 'international (an English given name)';
  if (ctx.strand === 'polynesian' && ctx.kind === 'family' && CASTLE_FAMILY.has(name.toLowerCase())) return 'international (an English given name)';
  if (ctx.strand === 'polynesian' && !POLYNESIAN_SOUND.test(name)) return 'not a Polynesian sound';
  if (ctx.strand === 'persian' && ctx.kind !== 'family' && NOT_PERSIAN.has(name.toLowerCase())) return 'a neighbouring language\'s name';
  if (ctx.strand === 'persian' && ctx.kind === 'family' && /(yan|stein|berg|son|sen|ski)$/.test(name.toLowerCase())) return 'a neighbouring language\'s name';
  if (ctx.fantasy && REAL.has(name.toLowerCase())) return 'a human name';
  if (ctx.fantasy && F.properNoun(name)) return F.properNoun(name);
  if (ctx.fantasy) { const g = F.otherGame(name); if (g) return 'another game\'s name (in Fort of Chains\' lists)'; if (ctx.voice && !ctx.seeds?.has(name) && !ctx.voice(name)) return 'off the race\'s voice'; }
  return null;
}
function note(listId, reason, name) {
  const r = (report[listId] ??= { kept: 0, raw: 0, drops: {} });
  const d = (r.drops[reason] ??= { n: 0, ex: [] }); d.n++; if (d.ex.length < 6) d.ex.push(name);
}
function runList(listId, names, ctx) {
  const seen = new Set(), kept = [];
  for (const raw of names) {
    const n = F.normalize(raw, { joinHyphen: ctx.h?.joinHyphen });
    const nn = n && n[0] ? n[0].toUpperCase() + n.slice(1) : n;
    if (seen.has(nn)) continue; seen.add(nn);
    (report[listId] ??= { kept: 0, raw: 0, drops: {} }).raw++;
    const why = check(nn, ctx);
    if (why) note(listId, why, nn); else kept.push(nn);
  }
  return kept;
}

// ---------- the letter chain for the five non-human races ----------
let seed = 418;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function chain(corpus, order) {
  const m = new Map();
  for (const w0 of corpus) { const w = '^'.repeat(order) + w0.toLowerCase() + '$';
    for (let i = order; i < w.length; i++) { const k = w.slice(i - order, i); const row = m.get(k) ?? new Map(); row.set(w[i], (row.get(w[i]) ?? 0) + 1); m.set(k, row); } }
  return () => { let k = '^'.repeat(order), out = '';
    for (let i = 0; i < 14; i++) { const row = m.get(k); if (!row) return null; let tot = 0; for (const v of row.values()) tot += v; let x = rnd() * tot, c = '$';
      for (const [ch, v] of row) { x -= v; if (x <= 0) { c = ch; break; } } if (c === '$') return out; out += c; k = (k + c).slice(-order); }
    return null; };
}
const syll = n => (n.toLowerCase().match(/[aeiouy]+/g) ?? []).length;
const VOICE = {
  wolfkin: { men: n => n.length <= 7 && syll(n) <= 2 && /[^aeiouy]$/i.test(n) && /[kgrtdbv]/i.test(n) && !/(ae|ph|th$)/i.test(n),
    women: n => n.length <= 7 && syll(n) <= 3 && /(a|e)$/i.test(n) && /[kgrtdbvl]/i.test(n) && !/(ae|ph|ia$|ie$)/i.test(n) },
  catfolk: { men: n => n.length <= 6 && syll(n) <= 3 && syll(n) >= 1 && /(o|in|sh|n)$/i.test(n) && !/[xqwz]/i.test(n),
    women: n => n.length <= 6 && syll(n) <= 3 && /(i|y|a)$/i.test(n) && !/[xqwz]/i.test(n) },
  elf: { men: n => n.length >= 5 && n.length <= 9 && syll(n) >= 2 && /(r|n|l|s|th)$/i.test(n) && !/[kzxqjwb]/i.test(n) && /(ae|el|il|ith|th|ia|io|ie|ei|y|ri|li)/i.test(n),
    women: n => n.length >= 5 && n.length <= 9 && syll(n) >= 2 && /(a|e|th|n|l|s)$/i.test(n) && !/[kzxqjb]/i.test(n) && /(ae|el|il|ith|th|ia|ie|ei|y|ri|li|wen)/i.test(n) },
  dragonkin: { men: n => n.length >= 4 && n.length <= 9 && syll(n) >= 2 && /(x|s|th|k|kh|n|r|l)$/i.test(n) && /[xzkv]/i.test(n),
    women: n => n.length >= 4 && n.length <= 8 && syll(n) >= 2 && /(a|e|ah)$/i.test(n) && /[xzkvy]|th|sh|rr/i.test(n) },
  orc: { men: n => n.length >= 3 && n.length <= 7 && syll(n) <= 2 && /[^aeiouy]$/i.test(n) && /[gkzr]/i.test(n) && !/(ph|ae|ie|ei|ll|w|y)/i.test(n),
    women: n => n.length >= 4 && n.length <= 7 && syll(n) <= 3 && /a$/i.test(n) && /[gkz]|sh|zh/i.test(n) && !/(ph|ae|ie|ei|ll|w|y)/i.test(n) },
};
const FANTASY = ['wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc'];
const TARGET = 1200;

// ---------- build ----------
// Every real name we fetched: a Fort of Chains name that a real source also holds is a real name, not another game's.
{
  const real = new Set();
  for (const f of readdirSync(RAW + 'wikt')) for (const n of JSON.parse(readFileSync(RAW + 'wikt/' + f, 'utf8'))) real.add(F.normalize(n).toLowerCase());
  for (const f of readdirSync(RAW + 'wd')) if (f !== 'deities.csv') for (const r of parseCsv(readFileSync(RAW + 'wd/' + f, 'utf8'))) real.add(F.normalize(r[0], { joinHyphen: true }).toLowerCase());
  F.setReal(real);
  REAL = real;
}
const lists = {}; // id -> { race, strand, kind, title, names }
for (const h of HUMAN) for (const kind of ['men', 'women', 'family']) {
  const id = `${h.race}-${h.strand}-${kind}`;
  const src = h[kind].flatMap(load);
  lists[id] = { race: h.race, strand: h.strand, kind, title: h.title, sources: h[kind], names: runList(id, src, { kind, strand: h.strand, h }) };
}
for (const race of FANTASY) for (const kind of ['men', 'women']) {
  const id = `${race}-${kind}`;
  const seeds = SEEDS[race][kind];
  const train = (TRAIN[race][kind] ?? []).flatMap(load).map(n => F.normalize(n)).filter(n => /^[A-Z][a-z]+$/.test(n) && VOICE[race][kind](n));
  const corpus = [...Array(4).fill(seeds).flat(), ...train];
  const gen = chain(corpus, train.length > 150 ? 3 : 2);
  const cands = [...seeds];
  const seen = new Set(cands.map(s => s.toLowerCase()));
  for (let i = 0; i < 400000 && cands.length < TARGET * 3; i++) { const g = gen(); if (!g || g.length < 3 || seen.has(g)) continue; seen.add(g); cands.push(g[0].toUpperCase() + g.slice(1)); }
  let names = runList(id, cands, { kind, strand: race, fantasy: true, voice: VOICE[race][kind], seeds: new Set(seeds) });
  // seeds first, then the chain's names; cap the list
  names = names.slice(0, TARGET);
  lists[id] = { race, strand: race, kind, title: race, sources: ['our drafts (seeds.mjs)', 'letter chain trained on them' + (train.length ? ` and ${train.length} real names of a matching sound (${TRAIN[race][kind].join(', ')})` : '')], names, seeds: seeds.length, train: train.length };
}

// ---------- one strand per name: a given name in two strands is dropped from both (human over non-human) ----------
function crossDedupe(kinds) {
  const where = new Map();
  for (const [id, l] of Object.entries(lists)) if (kinds.includes(l.kind)) for (const n of l.names) { const k = n.toLowerCase(); (where.get(k) ?? where.set(k, []).get(k)).push(id); }
  for (const [k, ids] of where) {
    if (ids.length < 2) continue;
    const human = ids.filter(id => !FANTASY.includes(lists[id].race)), fant = ids.filter(id => FANTASY.includes(lists[id].race));
    const sameStrandGenders = new Set(ids.map(id => lists[id].strand)).size === 1; // men and women of one strand
    let drop;
    if (OWNER[k] && ids.includes(OWNER[k])) drop = ids.filter(id => id !== OWNER[k]).map(id => [id, 'in two strands']);
    else if (sameStrandGenders) drop = ids.map(id => [id, 'both genders']);
    else if (human.length && fant.length) drop = [...fant.map(id => [id, 'a human name']), ...(human.length > 1 ? human.map(id => [id, 'in two strands']) : [])];
    else drop = ids.map(id => [id, 'in two strands']);
    for (const [id, why] of drop) { const l = lists[id]; const i = l.names.findIndex(n => n.toLowerCase() === k); if (i >= 0) { note(id, why, l.names[i]); l.names.splice(i, 1); } }
  }
}
crossDedupe(['men', 'women']);
crossDedupe(['family']);

// ---------- compound family names ----------
const allNames = new Set(Object.values(lists).flatMap(l => l.names.map(n => n.toLowerCase())));
const consRun = (s, end) => { const w = s.toLowerCase().replace(/([aeiou])w/g, '$1'); const m = end ? w.match(/[^aeiouy]*$/)[0] : w.match(/^[^aeiouy]*/)[0]; return m.replace(/th|ch|sh|ph|ck|ng|gh|wh/g, 'X').length; };
const compoundInfo = {};
for (const [race, t] of Object.entries(COMPOUNDS)) {
  const id = `${race}-family`, out = [], banned = new Set(t.banned.map(b => b.toLowerCase()));
  report[id] = { kept: 0, raw: 0, drops: {} };
  for (const p of t.prefix) for (const s of t.suffix) {
    const n = p + s, l = n.toLowerCase(); report[id].raw++;
    let why = null;
    if (banned.has(l)) why = 'banned pair';
    else if (p.slice(-1).toLowerCase() === s[0]) why = 'doubled letter at the join';
    else if (/[aeiouy]$/i.test(p) && /^[aeiou]/.test(s)) why = 'vowels run together';
    else if (consRun(p, true) + consRun(s, false) >= 5) why = 'consonant pile at the join';
    else if (p.toLowerCase().includes(s) || s.includes(p.toLowerCase())) why = 'says it twice';
    else if (n.length > 12) why = 'too long';
    else if (F.isEnglishWord(l)) why = 'an English word';
    else if (F.readsWrong(n) || F.famous(n) || F.properNoun(n)) why = F.readsWrong(n) ?? F.famous(n) ?? F.properNoun(n);
    else if (allNames.has(l)) why = 'another list has it';
    if (why) note(id, why, n); else out.push(n);
  }
  lists[id] = { race, strand: race, kind: 'family', title: race, sources: ['compounds.mjs: ' + t.prefix.length + ' prefixes x ' + t.suffix.length + ' suffixes'], names: out };
  compoundInfo[race] = { prefix: t.prefix, suffix: t.suffix, banned: t.banned, bannedWhy: t.bannedWhy, means: t.means, pairs: t.prefix.length * t.suffix.length, kept: out.length };
}
lists['catfolk-family'] = { race: 'catfolk', strand: 'catfolk', kind: 'family', title: 'catfolk', sources: ['compounds.mjs: CATFOLK_HOUSES, one word each'],
  names: runList('catfolk-family', CATFOLK_HOUSES, { kind: 'family', strand: 'catfolk', h: { familyWordsOk: true, houses: true } }) };
// a compound or a house never equals a family name of another list
crossDedupe(['family']);

// ---------- write ----------
let total = 0;
const rows = [];
for (const [id, l] of Object.entries(lists)) {
  l.names.sort((a, b) => a.localeCompare(b));
  writeFileSync(OUT + id + '.json', JSON.stringify(l.names) + '\n');
  report[id].kept = l.names.length; total += l.names.length;
  rows.push({ id, race: l.race, strand: l.strand, kind: l.kind, n: l.names.length, raw: report[id].raw, sources: l.sources });
}
writeFileSync(OUT + 'compound-tables.json', JSON.stringify(compoundInfo, null, 1) + '\n');
writeFileSync(OUT + 'drops.json', JSON.stringify(report, null, 1) + '\n');
// drops by reason, every list
const reasons = {};
for (const r of Object.values(report)) for (const [k, v] of Object.entries(r.drops)) reasons[k] = (reasons[k] ?? 0) + v.n;
console.log('\nKEPT per list (raw candidates -> kept)');
for (const r of rows) console.log(`${r.id.padEnd(30)} ${String(r.raw).padStart(6)} -> ${String(r.n).padStart(6)}`);
console.log('\nDROPS by reason, all lists');
for (const [k, v] of Object.entries(reasons).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(7), k);
console.log('\nDROPS by list and reason (with examples)');
for (const [id, r] of Object.entries(report)) { console.log(id); for (const [k, v] of Object.entries(r.drops).sort((a, b) => b[1].n - a[1].n)) console.log('   ', String(v.n).padStart(6), k.padEnd(38), v.ex.join(', ')); }
console.log('\nTOTAL names kept', total, '| religious list', F.religiousSize(), '| FoC blocklist', F.focSize());
writeFileSync(OUT + 'summary.json', JSON.stringify({ total, rows, reasons }, null, 1) + '\n');
