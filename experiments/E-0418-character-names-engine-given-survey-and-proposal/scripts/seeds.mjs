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
// Real names that share a voice, used only to train the letter chain. A chain name that is a real name in any fetched source is
// dropped, so a non-human name never is a human one. (Round 2 dropped the Gaelic, Finnish and Lithuanian pools: they leaked as-is.)
// Keys are raw/wikt file stems or raw/wd given-<lang> sources (see build-lists.mjs).
export const TRAIN = {
  wolfkin: { men: ['wikt:Old_High_German_male_given_names', 'wikt:Old_Saxon_male_given_names', 'wikt:Gaulish_male_given_names', 'wikt:Gothic_male_given_names'],
    women: ['wikt:Old_High_German_female_given_names'] },
  catfolk: { men: ['wikt:Basque_male_given_names'], women: ['wikt:Basque_female_given_names'] },
  elf: { men: ['wikt:Welsh_male_given_names'], women: ['wikt:Welsh_female_given_names', 'wikt:Breton_female_given_names', 'wikt:Cornish_female_given_names'] },
  dragonkin: { men: [], women: [] },
  orc: { men: [], women: [] },
};
