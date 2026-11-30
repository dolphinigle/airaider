// The round-1 filters every list passes (E-0418 README, "The filters every list passes"), as code.
// Each check returns a reason word or null; build-lists.mjs counts the reasons per list.
import { readFileSync, existsSync } from 'node:fs';

// --- spelling: one plain word in the English alphabet ---
const LETTERS = { 'æ': 'ae', 'Æ': 'Ae', 'ø': 'o', 'Ø': 'O', 'þ': 'th', 'Þ': 'Th', 'ð': 'd', 'Ð': 'D', 'ł': 'l', 'Ł': 'L', 'ß': 'ss', 'œ': 'oe', 'Œ': 'Oe', 'ı': 'i', 'đ': 'd', 'Đ': 'D', 'ŋ': 'ng', 'ƿ': 'w', 'Ƿ': 'W', 'ȝ': 'y', 'Ȝ': 'Y' };
const GREEK = { α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'e', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'ph', χ: 'ch', ψ: 'ps', ω: 'o' };
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export function normalize(raw, { joinHyphen = false } = {}) {
  let s = String(raw).trim();
  if (joinHyphen) s = s.replace(/-([A-Za-z])/g, (_, c) => c.toLowerCase());
  s = s.replace(/[ʻʼ'’`]/g, '');
  s = [...s].map(c => LETTERS[c] ?? c).join('');
  s = s.normalize('NFD').replace(/[̀-ͯ͂̓ͅ]/g, '').normalize('NFC');
  if (/[Ͱ-Ͽἀ-῿]/.test(s)) s = cap([...s.toLowerCase()].map(c => GREEK[c] ?? c).join('').replace(/^h?/, m => m)); // Greek script
  if (/[Ѐ-ӿ]/.test(s)) s = cap([...s.toLowerCase()].map(c => CYR[c] ?? c).join(''));
  return s;
}
export const oneWord = n => (/^[A-Z][a-z]+$/.test(n) ? null : 'not one plain word');

// --- at most two leading consonant sounds, and only starts an English reader can say ---
const DIGRAPH = /th|ch|sh|ph|kh|zh|gh|dh|wh|rh|vh|jh|ck/g;
const ONSET2 = new Set(['bl', 'br', 'bj', 'cl', 'cr', 'dr', 'dw', 'fl', 'fr', 'gl', 'gr', 'gw', 'kl', 'kr', 'kw', 'kn', 'pl', 'pr', 'sc', 'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sv', 'sw', 'tr', 'tw', 'ts', 'vl', 'vr', 'Tr', 'Sr', 'Cr', 'Pr', 'sC', 'Tw']);
const ONSET3 = new Set(['str', 'spr', 'scr', 'spl', 'skr']);
export function leading(n) {
  const run = n.toLowerCase().match(/^[^aeiouy]*/)[0].replace(DIGRAPH, m => ({ th: 'T', ch: 'C', sh: 'S', ph: 'P', kh: 'C', zh: 'Z', gh: 'G', dh: 'D', wh: 'W', rh: 'R', vh: 'V', jh: 'J', ck: 'K' })[m]);
  if (run.length <= 1) return null;
  if (run.length === 2 && ONSET2.has(run)) return null;
  if (run.length === 3 && ONSET3.has(run)) return null;
  return 'hard start';
}

// --- reads its gender to an English reader ---
export function gender(n, sex, strand) {
  const l = n.toLowerCase();
  if (strand === 'korean') return null; // Korean given names carry no gender an English reader can see; the source's typing stands
  if (strand === 'japanese') { // men end freely in -a (Kazuma, Masataka); -ko, -mi and -e read as women
    if (sex === 'men' && /(ko|mi|e)$/.test(l)) return 'reads as the other gender';
    if (sex === 'women' && /(us|os|or|ro|suke|hiko|ta|ya|ma|ki|to)$/.test(l)) return 'reads as the other gender';
    return null;
  }
  if (sex === 'men') {
    if (/(ette|elle|ine|issa|ina|ia)$/.test(l)) return 'reads as the other gender';
    if (/a$/.test(l) && !((strand === 'japanese' && /(ya|ta)$/.test(l)) || (strand === 'polynesian' && /(oa|ua)$/.test(l)))) return 'reads as the other gender';
    if (/ie$/.test(l) && strand !== 'chinese') return 'reads as the other gender';
  } else {
    if (/(us|os|ard|bert|rik|ric|mir|slav|vich|son|sen|ulf|old|wald|ek|ik|or|ur|as)$/.test(l) && strand !== 'korean') return 'reads as the other gender';
    if (/o$/.test(l) && !['japanese', 'korean', 'chinese'].includes(strand)) return 'reads as the other gender';
  }
  return null;
}

// --- word lists ---
const here = new URL('.', import.meta.url).pathname;
const RAW = here + '../raw/';
const words = new Set(), proper = new Set();
for (const f of ['/usr/share/dict/american-english', '/usr/share/dict/british-english']) if (existsSync(f)) for (const w of readFileSync(f, 'utf8').split('\n')) { if (/^[a-z]{3,}$/.test(w)) words.add(w); else if (/^[A-Z][a-z]{2,}$/.test(w)) proper.add(w.toLowerCase()); }
export const englishWord = n => (words.has(n.toLowerCase()) ? 'an English word' : null);
export const isEnglishWord = w => words.has(w.toLowerCase());
// A made-up name must not already be a proper noun of the dictionary (a place, a person, a brand: Madrid, Nike).
export const properNoun = n => (proper.has(n.toLowerCase()) ? 'a place or a famous name' : null);

// Reads wrong: crude or grim words inside the name (anywhere), or short ones at its start or end.
const BAD_ANY = ['shit', 'fuck', 'cunt', 'piss', 'fart', 'butt', 'anus', 'penis', 'vagin', 'rape', 'nazi', 'slut', 'whore', 'cock', 'dick', 'twat', 'wank', 'boob', 'puke', 'turd', 'snot', 'crap', 'kill', 'dead', 'ruin', 'scum', 'dumb', 'poop', 'smeg', 'porn', 'sex', 'nig', 'fag', 'homo', 'jizz', 'bitch', 'bastard', 'ugly', 'stink', 'vomit', 'gay', 'dung', 'tard', 'spaz', 'pube', 'urin', 'feces', 'sperm', 'tits', 'nipple', 'kkk', 'hitler', 'satan', 'devil', 'demon', 'lucif', 'jesus', 'christ', 'krist', 'allah', 'ullah', 'olah', 'mohamm', 'muhamm', 'mohamad', 'ahmad', 'ahmed', 'hossein', 'hussein', 'husain', 'husayn', 'hassan', 'hasan', 'mahdi', 'islam', 'rasul', 'rasool', 'mullah', 'koran', 'quran', 'eddin', 'oddin', 'uddin', 'abdol', 'abdul', 'abdal', 'fatem', 'fatim', 'zahra', 'zeinab', 'zaynab', 'zainab', 'masum', 'masoum', 'mousav', 'musav', 'hashem', 'sadat', 'seyyed', 'sayyed', 'kazem', 'buddh', 'bible', 'church', 'saint', 'angel', 'pope', 'bishop', 'priest', 'monk', 'nun', 'god'];
const BAD_EDGE = ['ass', 'tit', 'cum', 'pee', 'poo', 'pus', 'hell', 'dud', 'dork', 'bum', 'die', 'kys', 'wee', 'fat', 'abd', 'ali', 'reza'];
const BAD_ANY_OK = { god: /god(r|f|w|i|e|a|o|u|ric|win)/, nun: /nun/, monk: /monk/, angel: /angel/ }; // 'god' only as a stand-alone stem (Godric, Godwin, Godfrey are old English names, kept)
export function readsWrong(n, { anywhereOnly = false } = {}) {
  const l = n.toLowerCase();
  for (const b of BAD_ANY) {
    if (!l.includes(b)) continue;
    if (b === 'god' && (!/^god|god$/.test(l) || /^god(ric|win|frey|wine|gifu|wig|mund|hild|gyth|wynne|a|e|i|o|u)/.test(l))) continue; // only at an edge; old English Godric, Godwin kept
    if (b === 'nun' && !/^nun|nun$/.test(l)) continue;
    if (b === 'monk' && !/^monk|monk$/.test(l)) continue;
    if (b === 'nig' && !/^nig(?!ht)/.test(l)) continue;
    return 'reads wrong';
  }
  if (anywhereOnly) return null;
  for (const b of BAD_EDGE) if (l.startsWith(b) || l.endsWith(b)) {
    if (b === 'ali' && l !== 'ali' && !/^ali(reza|zadeh|akbar|asghar)/.test(l)) continue; // Ali the name and its compounds only
    if (b === 'reza' && !l.startsWith('reza') && !l.endsWith('reza')) continue;
    if (b === 'die' && !l.startsWith('die')) continue;
    if (b === 'fat' && !/^fat(im|em|ma)/.test(l)) continue;
    if (b === 'abd' && !l.startsWith('abd')) continue;
    if (b === 'hell' && !l.startsWith('hell')) continue;
    if (b === 'pus' && !l.endsWith('pus')) continue;
    if (b === 'wee' && !l.startsWith('wee')) continue;
    return 'reads wrong';
  }
  return null;
}

// Religious cue (D-0823, D-0824): names an English reader takes as religious. Lists: Wiktionary's English given names from Hebrew
// (the biblical stock), Wikidata's deities and human biblical figures, and a short hand list below.
const RELIGIOUS_HAND = ['Mary', 'Maria', 'Marija', 'Mariya', 'Marie', 'Mariam', 'Maryam', 'Miriam', 'Madonna', 'Jesus', 'Isa', 'Yeshua', 'Christian', 'Christina', 'Kristian', 'Kristina', 'Christopher', 'Angel', 'Angela', 'Angelo', 'Angelica', 'Gabriel', 'Gabriela', 'Gabriella', 'Michael', 'Michaela', 'Raphael', 'Rafael', 'Uriel', 'Azrael', 'Seraphina', 'Seraphine', 'Seraph', 'Cherub', 'Trinity', 'Faith', 'Hope', 'Charity', 'Grace', 'Mercy', 'Chastity', 'Prudence', 'Patience', 'Temperance', 'Constance', 'Verity', 'Blessing', 'Deus', 'Dios', 'Theodosius', 'Pascal', 'Pasqual', 'Easter', 'Noel', 'Noelle', 'Natale', 'Dominic', 'Benedict', 'Benedikt', 'Mosese', 'Abraham', 'Ibrahim', 'Ebrahim', 'Isaac', 'Ishaq', 'Ishak', 'Jacob', 'Jakob', 'Jakub', 'Yakub', 'Yaqub', 'Joseph', 'Josef', 'Jozef', 'Yusuf', 'Yousef', 'Iosif', 'Moses', 'Musa', 'Moshe', 'David', 'Dawid', 'Davud', 'Dawud', 'Solomon', 'Suleiman', 'Soleyman', 'Sulayman', 'Elijah', 'Noah', 'Nuh', 'Adam', 'Eve', 'Hawa', 'Havva', 'Aisha', 'Ayesha', 'Khadija', 'Khadijeh', 'Hajar', 'Muhammad', 'Mohammad', 'Mohammed', 'Ali', 'Hasan', 'Hassan', 'Husayn', 'Hussein', 'Hossein', 'Hosein', 'Mahdi', 'Mehdi', 'Reza', 'Ruhollah', 'Abbas', 'Jafar', 'Jaafar', 'Kazem', 'Taqi', 'Naqi', 'Sajjad', 'Baqer', 'Mostafa', 'Mustafa', 'Mahmoud', 'Mahmud', 'Ahmad', 'Ahmed', 'Hamid', 'Hamed', 'Rasul', 'Nabi', 'Imam', 'Iman', 'Islam', 'Muslim', 'Hajji', 'Haji', 'Fatemeh', 'Fatima', 'Fatimah', 'Zahra', 'Zeynab', 'Zainab', 'Masoumeh', 'Roghayeh', 'Sakineh', 'Ommolbanin', 'Omar', 'Umar', 'Osman', 'Uthman', 'Bilal', 'Hamza', 'Hamzeh', 'Yahya', 'Zakaria', 'Zakariya', 'Ayoub', 'Yunus', 'Younes', 'Idris', 'Harun', 'Haroun', 'Ismail', 'Esmail', 'Ismael', 'Yaqoob', 'Sadegh', 'Sadiq', 'Javad', 'Mojtaba', 'Morteza', 'Mortaza', 'Taha', 'Yasin', 'Yaseen', 'Quran', 'Kalim', 'Zoroaster', 'Zarathustra', 'Zartosht', 'Ahura', 'Mazda', 'Mithra', 'Mitra', 'Anahita', 'Buddha', 'Siddhartha', 'Gautama', 'Bodhi', 'Dharma', 'Karma', 'Shiva', 'Vishnu', 'Krishna', 'Rama', 'Sita', 'Lakshmi', 'Kali', 'Durga', 'Ganesh', 'Indra', 'Brahma', 'Kannon', 'Amida', 'Jizo', 'Inari', 'Hachiman', 'Kami', 'Shinto', 'Bodhisattva', 'Maui', 'Pele', 'Hina', 'Tane', 'Tangaroa', 'Tangaloa', 'Kane', 'Lono', 'Kanaloa', 'Ku', 'Papa', 'Wakea', 'Rangi', 'Odin', 'Woden', 'Wotan', 'Thor', 'Loki', 'Freya', 'Freyja', 'Frey', 'Freyr', 'Frigg', 'Frigga', 'Baldur', 'Balder', 'Tyr', 'Heimdall', 'Hel', 'Idun', 'Idunn', 'Sif', 'Saga', 'Skadi', 'Njord', 'Vidar', 'Vali', 'Ullr', 'Bragi', 'Forseti', 'Hodr', 'Eir', 'Perun', 'Veles', 'Svarog', 'Dazhbog', 'Mokosh', 'Lada', 'Morana', 'Jarilo', 'Stribog', 'Triglav', 'Svetovid', 'Odinn', 'Isis', 'Osiris', 'Horus', 'Anubis', 'Ra', 'Thoth', 'Bastet', 'Sekhmet', 'Amun', 'Amon', 'Ptah', 'Hathor', 'Baal', 'Ishtar', 'Inanna', 'Marduk', 'Astarte', 'Asherah', 'Moloch', 'Dagon', 'Tammuz'];
const RELIGIOUS = new Set(RELIGIOUS_HAND.map(s => s.toLowerCase()));
const wikt = stem => { const f = RAW + 'wikt/' + stem + '.json'; return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : []; };
for (const stem of ['English_male_given_names_from_Hebrew', 'English_female_given_names_from_Hebrew']) for (const t of wikt(stem)) RELIGIOUS.add(normalize(t).toLowerCase());
const csvLabels = f => existsSync(f) ? readFileSync(f, 'utf8').split('\n').slice(1).map(l => l.replace(/^"|"$/g, '').split('",')[0].split(',')[0]).filter(Boolean) : [];
for (const l of csvLabels(RAW + 'wd/deities.csv')) { const w = normalize(l); if (/^[A-Z][a-z]{2,}$/.test(w)) RELIGIOUS.add(w.toLowerCase()); }
export const religious = n => (RELIGIOUS.has(n.toLowerCase()) ? 'religious cue' : null);
export const religiousSize = () => RELIGIOUS.size;

// Famous: one person, character or brand owns the name (heroes of myth and epic, rulers known by one name, fiction and games).
const FAMOUS = new Set(['Ragnar', 'Lagertha', 'Rollo', 'Beowulf', 'Grendel', 'Siegfried', 'Brunhild', 'Brunhilde', 'Brynhild', 'Kriemhild', 'Cnut', 'Canute', 'Valkyrie', 'Fenrir', 'Sleipnir', 'Ymir', 'Midgard', 'Asgard', 'Valhalla', 'Rasputin', 'Stalin', 'Lenin', 'Putin', 'Romanov', 'Tolstoy', 'Pushkin', 'Dostoevsky', 'Kalashnikov', 'Molotov', 'Gorbachev', 'Yeltsin', 'Trotsky', 'Chekhov', 'Tchaikovsky', 'Rachmaninoff', 'Baba', 'Yaga', 'Koschei', 'Dracula', 'Vlad', 'Arthur', 'Merlin', 'Lancelot', 'Gawain', 'Galahad', 'Percival', 'Parsifal', 'Guinevere', 'Morgana', 'Mordred', 'Tristan', 'Isolde', 'Iseult', 'Uther', 'Pendragon', 'Nimue', 'Vivien', 'Godiva', 'Boudica', 'Boadicea', 'Hood', 'Shakespeare', 'Churchill', 'Tudor', 'Plantagenet', 'Lancaster', 'Windsor', 'Caesar', 'Augustus', 'Nero', 'Caligula', 'Brutus', 'Cicero', 'Spartacus', 'Hannibal', 'Julius', 'Romulus', 'Remus', 'Cleopatra', 'Commodus', 'Maximus', 'Tiberius', 'Claudius', 'Hadrian', 'Trajan', 'Constantine', 'Justinian', 'Achilles', 'Odysseus', 'Ulysses', 'Hercules', 'Heracles', 'Perseus', 'Theseus', 'Jason', 'Ajax', 'Hector', 'Paris', 'Helen', 'Troy', 'Medusa', 'Medea', 'Electra', 'Antigone', 'Oedipus', 'Narcissus', 'Icarus', 'Daedalus', 'Orpheus', 'Eurydice', 'Pandora', 'Penelope', 'Homer', 'Plato', 'Socrates', 'Aristotle', 'Pythagoras', 'Archimedes', 'Euclid', 'Alexander', 'Leonidas', 'Pericles', 'Xerxes', 'Darius', 'Cyrus', 'Sappho', 'Atlas', 'Prometheus', 'Persephone', 'Agamemnon', 'Menelaus', 'Priam', 'Cassandra', 'Patroclus', 'Aeneas', 'Dido', 'Calypso', 'Circe', 'Hermes', 'Apollo', 'Athena', 'Artemis', 'Zeus', 'Hera', 'Ares', 'Hades', 'Poseidon', 'Aphrodite', 'Dionysus', 'Hephaestus', 'Demeter', 'Hestia', 'Nike', 'Eros', 'Psyche', 'Gaia', 'Kronos', 'Cronus', 'Titan', 'Olympus', 'Sparta', 'Athens', 'Musashi', 'Nobunaga', 'Hideyoshi', 'Ieyasu', 'Tokugawa', 'Godzilla', 'Goku', 'Naruto', 'Sasuke', 'Totoro', 'Pikachu', 'Mario', 'Luigi', 'Zelda', 'Link', 'Ganon', 'Kakashi', 'Itachi', 'Vegeta', 'Gohan', 'Luffy', 'Zoro', 'Ichigo', 'Mulan', 'Wukong', 'Confucius', 'Laozi', 'Sunzi', 'Mencius', 'Rostam', 'Rustam', 'Sohrab', 'Esfandiyar', 'Zahhak', 'Simurgh', 'Scheherazade', 'Shahrazad', 'Sinbad', 'Aladdin', 'Moana', 'Lilo', 'Stitch', 'Kamehameha', 'Liliuokalani', 'Kaahumanu', 'Legolas', 'Thrall', 'Saphira', 'Gandalf', 'Frodo', 'Aragorn', 'Arwen', 'Galadriel', 'Elrond', 'Smaug', 'Sauron', 'Saruman', 'Gimli', 'Boromir', 'Faramir', 'Eowyn', 'Theoden', 'Bilbo', 'Samwise', 'Thranduil', 'Tauriel', 'Celeborn', 'Glorfindel', 'Feanor', 'Fingolfin', 'Luthien', 'Beren', 'Turin', 'Elendil', 'Isildur', 'Earendil', 'Elwing', 'Haldir', 'Orophin', 'Rumil', 'Lorien', 'Thingol', 'Melian', 'Idril', 'Tuor', 'Finrod', 'Maedhros', 'Celebrimbor', 'Elanor', 'Tirion', 'Saeros', 'Thalion', 'Myriel', 'Nimloth', 'Drogon', 'Rhaegal', 'Viserion', 'Daenerys', 'Targaryen', 'Brienne', 'Melisandre', 'Melisande', 'Arya', 'Sansa', 'Tyrion', 'Cersei', 'Jaime', 'Daeron', 'Aerith', 'Tifa', 'Cloud', 'Sephiroth', 'Aeris', 'Lirael', 'Sabriel', 'Perrin', 'Rand', 'Egwene', 'Nynaeve', 'Moiraine', 'Drizzt', 'Elminster', 'Alduin', 'Paarthurnax', 'Ulfric', 'Balgruuf', 'Garrosh', 'Grommash', 'Durotan', 'Orgrim', 'Draka', 'Thrall', 'Azog', 'Bolg', 'Shagrat', 'Gorbag', 'Ugluk', 'Lurtz', 'Grishnakh', 'Gothmog', 'Khajiit', 'Rengar', 'Xerath', 'Cyrax', 'Zuko', 'Aang', 'Katara', 'Sokka', 'Toph', 'Appa', 'Momo', 'Yoda', 'Vader', 'Kenobi', 'Leia', 'Chewbacca', 'Skywalker', 'Pippi', 'Cleo', 'Zeno', 'Taliesin', 'Ysolde', 'Valerie', 'Thessaly', 'Tisiphae', 'Freydis', 'Fafnir', 'Mjolnir', 'Bifrost', 'Yggdrasil', 'Ironside', 'Ironsides', 'Hardrada', 'Bluetooth', 'Kratos', 'Atreus', 'Mimir', 'Krull', 'Bowser', 'Kirby', 'Sonic', 'Shrek', 'Simba', 'Nala', 'Mufasa', 'Scar', 'Elsa', 'Olaf', 'Ariel', 'Belle', 'Jasmine', 'Aurora', 'Merida', 'Rapunzel', 'Tiana', 'Pocahontas', 'Hercule', 'Sherlock', 'Watson', 'Romeo', 'Juliet', 'Hamlet', 'Othello', 'Macbeth', 'Lear', 'Falstaff', 'Ophelia', 'Desdemona', 'Titania', 'Oberon', 'Puck', 'Prospero', 'Caliban', 'Lolita', 'Rapunzel', 'Gretel', 'Hansel', 'Mowgli', 'Tarzan', 'Conan', 'Xena', 'Gilgamesh', 'Enkidu', 'Attila', 'Genghis', 'Temujin', 'Tamerlane', 'Timur', 'Saladin', 'Charlemagne', 'Napoleon', 'Bonaparte', 'Machiavelli', 'Mozart', 'Beethoven', 'Einstein', 'Newton', 'Darwin', 'Galileo', 'Lincoln', 'Elvis', 'Madonna', 'Hirohito', 'Akihito', 'Naruhito', 'Rothschild', 'Nobel', 'Mankell', 'Kierkegaard', 'Beyonce', 'Rihanna', 'Oprah', 'Adolf', 'Benito']);
const FAMOUS_L = new Set([...FAMOUS].map(s => s.toLowerCase()));
export const famous = n => (FAMOUS_L.has(n.toLowerCase()) ? 'famous' : null);

// Modern: names an English reader dates to the last century.
const MODERN = new Set(['Bob', 'Bobby', 'Olivia', 'Kevin', 'Brian', 'Bryan', 'Tyler', 'Brandon', 'Kayla', 'Madison', 'Ashley', 'Brittany', 'Tiffany', 'Jennifer', 'Jessica', 'Amanda', 'Heather', 'Crystal', 'Dustin', 'Travis', 'Cody', 'Kyle', 'Ryan', 'Sean', 'Shawn', 'Justin', 'Austin', 'Mason', 'Logan', 'Hunter', 'Chase', 'Taylor', 'Hailey', 'Kaylee', 'Jayden', 'Aiden', 'Liam', 'Emma', 'Ava', 'Mia', 'Chloe', 'Zoe', 'Zoey', 'Sophia', 'Sophie', 'Lily', 'Ella', 'Harper', 'Avery', 'Riley', 'Scarlett', 'Aria', 'Luna', 'Nova', 'Kylie', 'Britney', 'Courtney', 'Whitney', 'Stacy', 'Stacey', 'Tracy', 'Wendy', 'Cindy', 'Mandy', 'Sandy', 'Candy', 'Barbie', 'Kenny', 'Danny', 'Johnny', 'Jimmy', 'Tommy', 'Billy', 'Willy', 'Sammy', 'Freddy', 'Teddy', 'Eddie', 'Bernie', 'Ronnie', 'Donny', 'Joey', 'Andy', 'Tony', 'Gary', 'Larry', 'Barry', 'Jerry', 'Terry', 'Harry', 'Kelly', 'Shelly', 'Holly', 'Molly', 'Polly', 'Dolly', 'Debbie', 'Jackie', 'Vicky', 'Nicky', 'Ricky', 'Mickey', 'Marilyn', 'Dwayne', 'Wayne', 'Shane', 'Brent', 'Trent', 'Brett', 'Chad', 'Brad', 'Todd', 'Lance', 'Cole', 'Jace', 'Brody', 'Colt', 'Dakota', 'Destiny', 'Amber', 'Misty', 'Bambi', 'Kimberly', 'Melissa', 'Lisa', 'Linda', 'Susan', 'Karen', 'Nancy', 'Betty', 'Sandra', 'Donna', 'Carol', 'Sharon', 'Michelle', 'Laura', 'Mike', 'Steve', 'Dave', 'Jeff', 'Greg', 'Doug', 'Craig', 'Scott', 'Keith', 'Darren', 'Dean', 'Glen', 'Glenn', 'Roy', 'Ray', 'Leroy', 'Duane', 'Jordan', 'Morgan', 'Kim', 'Tina', 'Gina', 'Nina', 'Monica', 'Jessie', 'Jenny', 'Patty', 'Peggy', 'Sally', 'Suzy', 'Ken', 'Tom', 'Tim', 'Jim', 'Jack', 'Max', 'Sam', 'Ben', 'Dan', 'Joe', 'Ron', 'Don', 'Ted', 'Ed', 'Bill', 'Will', 'Rob', 'Nick', 'Rick', 'Pat', 'Phil', 'Chris', 'Matt', 'Josh', 'Zach', 'Jake', 'Kurt', 'Kirk', 'Neil', 'Alan', 'Allen', 'Kenneth', 'Ronald', 'Donald', 'Douglas', 'Terrence', 'Jeffrey', 'Gregory', 'Timothy', 'Anthony', 'Steven', 'Stephanie', 'Rachel', 'Rebecca', 'Samantha', 'Nicole', 'Vanessa', 'Veronica', 'Pamela', 'Brenda', 'Tammy', 'Kathy', 'Cathy', 'Julie', 'Diane', 'Joyce', 'Judy', 'Janet', 'Jean', 'Joan', 'Gloria', 'Doris', 'Mildred', 'Bertha', 'Ethel', 'Gladys', 'Shirley', 'Beverly', 'Jacqueline', 'Abigail', 'Emily', 'Madeline', 'Grace', 'Penny', 'Daisy', 'Rosie', 'Ruby', 'Poppy', 'Summer', 'Autumn', 'Skye', 'Sky', 'Brooke', 'Paige', 'Megan', 'Lauren', 'Kaitlyn', 'Caitlin', 'Shannon', 'Erin', 'Kelsey', 'Lindsay', 'Lindsey', 'Chelsea', 'Bethany', 'Sabrina', 'Jasmin', 'Yasmin', 'Kendra', 'Kiara', 'Sierra', 'Savannah', 'Alexis', 'Jaden', 'Brayden', 'Kaden', 'Cayden', 'Jaxon', 'Ryder', 'Maverick', 'Colton', 'Easton', 'Bentley', 'Kayden', 'Hayden', 'Landon', 'Parker', 'Cooper', 'Carter', 'Tucker', 'Spencer', 'Trevor', 'Derek', 'Eric', 'Erica', 'Christy', 'Tracey', 'Darlene', 'Sheila', 'Wanda', 'Rhonda', 'Bonnie', 'Connie', 'Lori', 'Teresa', 'Theresa', 'Denise', 'Elvis', 'Floyd', 'Lloyd', 'Elmer', 'Homer', 'Otis', 'Clyde', 'Earl', 'Clarence', 'Wilbur', 'Chester', 'Lester', 'Melvin', 'Marvin', 'Calvin', 'Irvin', 'Sylvester', 'Alyssa']);
const MODERN_L = new Set([...MODERN].map(s => s.toLowerCase()));
// Modern English spellings (Carlee, Lauryn, Kaylie): endings an old name never has. Applied to the Western strands, whose
// English-adaptation sources carry them.
const MODERN_SPELLING = /(leigh|lee|lyn|lynn|lynne|ryn|ayden|aiden|ie|ee|ey)$/;
export const modern = (n, strand) => (MODERN_L.has(n.toLowerCase()) || ((strand === 'castle' || strand === 'romangreek') && MODERN_SPELLING.test(n.toLowerCase())) ? 'modern' : null);

// Another game's or a fantasy brand's name: everything in Fort of Chains' name lists (most come from the Elder Scrolls lore wiki
// and web name generators). Used only to keep such names OUT of the fantasy races' lists; nothing is copied from them.
const FOC = new Set();
const focFile = RAW + 'foc-names.json';
if (existsSync(focFile)) for (const n of JSON.parse(readFileSync(focFile, 'utf8'))) FOC.add(n.toLowerCase());
let REAL = new Set();
export const setReal = set => { REAL = set; };
export const otherGame = n => (FOC.has(n.toLowerCase()) && !REAL.has(n.toLowerCase()) ? "another game's name" : null);
export const focSize = () => FOC.size;
