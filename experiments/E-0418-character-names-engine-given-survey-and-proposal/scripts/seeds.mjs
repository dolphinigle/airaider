// Our own drafts for the five non-human races' given names (round 1's "Nine voices", grown). They seed a letter-chain model
// that writes the full lists offline; the game ships the fixed, filtered list (build-lists.mjs). Nothing here is copied.
export const SEEDS = {
  wolfkin: {
    voice: 'Forest hunters. Short and hard, one or two beats.',
    men: ['Rusk', 'Torv', 'Garrow', 'Hask', 'Brannoc', 'Ruark', 'Kade', 'Dorn', 'Halk', 'Varn', 'Corvan', 'Daghan', 'Brec', 'Fenric', 'Harl', 'Jory', 'Kellan', 'Lorcan', 'Madoc', 'Orrin', 'Skarde', 'Torin', 'Vask', 'Hadric', 'Kerrick', 'Doran', 'Drust', 'Egan', 'Fargal', 'Gorm', 'Ivor', 'Keld', 'Odric', 'Ragan', 'Sorn', 'Tavish', 'Vorn', 'Wyck', 'Bardo', 'Cormac', 'Dagan', 'Erk', 'Fask', 'Gerd', 'Hrok', 'Jarrow', 'Kolt', 'Larrik', 'Mabon', 'Nockar', 'Osk', 'Perrin', 'Rodric', 'Sturk', 'Tarvek', 'Ulric', 'Vardan', 'Wulf', 'Barrog', 'Caddoc', 'Derrin', 'Edrik', 'Fyrn', 'Gavrok', 'Harrow', 'Jarek', 'Korrin', 'Ludo', 'Morrik', 'Ned', 'Ottar', 'Radek', 'Stig', 'Teague', 'Uther', 'Varrick'],
    women: ['Ylva', 'Kaja', 'Fenna', 'Tova', 'Senka', 'Raina', 'Halla', 'Brenna', 'Dagny', 'Gwyn', 'Hilde', 'Keva', 'Maeve', 'Nessa', 'Orla', 'Tamra', 'Una', 'Vela', 'Yrsa', 'Brisa', 'Dessa', 'Edda', 'Fara', 'Gella', 'Haska', 'Kesra', 'Lorna', 'Morna', 'Nyra', 'Orna', 'Petra', 'Runa', 'Teva', 'Vanna', 'Wilda', 'Arla', 'Berra', 'Carra', 'Dorka', 'Erva', 'Fenja', 'Garra', 'Hedda', 'Inga', 'Jorna', 'Kirsa', 'Lyska', 'Marta', 'Norra', 'Oda', 'Rikka', 'Saga', 'Torva', 'Ulla', 'Vigga', 'Wenna', 'Bryn', 'Calla', 'Dagna', 'Ebba', 'Freda', 'Greta', 'Hanne', 'Isra', 'Kelda', 'Liv', 'Mira', 'Nella', 'Rhona', 'Sorcha', 'Tilde', 'Velka', 'Wynne', 'Zora'],
  },
  catfolk: {
    voice: 'Bazaar folk. Light and quick, two beats, often -i or -o.',
    men: ['Kesh', 'Tamo', 'Mirro', 'Rasko', 'Tobin', 'Felo', 'Jasko', 'Marlo', 'Pavo', 'Nilo', 'Sefo', 'Tiko', 'Remo', 'Kasimo', 'Lomo', 'Mazo', 'Oski', 'Pazo', 'Riko', 'Salo', 'Teo', 'Vasko', 'Bako', 'Cimo', 'Duro', 'Eko', 'Fino', 'Gavo', 'Iko', 'Joso', 'Kiro', 'Lino', 'Miko', 'Ollo', 'Piro', 'Rafo', 'Simo', 'Tavo', 'Urso', 'Varo', 'Yaro', 'Amo', 'Bisko', 'Dano', 'Ezo', 'Fesko', 'Hiro', 'Ilo', 'Kemo', 'Luzo', 'Mosko', 'Nimo', 'Orro', 'Peso', 'Ruso', 'Sabo', 'Tisko', 'Uvo', 'Vemo', 'Zaro', 'Tamin', 'Kalin', 'Mirin', 'Sashin', 'Tesh', 'Rosh', 'Fesh', 'Pazin', 'Lorin', 'Desh'],
    women: ['Mirri', 'Suri', 'Saffi', 'Tansy', 'Nimi', 'Liska', 'Pira', 'Missa', 'Ami', 'Bisi', 'Dali', 'Effi', 'Fina', 'Hessi', 'Isi', 'Jani', 'Kiki', 'Lili', 'Mimi', 'Nessi', 'Oli', 'Rani', 'Sasi', 'Tiri', 'Uli', 'Vivi', 'Yeli', 'Zazi', 'Kaisi', 'Lumi', 'Meri', 'Nalli', 'Pesi', 'Risa', 'Selli', 'Tami', 'Vessi', 'Asha', 'Binna', 'Cessi', 'Dimi', 'Esri', 'Fessi', 'Gisi', 'Hani', 'Inni', 'Kessi', 'Lissi', 'Minni', 'Nori', 'Pemmi', 'Rissa', 'Sami', 'Tessi', 'Ursi', 'Velli', 'Yasi', 'Zeli', 'Mira', 'Nisa', 'Pasha', 'Sira', 'Tala', 'Kiri', 'Lyssi', 'Mappi', 'Nikki', 'Sukki'],
  },
  elf: {
    voice: 'Soft and long, -ael, -ith, -ine.',
    men: ['Saelor', 'Ithran', 'Caeldor', 'Thanir', 'Velion', 'Faelan', 'Orivel', 'Elthan', 'Aerin', 'Calaen', 'Eredhel', 'Faerin', 'Galion', 'Ilvaren', 'Laerion', 'Maelis', 'Naeril', 'Saelin', 'Taerion', 'Uthiel', 'Vaelor', 'Aelric', 'Elorin', 'Lethran', 'Mirael', 'Nithran', 'Velorin', 'Arandel', 'Elandor', 'Aethil', 'Caelor', 'Daelin', 'Eliran', 'Fendril', 'Halion', 'Ilthar', 'Lorien', 'Merethil', 'Naelor', 'Orinel', 'Raelin', 'Sylvar', 'Thalan', 'Vaeril', 'Aldrian', 'Belarion', 'Cirion', 'Elaith', 'Ferelin', 'Ithilan', 'Lathir', 'Mithrel', 'Noriel', 'Paelis', 'Rhovan', 'Selorin', 'Tirion', 'Valandor', 'Aerith', 'Caelith', 'Erevan', 'Ilarion', 'Saerith', 'Theron'],
    women: ['Ilyra', 'Sylvaine', 'Aelith', 'Elowen', 'Faeryn', 'Amarith', 'Velaine', 'Iselle', 'Elaria', 'Faelith', 'Laerin', 'Maelis', 'Naelin', 'Saelith', 'Thaelia', 'Vaelith', 'Ylaine', 'Aelira', 'Celaine', 'Eiriel', 'Liriel', 'Mirelle', 'Nimriel', 'Selwyn', 'Isilme', 'Lothiel', 'Aelene', 'Brienne', 'Caelia', 'Daelia', 'Elinor', 'Felaine', 'Ilaria', 'Leithe', 'Maeriel', 'Naerith', 'Oriel', 'Rhaelin', 'Saelira', 'Thessaly', 'Valerie', 'Ysolde', 'Aerwyn', 'Calira', 'Elanith', 'Ilmarë', 'Lyrael', 'Myriel', 'Nyssa', 'Seraphine', 'Tirael', 'Vaelira', 'Ailith', 'Eluned', 'Ithilwen', 'Lirael', 'Melisande', 'Nimue', 'Sariel', 'Tisiphae', 'Yselle'],
  },
  dragonkin: {
    voice: 'Heavy and grand, -ax, -os, -ra.',
    men: ['Vharos', 'Kaldrax', 'Zerathis', 'Orvakh', 'Azarek', 'Sarvos', 'Ithrax', 'Morvaen', 'Draxos', 'Karthos', 'Vaelrax', 'Zoryx', 'Tarvos', 'Korrax', 'Valdros', 'Azoth', 'Rhaxis', 'Skorvan', 'Thraxos', 'Vorrath', 'Zalthor', 'Arkhan', 'Bazrak', 'Dravos', 'Ghorvax', 'Haldrax', 'Isvar', 'Khalvor', 'Malthrax', 'Ruvak', 'Sarthax', 'Tyrax', 'Uldros', 'Varkas', 'Xandros', 'Zorvak', 'Akrazar', 'Barthos', 'Corvax', 'Durzak', 'Esrath', 'Gorvath', 'Hazrek', 'Irvax', 'Jharros', 'Kezrak', 'Lothrax', 'Murzak', 'Nazrath', 'Orzax', 'Pyrvos', 'Rakhar', 'Szarek', 'Thurvax', 'Uzrath', 'Vexor', 'Zharos', 'Ardax', 'Bremos', 'Caradrax', 'Daravos', 'Halvax', 'Kravos', 'Moraxis', 'Sardax', 'Varzul'],
    women: ['Vyrasha', 'Ixara', 'Kethra', 'Valdra', 'Seraxa', 'Thyssa', 'Orrima', 'Zenthe', 'Bexara', 'Cyrra', 'Drasha', 'Esvyra', 'Ghessa', 'Halcyra', 'Ithra', 'Jhessa', 'Lyraxa', 'Myrra', 'Nyxara', 'Oraxa', 'Rhessa', 'Saphra', 'Tyxa', 'Uvra', 'Vexa', 'Xyra', 'Zarra', 'Ysara', 'Kazra', 'Vorra', 'Thessa', 'Imra', 'Azhara', 'Belthra', 'Corva', 'Dravessa', 'Erzra', 'Galtha', 'Harvexa', 'Irzha', 'Kalthra', 'Morrassa', 'Nerzha', 'Ozra', 'Pyrrha', 'Ravexa', 'Sezra', 'Tazhara', 'Urthra', 'Vazhra', 'Zathra', 'Akhessa', 'Bryxa', 'Kyrexa', 'Mazrah', 'Sarkessa', 'Vethra', 'Zhyra'],
  },
  orc: {
    voice: 'Blunt and guttural, one or two beats; women end in -a.',
    men: ['Grosh', 'Durk', 'Mogg', 'Ruzgar', 'Gorak', 'Urzog', 'Krag', 'Thokk', 'Bruk', 'Dagg', 'Gruk', 'Jorg', 'Kazgul', 'Muzg', 'Narg', 'Orrok', 'Brog', 'Rukh', 'Skarn', 'Throg', 'Ugrak', 'Vrog', 'Zug', 'Bolk', 'Drogg', 'Hurk', 'Karg', 'Lurg', 'Mog', 'Nuzz', 'Rogg', 'Shug', 'Torg', 'Urk', 'Zogg', 'Agrok', 'Burzog', 'Dushk', 'Ghazg', 'Mukk', 'Rhuk', 'Uzgar', 'Bagrok', 'Gortz', 'Hrugg', 'Kurz', 'Lokh', 'Murg', 'Ozgar', 'Ruk', 'Shagg', 'Thrak', 'Uzrog', 'Varg', 'Yazg', 'Zurk', 'Bazgor', 'Drakh', 'Gharn', 'Krusk', 'Morg', 'Raz', 'Skag', 'Turg', 'Ugg', 'Zarg', 'Burk', 'Grakk', 'Moz', 'Orzug'],
    women: ['Uzra', 'Mugra', 'Shagra', 'Gasha', 'Borka', 'Yazga', 'Ruka', 'Zogra', 'Agra', 'Bruma', 'Dagga', 'Ghora', 'Hurka', 'Kasha', 'Lugga', 'Morga', 'Narga', 'Ogra', 'Rasha', 'Skara', 'Torga', 'Urga', 'Vorza', 'Zuga', 'Brakka', 'Drazha', 'Garza', 'Kruga', 'Mazga', 'Ruzga', 'Shura', 'Thuga', 'Ukka', 'Gorza', 'Bagra', 'Durza', 'Gruma', 'Kulga', 'Muzra', 'Shazga', 'Uzka', 'Arga', 'Bolga', 'Druka', 'Ghazra', 'Hakka', 'Krosha', 'Mozga', 'Nuzra', 'Orka', 'Rozga', 'Sharga', 'Tugga', 'Urzha', 'Yagga', 'Zurga', 'Bazra', 'Gurka', 'Murka', 'Skorza'],
  },
};
// Round 4 (D-1103 points 747, 750): more drafts per race and gender, to widen the chain for lists of about 1,000 names each.
const MORE = {
  wolfkin: {
    men: ['Grask', 'Torrek', 'Brakk', 'Kesk', 'Dravik', 'Ruvik', 'Toskar', 'Gorvald', 'Vendrik', 'Korsk', 'Rugar', 'Brovik', 'Fenk', 'Garvik', 'Hesk', 'Kragan', 'Mardek', 'Norvik', 'Orsk', 'Skarv', 'Tolvar', 'Ulvik', 'Varsk', 'Brannik', 'Dregan', 'Forsk', 'Gundar', 'Halvik', 'Kettar', 'Lorsk', 'Morvik', 'Rakkar', 'Stavik', 'Tervak', 'Vosk', 'Wedrik', 'Arvik', 'Bragan', 'Corrik', 'Eskar', 'Grimvar', 'Harvok', 'Kelvar', 'Sarvik', 'Tarrik', 'Urvik', 'Dakk', 'Gurt', 'Hodd', 'Kolb', 'Ragg', 'Tavr', 'Ulvar', 'Brekk', 'Dorgar', 'Fask', 'Gerrik', 'Jarg', 'Kord', 'Rodd'],
    women: ['Brekka', 'Dagra', 'Eskja', 'Folka', 'Ilka', 'Jorra', 'Kelsa', 'Marka', 'Orska', 'Sigra', 'Tavra', 'Ulfa', 'Yrka', 'Bekka', 'Darra', 'Elka', 'Fyrna', 'Gudra', 'Haldra', 'Isska', 'Kolka', 'Lorra', 'Nykka', 'Oska', 'Raska', 'Skada', 'Vekka', 'Wyla', 'Halde', 'Brekke', 'Torre', 'Ragne', 'Gerra', 'Hekka', 'Jodda', 'Kadra', 'Ludra', 'Mekra', 'Narva', 'Rogga', 'Sveda', 'Tekka', 'Ulda', 'Varra', 'Ygga', 'Brynja', 'Dorra', 'Grenna', 'Hjalda', 'Kerra'],
  },
  catfolk: {
    men: ['Paso', 'Rizo', 'Mavo', 'Tozo', 'Kesho', 'Lavo', 'Baro', 'Dazo', 'Ezro', 'Faro', 'Gizo', 'Hazo', 'Jaro', 'Kazo', 'Lizo', 'Mezo', 'Nazo', 'Pirro', 'Razo', 'Sizo', 'Tazo', 'Vazo', 'Zemo', 'Abin', 'Besin', 'Ketin', 'Mosin', 'Narin', 'Pemin', 'Rakin', 'Selin', 'Tavin', 'Zarin', 'Bash', 'Kosh', 'Mish', 'Pash', 'Tash', 'Vish', 'Zesh', 'Teshon', 'Rimon', 'Nefo', 'Seno', 'Meko', 'Tefin', 'Kheto', 'Saro', 'Neshin', 'Pato'],
    women: ['Mazzi', 'Rasi', 'Tavi', 'Nefi', 'Nefri', 'Tiyi', 'Meti', 'Seshi', 'Pashi', 'Tazzi', 'Mewi', 'Rissi', 'Zessi', 'Vani', 'Lessa', 'Mazza', 'Kitti', 'Sefi', 'Neri', 'Tavia', 'Ressi', 'Zinni', 'Halli', 'Pirri', 'Sesha', 'Tibbi', 'Kessy', 'Lussi', 'Vasha', 'Teshi', 'Zami', 'Rimi', 'Leshi', 'Desi', 'Filli', 'Meshi', 'Nebi', 'Tuyi', 'Keti', 'Sati', 'Hennu', 'Miwa', 'Peshi', 'Rennu', 'Tiri', 'Zaya', 'Kemmi', 'Nisi', 'Mayi', 'Seni',
      'Mosi', 'Talli', 'Rinni', 'Sabi', 'Kiya', 'Neshi', 'Pazi', 'Ruti', 'Sanni', 'Tefi', 'Bessa', 'Dazi', 'Firi', 'Hesi', 'Iyi', 'Juni', 'Kazzi', 'Lomi', 'Mevi', 'Noli', 'Pemi', 'Rizzi', 'Tuli', 'Vessy', 'Yazi', 'Zuli', 'Basi', 'Celi', 'Dessy', 'Fazzi', 'Henni', 'Ilsi', 'Kamy', 'Luzi', 'Mitty', 'Pasi'],
  },
  elf: {
    men: ['Aelvar', 'Caelir', 'Ilmaren', 'Thalvir', 'Faelor', 'Elvaris', 'Nerilan', 'Taelis', 'Aerimel', 'Lirathel', 'Vaelan', 'Ithelis', 'Saerin', 'Mirelan', 'Thaeril', 'Ilvaris', 'Aelorin', 'Filaren', 'Galaeth', 'Haelion', 'Naerion', 'Olvaril', 'Rhaelis', 'Silvaren', 'Tharael', 'Vaerith', 'Lithiel', 'Caeloth', 'Elirian', 'Faelis', 'Ilaren', 'Laethir', 'Maelor', 'Nithiel', 'Orelian', 'Saelthir', 'Thilvar', 'Vaelis', 'Aeldric', 'Eirlan'],
    women: ['Aelwen', 'Calithe', 'Elyra', 'Faelyn', 'Ilsaria', 'Lirelle', 'Maelira', 'Nimrael', 'Saelyn', 'Thaelith', 'Vaelyra', 'Yrielle', 'Ailene', 'Cirelle', 'Eliwen', 'Fialith', 'Iriel', 'Laerith', 'Myrelle', 'Nesaria', 'Olirith', 'Rhialle', 'Siriel', 'Tirelle', 'Aerilith', 'Caelwen', 'Ilvara', 'Lissara', 'Maelith', 'Naeria', 'Saelwen', 'Thirielle', 'Velithe', 'Aelinde', 'Eilaria', 'Faewen', 'Ilithra', 'Lyriane', 'Miraeth', 'Sylane'],
  },
  dragonkin: {
    men: ['Vazrek', 'Khorvan', 'Zarvoth', 'Ixathor', 'Kravek', 'Thazrak', 'Uzvar', 'Valkoth', 'Sorvax', 'Daxeron', 'Khazrak', 'Rovax', 'Zethros', 'Vorkhan', 'Axaros', 'Bazrath', 'Kyrvax', 'Murzoth', 'Orvex', 'Sazrak', 'Tharvok', 'Vexaros', 'Zakhar', 'Draxil', 'Ezkarath', 'Ghazvor', 'Ixoth', 'Korzan', 'Pyrex', 'Ravok', 'Skazar', 'Tazrok', 'Vyrkos', 'Zavrus', 'Arkoth', 'Brazok', 'Khezan', 'Morvax', 'Rakzar', 'Uzkoth'],
    women: ['Zyvra', 'Kezhra', 'Vaxira', 'Ithessa', 'Yrrazha', 'Khessa', 'Zorvya', 'Vezhra', 'Axyra', 'Thravesa', 'Kyzara', 'Morvexa', 'Saxyra', 'Vyrkessa', 'Zhessa', 'Ozvara', 'Tyzra', 'Raxira', 'Ezvessa', 'Kazhyra', 'Vorzhea', 'Ixzara', 'Dravyra', 'Szerra', 'Thyrka', 'Uxessa', 'Zevra', 'Kharessa', 'Vyxa', 'Zirrakha', 'Azvyra', 'Brexa', 'Kyrrha', 'Myxara', 'Ravyssa', 'Sezhyra', 'Thaxa', 'Vazessa', 'Xerra', 'Zykessa'],
  },
  orc: {
    men: ['Grunk', 'Bokh', 'Drukk', 'Gozg', 'Krug', 'Mokh', 'Rugz', 'Urgh', 'Zogh', 'Brakh', 'Dorg', 'Gulk', 'Krosh', 'Mukh', 'Rhog', 'Shok', 'Tuzg', 'Uzg', 'Vrukk', 'Zakh', 'Bargh', 'Grot', 'Kuzg', 'Lugz', 'Narz', 'Okk', 'Ruzk', 'Throk', 'Urzh', 'Gorbuk', 'Ugdush', 'Krazok', 'Muzgor', 'Rugdak', 'Brugor', 'Durgak', 'Ghorz', 'Kharg', 'Morbuk', 'Zurgok'],
    women: ['Ugra', 'Grusha', 'Hozga', 'Kroga', 'Muzga', 'Rukka', 'Uzga', 'Dugra', 'Gorba', 'Hurga', 'Kuzra', 'Lugra', 'Mokka', 'Ruzha', 'Shogga', 'Thurka', 'Uzha', 'Zogga', 'Burga', 'Grokka', 'Ozha', 'Krazha', 'Mozra', 'Bruzga', 'Gushka', 'Ruzgha', 'Shakka', 'Tozga', 'Urka', 'Dogra', 'Ghuzra', 'Kurga', 'Mogra', 'Rokha', 'Shuzra', 'Thogga', 'Ugrakka', 'Zurka', 'Bogra', 'Ghakka'],
  },
};
for (const [race, v] of Object.entries(MORE)) for (const k of ['men', 'women']) for (const n of v[k]) if (!SEEDS[race][k].includes(n)) SEEDS[race][k].push(n);
// Each race's real-language base (D-1103 points 748, 750; the designer may override): real names that share a voice, used to
// train the letter chain. A chain name that is a real name in any fetched source is dropped, so a non-human name never is a human
// one (round 2 found Gaelic and Finnish pools leaking as-is; the drop catches that now). Orcs have no real base on purpose: mapping
// a real people to orcs reads as a slur; their names are our drafts and lua-namegen's syllable grammars only.
// Keys: raw/wikt file stems, raw/wd given-<lang> sources, hist:<old states> (see build-lists.mjs load()).
export const TRAIN = {
  // wolfkin: the old Germanic north (Old Norse, Gothic, Old High German, Old English)
  wolfkin: { men: ['wikt:Old_Norse_male_given_names', 'wd:given-oldnorse:m', 'wikt:Gothic_male_given_names', 'wd:given-gothic:m', 'wikt:Old_High_German_male_given_names', 'wd:given-oldhighgerman:m', 'wikt:Old_English_male_given_names', 'wd:given-oldenglish:m'],
    women: ['wikt:Old_Norse_female_given_names', 'wd:given-oldnorse:f', 'wikt:Gothic_female_given_names', 'wd:given-gothic:f', 'wikt:Old_High_German_female_given_names', 'wd:given-oldhighgerman:f', 'wikt:Old_English_female_given_names', 'wd:given-oldenglish:f'] },
  // catfolk: Basque and Ancient Egyptian
  catfolk: { men: ['wikt:Basque_male_given_names', 'wd:given-egyptian:m', 'hist:egypt:m'], women: ['wikt:Basque_female_given_names', 'wd:given-egyptian:f', 'hist:egypt:f'] },
  // elf: Welsh, Breton, Cornish, Old Irish and Scottish Gaelic
  elf: { men: ['wikt:Welsh_male_given_names', 'wikt:Breton_male_given_names', 'wikt:Old_Irish_male_given_names', 'wd:given-oldirish:m', 'wikt:Scottish_Gaelic_male_given_names', 'wd:given-scottishgaelic:m', 'hist:gael:m'],
    women: ['wikt:Welsh_female_given_names', 'wikt:Breton_female_given_names', 'wikt:Cornish_female_given_names', 'wikt:Old_Irish_female_given_names', 'wd:given-oldirish:f', 'wikt:Scottish_Gaelic_female_given_names', 'wd:given-scottishgaelic:f', 'hist:gael:f'] },
  // dragonkin: the ancient Near East (Akkadian, Sumerian, Hittite, Elamite)
  dragonkin: { men: ['wd:given-akkadian:m', 'wd:given-sumerian:m', 'wd:given-hittite:m', 'wd:given-elamite:m', 'hist:neareast:m'], women: ['wd:given-akkadian:f', 'wd:given-sumerian:f', 'wd:given-hittite:f', 'wd:given-elamite:f', 'hist:neareast:f'] },
  orc: { men: [], women: [] },
};
// Round 4 (D-1103 point 750): real names a race takes as they are. Wolfkin take the archaic Old Norse, Gothic and Old High German
// names (Ulfr, Hrafn-like forms with their old endings); the Northern human Nordic strand keeps the later, common Scandinavian
// names (Halvard, Sigrid), so the two never share a name (one list per name; a name a modern Nordic list holds stays human).
export const OWN = {
  wolfkin: { men: ['wikt:Old_Norse_male_given_names', 'wd:given-oldnorse:m', 'wikt:Gothic_male_given_names', 'wd:given-gothic:m', 'wikt:Old_High_German_male_given_names', 'wd:given-oldhighgerman:m'],
    women: ['wikt:Old_Norse_female_given_names', 'wd:given-oldnorse:f', 'wikt:Gothic_female_given_names', 'wd:given-gothic:f', 'wikt:Old_High_German_female_given_names', 'wd:given-oldhighgerman:f'] },
};
