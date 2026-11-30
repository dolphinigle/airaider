// Build the name lists (round 2 of E-0418) from the fetched sources in raw/ into lists/*.json, printing every drop by reason.
// usage: node scripts/fetch-wikidata.mjs; node scripts/wikt.mjs raw/wikt <categories...>; node scripts/build-lists.mjs
// Deterministic: a fixed seed for the letter chain. Light: a few seconds on one core.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import * as F from './filters.mjs';
import { SEEDS, TRAIN } from './seeds.mjs';
import { COMPOUNDS, CATFOLK_HOUSES } from './compounds.mjs';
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
const HUMAN = [
  { race: 'northern', strand: 'nordic', title: 'Northern human, Nordic strand', intl: true, oldSources: ['wikt:Old_Norse_male_given_names', 'wikt:Old_Norse_female_given_names', 'wd:given-oldnorse:m', 'wd:given-oldnorse:f'],
    men: ['wikt:Norwegian_male_given_names', 'wikt:Swedish_male_given_names', 'wikt:Danish_male_given_names', 'wikt:Icelandic_male_given_names', 'wikt:Old_Norse_male_given_names', 'wd:given-icelandic:m', 'wd:given-oldnorse:m', 'wd:given-norwegian:m', 'wd:given-swedish:m', 'wd:given-danish:m', 'wd:given-faroese:m'],
    women: ['wikt:Norwegian_female_given_names', 'wikt:Swedish_female_given_names', 'wikt:Danish_female_given_names', 'wikt:Icelandic_female_given_names', 'wikt:Old_Norse_female_given_names', 'wd:given-icelandic:f', 'wd:given-oldnorse:f', 'wd:given-norwegian:f', 'wd:given-swedish:f', 'wd:given-danish:f', 'wd:given-faroese:f'],
    family: ['wikt:Norwegian_surnames', 'wikt:Swedish_surnames', 'wikt:Danish_surnames', 'wd:family-norwegian', 'wd:family-swedish', 'wd:family-danish'] },
  { race: 'northern', strand: 'slavic', title: 'Northern human, Slavic strand', intl: true, familyNoFeminine: true, minSources: 2,
    men: ['wikt:Polish_male_given_names', 'wikt:Czech_male_given_names', 'wikt:Slovak_male_given_names', 'wikt:Slovene_male_given_names', 'wikt:Serbo_Croatian_male_given_names', 'wikt:Russian_male_given_names', 'wd:given-russian:m', 'wd:given-ukrainian:m', 'wd:given-bulgarian:m', 'wd:given-belarusian:m', 'wd:given-polish:m', 'wd:given-czech:m', 'wd:given-slovak:m', 'wd:given-slovene:m', 'wd:given-serbian:m', 'wd:given-croatian:m', 'wd:given-serbocroatian:m', 'wd:given-macedonian:m'],
    women: ['wikt:Polish_female_given_names', 'wikt:Czech_female_given_names', 'wikt:Slovak_female_given_names', 'wikt:Slovene_female_given_names', 'wikt:Serbo_Croatian_female_given_names', 'wikt:Russian_female_given_names', 'wd:given-russian:f', 'wd:given-ukrainian:f', 'wd:given-bulgarian:f', 'wd:given-belarusian:f', 'wd:given-polish:f', 'wd:given-czech:f', 'wd:given-slovak:f', 'wd:given-slovene:f', 'wd:given-serbian:f', 'wd:given-croatian:f', 'wd:given-serbocroatian:f', 'wd:given-macedonian:f'],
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
    men: ['wd:given-japanese:m', 'ext:sterpe-male'], women: ['wd:given-japanese:f', 'ext:sterpe-female'], family: ['wd:family-japanese', 'ext:sterpe-surnames'] },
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
  // round 3: only Old Norse proves a name Nordic (modern Icelandic lists carry Brianna and Georgina)
  nordic: proof(['wikt:Old_Norse_male_given_names', 'wikt:Old_Norse_female_given_names', 'wd:given-oldnorse:m', 'wd:given-oldnorse:f']),
  slavic: proof(['wikt:Russian_male_given_names', 'wikt:Russian_female_given_names', 'wd:given-russian:m', 'wd:given-russian:f', 'wd:given-ukrainian:m', 'wd:given-ukrainian:f', 'wd:given-bulgarian:m', 'wd:given-bulgarian:f', 'wd:given-belarusian:m', 'wd:given-belarusian:f']),
  polynesian: proof(['wikt:Hawaiian_male_given_names', 'wikt:Hawaiian_female_given_names', 'wikt:Hawaiian_given_names', 'wd:given-hawaiian:m', 'wd:given-hawaiian:f', 'wd:given-maori:m', 'wd:given-maori:f', 'wd:given-samoan:m', 'wd:given-samoan:f', 'wd:given-tongan:m', 'wd:given-tongan:f']),
};
const PERSIAN_OWN = proof(['wd:given-persian:m', 'wd:given-persian:f', 'wd:given-tajik:m', 'wd:given-tajik:f', 'wd:given-kurdish:m', 'wd:given-kurdish:f']);
const NOT_PERSIAN = new Set(['turkish', 'azerbaijani', 'armenian', 'hebrew', 'arabic'].flatMap(l => [...load('wd:given-' + l + ':m'), ...load('wd:given-' + l + ':f')]).map(n => F.normalize(n).toLowerCase()).filter(n => !PERSIAN_OWN.has(n)));
// Polynesian words are open syllables from a small set of consonants (Hawaiian, Maori, Samoan, Tongan): a name built otherwise came in with a citizen list
const POLYNESIAN_SOUND = /^((ng|wh|[fghklmnprstvw])?[aeiou])+$/i;
// the common Japanese surnames (sterpe's list): a given name equal to one reads as a surname (Takahashi)
const JP_FAMILY = new Set(load('ext:sterpe-surnames').map(n => F.normalize(n).toLowerCase()));
const CASTLE_FAMILY = new Set(HUMAN[2].family.flatMap(load).map(n => F.normalize(n).toLowerCase()));
// Round 3 (read in full, 2026-11-30): the Persian-style strand keeps names of Persian make. Out: names of Arabic make that the
// sources list as Persian (most carry a religious sense in Iran: Gholamali, Hojjat, Tahereh), names of neighbouring peoples
// (Armenian, Kurdish, Uzbek, Tajik forms, Ossetian, Assyrian) and Western names.
const PERSIAN_CUT = new Set(('Abazar Abolfazl Abul Ahad Akbar Asadollah Ataollah Azhar Azim Bagher Bandar Danial Dovudshoh Emad Emomali Esmaeil Fawzi Fazlollah Firdaws Fouad Fuad Ghasem Ghazanfar Gholam Gholamali Hoji Hojiumar Hojjat Imad Jalal Jalil Jawad Kamal Kurbonali Majid Malek Mansour Mikdad Mokhtar Muharram Nasrollah Nemat Nezam Rajab Rouben Safdar Sajad Sattar Seyed Sobhan Syed Taleb Tohid Vahid Yaghoub Heydar Hessam Ehsan Erfan Heshmat Alexandre Andre George Aramayis Arsen Sarkis Vartan Ninef Zaurbek Azat Karo Kusin Xelil Xero Bawer Sherko Gadobek Mehmon Shirinsho Bekhzod Rovshan Alisher Khurshed Amin Hamid Saeed Said Hadi Mohsen Mahmoud Nasser Asghar Habib Rahim Rahman Latif Masoud Jamal Saber Sadegh Sharif Karim Mojtaba Morteza Reza Hassan Hossein Ali Mehdi Javad Jafar Abbas Kazem Taghi Naghi Ebrahim Esmail Yousef Davoud Soleiman Younes Yaser Yasser Mahdi Hamed Amir Navab Seyyed Mostafa Mohammad Ahmad ' +
  'Aida Asieh Azam Badri Belcim Camelia Clara Delal Dilan Dilara Elaheh Elham Esmat Farah Fozia Gulgun Habibeh Hadis Hadiseh Hamideh Hanieh Hannaneh Hasina Hoda Homeyra Iran Jamileh Jihan Kobra Lila Lobar Mahboubeh Malakeh Marzieh Marziyeh Massumeh Mobina Mohadeseh Monir Nadiyah Nafiseh Najmeh Noora Raheleh Reyhaneh Romina Rosita Ruken Saeideh Samaneh Saodat Sedigheh Sonia Tahereh Vahideh Yasmine Zohreh Zulekha Gulandom Gulshan Nargis Shamsi Nayereh Soha Somayyeh Ferielle Marjane Bobak Natasha Asmin Zafar Georgy Milad Mohpaykar Sussan Kiana Janan Soheila Nasim Sadaf Zahra Fatemeh Maryam Leila Masoumeh Zeinab Sakineh Roghayeh Khadijeh Robabeh Soghra Ozra Ashraf Sara Fereshteh Malihe Maliheh Akram Effat Ensieh Atefeh Razieh Zeynab').split(' '));
