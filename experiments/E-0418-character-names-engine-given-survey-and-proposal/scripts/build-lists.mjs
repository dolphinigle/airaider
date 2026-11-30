// Build the name lists (round 2 of E-0418) from the fetched sources in raw/ into lists/*.json, printing every drop by reason.
// usage: node scripts/fetch-wikidata.mjs; node scripts/wikt.mjs raw/wikt <categories...>; node scripts/build-lists.mjs
// Deterministic: a fixed seed for the letter chain. Light: a few seconds on one core.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import * as F from './filters.mjs';
import { SEEDS, TRAIN, OWN } from './seeds.mjs';
const consRun = (s, end) => { const w = s.toLowerCase().replace(/([aeiou])w/g, '$1'); const m = end ? w.match(/[^aeiouy]*$/)[0] : w.match(/^[^aeiouy]*/)[0]; return m.replace(/th|ch|sh|ph|ck|ng|gh|wh/g, 'X').length; };
import { COMPOUNDS, CATFOLK_HOUSES, ELF_GIVEN } from './compounds.mjs';
import { parseSets, generator } from './tcod-namegen.mjs';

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
// a citizen list keeps a name borne by at least this many people (one bearer is often a foreigner or a typo)
const CIT_MIN = { iran: 2 };
const SOURCE_NOTE = {};
function load(src) {
  // wikt:<stem> | wd:given-<lang>:m|f | wd:family-<lang> | cit:<country>:m|f | citfam:<country>
  const [spec, capN] = src.split('@');
  if (capN) { const out = [...load(spec)]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out.slice(0, +capN); }
  const [kind, a, b, minOver] = src.split(':'); // round 5: cit:<country>:<m|f>:<n>, a candidate source's own minimum of bearers
  if (kind === 'wikt') { const f = RAW + 'wikt/' + a + '.json'; return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : (console.warn('missing', f), []); }
  if (kind === 'wd') {
    const f = RAW + 'wd/' + a + '.csv'; if (!existsSync(f)) return (console.warn('missing', f), []);
    const rows = parseCsv(readFileSync(f, 'utf8'));
    if (!b) return rows.map(r => r[0]);
    return rows.filter(r => r[1]?.endsWith(b === 'm' ? MALE : FEMALE)).map(r => r[0]);
  }
  if (kind === 'cit') { const f = RAW + 'wd/citizens-given-' + a + '.csv'; if (!existsSync(f)) return (console.warn('missing', f), []); const rows = parseCsv(readFileSync(f, 'utf8')); const min = minOver ? +minOver : CIT_MIN[a]; return rows.filter(r => r[1]?.endsWith(b === 'm' ? MAN : WOMAN) && (!min || +r[2] >= min)).map(r => r[0]); }
  if (kind === 'citfam') { const f = RAW + 'wd/citizens-family-' + a + '.csv'; if (!existsSync(f)) return (console.warn('missing', f), []); return parseCsv(readFileSync(f, 'utf8')).map(r => r[0]); }
  // round 4: people of old states (hist: the first word of the person's label) and medieval people (med: their given-name items)
  if (kind === 'hist') { const f = RAW + 'wd/hist-' + a + '.csv'; if (!existsSync(f)) return (console.warn('missing', f), []); return parseCsv(readFileSync(f, 'utf8')).filter(r => !b || r[1]?.endsWith(b === 'm' ? MAN : WOMAN)).map(r => r[0].split(/[ ,(]/)[0]); }
  if (kind === 'med') { const f = RAW + 'wd/med-' + a + '.csv'; if (!existsSync(f)) return (console.warn('missing', f), []); return parseCsv(readFileSync(f, 'utf8')).filter(r => r[1]?.endsWith(b === 'm' ? MAN : WOMAN)).map(r => r[0]); }
  // round 4: Roman women carried the feminine form of the family's nomen (Julius: Julia) and often of a cognomen (Priscus: Prisca)
  // (a cognomen is often a nickname for the body, Dentatus "toothed", Cornutus "horned": only its women's diminutive and
  // adjective forms are taken, Paulina, Marcella, Aemiliana)
  if (kind === 'fem') return load('wikt:' + a).map(n => F.normalize(n)).filter(n => /^[A-Z][a-z]+(ius|us)$/.test(n)).map(n => n.replace(/(ius|us)$/, m => (m === 'ius' ? 'ia' : 'a')))
    .filter(n => a !== 'Latin_cognomina' || /(ina|illa|ella|iana)$/.test(n));
  if (kind === 'gen') return GENERATED[a + ':' + b] ?? [];
  if (kind === 'ext') { const f = RAW + 'ext/' + a + '.json'; return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : (console.warn('missing', f), []); }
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
// Round 4 (D-1103 point 747, "1000 names per game ... per race"): more free sources for the Southern strands (Wikidata, CC0;
// Wiktionary category titles), fetched by scripts/fetch-r4.mjs and scripts/wikt.mjs.
const wk = (langs, g) => langs.map(l => `wikt:${l}_${g === 'm' ? 'male' : 'female'}_given_names`);
const WIKT_R4 = {
  persian: { m: wk(['Tajik', 'Pashto', 'Northern_Kurdish', 'Central_Kurdish', 'Old_Persian', 'Middle_Persian', 'Parthian', 'Bactrian', 'Avestan', 'Persian'], 'm'), f: wk(['Tajik', 'Pashto', 'Northern_Kurdish', 'Central_Kurdish', 'Old_Persian', 'Avestan', 'Persian'], 'f') },
  polynesian: { m: wk(['Samoan', 'Tongan', 'Rarotongan', 'Tokelauan'], 'm'), f: wk(['Samoan', 'Rarotongan'], 'f') },
  island: { m: wk(['Indonesian', 'Javanese', 'Malay', 'Tagalog', 'Cebuano'], 'm'), f: wk(['Indonesian', 'Javanese', 'Malay', 'Tagalog', 'Cebuano'], 'f') },
};
const PERSIAN_R4 = g =>[...['pashto', 'dari', 'ossetian', 'middlepersian', 'oldpersian', 'parthian', 'sogdian', 'avestan'].map(l => `wd:given-${l}:${g}`),
  `cit:afghanistan:${g}`, `cit:tajikistan:${g}`, `cit:ethpersian:${g}`, `hist:persia:${g}`, ...WIKT_R4.persian[g]];
const POLY_R4 = g => [...['tahitian', 'niuean', 'tokelauan', 'tuvaluan', 'marquesan'].map(l => `wd:given-${l}:${g}`),
  `cit:frenchpolynesia:${g}`, `cit:niue:${g}`, `cit:tokelau:${g}`, `cit:ethpolynesian:${g}`, `hist:polynesia:${g}`, ...WIKT_R4.polynesian[g]];
const ISLAND_SRC = g => [...['indonesian', 'javanese', 'sundanese', 'balinese', 'malay', 'tagalog', 'filipino', 'cebuano', 'ilocano', 'tobabatak', 'minangkabau'].map(l => `wd:given-${l}:${g}`),
  `cit:indonesia:${g}`, `cit:philippines:${g}`, `cit:ethisland:${g}`, ...WIKT_R4.island[g]];
const HUMAN = [
  { race: 'northern', strand: 'nordic', title: 'Northern human, Nordic strand', intl: true, oldSources: ['wikt:Old_Norse_male_given_names', 'wikt:Old_Norse_female_given_names', 'wd:given-oldnorse:m', 'wd:given-oldnorse:f'],
    men: ['wikt:Norwegian_male_given_names', 'wikt:Swedish_male_given_names', 'wikt:Danish_male_given_names', 'wikt:Icelandic_male_given_names', 'wd:given-icelandic:m', 'wd:given-norwegian:m', 'wd:given-swedish:m', 'wd:given-danish:m', 'wd:given-faroese:m'],
    women: ['wikt:Norwegian_female_given_names', 'wikt:Swedish_female_given_names', 'wikt:Danish_female_given_names', 'wikt:Icelandic_female_given_names', 'wd:given-icelandic:f', 'wd:given-norwegian:f', 'wd:given-swedish:f', 'wd:given-danish:f', 'wd:given-faroese:f'],
    family: ['wikt:Norwegian_surnames', 'wikt:Swedish_surnames', 'wikt:Danish_surnames', 'wd:family-norwegian', 'wd:family-swedish', 'wd:family-danish'] },
  { race: 'northern', strand: 'slavic', title: 'Northern human, Slavic strand', intl: true, familyNoFeminine: true, minSources: 2,
    men: ['wikt:Polish_male_given_names', 'wikt:Czech_male_given_names', 'wikt:Slovak_male_given_names', 'wikt:Slovene_male_given_names', 'wikt:Serbo_Croatian_male_given_names', 'wikt:Russian_male_given_names', 'wd:given-russian:m', 'wd:given-ukrainian:m', 'wd:given-bulgarian:m', 'wd:given-belarusian:m', 'wd:given-polish:m', 'wd:given-czech:m', 'wd:given-slovak:m', 'wd:given-slovene:m', 'wd:given-serbian:m', 'wd:given-croatian:m', 'wd:given-serbocroatian:m', 'wd:given-macedonian:m'],
    women: ['wikt:Polish_female_given_names', 'wikt:Czech_female_given_names', 'wikt:Slovak_female_given_names', 'wikt:Slovene_female_given_names', 'wikt:Serbo_Croatian_female_given_names', 'wikt:Russian_female_given_names', 'wd:given-russian:f', 'wd:given-ukrainian:f', 'wd:given-bulgarian:f', 'wd:given-belarusian:f', 'wd:given-polish:f', 'wd:given-czech:f', 'wd:given-slovak:f', 'wd:given-slovene:f', 'wd:given-serbian:f', 'wd:given-croatian:f', 'wd:given-serbocroatian:f', 'wd:given-macedonian:f'],
    family: ['wikt:Polish_surnames@3000', 'wikt:Czech_surnames@2500', 'wikt:Slovene_surnames', 'wikt:Serbo_Croatian_surnames', 'wikt:Russian_surnames'] },
  { race: 'western', strand: 'castle', title: 'Western human, Castle strand (old English and Norman)', familyWordsOk: true,
    men: ['wikt:Old_English_male_given_names', 'wikt:Old_French_male_given_names', 'wikt:Middle_English_male_given_names', 'wikt:English_male_given_names_from_Germanic_languages', 'wikt:English_male_given_names_from_Old_English', 'wd:given-oldenglish:m'],
    // round 4: and the given names of medieval women of England, France and their neighbours (born before 1450; Wikidata)
    women: ['wikt:Old_English_female_given_names', 'wikt:Old_French_female_given_names', 'wikt:Middle_English_female_given_names', 'wikt:English_female_given_names_from_Germanic_languages', 'wikt:English_female_given_names_from_Old_English', 'wd:given-oldenglish:f', 'wd:given-oldfrench:f', 'wd:given-anglonorman:f', 'wd:given-middleenglish:f', 'med:castle:f'],
    family: ['wikt:English_surnames_from_Old_English', 'wikt:English_surnames_from_Middle_English', 'wikt:English_surnames_from_Old_French', 'wikt:English_surnames_from_Norman'] },
  { race: 'western', strand: 'romangreek', title: 'Western human, Roman and Greek strand', familyNoFeminine: true,
    men: ['wikt:Latin_male_given_names', 'wikt:Ancient_Greek_male_given_names', 'wd:given-latin:m', 'wd:given-ancientgreek:m'],
    // round 4: the feminine of the Roman family names (Julius: Julia), as Roman women were named, and the women of Rome and Greece
    women: ['wikt:Latin_female_given_names', 'wikt:Ancient_Greek_female_given_names', 'wd:given-latin:f', 'wd:given-ancientgreek:f', 'fem:Latin_nomina_gentilia', 'fem:Latin_cognomina', 'hist:rome:f', 'hist:greece:f'],
    family: ['wikt:Latin_cognomina', 'wikt:Latin_nomina_gentilia', 'wd:family-greek'] },
  { race: 'eastern', strand: 'japanese', title: 'Eastern human, Japanese strand', minLen: 2,
    men: ['wd:given-japanese:m', 'ext:sterpe-male'], women: ['wd:given-japanese:f', 'ext:sterpe-female'], family: ['wd:family-japanese', 'ext:sterpe-surnames'] },
  { race: 'eastern', strand: 'chinese', title: 'Eastern human, Chinese strand', minLen: 2,
    men: ['wd:given-chinese:m', 'gen:cn:m'], women: ['wd:given-chinese:f', 'gen:cn:w'], family: ['wd:family-chinese'] },
  { race: 'eastern', strand: 'korean', title: 'Eastern human, Korean strand', minLen: 2, joinHyphen: true,
    men: ['wd:given-korean:m'], women: ['wd:given-korean:f'], family: ['wd:family-korean'] },
  { race: 'southern', strand: 'persian', title: 'Southern human, Persian-style strand',
    // round 4: the other Iranian languages, old and new (Pashto, Dari, Ossetian, Middle Persian, Parthian, Sogdian, Avestan), the
    // citizens of Afghanistan and Tajikistan, and the people of the old Iranian states (Achaemenid, Parthian, Sasanian and after)
    // round 5 (point 762): every given name an Iranian citizen bears is a candidate (one bearer is enough); "common" (the proof that lets a
    // name past the foreign-name checks) stays two bearers or more (PERSIAN_R3)
    men: ['wd:given-persian:m', 'wd:given-tajik:m', 'wd:given-kurdish:m', 'cit:iran:m:1', ...PERSIAN_R4('m')], women: ['wd:given-persian:f', 'wd:given-tajik:f', 'wd:given-kurdish:f', 'cit:iran:f:1', ...PERSIAN_R4('f')],
    family: ['wd:family-persian', 'citfam:iran'] },
  { race: 'southern', strand: 'polynesian', title: 'Southern human, Polynesian-style strand', intl: true,
    men: ['wikt:Hawaiian_male_given_names', 'wd:given-hawaiian:m', 'wd:given-maori:m', 'wd:given-samoan:m', 'wd:given-tongan:m', 'cit:samoa:m', 'cit:tonga:m', 'cit:tuvalu:m', 'cit:cookislands:m', ...POLY_R4('m')],
    women: ['wikt:Hawaiian_female_given_names', 'wd:given-hawaiian:f', 'wd:given-maori:f', 'wd:given-samoan:f', 'wd:given-tongan:f', 'cit:samoa:f', 'cit:tonga:f', 'cit:tuvalu:f', 'cit:cookislands:f', ...POLY_R4('f')],
    family: ['wikt:Hawaiian_surnames', 'citfam:samoa', 'citfam:tonga', 'citfam:tuvalu', 'citfam:cookislands'] },
  // round 4 (D-1103 point 748): the third Southern strand, the tropical islands of Southeast Asia (Indonesian peoples, Malay,
  // Filipino native forms). Arabic, Islamic, Christian and Sanskrit-god names out, Dutch, English, Spanish and Portuguese forms out.
  { race: 'southern', strand: 'island', title: 'Southern human, Island-style strand', intl: true,
    men: ISLAND_SRC('m'), women: ISLAND_SRC('f'), family: ['wikt:Indonesian_surnames', 'wikt:Tagalog_surnames', 'wikt:Cebuano_surnames', 'wikt:Ilocano_surnames', 'wd:family-indonesian', 'wd:family-tobabatak', 'wd:family-tagalog', 'wd:family-filipino', 'citfam:indonesia', 'citfam:philippines', 'citfam:ethisland'] },
];

// International names (Kevin in a Norwegian list, John among Samoan citizens): Wiktionary's English given names, unless the name
// also stands in an old, closed source of the strand (Old Norse, Icelandic), which proves it belongs there.
const ENGLISH_GIVEN = new Set(['English_male_given_names', 'English_female_given_names', 'English_unisex_given_names'].flatMap(s => load('wikt:' + s)).map(n => F.normalize(n).toLowerCase()));
const proof = srcs => new Set(srcs.flatMap(load).map(n => F.normalize(n).toLowerCase()));
const PROOF = {
  // round 3: only Old Norse proves a name Nordic (modern Icelandic lists carry Brianna and Georgina)
  nordic: proof(['wikt:Old_Norse_male_given_names', 'wikt:Old_Norse_female_given_names', 'wd:given-oldnorse:m', 'wd:given-oldnorse:f']),
  slavic: proof(['wikt:Russian_male_given_names', 'wikt:Russian_female_given_names', 'wd:given-russian:m', 'wd:given-russian:f', 'wd:given-ukrainian:m', 'wd:given-ukrainian:f', 'wd:given-bulgarian:m', 'wd:given-bulgarian:f', 'wd:given-belarusian:m', 'wd:given-belarusian:f']),
  polynesian: proof(['wikt:Hawaiian_male_given_names', 'wikt:Hawaiian_female_given_names', 'wikt:Hawaiian_given_names', 'wd:given-hawaiian:m', 'wd:given-hawaiian:f', 'wd:given-maori:m', 'wd:given-maori:f', 'wd:given-samoan:m', 'wd:given-samoan:f', 'wd:given-tongan:m', 'wd:given-tongan:f']),
};
const PERSIAN_OWN = proof(['wd:given-persian:m', 'wd:given-persian:f', 'wd:given-tajik:m', 'wd:given-tajik:f', 'wd:given-kurdish:m', 'wd:given-kurdish:f']);
// Round 4: the Island-style strand keeps names of the islands' own make. Out: European given names (Spanish, Portuguese, Dutch,
// French, German, Italian, English), Arabic, Hebrew and Turkish ones, and the words the islands' languages took from Spanish,
// Dutch, English and Arabic (Wiktionary's "borrowed from" categories); Dutch-era and Arabic spellings (oe, dj, tj, kh, sy, f, v,
// z, q); Hindu and old Philippine gods and the epic heroes of wayang (Wisnu, Dewi, Arjuna, Bathala), and famous people.
const lower = srcs => new Set(srcs.flatMap(load).map(n => F.normalize(n).toLowerCase()));
const ISLAND_FOREIGN = new Set([...lower(['spanish', 'portuguese', 'dutch', 'french', 'german', 'italian', 'arabic', 'hebrew', 'turkish', 'persian'].flatMap(l => ['wd:given-' + l + ':m', 'wd:given-' + l + ':f'])),
  ...lower(['Tagalog_terms_borrowed_from_Spanish', 'Cebuano_terms_borrowed_from_Spanish', 'Indonesian_terms_borrowed_from_Arabic', 'Indonesian_terms_borrowed_from_Dutch', 'Malay_terms_borrowed_from_Arabic', 'Tagalog_terms_borrowed_from_English', 'Indonesian_terms_borrowed_from_English',
    'Tagalog_terms_derived_from_Spanish', 'Cebuano_terms_derived_from_Spanish', 'Tagalog_terms_derived_from_English', 'Cebuano_terms_derived_from_English', 'Indonesian_terms_derived_from_Arabic', 'Indonesian_terms_derived_from_Dutch', 'Indonesian_terms_derived_from_Hebrew', 'Indonesian_terms_derived_from_Portuguese', 'Indonesian_terms_derived_from_Latin', 'Indonesian_terms_derived_from_Ancient_Greek', 'Malay_terms_derived_from_Arabic', 'Javanese_terms_derived_from_Arabic', 'Tagalog_terms_derived_from_Hebrew', 'Cebuano_terms_derived_from_Hebrew', 'Tagalog_terms_derived_from_Hokkien', 'Tagalog_diminutives_of_male_given_names', 'Tagalog_diminutives_of_female_given_names', 'Tagalog_male_given_names_from_Spanish'].map(c => 'wikt:' + c)),
  ...ENGLISH_GIVEN]);
// a surname Wiktionary files as Tagalog, Cebuano, Ilocano or Indonesian too stays (Filipino families abroad put Dimaano among the English surnames)
const ISLAND_OWN_FAMILY = lower(['wikt:Tagalog_surnames', 'wikt:Cebuano_surnames', 'wikt:Ilocano_surnames', 'wikt:Indonesian_surnames']);
const ISLAND_FAMILY_FOREIGN = new Set([...lower(['wd:family-portuguese', 'wd:family-dutch', 'wd:family-chinese', 'wd:family-japanese', 'wd:family-korean', 'wikt:English_surnames_from_Old_English', 'wikt:English_surnames_from_Middle_English', 'wikt:English_surnames_from_Old_French',
  ...['German', 'Dutch', 'Italian', 'Spanish', 'Portuguese', 'French'].map(l => 'wikt:' + l + '_surnames')]), ...[...lower(['wikt:English_surnames'])].filter(n => !ISLAND_OWN_FAMILY.has(n)), ...ISLAND_FOREIGN]);
const ISLAND_ARABIC = /^(abd|abu|nur|siti|muh|moh|ahm|hasan|hasb|hus[ae]|husn|ism|yus|yun|zul|zai|zak|syam|syar|syah|rahm|rahim|ridw|rizk|fath|faiz|fauz|hidayat|hamd|hamz|mahm|mukh|must|umar|usm|ilham|ikhw|ikhl|lutf|maul|imam|iman|amin|aziz|khair|khoir|taufi|tauf|ali$|isa$|musa$|nabi|rasy|rosy|dzul|sholih|soleh|saleh|salim|salman|sulaim|sulai|sule|ibrah|ishak|yahy|yaq|yak[uo]b|ismai)/;
const ISLAND_SOUND_BAD = /[qxzfv]|th|ph|sch|oe|dj|tj|sj|ch|kh|sy|dz|([^aeioung])\1|ou|ae|ee|oo|eau|ll|gh|ck|ue|w[^aeiouy]/;
// Filipino given names on Wikidata and Wiktionary are mostly Spanish and English names and their pet forms (Caloy, Berting,
// Bongbong). A Filipino native name is a word of the language (Bayani "hero", Dalisay "pure", Liwayway "dawn"): a name found only
// in the Filipino sources stays when it is a Tagalog or Cebuano noun or adjective of native make.
// (common nouns only: Wiktionary files proper nouns, given names among them, as nouns too, so a capitalised title is not a word)
const PH_WORDS = new Set(['wikt:Tagalog_nouns', 'wikt:Tagalog_adjectives', 'wikt:Cebuano_nouns', 'wikt:Cebuano_adjectives'].flatMap(load).filter(w => /^[a-z]/.test(w)).map(w => F.normalize(w).toLowerCase()).filter(w => !ISLAND_FOREIGN.has(w)));
const ISLAND_INDO = lower([...['indonesian', 'javanese', 'sundanese', 'balinese', 'malay', 'tobabatak', 'minangkabau'].flatMap(l => ['wd:given-' + l + ':m', 'wd:given-' + l + ':f']),
  'cit:indonesia:m', 'cit:indonesia:f', ...['Indonesian', 'Javanese', 'Malay'].flatMap(l => ['wikt:' + l + '_male_given_names', 'wikt:' + l + '_female_given_names'])]);
const ISLAND_CUT = new Set(('Wisnu Wishnu Syiwa Siwa Shiwa Brahma Kresna Krisna Rama Sinta Sita Laksmi Lakshmi Saraswati Durga Ganesha Ganesa Indra Surya Bayu Baruna Kama Ratih Dewi Dewa Dewata Sri Batara Bathara Hyang ' +
  'Arjuna Bima Yudistira Nakula Sadewa Gatotkaca Hanoman Anoman Rahwana Sugriwa Abimanyu Srikandi Drupadi Kunti Pandu Karna Wibisana Semar Petruk Gareng Bagong Buddha Budha Bathala Diwata Mayari Tala Apolaki Amihan Lakapati Kabunian Sidapa Anitun ' +
  // read in full (round 4): Arabic names in Indonesian spelling, Western, Indian, Chinese and Japanese names, titles (Raden, Sutan)
  'Abyad Adli Adlim Aiman Akli Akmal Aladin Alaudin Alayman Alwi Amhar Amri Arbi Bahrun Basir Basri Danial Danil Darusman Gamal Haikal Humam Idham Ihsandi Imadiyat Irham Iwadh Jalil Juhri Mahidin Masbar Muslih Nasrul Ramadhani Rayhan Rehan Ridho Rohman Rohmat Rusdi Sabil Sahid Saidi Samsul Shahidan Shohibul Subhan Wildan Gibran Lailatul Rahel ' +
  'Ramses Hiren Manoj Narinder Inoki Shuiling Wenjiao Aston Belmondo Bennedict Benyamin Breagit Cornel Edmon Kenedy Maykel Monty Nickson Piter Reymond Reinard Roney Ronne Rony Stenny Steny Winson Ditmar Helwin Adhwin Andrik Andris Aldy Ardy Dhany Dandi Dendi Dendy Dedy Deni Dodi Dody Hary Hery Hendri Heri Riky Robi Bobi Boby Tomy Rendy Randhy Resky Riski Shandi Wandry Yoggi Josiahno Johanes Justian Markis Marlis Ignas Gedeon Gertrudes Semuel Yonatan Timoti Ramondo Renaldi Ernestan Armindo Elmir Agusti Pangeran Sutan Radin Ekop Kenas Tendris Serian Iko Oni Pemi Peni Pote Kimo Cali Hildi Wimar Yantoni Toran Tonin Shesar Medyan Reony Alis ' +
  'Adeleide Aghisna Aghnia Agnia Ainunnisa Aliya Almaira Alysa Amalina Amalya Annete Aries Arpi Auberta Aubry Aurel Aurum Aysha Berniece Boni Carma Cintya Cisca Clairine Conni Conny Cyntia Dionny Diandra Enny Eny Erine Esteria Gishela Glori Gracia Greysia Haura Heidy Ibu Inayah Indy Innes Inri Isaura Isra Joice Joity Julienna Kaisa Lidya Liske Lyanny Maisarah Maisha Maudy Melani Melicia Merisa Nadin Nadirah Nadya Natashia Nawal Nisak Pascalina Pere Priska Priskila Ribka Ridha Saadah Salwa Shakila Shani Sherie Sherina Shelandry Sinna Siska Taty Trisa Tryola Uswatun Winny Yohana Raden Puti Mahadewi Mutiah Hanadiya Laili Marshela Meilysa Sendy Shendy Liliyana Rieke Anike Ance Pungky Megi Tiene Ermelina Ermina Krishinda Nory Lenni Tarigan ' +
  // family names read in full: famous Filipino and Indonesian politicians, places, Spanish words and hybrids, Arabic names, titles
  'Kempter Snyder Inocentes Escaler Escala Lamberte Ualerio Anticristo Pendejito Gibraltar Dartagnan Scorpio Congo Sumatra Leyte Duterte Magsaysay Mabini Enrile Binay Honasan Aglipay Catedral Colegio Combate Cometa Comendador Tribunalo Cristal Teuku Abubakar Alatas Albar Alkadrie Shahab Usmani Mubarok Mubarokah Nurhidayah Nurul Husein Husni Taher Taisir Natsir Sungkar Umamah Ulinnuha Mahmudin Muhajib Laspobres Macapobre Sandiego Sendaydiego Segismundo Solidum Tenidor Rocamora Palmieri Cortesi Cestaro Durante Generalao Montealto Monterola Montinola Maristela Bordado Alterado Almendrala Cartagenas Corominas Escoda Ohtani Shujiwo Uysiuseng Uytengsu Cebeci Edelenyi Landau Mustaine Weigel Resink Bowie Rigby Kinard Hadler Rayner Jenner Beane Carloman Kwanrico Poligrates Proklanomi Rimarcdi Swastedian ' +
  'Sunday Amboy Prabowo Yudhoyono Yesus Kristus Sukarno Suharto Megawati Habibie Jokowi Kartini Diponegoro Pattimura Rizal Lapulapu Hayam Wuruk Gajah Mada Tuhan Allah').split(' ').map(s => s.toLowerCase()));
// the round-3 sources (Iranian citizens; Persian, Tajik and Kurdish given names): a name there is not cut as European (Arian, Armin)
const PERSIAN_R3 = proof(['wd:given-persian:m', 'wd:given-persian:f', 'wd:given-tajik:m', 'wd:given-tajik:f', 'wd:given-kurdish:m', 'wd:given-kurdish:f', 'cit:iran:m', 'cit:iran:f']);
const NOT_PERSIAN_R4 = new Set(['spanish', 'portuguese', 'french', 'german', 'italian', 'dutch', 'russian', 'ukrainian', 'sanskrit'].flatMap(l => [...load('wd:given-' + l + ':m'), ...load('wd:given-' + l + ':f')]).map(n => F.normalize(n).toLowerCase()).filter(n => !PERSIAN_OWN.has(n)));
// Round 5 (D-1103 point 762): common Arabic-origin names in that list, of Persian spelling and no religious cue, stay
// round 5: the names one Iranian citizen bears, and every other Persian-strand source's names, by gender
const IRAN_ONE = { men: proof(['cit:iran:m:1']), women: proof(['cit:iran:f:1']) };
const PERSIAN_ELSE = { men: proof(['wd:given-persian:m', 'wd:given-tajik:m', 'wd:given-kurdish:m', ...PERSIAN_R4('m')]), women: proof(['wd:given-persian:f', 'wd:given-tajik:f', 'wd:given-kurdish:f', ...PERSIAN_R4('f')]) };
const PERSIAN_R4_COMMON = new Set('jamil najib zaman zarif ajmal akhtar azmat shakir zamir fawad hashmat laila farzana shamim zakia fawzia'.split(' '));
// Round 4, read in full: Arabic-make, Indian, Turkic and other names the new citizen lists brought that the rules above miss
const PERSIAN_CUT_R4 = new Set(('Euryphon Giorgi Hamazasp Mushegh Hormuz Nila Alogyne Rhodogune Stateira Golinduch Humaira Ifra Andia Diang Murrod Ibn Fakhr Muizz Muayyad Hanzale Ghofrane Fethi Deniz Cao Ferdowsi Rudaki Kisai Istakhri Narshakhi Kartir Babai Aphrahat Joiakim Arukku Berkicho Bisutun Reber Nasten Arbario Abaye Abu Adi Ardi Atate Azin Baban Bernas Dachi Donnes Petenes Rav Raham Ghadam ' +
  'Nosir Sulaimon Usmon Avner Bager Badin Marat Witalij Zallascht Sehla Aamir Aiyub Ajmal Akhtar Anando Ajik Asror Ato Avdar Avrangzeb Awtar Azmat Bagolado Baseer Bazodeo Bedirxan Cano Catullo Choasrao Daoud Davlat Dovud Ehmed Elyas Emran Evde Fawad Fazal Ghadir Gulbiddin Hashmat Hazrat Horun Hossain Husein Iles Ijaz Jamil Javed Jusuf Kabir Kamaljon Lezgin Mansoor Maseh Masood Mati Merxas Mirwais Najib Naveen Nazar Nour Nur Orlagno Pir Piroso Rahmat Razi Roni Saad Saiid Sayed Shahjahan Shakir Shamil Shekib Sidq Sino Sivan Skender Sohib Soleh Soro Suhail Talab Temur Wais Xeter Yanvar Zaid Zaman Zamir Zarif Zol ' +
  'Alie Aliya Alka Amena Asifa Farzana Fauzia Fawzia Hasiba Hila Horia Laila Laili Layla Leena Leeza Lidaa Madina Marzia Mastoora Muazzam Naeema Natalia Nouria Oisha Omina Rahela Razia Sabine Saeeda Safia Safiya Sahira Seema Shamim Shamsia Shila Shukria Soleha Somaya Somiya Sooraya Suraie Suraya Susana Zakia Fotima Sonita Sitara Tomiris').split(' ').map(s => s.toLowerCase()));
const NOT_PERSIAN = new Set(['turkish', 'azerbaijani', 'armenian', 'hebrew', 'arabic'].flatMap(l => [...load('wd:given-' + l + ':m'), ...load('wd:given-' + l + ':f')]).map(n => F.normalize(n).toLowerCase()).filter(n => !PERSIAN_OWN.has(n)));
// Round 5 (D-1103 point 762, the designer: "for southern names, yes let common names"): a common Persian given name of Arabic origin
// (Kamal, Farid, Jamal) stays when it carries no religious cue. "Common" is a name Iranian, Persian, Tajik or Kurdish sources hold
// (PERSIAN_R3: Wikidata's Persian, Tajik and Kurdish given names and names borne by at least two citizens of Iran), so a name Iranians
// share with Turkish or Azeri lists (Kamran, Mina, Nahid) stays too. Armenian and Hebrew names stay out (a neighbouring people; the
// Hebrew ones are biblical), and so do Tajik spellings of Arabic names.
const NOT_PERSIAN_OTHER = new Set(['armenian', 'hebrew'].flatMap(l => [...load('wd:given-' + l + ':m'), ...load('wd:given-' + l + ':f')]).map(n => F.normalize(n).toLowerCase()));
const commonArabic = l => NOT_PERSIAN.has(l) && !NOT_PERSIAN_OTHER.has(l) && PERSIAN_R3.has(l);
// Polynesian words are open syllables from a small set of consonants (Hawaiian, Maori, Samoan, Tongan): a name built otherwise came in with a citizen list
const POLYNESIAN_SOUND = /^((ng|wh|[fghklmnprstvw])?[aeiou])+$/i;
// the common Japanese surnames (sterpe's list): a given name equal to one reads as a surname (Takahashi)
const JP_FAMILY = new Set(load('ext:sterpe-surnames').map(n => F.normalize(n).toLowerCase()));
const CASTLE_FAMILY = new Set(HUMAN[2].family.flatMap(load).map(n => F.normalize(n).toLowerCase()));
// Round 3 (read in full, 2026-11-30): the Persian-style strand keeps names of Persian make. Out: names of Arabic make that the
// sources list as Persian (most carry a religious sense in Iran: Gholamali, Hojjat, Tahereh), names of neighbouring peoples
// (Armenian, Kurdish, Uzbek, Tajik forms, Ossetian, Assyrian) and Western names.
// Round 5 (D-1103 point 762): round 3's cut split in two. Devotional names (the Prophet's family and companions and their titles, the
// Imams, God's names and "servant of" forms, the months, saints and prophets) are a religious cue; names of other peoples (Armenian,
// Assyrian, Ossetian, Kurmanji, Tajik and Uzbek forms, Western names) stay out as not of Persian make. The common secular names of
// Arabic origin round 3 cut as a flavour call (Kamal, Jamal, Karim, Majid, Masoud, Leila, Elham) are no longer here.
const PERSIAN_DEVOTIONAL = new Set(('Abazar Abolfazl Abul Ahad Akbar Asadollah Ataollah Bagher Danial Dovudshoh Emomali Esmaeil Fazlollah Firdaws Ghasem Gholam Gholamali Hoji Hojiumar Hojjat Jawad Kurbonali Mikdad Muharram Nasrollah Rajab Rouben Safdar Sajad Sattar Seyed Sobhan Syed Tohid Yaghoub Heydar Erfan Amin Hamid Hadi Mohsen Mahmoud Asghar Rahim Rahman Sadegh Mojtaba Morteza Reza Hassan Hossein Ali Mehdi Javad Jafar Abbas Kazem Taghi Naghi Ebrahim Esmail Yousef Davoud Soleiman Younes Yaser Yasser Mahdi Hamed Seyyed Mostafa Mohammad Ahmad ' +
  'Asieh Elaheh Esmat Hadis Hadiseh Hamideh Hannaneh Hoda Homeyra Kobra Marzieh Marziyeh Massumeh Mohadeseh Nafiseh Raheleh Sedigheh Tahereh Zulekha Somayyeh Zahra Fatemeh Maryam Masoumeh Zeinab Sakineh Roghayeh Khadijeh Robabeh Soghra Ozra Sara Fereshteh Razieh Zeynab Safia Safiya Madina Marzia Razia').split(' '));
// devotional stems in any spelling the lists carry (Mohammadreza, Aliasghar, Fatemeh-zahra joined, Zeinabeh)
const PERSIAN_DEVOTIONAL_STEM = /^(hamad|hamd|daud|davud|daniy|danyal|edris|idris|eshagh|ishaq|benyam|yonat|najaf|moharr?am|muharr?am|rasou?l|sayy?id|hashe?i?m|bat[ou]+l|mou?lou?d|narj[ei]s|motahar|zehra|maede|amene|amine|rabab|halim|zakiy|m[ae]y[st]h?am|huse?yin|abe?di?n|abidin|ammar|moham|muham|mahmo|mahmu|ahmad|ahmed|hamid|hamed|mortez|mortaz|mostaf|mustaf|mojtab|reza|kaz[ei]m|sadegh|sadiq|bagher|baqer|javad|jawad|taghi|taqi|naghi|naqi|mahdi|mehdi|heyd[ae]r|haid[ae]r|abbas|ja[a']?far|hossein|hosein|husse?in|has+an|yas+[ei]r|hojjat|zahra|fatem|fatim|zeyn?ab|zeinab|zainab|masum|masoum|maryam|marzi|razie|sedigh|tahere|kobra|kubra|roghay|ruqay|sakine|khadij|ommol|asieh|somay|hadis|mohad|zulekh|zoleikh|robab|soghra|ozra|elahe|fereshte|sobhan|tohid|towhid|ghasem|qasem|qasim|abol|abul|ebrahim|esma[e]?il|yous[e]?f|davo[u]?d|soleim|younes)/;
const PERSIAN_CUT = new Set(('Alexandre Andre George Aramayis Arsen Sarkis Vartan Ninef Zaurbek Azat Karo Kusin Xelil Xero Bawer Sherko Gadobek Mehmon Shirinsho Bekhzod Rovshan Alisher Khurshed ' +
  'Belcim Camelia Clara Delal Dilan Dilara Gulgun Iran Lila Lobar Romina Rosita Ruken Saodat Sonia Yasmine Gulandom Gulshan Nargis Shamsi Ferielle Marjane Bobak Natasha Asmin Georgy Mohpaykar Sussan').split(' '));
// Round 3: Polynesian forms of English and Bible names (Kimokeo for Timothy, Keoni for John, Sione for John, Malia for Mary).
// Wiktionary's "from English" categories catch some; the rest were read in full and listed here.
const POLY_BORROWED = new Set(['Hawaiian_male_given_names_from_English', 'Hawaiian_female_given_names_from_English', 'Hawaiian_terms_borrowed_from_English'].flatMap(c => load('wikt:' + c)).map(n => F.normalize(n).toLowerCase()));
for (const n of ('Aikake Akamu Akoni Alapaki Aleki Aleni Alipate Amato Apisai Aukake Emanuele Emosi Enele Eroni Etimoni Feleti Felo Filipe Haloti Hanale Hemani Henele Iakopo Inoke Iosua Kamaki Kelekolio Keneti Keoki Keoni Kepano Kilipaki Kimo Kimokeo Kisi Kolio Kolone Lakalo Lemi Likeke Loisio Lopati Lopeti Lui Lutelu Makaio Malaki Maleko Mati Melani Mikaele Moke Monise Oliwele Otinielu Palakiko Palani Pasi Pati Pauli Paulo Pekelo Peneki Peni Petio Pilipo Pio Sanele Savelio Semese Semisi Sene Seve Sione Sitaleki Soane Sonatane Sosefo Tapeni Tioti Tomasi Tomu Viliami Viliamu Wiremu Lomalito Paini Imo Telupe Leneuoti ' +
  'Akela Akeneki Anakalia Anela Apikaila Asenate Ekekela Ekela Elikapeka Elisapeta Emalia Emele Halaki Haliaka Helene Heseti Iune Kakalina Kalalaina Kalena Kalolaina Kapeka Kapika Keaka Keleka Kelekia Kelupaina Kepola Kikilia Kilikina Kipola Koleka Kolokea Kukana Kulia Lahela Lepeka Loika Luika Lukia Lulia Luukia Makaleka Makalika Malaea Maleka Malia Malie Mele Meleana Meleane Melia Mikala Mileka Miliama Milika Nese Oliwa Pelekila Savelina Sarona Talita Wikolia Roselani Matire Hiria Niria Piri Kila Kilia Luka Kaila Alana Akela ' +
  'Amone Amosa Eliu Falani Falaniko Fenika Filise Fosita Hekekia Heleta Ielemia Ieremia Iona Ionatana Iosefa Kaleopa Kelemene Lafaele Leupena Matusi Meli Metia Misa Neemia Okesene Onesemo Panapa Pera Pereira Perese Petaia Ponifasio Salesa Semaia Setefano Simi Sio Sila Soloseni Tanielu Telefoni Timani Timo Ulisese Funafuti Alesana Luani Sieni Lale Lewi Vito ' +
  // round 4, read in full: Maori and Samoan forms of English and Bible names (Henare Henry, Rawiri David, Huhana Susanna), titles
  'Haare Henare Hoani Rawiri Tamati Tipene Wetini Hepi Pero Teo Renato Salesi Igelese Rewi Ariki Amiria Anahera Arihia Atareta Erana Erihapeti Hariata Huhana Ioana Ioritana Keriata Merata Mereana Merekotia Miriana Raelene Rawinia Ropine Sofie Temepara Tulia Vania Salata Narita Nive').split(' ')) POLY_BORROWED.add(n.toLowerCase());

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
  if (ctx.strand === 'polynesian' && POLY_BORROWED.has(name.toLowerCase())) return 'a Polynesian form of an English or Bible name';
  if (ctx.strand === 'persian' && PERSIAN_CUT.has(name)) return 'not of Persian make';
  // round 5 (D-1103 point 762): the devotional names, in any form, are a religious cue (given names; family names have their own rule)
  if (ctx.strand === 'persian' && ctx.kind !== 'family' && (PERSIAN_DEVOTIONAL.has(name) || PERSIAN_DEVOTIONAL_STEM.test(name.toLowerCase()))) return 'religious cue';
  if (ctx.strand === 'persian' && /(ollah|allah|olah|ali$)|^(gholam|abol|abul|abd|seyy?ed|syed|hojj?|haj)/i.test(name)) return 'not of Persian make';
  { const b = F.brand(name); if (b) return b; }
  if (ctx.h?.minSources && ctx.kind !== 'family' && !ctx.old?.has(name.toLowerCase()) && ctx.support(name.toLowerCase()) < ctx.h.minSources) return 'in one source only';
  if (ctx.strand === 'persian' && ctx.kind !== 'family' && NOT_PERSIAN.has(name.toLowerCase()) && !commonArabic(name.toLowerCase())) return 'a neighbouring language\'s name';
  // round 4 (the Afghan and Tajik citizen lists): European and Russian given names; Arabic names in Tajik spelling (o for a:
  // Ibrohim, Muso, Qosim); any name with q (the Arabic qaf: Qari, Ishoq, Luqmon); and a hand list read in full
  if (ctx.strand === 'persian' && ctx.kind !== 'family') {
    const l = name.toLowerCase();
    if (!PERSIAN_R3.has(l) && (NOT_PERSIAN_R4.has(l) || ENGLISH_GIVEN.has(l))) return 'a neighbouring language\'s name';
    // round 5: a name only one Iranian citizen bears is kept when another source holds it too (an Iranian, Afghan, Tajik or old Persian
    // source, or the Arabic names: its origin); alone, it is mostly a foreigner's (Hakob, Vasile, Cuyler)
    if (!PERSIAN_R3.has(l) && IRAN_ONE[ctx.kind]?.has(l) && !PERSIAN_ELSE[ctx.kind]?.has(l) && !NOT_PERSIAN.has(l)) return 'in one source only';
    // the old Iranian kings and nobles as Greek and Latin writers spelled them (Hystaspes, Mardonius, Artaxias) read Greek, as
    // round 3 found in the Roman and Greek strand: the native forms stay (Ardashir, Hormizd, Narseh)
    if (!PERSIAN_R3.has(l) && /(us|es|as|os|is)$/.test(l)) return 'a Greek or Latin rendering';
    const ar = l.replace(/o/g, 'a'), Ar = ar[0].toUpperCase() + ar.slice(1);
    if ((!commonArabic(l) && (NOT_PERSIAN.has(ar) || NOT_PERSIAN.has(ar.replace(/u/g, 'ou')))) || (ar !== l && (PERSIAN_CUT.has(Ar) || PERSIAN_DEVOTIONAL.has(Ar))) || /q/.test(l) || PERSIAN_CUT_R4.has(l)) return 'not of Persian make';
  }
  if (ctx.strand === 'persian' && ctx.kind === 'family' && /(yan|stein|berg|son|sen|ski)$/.test(name.toLowerCase())) return 'a neighbouring language\'s name';
  // round 3: an Iranian family name has an Iranian ending (-i, -ian, -zadeh, -pour, -nejad, -far, -nia, -rad...); the rest of the
  // citizen lists are given names, foreign names and noise (Bizzle, Dall, Menashe)
  if (ctx.strand === 'persian' && ctx.kind === 'family' && !/(i|ian|zadeh|zade|pour|poor|pur|nejad|nezhad|far|nia|kia|rad|doust|dust|khah|vand|lou|loo|abadi|ani|ari|tash|bakhsh|gar|ban|dar|zand|vandi|yar|mand|kar|zad|nezhad|ghi)$/.test(name.toLowerCase())) return 'not of Persian make';
  if (ctx.strand === 'slavic' && ctx.kind === 'family' && /^(nguyen|tran|huynh|pham|phan|hoang|truong|ngo|vu|vo|dang|bui|do|ho|duong|ly|le|dinh|lam|luong|mai|trinh|ta|cao|kieu|chau)$/.test(name.toLowerCase())) return 'a neighbouring language\'s name';
  if (ctx.strand === 'japanese' && ctx.kind !== 'family' && JP_FAMILY.has(name.toLowerCase())) return 'reads as a family name';
  // round 3: Old Norse has no c (outside ck), q, w or z; Nordic given names spelled with them are loans (Carolin, Accacia)
  if (ctx.strand === 'nordic' && ctx.kind !== 'family' && /c(?!k)|[qwz]|uu|nda$/i.test(name)) return 'a loan spelling';
  // round 3: medieval Latin forms of Germanic names (Humbertus, Rodericus) read as neither Roman nor Greek
  if (ctx.strand === 'romangreek' && ctx.kind !== 'family' && /((bert|ald|ric|mund|ulf|ward|hard|frid|helm|bald|wald|ger|laus|win|wig|gar|mar)(us|a)|elmus)$/.test(name.toLowerCase())) return 'a loan spelling';
  // round 3: Iranian family names built on a religious name or title (Nabipour, Hosseini, Ghaemi)
  if (ctx.strand === 'persian' && ctx.kind === 'family' && /(ansar|qoray|ghoray|qurai|nabi|hossein|hosein|hosain|hasan|hassan|mousav|musav|alavi|razav|kazem|sadegh|taghav|naghav|mahdav|imam|emam|hajj?i|molla|sheikh|seyy?ed|sayy?ed|ghaem|younes|yunes|ebrahim|ibrahim|esmail|ismail|yaghoub|yousef|yusef|davood|davoud|soleim|mohamm|ahmad|mahmoud|akbar|abbas|jafar|zahra|fatem|zeinab|abd|abol|rasul|rasool|bagher|baqer|reza|^ali|eslam|islam|ghods|qods|mehdi|mahdi|morteza|mostafa|mojtaba|javad|taher|tahir)/.test(name.toLowerCase())) return 'religious cue';
  // round 4, the medieval women read in full: men's names a few women bore (Julian, Philippe), Iberian, Italian and German forms
  if (ctx.strand === 'castle' && ctx.kind === 'women' && /^(Julian|Philippe|Nicola|Annabella|Louise|Beatriu|Beatriz|Filipa|Jolanda|Oliviera|Lioba|Walburga|Mathe)$/.test(name)) return 'not of the strand';
  // round 4: the Island-style strand (D-1103 point 748)
  if (ctx.strand === 'island') {
    const l = name.toLowerCase();
    if (ISLAND_CUT.has(l)) return 'not of island make';
    // Filipino pet forms said twice (Bongbong, Jenjen) read as baby talk; the -lyn and Mari- blends are modern (Analyn, Maricel)
    if (ctx.kind !== 'family' && /^(.{2,4})\1$/.test(l)) return 'a pet form said twice';
    if (ctx.kind !== 'family' && /(lyn|lynn|leigh)$|^mari[^a]/.test(l)) return 'modern';
    if (ctx.kind !== 'family' && !ISLAND_INDO.has(l) && !PH_WORDS.has(l)) return 'a Spanish or English form (Filipino)';
    // Latin church forms (Agustinus, Dominikus), Spanish endings (Adelito, Gaudencio, Basilia), and one-beat names (Chinese: Hok, Liem)
    if (ctx.kind !== 'family' && (/us$/.test(l) || /(ito|ita|iano|iana|encio|encia|ardo|aldo|undo|erto|ado|ada|oso|osa|cio|lio|nio|rio|tio|dio|ilia|idia|elia|esia|onia|stia)$/.test(l) || syll(name) < 2)) return 'a foreign form';
    if (ctx.kind !== 'family' && ISLAND_FOREIGN.has(l)) return 'a foreign name (European, Arabic or Hebrew)';
    if (ctx.kind !== 'family' && ISLAND_ARABIC.test(l)) return 'not of island make';
    if (ISLAND_SOUND_BAD.test(l)) return 'not an island sound';
    if (ctx.kind === 'family' && (ISLAND_FAMILY_FOREIGN.has(l) || syll(name) < 2)) return 'not of island make';
    // Spanish word endings in Filipino family names (Abadia, Jaboneta, Campomanes): the Spanish-era catalogue names, not native ones
    if (ctx.kind === 'family' && /(ia|eta|ete|era|ero|ado|ada|ales|anes|ente|enta|ion|cia|cio|oza|osa|oso|ida|ido|illa|illo|ez|ces|ses)$/.test(l)) return 'a Spanish form';
    // English and Dutch surname shapes the lists above miss (Roberts, Carlson): a consonant before the final s, -son
    if (ctx.kind === 'family' && /([^aeiou]s|son)$/.test(l)) return 'not of island make';
  }
  if (ctx.fantasy && REAL.has(name.toLowerCase()) && !ctx.own?.has(name.toLowerCase())) return 'a human name';
  if (ctx.fantasy && F.properNoun(name)) return F.properNoun(name);
  // round 5 (D-1103 point 763, the designer: "dont do that checking. even if it hits its fine"): no other-games blocklist
  if (ctx.fantasy && ctx.voice && !ctx.seeds?.has(name) && !ctx.voice(name)) return 'off the race\'s voice';
  return null;
}
function note(listId, reason, name) {
  const r = (report[listId] ??= { kept: 0, raw: 0, drops: {} });
  const d = (r.drops[reason] ??= { n: 0, ex: [] }); d.n++; if (d.ex.length < 6) d.ex.push(name);
}
function runList(listId, names, ctx) {
  const seen = new Set(), kept = [];
  // round 5: a source label holding spelling variants ("Bijan / Bizhan / Bejan") gives each variant as a candidate
  for (const raw of names.flatMap(x => String(x).split(/\s+\/\s+/))) {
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
  // round 4: z allowed (the drafts use it: Zazi, Mazzi, Luzo)
  catfolk: { men: n => n.length <= 6 && syll(n) <= 3 && syll(n) >= 1 && /(o|in|sh|n)$/i.test(n) && !/[xqw]/i.test(n),
    women: n => n.length <= 6 && syll(n) <= 3 && /(i|y|a)$/i.test(n) && !/[xqw]/i.test(n) },
  elf: { men: n => n.length >= 5 && n.length <= 9 && syll(n) >= 2 && /(r|n|l|s|th)$/i.test(n) && !/[kzxqjwb]/i.test(n) && /(ae|el|il|ith|th|ia|io|ie|ei|y|ri|li)/i.test(n),
    women: n => n.length >= 5 && n.length <= 9 && syll(n) >= 2 && /(a|e|th|n|l|s)$/i.test(n) && !/[kzxqjb]/i.test(n) && /(ae|el|il|ith|th|ia|ie|ei|y|ri|li|wen)/i.test(n) },
  dragonkin: { men: n => n.length >= 4 && n.length <= 9 && syll(n) >= 2 && /(x|s|th|k|kh|n|r|l)$/i.test(n) && /[xzkv]/i.test(n),
    // round 4: -is and -ix too (lua-namegen's dragon women: Malaxis, Nadralix); they read as women's endings (Iris, Beatrix)
    women: n => n.length >= 4 && n.length <= 9 && syll(n) >= 2 && /(a|e|ah|is|ix)$/i.test(n) && /[xzkvy]|th|sh|rr/i.test(n) },
  // round 4 (D-1103 point 748): harsher, guttural: at most one front vowel (e, i), the rest a, o, u
  orc: { men: n => n.length >= 3 && n.length <= 7 && syll(n) <= 2 && /[^aeiouy]$/i.test(n) && /[gkzr]/i.test(n) && !/(ph|ae|ie|ei|ll|w|y)/i.test(n) && (n.match(/[ei]/gi) ?? []).length <= 1,
    women: n => n.length >= 4 && n.length <= 8 && syll(n) <= 3 && /a$/i.test(n) && /[gkz]|sh|zh/i.test(n) && !/(ph|ae|ie|ei|ll|w|y)/i.test(n) && (n.match(/[ei]/gi) ?? []).length <= 1 },
};
const FANTASY = ['wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc'];
// the longest training name per race: as long as the race's own names may be (the voice rules above)
const TRAIN_MAX = { wolfkin: 7, catfolk: 6, elf: 9, dragonkin: 9, orc: 7 };
// a draft split after its first beat: the first vowel run and the consonants after it, leaving one consonant to the next beat
function splitFirst(w) {
  const m = w.toLowerCase().match(/^([^aeiouy]*[aeiouy]+)([^aeiouy]*)([aeiouy].*)$/); if (!m) return null;
  const [, a, cons, rest] = m; const keep = cons.length > 1 ? cons.slice(0, -1) : '';
  return [a + keep, cons.slice(keep.length) + rest];
}
function seedHalves(seeds) {
  const parts = seeds.map(splitFirst).filter(Boolean), heads = [...new Set(parts.map(p => p[0]))], tails = [...new Set(parts.map(p => p[1]))];
  const out = [];
  for (const h of heads) for (const t of tails) { const n = h + t; out.push(n[0].toUpperCase() + n.slice(1)); }
  return out;
}
// Round 3: quality over size. A long game meets some 15 to 25 people of a race and gender, so 500 names outlast it many times;
// the kept ones are the candidates closest to the drafts' sound (a letter-triple model of the drafts scores each), not the first
// ones the chain wrote.
// Round 4 (D-1103 point 747, "we want like 1000 names per game"): the cap rises to 1,150 per race and gender, so about 1,000 or
// more remain after the one-list-per-name rule.
const TARGET = 1150;
// Round 4 (D-1103 point 750): Fort of Chains' way for dragonkin and orcs: lua-namegen's syllable grammars (MIT, Lucas Siqueira),
// every join made once, filtered, kept in the race's voice. Only part grammars: lua-namegen's whole-name orc lists ("orc male",
// "orc female", "orc surname") are Elder Scrolls Orsimer names and are never read; nor any set whose comment cites
// fantasynamegenerators.com. An optional part ($NNx) is joined when NN >= 50, left out below (names stay short).
const LUA = {
  dragonkin: { men: ['dragon male'], women: ['dragon female'] },
  orc: { men: ['orc male 2', 'ogre male', 'goblin male', 'hobgoblin male'], women: ['orc female 2', 'ogre female', 'goblin female', 'hobgoblin female'] },
};
// joins where a part is a plain English word read as English (Dogbag, Gutrot), or a part reads crude (nig, kak)
const LUA_BAD_PART = /^(nig|nigg|nikk|kak|g|ga|us|un)$/;
function luaJoins(race, kind) {
  const f = RAW + 'ext/luanamegen-creatures.cfg'; if (!LUA[race]?.[kind]) return [];
  if (!existsSync(f)) { console.warn('missing', f); return []; }
  const sets = parseSets(readFileSync(f, 'utf8')), out = new Set();
  const KEY = { s: 's', m: 'm', e: 'e', P: 'P', p: 'p', v: 'v', c: 'c' };
  for (const name of LUA[race][kind]) {
    const set = sets[name];
    for (const rule0 of set.rules) {
      const rule = rule0.replace(/^%\d+/, '');
      let acc = [''];
      for (const tok of rule.matchAll(/\$(\d+)?([A-Za-z])|([^$]+)/g)) {
        if (tok[3]) { acc = acc.map(a => a + tok[3]); continue; }
        if (tok[1] && +tok[1] < 50) continue;
        const parts = (set[KEY[tok[2]] ?? tok[2]] ?? []).filter(p => !LUA_BAD_PART.test(p.toLowerCase()) && !(p.length >= 3 && F.isEnglishWord(p)));
        acc = acc.flatMap(a => parts.map(p => a + p));
      }
      // our drafts end orc women in a plain -a: the grammar's closing -ah and -gah are written -a and -ga
      for (const n0 of acc) { const n = race === 'orc' ? n0.replace(/ah$/, 'a') : n0; if (/^[A-Za-z]+$/.test(n)) out.add(n[0].toUpperCase() + n.slice(1).toLowerCase()); }
    }
  }
  return [...out];
}
// Round 3: free syllable sets that fit a voice add candidates beside the drafts' letter chain (libtcod, BSD-3-Clause, Jice).
// Each is scored and filtered exactly like a chain name. Other races have no free set that fits (lists/README.md, Round 3).
const SOURCED = {
  elf: { men: [['libtcod-jice_fantasy.cfg', 'Fantasy male']], women: [['libtcod-jice_fantasy.cfg', 'Fantasy female']] },
  // the Norse women's set (-va, -la endings: Jotbava, Hagnava) reads off the wolfkin voice and is not used
  wolfkin: { men: [['libtcod-jice_norse.cfg', 'Norse male']] },
};
function sourced(race, kind) {
  const out = [];
  for (const [file, set] of SOURCED[race]?.[kind] ?? []) {
    const f = RAW + 'ext/' + file; if (!existsSync(f)) { console.warn('missing', f); continue; }
    const g = generator(parseSets(readFileSync(f, 'utf8'))[set], rnd);
    const seen = new Set(); for (let i = 0; i < 20000 && seen.size < 3000; i++) { const n = g(); if (n && /^[A-Z][a-z]+$/.test(n)) seen.add(n); }
    out.push(...seen);
  }
  return out;
}
// The drafts' sound: a letter-triple model with light smoothing; a name's score is its mean log-probability per letter.
function soundModel(words) {
  const tri = new Map(), bi = new Map();
  for (const w0 of words) { const w = '^^' + w0.toLowerCase() + '$'; for (let i = 2; i < w.length; i++) { const k = w.slice(i - 2, i); bi.set(k, (bi.get(k) ?? 0) + 1); tri.set(k + w[i], (tri.get(k + w[i]) ?? 0) + 1); } }
  return n => { const w = '^^' + n.toLowerCase() + '$'; let s = 0; for (let i = 2; i < w.length; i++) { const k = w.slice(i - 2, i); s += Math.log(((tri.get(k + w[i]) ?? 0) + 0.05) / ((bi.get(k) ?? 0) + 0.05 * 27)); } return s / (w.length - 2); };
}
// Letter-chain slips that read clumsy: a doubled chunk (Kikiki, Hurzurz), old spellings the training pools carry (uu, Ao-),
// a vowel pair no draft uses, endings no draft has, and a run of three letters found in no draft (Albger, Onhask).
const trigrams = words => new Set(words.flatMap(w => { const x = '^' + w.toLowerCase() + '$'; return [...x].slice(2).map((_, i) => x.slice(i, i + 3)); }));
function clumsy(n, seeds, tri) {
  const l = n.toLowerCase();
  if (tri && !seeds.has(n)) { const x = '^' + l + '$'; for (let i = 0; i + 3 <= x.length; i++) if (!tri.has(x.slice(i, i + 3))) return true; }
  if (/(..+)\1/.test(l.slice(1)) && !seeds.has(n)) return true;
  if (/uu|^ao|^ou|^eu|aa|ii|yy|ww|hh|[^aeiouy]{4}/.test(l)) return true;
  const vowelPairs = new Set([...seeds].flatMap(x => x.toLowerCase().match(/[aeiouy]{2}/g) ?? []));
  for (const vp of l.match(/[aeiouy]{2}/g) ?? []) if (!vowelPairs.has(vp)) return true;
  const ends = new Set([...seeds].map(x => x.toLowerCase().slice(-2)));
  return !ends.has(l.slice(-2));
}

// ---------- build ----------
// Every real name we fetched: a Fort of Chains name that a real source also holds is a real name, not another game's.
{
  const real = new Set();
  // name categories only (round 4 also fetched word lists: Tagalog nouns, terms borrowed from Spanish)
  for (const f of readdirSync(RAW + 'wikt').filter(f => !/terms_|_nouns|_adjectives/.test(f))) for (const n of JSON.parse(readFileSync(RAW + 'wikt/' + f, 'utf8'))) real.add(F.normalize(n).toLowerCase());
  for (const f of readdirSync(RAW + 'wd')) if (f !== 'deities.csv') for (const r of parseCsv(readFileSync(RAW + 'wd/' + f, 'utf8'))) real.add(F.normalize(r[0], { joinHyphen: true }).toLowerCase());
  F.setReal(real);
  REAL = real;
}
const lists = {}; // id -> { race, strand, kind, title, names }
for (const h of HUMAN) for (const kind of ['men', 'women', 'family']) {
  const id = `${h.race}-${h.strand}-${kind}`;
  const src = h[kind].flatMap(load);
  const ctx = { kind, strand: h.strand, h };
  if (h.minSources && kind !== 'family') {
    const norm = n => F.normalize(n, { joinHyphen: h.joinHyphen }).toLowerCase();
    const per = h[kind].map(s => new Set(load(s).map(norm)));
    ctx.support = n => per.filter(p => p.has(n)).length;
    ctx.old = new Set((h.oldSources ?? []).flatMap(load).map(norm));
  }
  lists[id] = { race: h.race, strand: h.strand, kind, title: h.title, sources: h[kind], names: runList(id, src, ctx) };
}
// Round 5: the generator data the game reads (lists/generators.json) and the compound joins only a dictionary or a name list can
// reject (the game ships them as banned pairs; the join rules themselves it runs)
const GEN = {}, GEN_BANNED = {};
const KNOWN = F.knownWords();
const JOIN_RULES = new Set(['doubled letter at the join', 'consonant pile at the join', 'vowels run together', 'says it twice', 'too long']);
/** lua-namegen's sets for a race and gender, as the build joins them: each rule with its optional parts of 50% or more kept and the
 *  rest left out, each group's parts without a crude part or an English word (the game joins a rule's parts at deal time) */
function luaSets(race, kind) {
  const sets = parseSets(readFileSync(RAW + 'ext/luanamegen-creatures.cfg', 'utf8'));
  return LUA[race][kind].map(name => {
    const set = sets[name], groups = {};
    const rules = set.rules.map(r => r.replace(/^%\d+/, '').replace(/\$(\d+)([A-Za-z])/g, (_, n, g) => (+n >= 50 ? '$' + g : '')));
    for (const r of rules) for (const m of r.matchAll(/\$([A-Za-z])/g)) groups[m[1]] ??= (set[m[1]] ?? []).filter(p => !LUA_BAD_PART.test(p.toLowerCase()) && !(p.length >= 3 && F.isEnglishWord(p)));
    return { set: name, rules: [...new Set(rules)], groups, ...(race === 'orc' ? { ahToA: true } : {}) };
  });
}
for (const race of FANTASY) for (const kind of ['men', 'women']) {
  const id = `${race}-${kind}`;
  const seeds = SEEDS[race][kind];
  // Round 4: the training names are the race's real-language base (seeds.mjs TRAIN, D-1103 points 748, 750), any one no longer
  // than the race's names and of at most 3 beats, not only those already in the voice; the drafts weigh at least as much as the base.
  const train = [...new Set((TRAIN[race][kind] ?? []).flatMap(load).map(n => F.normalize(n)).filter(n => /^[A-Z][a-z]+$/.test(n) && n.length <= TRAIN_MAX[race] && syll(n) <= 3))];
  const corpus = [...Array(Math.max(4, Math.ceil(train.length / seeds.length))).fill(seeds).flat(), ...train];
  // order 3 saturates on the shortest names (catfolk, six letters): they keep order 2
  const gen = chain(corpus, train.length > 150 && TRAIN_MAX[race] > 6 ? 3 : 2);
  const seedSet = new Set(seeds);
  // Round 4: real names the race takes as they are (wolfkin: the archaic Old Norse, Gothic and Old High German names; seeds.mjs OWN)
  const own = [...new Set((OWN[race]?.[kind] ?? []).flatMap(load).map(n => F.normalize(n)).filter(n => /^[A-Z][a-z]+$/.test(n)))];
  const ownL = new Set(own.map(n => n.toLowerCase()));
  const lua = luaJoins(race, kind), luaL = new Set(lua.map(n => n.toLowerCase()));
  const fromSet = sourced(race, kind), fromSetL = new Set(fromSet.map(n => n.toLowerCase()));
  // Round 4: the drafts' own halves joined (the first beat of one draft, the rest of another: Bren|na + Dag|ny = Brenny), every
  // pair once; they pass the same checks and the same sound ranking as chain names
  const halves = seedHalves(seeds);
  const cands = [...seeds, ...own, ...lua, ...fromSet, ...halves];
  const seen = new Set(cands.map(s => s.toLowerCase()));
  for (let i = 0, chained = 0; i < 600000 && chained < TARGET * 8; i++) { const g = gen(); if (!g || g.length < 3 || seen.has(g)) continue; seen.add(g); chained++; cands.push(g[0].toUpperCase() + g.slice(1)); }
  let names = runList(id, cands, { kind, strand: race, fantasy: true, voice: VOICE[race][kind], seeds: seedSet, own: ownL });
  const score = soundModel(seeds);
  // A name from libtcod's syllable sets must sound like our drafts at least as well as half the drafts do (each draft scored by a
  // model trained on the other drafts): the set adds variety inside the voice, not a second voice.
  const loo = seeds.map((x, i) => soundModel(seeds.filter((_, j) => j !== i))(x)).sort((a, b) => a - b);
  const gate = loo[Math.floor(loo.length * 0.5)];
  names = names.filter(n => { if (!fromSetL.has(n.toLowerCase()) || seedSet.has(n) || score(n) >= gate) return true; note(id, "further from the drafts' sound (a syllable-set name)", n); return false; });
  const before = names.length;
  // clumsy letter-chain slips out (names from a real list or a syllable grammar are not chain slips)
  const tri = trigrams([...seeds, ...own, ...lua, ...train, ...fromSet.filter(n => score(n) >= gate)]);
  const isChain = n => !seedSet.has(n) && !ownL.has(n.toLowerCase()) && !luaL.has(n.toLowerCase()) && !fromSetL.has(n.toLowerCase());
  names = names.filter(n => { if (!isChain(n) || !clumsy(n, seedSet, tri)) return true; note(id, 'clumsy (a letter-chain slip)', n); return false; });
  // round 4: a made name that says a chunk twice reads clumsy (Mulkulk, Oggrogg, Sarvorvax), whatever made it
  names = names.filter(n => { if (seedSet.has(n) || ownL.has(n.toLowerCase()) || !/([^aeiouy][aeiouy][^aeiouy]|[^aeiouy]{2}).*\1/.test(n.toLowerCase())) return true; note(id, 'clumsy (a chunk said twice)', n); return false; });
  // keep: the drafts, the real names, the syllable-grammar joins, then the rest closest to the drafts' sound, up to TARGET
  const byScore = a => a.sort((x, y) => score(y) - score(x));
  // the grammar joins fill at most two places in three, so the drafts' own sound keeps a share
  const luaRanked = byScore(names.filter(n => !seedSet.has(n) && luaL.has(n.toLowerCase())));
  for (const n of luaRanked.slice(Math.round(TARGET * 2 / 3))) note(id, 'a grammar join past the two-in-three share', n);
  const order = [...names.filter(n => seedSet.has(n)), ...names.filter(n => !seedSet.has(n) && ownL.has(n.toLowerCase())),
    ...luaRanked.slice(0, Math.round(TARGET * 2 / 3)), ...byScore(names.filter(n => isChain(n) || (fromSetL.has(n.toLowerCase()) && !seedSet.has(n))))];
  const keep = new Set(order.slice(0, TARGET));
  for (const n of names) if (!keep.has(n)) note(id, 'further from the drafts\' sound (past the cap)', n);
  names = names.filter(n => keep.has(n));
  const count = set => names.filter(n => set.has(n.toLowerCase()) && !seedSet.has(n)).length;
  const nSourced = count(fromSetL), nOwn = count(ownL), nLua = count(luaL);
  // Round 4 (D-1103 point 750): about one elf name in five is a word compound (Sharpwood), from tables apart from the family parts
  let nComp = 0;
  if (ELF_GIVEN[race]?.[kind]) {
    const t = ELF_GIVEN[race][kind], banned = new Set(t.banned.map(b => b.toLowerCase())), comp = [];
    for (const p of t.prefix) for (const s of t.suffix) {
      const n = p + s, l = n.toLowerCase(); let why = null;
      if (banned.has(l)) why = 'banned pair';
      else if (p.slice(-1).toLowerCase() === s[0]) why = 'doubled letter at the join';
      else if (consRun(p, true) + consRun(s, false) >= 5) why = 'consonant pile at the join';
      else if (/[aeiouy]$/i.test(p) && /^[aeiou]/.test(s)) why = 'vowels run together';
      else if (n.length > 10) why = 'too long';
      else if (F.isEnglishWord(l)) why = 'an English word';
      else why = F.readsWrong(n) ?? F.famous(n) ?? F.properNoun(n) ?? F.gender(n, kind, race) ?? (REAL.has(l) ? 'a human name' : null);
      if (why && !JOIN_RULES.has(why) && why !== 'banned pair') (GEN_BANNED[id] ??= []).push(n);
      if (why) note(id, why, n); else comp.push(n);
    }
    for (let i = comp.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [comp[i], comp[j]] = [comp[j], comp[i]]; }
    const want = Math.round(names.length / 4);
    for (const n of comp.slice(want)) note(id, 'compound past the one-in-five share', n);
    names.push(...comp.slice(0, want)); nComp = Math.min(want, comp.length);
  }
  // Round 5 (D-1103 points 762-763, "endless variety better"): the game generates these names at deal time. What it needs: the drafts
  // and the training names (the letter chain, its order and how often the drafts repeat), the sound gate (the lowest drafts'-sound
  // score a kept chain name has), the real names taken whole, the grammar's filtered parts, the elf compound tables, and each source's
  // share of the list, so a deal mixes as the list does. lists/generators.json; v5 copies it (v5/scripts/port-names.mjs).
  {
    const chainKept = names.filter(n => isChain(n) || (fromSetL.has(n.toLowerCase()) && !seedSet.has(n)));
    const g = GEN[race] ??= {};
    g[kind] = {
      seeds, train, order: train.length > 150 && TRAIN_MAX[race] > 6 ? 3 : 2, repeat: Math.max(4, Math.ceil(train.length / seeds.length)),
      gate: chainKept.length ? Math.min(...chainKept.map(score)) : null,
      own: names.filter(n => ownL.has(n.toLowerCase()) && !seedSet.has(n)), ownShare: +(nOwn / names.length).toFixed(3),
      ...(LUA[race]?.[kind] ? { lua: luaSets(race, kind), luaShare: +(nLua / names.length).toFixed(3) } : {}),
      ...(nComp ? { compounds: { ...ELF_GIVEN[race][kind], banned: [...ELF_GIVEN[race][kind].banned, ...(GEN_BANNED[id] ?? [])] }, compShare: +(nComp / names.length).toFixed(3) } : {}),
    };
  }
  lists[id] = { race, strand: race, kind, title: race, names, seeds: seeds.length, train: train.length, sourced: nSourced, own: nOwn, lua: nLua, compounds: nComp, checked: before,
    sources: ['our drafts (seeds.mjs)',
      ...(own.length ? [`${nOwn} real names taken as they are (${OWN[race][kind].join(', ')})`] : []),
      ...(LUA[race]?.[kind] ? [`lua-namegen syllable grammars (MIT) ${LUA[race][kind].map(s => '"' + s + '"').join(', ')}, every join made once: ${nLua} kept`] : []),
      ...(SOURCED[race]?.[kind] ?? []).map(([f, set]) => `libtcod namegen set "${set}" (${f.replace('libtcod-', '')}, BSD-3-Clause): ${nSourced} kept`),
      'letter chain trained on our drafts' + (train.length ? ` and ${train.length} real names of the race's base (${TRAIN[race][kind].join(', ')})` : ''),
      ...(nComp ? [`${nComp} word compounds (compounds.mjs ELF_GIVEN: ${ELF_GIVEN[race][kind].prefix.length} x ${ELF_GIVEN[race][kind].suffix.length})`] : [])] };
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
    if (why && !JOIN_RULES.has(why) && why !== 'banned pair') (GEN_BANNED[id] ??= []).push(n);
    if (why) note(id, why, n); else out.push(n);
  }
  lists[id] = { race, strand: race, kind: 'family', title: race, sources: ['compounds.mjs: ' + t.prefix.length + ' prefixes x ' + t.suffix.length + ' suffixes'], names: out };
  compoundInfo[race] = { prefix: t.prefix, suffix: t.suffix, banned: t.banned, bannedWhy: t.bannedWhy, means: t.means, pairs: t.prefix.length * t.suffix.length, kept: out.length };
  (GEN[race] ??= {}).family = { prefix: t.prefix, suffix: t.suffix, banned: [...t.banned, ...(GEN_BANNED[id] ?? [])] };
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
GEN.catfolk.family = { list: lists['catfolk-family'].names };
// every real name (any fetched language), English word, famous, modern or religious name within some race's voice: a made name never
// is one (the build's "a human name", "an English word", "famous" and "modern" checks need data the game does not carry); the drafts
// and the real names a race takes whole are not in it
{
  const keep = new Set(FANTASY.flatMap(r => ['men', 'women'].flatMap(k => [...GEN[r][k].seeds, ...GEN[r][k].own].map(n => n.toLowerCase()))));
  const cap = w => w[0].toUpperCase() + w.slice(1);
  GEN.blocked = [...new Set([...REAL, ...KNOWN])].filter(w => /^[a-z]{3,9}$/.test(w) && !keep.has(w) && FANTASY.some(r => VOICE[r].men(cap(w)) || VOICE[r].women(cap(w)))).sort().join(' ');
}
writeFileSync(OUT + 'generators.json', JSON.stringify(GEN) + '\n');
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
