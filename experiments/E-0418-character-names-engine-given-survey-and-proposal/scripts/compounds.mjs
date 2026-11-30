// Family names of the non-human races: a prefix + a suffix, dealt offline into a fixed list (build-lists.mjs).
// Each race owns its suffixes, so a family name tells the race: -mane is wolfkin, -tusk orc, -scale dragonkin, -whisper elf.
// Catfolk keep one-word trade-house names (a good of the bazaar), no compounds: see the page.
export const COMPOUNDS = {
  wolfkin: {
    means: 'the pack: a colour, a weather or a wood, then a part of the hunter',
    prefix: ['Grey', 'Ash', 'Frost', 'Black', 'Red', 'Moon', 'Storm', 'Long', 'Swift', 'Dusk', 'Night', 'Snow', 'Pine', 'Thorn', 'Rime', 'Fell', 'Wild', 'Mist', 'Hollow', 'Cold', 'Dun', 'Rust', 'Fern', 'Brindle', 'Tall', 'Wind', 'Bramble', 'Birch', 'Hoar', 'Sorrel', 'Tawny', 'Rowan', 'Gale', 'Heath', 'Sleet', 'Ridge'],
    suffix: ['mane', 'fang', 'pelt', 'claw', 'tail', 'paw', 'tooth', 'howl', 'run', 'stride', 'track', 'bite', 'ruff', 'step', 'scent', 'hunt', 'chase', 'brush', 'ear', 'muzzle', 'flank', 'hackle', 'jowl', 'lope', 'prowl', 'trail', 'snarl', 'den', 'coat', 'eye'],
    banned: ['Greymane', 'Frostmane', 'Silvermane', 'Shadowfang', 'Stormfang', 'Longtail', 'Thornclaw', 'Brambleclaw', 'Fernpelt', 'Ashfur', 'Mistpelt', 'Rustpelt', 'Redtail', 'Nightpelt', 'Snowpaw', 'Brindleface', 'Tallpaw', 'Thornpaw', 'Ashpaw', 'Fernpaw', 'Firepaw', 'Moonrun', 'Redeye', 'Redcoat', 'Blackcoat', 'Turncoat', 'Blackeye', 'Longrun', 'Longstep', 'Coldeye', 'Pinetail', 'Snowtrack', 'Heathrun'],
    bannedWhy: 'famous already (Greymane and Frostmane are World of Warcraft; Longtail, Thornclaw, Brambleclaw, Fernpelt, Ashfur and the -paw names are Warriors cats) or an English phrase that reads wrong (Redcoat, Blackeye, Longrun)',
  },
  elf: {
    means: 'an omen of nature: a light, a weather or a tree, then a gentle thing',
    prefix: ['Moon', 'Star', 'Dawn', 'Mist', 'Silver', 'Dusk', 'Fern', 'Willow', 'Sun', 'Rain', 'Dew', 'Song', 'Glimmer', 'Gold', 'Ever', 'Thistle', 'Elder', 'Ivy', 'Lark', 'Swan', 'Hazel', 'Brook', 'Sky', 'Pale', 'Bright', 'Still', 'Dream', 'Linden', 'Aspen', 'Briar', 'Clover', 'Wren', 'Amber', 'Morning', 'Even'],
    suffix: ['whisper', 'bough', 'leaf', 'vale', 'bark', 'bloom', 'willow', 'shade', 'song', 'glade', 'wind', 'light', 'fall', 'mere', 'petal', 'root', 'weave', 'wood', 'gleam', 'branch', 'veil', 'spire', 'glow', 'bower', 'blossom', 'brook', 'thorn', 'star', 'moss', 'dew', 'rill', 'grove', 'sigh'],
    banned: ['Moonshade', 'Starlight', 'Sunlight', 'Moonlight', 'Daylight', 'Rainfall', 'Dewfall', 'Moonfall', 'Starfall', 'Nightfall', 'Evenfall', 'Silverwood', 'Goldleaf', 'Brightwood', 'Evergreen', 'Willowwood', 'Elderwood', 'Rainbow', 'Songbird', 'Skylark', 'Stillwater', 'Moonwhisper', 'Dawnstar', 'Silverthorn', 'Goldthorn', 'Amberglow', 'Sunglow', 'Mistweave', 'Dreamweave', 'Evenglow', 'Morningstar', 'Morningwood', 'Hazelwood', 'Briarwood', 'Elderbloom', 'Starbloom', 'Rainshade'],
    bannedWhy: 'common English words or brands (Starlight, Rainfall, Evergreen, Skylark), Christian cue (Morningstar), a crude joke (Morningwood), or a stock name of web name generators (Moonwhisper)',
  },
  orc: {
    means: 'the clan: a hard thing, then a body part or a weapon',
    prefix: ['Iron', 'Black', 'Red', 'Stone', 'Grim', 'Broken', 'Blood', 'Bone', 'Skull', 'Rock', 'Dust', 'Mud', 'Bitter', 'Burnt', 'Scar', 'War', 'Thunder', 'Crag', 'Rust', 'Gore', 'Flint', 'Dread', 'Boar', 'Bull', 'Coal', 'Mire', 'Tar', 'Spike', 'Gravel', 'Hard', 'Split', 'Torn',
      // round 3: from libtcod's dwarf surname parts (BSD-3-Clause, Mingos)
      'Granite', 'Boulder'],
    suffix: ['jaw', 'tusk', 'hand', 'fist', 'maw', 'hide', 'skull', 'axe', 'back', 'gut', 'foot', 'brow', 'neck', 'hammer', 'cleaver', 'spear', 'scar', 'crusher', 'splitter', 'breaker', 'biter', 'grinder', 'mauler', 'gnasher', 'ripper', 'knuckle', 'shank', 'club', 'hock',
      // round 3: from libtcod's dwarf surname parts (BSD-3-Clause, Mingos)
      'basher', 'smasher', 'cutter', 'carver', 'masher', 'striker'],
    banned: ['Blackhand', 'Bladefist', 'Doomhammer', 'Hellscream', 'Ironfist', 'Ironhide', 'Blackrock', 'Bonecrusher', 'Skullcrusher', 'Skullsplitter', 'Rockbiter', 'Ironback', 'Redback', 'Stoneback', 'Hardback', 'Hardhand', 'Backhand', 'Hardneck', 'Redneck', 'Bullhorn', 'Warhammer', 'Stonehammer', 'Ironhand', 'Ironjaw', 'Ironhorn', 'Bloodhorn', 'Boneshank', 'Hardhide', 'Bullneck', 'Mudfoot', 'Redhand', 'Tarfoot', 'Spikeback', 'Warhorn', 'Grimjaw', 'Gutbuster'],
    bannedWhy: 'famous already (Blackhand, Bladefist, Doomhammer, Hellscream and Blackrock are World of Warcraft; Ironfist and Ironhide are Marvel and Transformers; Rockbiter is The Neverending Story; Warhammer is a brand), or English words that read wrong (Redneck, Backhand, Hardback, Bullhorn)',
  },
  dragonkin: {
    means: 'the hoard line: a gem, a metal or a fire, then a part of the dragon',
    prefix: ['Onyx', 'Jade', 'Ember', 'Garnet', 'Cinder', 'Gold', 'Copper', 'Bronze', 'Brass', 'Ruby', 'Opal', 'Jet', 'Pearl', 'Topaz', 'Slate', 'Smoke', 'Flame', 'Sun', 'Obsidian', 'Cobalt', 'Coral', 'Sable', 'Umber', 'Crimson', 'Azure', 'Ivory', 'Salt', 'Agate', 'Amethyst', 'Basalt', 'Magma', 'Sulfur'],
    suffix: ['scale', 'crest', 'wing', 'talon', 'hoard', 'coil', 'spine', 'flame', 'heart', 'vein', 'crown', 'breath', 'brand', 'forge', 'glare', 'ward', 'horn', 'blaze', 'mantle', 'plume', 'sear', 'pyre', 'gaze', 'spur'],
    banned: ['Goldcrest', 'Sunheart', 'Flameheart', 'Goldheart', 'Brasscrown', 'Goldcrown', 'Sunspur', 'Firebrand', 'Sunward', 'Smokebreath', 'Coppertail', 'Jadeheart', 'Rubyheart', 'Sungaze', 'Goldwing', 'Sunblaze', 'Saltward', 'Smokeheart', 'Pearlheart', 'Coralheart', 'Obsidianheart', 'Sunwing', 'Goldscale', 'Flamewing'],
    bannedWhy: 'English words or brands (Goldcrest is a bird, Goldwing a motorbike, Firebrand a word), or soft "-heart" names that read like a romance novel',
  },
};
// Catfolk: one word, the good of the trade house. No compounds: the good already is the meaning, and joins read cute ("Silkpaw").
export const CATFOLK_HOUSES = ['Saffron', 'Clove', 'Tamarind', 'Velvet', 'Indigo', 'Sesame', 'Copper', 'Anise', 'Cumin', 'Nutmeg', 'Cassia', 'Pepper', 'Ginger', 'Mace', 'Cardamom', 'Fennel', 'Sumac', 'Turmeric', 'Vanilla', 'Amber', 'Musk', 'Cedar', 'Jasmine', 'Henna', 'Kohl', 'Silk', 'Satin', 'Damask', 'Brocade', 'Muslin', 'Calico', 'Chintz', 'Taffeta', 'Linen', 'Cotton', 'Cashmere', 'Mohair', 'Lace', 'Gauze', 'Batik', 'Ikat', 'Paisley', 'Madder', 'Woad', 'Ochre', 'Umber', 'Sienna', 'Vermilion', 'Carmine', 'Cobalt', 'Lapis', 'Tin', 'Brass', 'Bronze', 'Pewter', 'Pearl', 'Coral', 'Jade', 'Opal', 'Agate', 'Quartz', 'Topaz', 'Beryl', 'Carnelian', 'Jasper', 'Cocoa', 'Honey', 'Fig', 'Almond', 'Pistachio', 'Quince', 'Citron', 'Olive', 'Salt', 'Sugar', 'Camphor', 'Balsam', 'Mastic', 'Galangal', 'Alum', 'Borax', 'Wax', 'Ivory', 'Ebony', 'Teak', 'Rosewood', 'Lacquer', 'Enamel', 'Porcelain', 'Vellum', 'Kilim', 'Tassel', 'Bangle', 'Spindle', 'Thimble', 'Juniper', 'Sorrel', 'Myrtle', 'Poppy', 'Betel', 'Areca', 'Senna', 'Oud', 'Benzoin', 'Civet', 'Ambergris', 'Gingham', 'Sateen', 'Velour', 'Tulle', 'Chiffon', 'Organza', 'Pashmina', 'Tartan', 'Twill', 'Jacquard', 'Filigree', 'Cinnabar', 'Malachite', 'Azurite', 'Spinel', 'Peridot', 'Zircon', 'Tourmaline', 'Garnet', 'Lilac', 'Mauve', 'Russet', 'Sepia', 'Saffre',
  // round 4: more goods of the bazaar (family names grow with the given names)
  'Myrrh', 'Licorice', 'Caraway', 'Coriander', 'Tallow', 'Sable', 'Ermine', 'Vetiver', 'Patchouli', 'Bergamot', 'Neroli', 'Orris', 'Styrax', 'Copal', 'Elemi', 'Spikenard', 'Nard', 'Cubeb', 'Fenugreek', 'Nigella', 'Zedoary', 'Tamarisk', 'Apricot', 'Persimmon', 'Lychee', 'Mango', 'Plum', 'Raisin', 'Currant', 'Walnut', 'Hazelnut', 'Chestnut', 'Cashew', 'Coconut', 'Sago', 'Tapioca', 'Barley', 'Millet', 'Sorghum', 'Molasses', 'Treacle', 'Toffee', 'Marzipan', 'Nougat', 'Halva', 'Sherbet', 'Rosewater', 'Attar', 'Rouge', 'Talc', 'Pumice', 'Soapstone', 'Alabaster', 'Onyx', 'Obsidian', 'Amethyst', 'Citrine', 'Sapphire', 'Emerald', 'Ruby', 'Sardonyx', 'Moonstone', 'Turquoise', 'Silver', 'Gilt', 'Electrum', 'Vitriol', 'Sulphur', 'Nitre', 'Natron', 'Gypsum', 'Chalk', 'Felt', 'Fustian', 'Dimity', 'Cambric', 'Samite', 'Sendal', 'Seersucker', 'Pongee', 'Crepe', 'Georgette', 'Voile', 'Moire', 'Ribbon', 'Braid', 'Tinsel', 'Sequin', 'Bead', 'Button', 'Needle', 'Bobbin', 'Shuttle', 'Tapestry', 'Carpet', 'Cushion', 'Lantern', 'Censer', 'Ewer', 'Goblet', 'Flagon', 'Kettle', 'Mortar', 'Sandalwood', 'Cedarwood', 'Agarwood', 'Clay', 'Glaze', 'Glass', 'Crystal', 'Mirror', 'Quill', 'Parchment', 'Ink', 'Sealwax', 'Twine', 'Hemp', 'Jute', 'Sisal', 'Rattan', 'Bamboo', 'Wicker', 'Reed', 'Cork', 'Resin', 'Pitch', 'Amberwax', 'Beeswax', 'Candle', 'Wick', 'Incense', 'Spice', 'Pickle', 'Brine', 'Vinegar', 'Mustard', 'Saltfish', 'Caviar', 'Tea', 'Coffee', 'Cacao', 'Kola', 'Gum'];