// Round 3: Polynesian forms of English and Bible names (Kimokeo for Timothy, Keoni for John, Sione for John, Malia for Mary).
// Wiktionary's "from English" categories catch some; the rest were read in full and listed here.
const POLY_BORROWED = new Set(['Hawaiian_male_given_names_from_English', 'Hawaiian_female_given_names_from_English', 'Hawaiian_terms_borrowed_from_English'].flatMap(c => load('wikt:' + c)).map(n => F.normalize(n).toLowerCase()));
for (const n of ('Aikake Akamu Akoni Alapaki Aleki Aleni Alipate Amato Apisai Aukake Emanuele Emosi Enele Eroni Etimoni Feleti Felo Filipe Haloti Hanale Hemani Henele Iakopo Inoke Iosua Kamaki Kelekolio Keneti Keoki Keoni Kepano Kilipaki Kimo Kimokeo Kisi Kolio Kolone Lakalo Lemi Likeke Loisio Lopati Lopeti Lui Lutelu Makaio Malaki Maleko Mati Melani Mikaele Moke Monise Oliwele Otinielu Palakiko Palani Pasi Pati Pauli Paulo Pekelo Peneki Peni Petio Pilipo Pio Sanele Savelio Semese Semisi Sene Seve Sione Sitaleki Soane Sonatane Sosefo Tapeni Tioti Tomasi Tomu Viliami Viliamu Wiremu Lomalito Paini Imo Telupe Leneuoti ' +
  'Akela Akeneki Anakalia Anela Apikaila Asenate Ekekela Ekela Elikapeka Elisapeta Emalia Emele Halaki Haliaka Helene Heseti Iune Kakalina Kalalaina Kalena Kalolaina Kapeka Kapika Keaka Keleka Kelekia Kelupaina Kepola Kikilia Kilikina Kipola Koleka Kolokea Kukana Kulia Lahela Lepeka Loika Luika Lukia Lulia Luukia Makaleka Makalika Malaea Maleka Malia Malie Mele Meleana Meleane Melia Mikala Mileka Miliama Milika Nese Oliwa Pelekila Savelina Sarona Talita Wikolia Roselani Matire Hiria Niria Piri Kila Kilia Luka Kaila Alana Akela ' +
  'Amone Amosa Eliu Falani Falaniko Fenika Filise Fosita Hekekia Heleta Ielemia Ieremia Iona Ionatana Iosefa Kaleopa Kelemene Lafaele Leupena Matusi Meli Metia Misa Neemia Okesene Onesemo Panapa Pera Pereira Perese Petaia Ponifasio Salesa Semaia Setefano Simi Sio Sila Soloseni Tanielu Telefoni Timani Timo Ulisese Funafuti Alesana Luani Sieni Lale Lewi Vito').split(' ')) POLY_BORROWED.add(n.toLowerCase());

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
  if (ctx.strand === 'persian' && /(ollah|allah|olah|ali$)|^(gholam|abol|abul|abd|seyy?ed|syed|hojj?|haj)/i.test(name)) return 'not of Persian make';
  { const b = F.brand(name); if (b) return b; }
  if (ctx.h?.minSources && ctx.kind !== 'family' && !ctx.old?.has(name.toLowerCase()) && ctx.support(name.toLowerCase()) < ctx.h.minSources) return 'in one source only';
  if (ctx.strand === 'persian' && ctx.kind !== 'family' && NOT_PERSIAN.has(name.toLowerCase())) return 'a neighbouring language\'s name';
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
// Round 3: quality over size. A long game meets some 15 to 25 people of a race and gender, so 500 names outlast it many times;
// the kept ones are the candidates closest to the drafts' sound (a letter-triple model of the drafts scores each), not the first
// ones the chain wrote.
const TARGET = 500;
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
  for (const f of readdirSync(RAW + 'wikt')) for (const n of JSON.parse(readFileSync(RAW + 'wikt/' + f, 'utf8'))) real.add(F.normalize(n).toLowerCase());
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
for (const race of FANTASY) for (const kind of ['men', 'women']) {
  const id = `${race}-${kind}`;
  const seeds = SEEDS[race][kind];
  const train = (TRAIN[race][kind] ?? []).flatMap(load).map(n => F.normalize(n)).filter(n => /^[A-Z][a-z]+$/.test(n) && VOICE[race][kind](n));
  const corpus = [...Array(4).fill(seeds).flat(), ...train];
  const gen = chain(corpus, train.length > 150 ? 3 : 2);
  const seedSet = new Set(seeds);
  const fromSet = sourced(race, kind), fromSetL = new Set(fromSet.map(n => n.toLowerCase()));
  const cands = [...seeds, ...fromSet];
  const seen = new Set(cands.map(s => s.toLowerCase()));
  for (let i = 0; i < 400000 && cands.length < TARGET * 8; i++) { const g = gen(); if (!g || g.length < 3 || seen.has(g)) continue; seen.add(g); cands.push(g[0].toUpperCase() + g.slice(1)); }
  let names = runList(id, cands, { kind, strand: race, fantasy: true, voice: VOICE[race][kind], seeds: seedSet });
  // clumsy chain slips out, then the drafts and the candidates closest to the drafts' sound, up to TARGET
  const score = soundModel(seeds);
  // A name from a free syllable set must sound like our drafts at least as well as half the drafts do (each draft scored by a model
  // trained on the other drafts): the set adds variety inside the voice, not a second voice.
  const loo = seeds.map((x, i) => soundModel(seeds.filter((_, j) => j !== i))(x)).sort((a, b) => a - b);
  const gate = loo[Math.floor(loo.length * 0.5)];
  names = names.filter(n => { if (!fromSetL.has(n.toLowerCase()) || seedSet.has(n) || score(n) >= gate) return true; note(id, "further from the drafts' sound (a syllable-set name)", n); return false; });
  const before = names.length;
  const tri = trigrams([...seeds, ...fromSet.filter(n => score(n) >= gate)]);
  names = names.filter(n => { if (seedSet.has(n) || !clumsy(n, seedSet, tri)) return true; note(id, 'clumsy (a letter-chain slip)', n); return false; });
  const ranked = names.filter(n => !seedSet.has(n)).sort((a, b) => score(b) - score(a));
  const keep = new Set([...names.filter(n => seedSet.has(n)), ...ranked].slice(0, TARGET));
  for (const n of names) if (!keep.has(n)) note(id, 'further from the drafts\' sound (past the cap)', n);
  names = names.filter(n => keep.has(n));
  const nSourced = names.filter(n => fromSetL.has(n.toLowerCase()) && !seedSet.has(n)).length;
  lists[id] = { race, strand: race, kind, title: race, sources: ['our drafts (seeds.mjs)', 'letter chain trained on them' + (train.length ? ` and ${train.length} real names of a matching sound (${TRAIN[race][kind].join(', ')})` : ''), ...(SOURCED[race]?.[kind] ?? []).map(([f, set]) => `libtcod namegen set "${set}" (${f.replace('libtcod-', '')}, BSD-3-Clause): ${nSourced} kept`)], names, seeds: seeds.length, train: train.length, sourced: nSourced, checked: before };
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