// Round 4 (D-1103 point 750): about one elf given name in five is a word compound ("Sharpwood"), a quality then a thing of the
// wood. Its parts are apart from the elf family-name tables, so a given compound never reads as a family name.
export const ELF_GIVEN = {
  elf: {
    men: {
      prefix: ['Sharp', 'Green', 'Fair', 'Quick', 'Soft', 'High', 'Deep', 'Clear', 'Keen', 'Sweet', 'Far', 'Wise', 'Swift', 'True', 'Free', 'Lithe', 'Silent', 'Wild', 'Gentle'],
      suffix: ['arrow', 'bow', 'hart', 'hawk', 'oak', 'reed', 'stag', 'birch', 'ash', 'heron', 'fox', 'larch', 'alder', 'rowan'],
      banned: ['Greenarrow', 'Swiftfox', 'Greenheron', 'Wildfox', 'Sweetbow', 'Highbow', 'Highash', 'Freebow', 'Truebow', 'Farbow', 'Greenoak', 'Wildoak', 'Sharpash'],
    },
    women: {
      prefix: ['Sharp', 'Green', 'Fair', 'Quick', 'Soft', 'High', 'Deep', 'Clear', 'Keen', 'Sweet', 'Far', 'Wise', 'Swift', 'True', 'Free', 'Lithe', 'Silent', 'Wild', 'Gentle'],
      suffix: ['lily', 'rose', 'aster', 'sorrel', 'dove', 'iris', 'sage', 'laurel', 'vine', 'mint', 'rue', 'heather', 'sedge', 'linnet'],
      banned: ['Wildrose', 'Wildmint', 'Wildsage', 'Sweetmint', 'Wildiris', 'Sweetrose', 'Truedove', 'Wisesage', 'Sweetsage', 'Greenmint', 'Truerue', 'Freerue', 'Wildvine', 'Sweetvine'],
    },
    bannedWhy: 'a comic book hero (Green Arrow), an animal, a plant or a brand (swift fox, green heron, wild rose, wild mint, Wildfox), or a phrase that reads as a pun or an English idiom (Wisesage, Truebow)',
  },
};
