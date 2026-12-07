# Archetype data: name, aliases, what, family, gender, source key, preferred traits (best first), clashes
ATT = "https://allthetropes.org/wiki/"
SRC = {
 "STOCK": ATT + "Stock_Characters",
 "HIRED": ATT + "Category:Hired_Guns",
 "CHAR": ATT + "Characterization_Tropes",
 "JP": ATT + "Category:Stock_Japanese_Characters",
 "JERK": ATT + "The_Jerk_Index",
 "EGO": ATT + "Ego_Tropes",
 "EXTRA": ATT + "Extraversion_Tropes",
 "INTRO": ATT + "Introversion_Tropes",
 "FLAW": ATT + "Character_Flaw_Index",
 "CYN": ATT + "Cynicism_Tropes",
 "FEM": ATT + "Category:Always_Female",
 "MALE": ATT + "Category:Always_Male",
 "FAN": ATT + "The_Only_Righteous_Index_of_Fanatics",
 "ELD": ATT + "Category:Elders",
 "VIL": ATT + "Category:Villains",
 "USF": ATT + "Category:Usually_Female",
 "GG": ATT + "Gentle_Giant",
 "TM": ATT + "Team_Mom",
 "MB": ATT + "Manipulative_Bastard",
 "ND": ATT + "Noble_Demon",
 "SV": ATT + "Shrinking_Violet",
 "WEI": ATT + "Wide-Eyed_Idealist",
 "LC": ATT + "Lovable_Coward",
 "BBM": ATT + "Big_Brother_Mentor",
 "SS": ATT + "Smug_Snake",
 "IQ": ATT + "Ice_Queen",
 "SMART": "https://thesmartlocal.jp/types-of-dere/amp",
 "LINGO": "https://lingopie.com/blog/anime-types-of-dere/",
 "WSTOCK": "https://en.wikipedia.org/wiki/Stock_character",
 "COMM": "https://en.wikipedia.org/wiki/Commedia_dell%27arte",
 "THEO": "https://gutenberg.org/cache/epub/58242/pg58242-images.html",
 "GYARU": "https://en.wikipedia.org/wiki/Gyaru",
 "HIMBO": "https://en.wikipedia.org/wiki/Himbo",
 "CHUNI": "https://en.wikipedia.org/wiki/Ch%C5%ABniby%C5%8D",
 "MILES": "https://en.wikipedia.org/wiki/Miles_gloriosus",
 "ART": "art table",
}

A = [
# ---- warm
("sweetheart", ["gentle soul", "kind heart"], "Soft, forgiving and kind to everyone, but stubborn once they decide to protect someone.", "warm", "any", "ART", ["Kind", "Patient", "Calm", "Chaste"], ["Cruel", "Wrathful", "Deceitful"]),
("innocent sweetheart", ["ingenue", "naive everygirl", "pure soul"], "Trusting and sweet, sees the best in everyone and is easily fooled.", "warm", "any", "FEM", ["Honest", "Chaste", "Kind", "Humble"], ["Cynical", "Deceitful", "Cruel"]),
("gentle giant", ["soft giant"], "Huge and fearsome-looking, but gentle, careful and slow to anger.", "warm", "any", "GG", ["Kind", "Calm", "Patient", "Brave"], ["Cruel", "Wrathful"]),
("team mom", ["mama bear", "mother hen", "earth mother"], "Fusses over everyone, feeds them, scolds them and keeps the group together.", "warm", "woman", "TM", ["Kind", "Diligent", "Gregarious", "Patient"], ["Cruel", "Lazy"]),
("onee-san", ["cool big sis", "onee-sama", "big sister type"], "Mature, teasing and doting; looks after everyone with amused, unflappable calm.", "warm", "woman", "FEM", ["Calm", "Kind", "Lustful", "Patient"], ["Craven", "Fickle"]),
("big brother mentor", ["aniki", "big bro"], "Friendly older comrade who backs you up, advises you, and corrects you with a punch.", "warm", "man", "BBM", ["Brave", "Gregarious", "Honest", "Kind"], ["Craven", "Deceitful", "Cruel"]),
("daddy", ["a father to his men", "papa wolf", "war-father"], "Stern, steady and quietly caring; protects the young ones like his own children.", "warm", "man", "MALE", ["Patient", "Stubborn", "Kind", "Temperate"], ["Fickle", "Craven"]),
("nice guy", ["dogged nice guy", "good egg"], "Warm, helpful and generous; fixes your problems before you ask.", "warm", "man", "EXTRA", ["Kind", "Humble", "Diligent", "Gregarious"], ["Cruel", "Deceitful", "Greedy"]),
("yamato nadeshiko", ["oujoudere", "proper lady"], "Graceful, modest and devoted; gentle manners over a spine of steel.", "warm", "woman", "JP", ["Chaste", "Humble", "Patient", "Temperate"], ["Lustful", "Reckless", "Wrathful"]),
("gentleman", ["officer and a gentleman", "old school chivalry"], "Courteous, poised and correct to everyone, friend or foe.", "warm", "man", "MALE", ["Temperate", "Chaste", "Calm", "Honest"], ["Reckless"]),
# ---- earnest
("earnest hard worker", ["workaholic", "married to the job", "hard worker"], "Tireless and sincere; never stops working and never cuts a corner.", "earnest", "any", "FLAW", ["Diligent", "Honest", "Humble", "Temperate"], ["Lazy"]),
("earnest rookie", ["eager rookie", "plucky newbie", "goudere", "the determinator"], "Eager, green and desperate to prove themselves; never gives up.", "earnest", "any", "ART", ["Diligent", "Humble", "Reckless", "Brave"], ["Lazy", "Cynical"]),
("wide-eyed idealist", ["pollyanna", "starry-eyed dreamer"], "Believes the best of people and the world, far more than is wise.", "earnest", "any", "WEI", ["Zealous", "Honest", "Kind"], ["Cynical", "Cruel"]),
("loyal retainer", ["battle butler", "old retainer", "sworn sword"], "Solemn, dutiful and devoted unto death to the one they serve.", "earnest", "any", "ELD", ["Stubborn", "Zealous", "Humble", "Diligent"], ["Fickle", "Deceitful"]),
("hot-blooded", ["hot-blooded hero", "fiery hero"], "Loud, passionate and fearless; charges in heart-first and burns for every cause.", "earnest", "any", "EXTRA", ["Wrathful", "Brave", "Zealous", "Reckless"], ["Craven", "Calm"]),
("knight in shining armor", ["white knight", "chivalrous knight"], "Noble, brave and honourable; protects the weak simply because it is right.", "earnest", "any", "MALE", ["Brave", "Chaste", "Honest"], ["Craven", "Deceitful", "Cruel"]),
("hero otaku", ["starstruck fan", "loony fan", "hero worshipper"], "Starry-eyed admirer who gushes over the company's heroes to their faces.", "earnest", "any", "STOCK", ["Gregarious", "Zealous", "Humble"], ["Cynical", "Proud"]),
# ---- shy
("dandere", ["the quiet one", "cute mute"], "Silent and shy with strangers, warm and talkative once they trust you.", "shy", "any", "SMART", ["Quiet", "Humble", "Craven"], ["Gregarious", "Proud"]),
("shrinking violet", ["wallflower", "apologises a lot"], "Timid and self-effacing; tries to vanish into the background.", "shy", "any", "SV", ["Craven", "Humble", "Quiet"], ["Proud", "Gregarious", "Reckless"]),
("hajidere", ["blusher"], "Friendly enough, but turns red and tongue-tied the moment feelings come up.", "shy", "any", "LINGO", ["Chaste", "Humble", "Honest"], ["Lustful", "Proud"]),
("recluse", ["hermit", "hikikomori"], "Awkward and withdrawn; avoids people but is secretly kind.", "shy", "any", "INTRO", ["Quiet", "Temperate", "Craven"], ["Gregarious"]),
("klutz", ["dojikko", "cute clumsy girl"], "Sweet, flustered and clumsy; trips over everything but tries so hard.", "shy", "any", "JP", ["Reckless", "Diligent", "Humble"], ["Calm", "Proud"]),
("extreme doormat", ["undere", "people-pleaser"], "Agrees to everything and cannot say no, even when used.", "shy", "any", "FLAW", ["Fickle", "Humble", "Craven"], ["Proud", "Stubborn", "Cruel"]),
# ---- cheerful
("genki", ["genki girl", "keet", "bubbly"], "Bursting with energy and cheer; loud, excitable and never sits still.", "cheerful", "any", "EXTRA", ["Gregarious", "Reckless", "Diligent"], ["Quiet", "Calm", "Lazy"]),
("deredere", ["sunshine", "best-friend type"], "Openly affectionate, friendly and easygoing with everyone; rarely jealous.", "cheerful", "any", "SMART", ["Kind", "Gregarious", "Honest"], ["Cruel", "Cynical", "Quiet"]),
("airhead", ["the ditz", "bakadere", "the fool"], "Dreamy, sunny and empty-headed; blunders through life on pure luck.", "cheerful", "any", "FLAW", ["Fickle", "Lazy", "Honest"], ["Deceitful"]),
("gyaru", ["gal"], "Flashy, bold and cheerful; does her own thing and wins everyone over.", "cheerful", "woman", "GYARU", ["Gregarious", "Fickle", "Greedy", "Lustful"], ["Quiet", "Chaste"]),
("boisterous bruiser", ["the big guy", "hearty brawler"], "Big, loud and jolly; loves a good fight, a good drink and good company.", "cheerful", "any", "EXTRA", ["Brave", "Gregarious", "Greedy"], ["Quiet", "Craven"]),
("himbo", ["golden himbo", "lovable lunk"], "Big, handsome, simple and sweet; not bright, but loyal to the bone.", "cheerful", "man", "HIMBO", ["Kind", "Honest", "Brave"], ["Deceitful", "Cruel", "Cynical"]),
("foodie", ["big eater"], "Jolly, hungry and generous; happiest when everyone is well fed.", "cheerful", "any", "STOCK", ["Greedy", "Gregarious", "Kind"], ["Temperate"]),
("showman", ["glory hound", "show-off", "the ham"], "Flamboyant and dramatic; lives for applause and plays every moment to a crowd.", "cheerful", "any", "STOCK", ["Proud", "Gregarious", "Reckless"], ["Quiet", "Humble"]),
("tomboy", ["bokukko", "one of the boys", "ladette", "spirited competitor"], "Blunt, sporty and competitive; one of the lads and hates being fussed over.", "cheerful", "woman", "STOCK", ["Stubborn", "Brave", "Honest"], ["Craven", "Deceitful"]),
# ---- proud
("tsundere", ["tsun-tsun", "bodere"], "Prickly and proud on the outside, soft and caring underneath; denies it fiercely.", "proud", "any", "LINGO", ["Proud", "Wrathful", "Kind", "Stubborn"], ["Humble", "Calm"]),
("ojou-sama", ["ojou", "rich girl"], "Haughty, elegant noblewoman; commanding and pampered, but brave when it counts.", "proud", "woman", "FEM", ["Proud", "Brave", "Greedy", "Calm"], ["Humble"]),
("himedere", ["princess type"], "Spoiled and entitled; expects to be treated like royalty at all times.", "proud", "woman", "LINGO", ["Lazy", "Proud", "Fickle"], ["Humble", "Diligent"]),
("kamidere", ["god complex", "a god am I"], "Utterly sure of their own superiority; expects devotion, not friendship.", "proud", "any", "LINGO", ["Proud", "Zealous", "Cruel"], ["Humble", "Craven"]),
("narcissist", ["idol / diva", "prima donna", "the exquisite", "fighting narcissist"], "Vain, theatrical and in love with their own reflection; sulks without admiration.", "proud", "any", "EGO", ["Proud", "Lustful", "Fickle"], ["Humble"]),
("aloof prince", ["oujidere", "prince type"], "Regal and distant; polite to everyone and close to no one.", "proud", "man", "LINGO", ["Proud", "Quiet", "Patient"], ["Humble", "Gregarious"]),
("proud warrior", ["proud warrior race guy", "honour-bound fighter"], "Fierce, honourable and proud; lives for glory and a worthy fight.", "proud", "any", "STOCK", ["Brave", "Proud", "Honest"], ["Craven", "Deceitful"]),
("know-it-all", ["insufferable genius", "il dottore", "the pedant"], "Lectures and corrects everyone, and is right just often enough to be unbearable.", "proud", "any", "EGO", ["Proud", "Stubborn", "Diligent"], ["Humble"]),
# ---- cold
("kuudere", ["cool beauty", "the spock", "emotionless"], "Cool, blunt and unreadable; shows care in quiet deeds, never words.", "cold", "any", "SMART", ["Calm", "Quiet", "Honest"], ["Gregarious", "Fickle", "Wrathful"]),
("ice queen", ["defrosting ice queen", "snow queen"], "Frosty, distant and proud; keeps everyone at arm's length.", "cold", "woman", "IQ", ["Cruel", "Chaste", "Proud", "Calm"], ["Gregarious", "Reckless"]),
("lone wolf", ["I work alone", "misunderstood loner", "aloof ally"], "Keeps to themselves, trusts no one, and does things their own way.", "cold", "any", "INTRO", ["Quiet", "Stubborn", "Cynical"], ["Gregarious"]),
("mysterious", ["enigma", "mysterious waif"], "Cryptic, soft-spoken and amused; always seems to know more than they say.", "cold", "any", "STOCK", ["Deceitful", "Quiet", "Patient"], ["Gregarious", "Reckless"]),
("cool guy", ["unflappable", "danger deadpan"], "Unhurried and unflappable; nothing rattles them and nothing impresses them.", "cold", "man", "STOCK", ["Calm", "Brave", "Lazy"], ["Craven", "Wrathful"]),
("paranoid", ["the suspicious man", "conspiracy theorist"], "Trusts nobody, checks everything twice, and suspects every kindness.", "cold", "any", "THEO", ["Cynical", "Craven", "Patient"], ["Gregarious"]),
# ---- mean
("jerk with a heart of gold", ["jerkass facade"], "Rude, abrasive and selfish on the surface, but comes through when it matters.", "mean", "any", "JERK", ["Cynical", "Wrathful", "Brave", "Proud"], ["Deceitful"]),
("gruff grump", ["grumpy bear", "the surly man"], "Gruff, short-tempered and blunt; complains constantly, never lets you down.", "mean", "any", "FLAW", ["Wrathful", "Honest", "Diligent", "Quiet"], ["Fickle", "Deceitful"]),
("smug tease", ["sassy brat", "little miss snarker"], "Cheeky, smug and sassy; loves getting a rise out of you.", "mean", "any", "USF", ["Proud", "Reckless", "Gregarious", "Cruel"], ["Humble", "Quiet"]),
("hinedere", [], "Cynical, sarcastic and condescending; keeps sneering even after warming to you.", "mean", "any", "SMART", ["Cynical", "Proud", "Quiet"], ["Humble", "Zealous"]),
("brutally honest", ["the tactless man", "blunt instrument"], "Says exactly what they think, always, and never softens a word.", "mean", "any", "FLAW", ["Honest", "Cruel", "Stubborn"], ["Deceitful"]),
("spoiled rich snob", ["rich bitch", "royal brat", "upper class twit"], "Pampered, snobbish and rude to anyone beneath them, which is everyone.", "mean", "any", "JERK", ["Greedy", "Proud", "Lazy", "Cruel"], ["Humble", "Kind"]),
("bad boy", ["bastard boyfriend", "rebel"], "Cocky, defiant and dangerous; laughs at every rule and every chain.", "mean", "man", "MALE", ["Reckless", "Lustful", "Proud"], ["Humble", "Craven"]),
("bully", ["the rough", "jerk jock", "jerkass"], "Coarse, loud and pushy; picks on whoever is smaller.", "mean", "any", "THEO", ["Cruel", "Wrathful", "Gregarious"], ["Kind", "Humble"]),
("sourpuss", ["the thankless man", "the grinch", "killjoy"], "Finds fault in every kindness and every party; never pleased.", "mean", "any", "THEO", ["Cynical", "Temperate", "Stubborn"], ["Gregarious"]),
("queen bee", ["alpha bitch", "mean girl"], "Popular, poised and vicious; rules any group and crushes rivals with a smile.", "mean", "woman", "JERK", ["Gregarious", "Cruel", "Proud", "Deceitful"], ["Humble", "Quiet"]),
# ---- cruel
("sadist", ["sadistic villain", "do-S"], "Enjoys others' pain and mishaps; toys with people like a cat with mice.", "cruel", "any", "ART", ["Cruel", "Patient", "Calm"], ["Kind"]),
("yandere", ["obsessive lover"], "Sweet and devoted until someone threatens their beloved, then violently possessive.", "cruel", "any", "LINGO", ["Zealous", "Lustful", "Cruel"], ["Fickle", "Cynical"]),
("psycho for hire", ["ax-crazy", "cute and psycho"], "Unhinged and gleeful; kills for fun and needs only a paycheck as an excuse.", "cruel", "any", "HIRED", ["Cruel", "Reckless", "Fickle", "Greedy"], ["Calm", "Kind"]),
("blood knight", ["battle junkie"], "Lives for the thrill of battle; peace bores them to tears.", "cruel", "any", "FLAW", ["Brave", "Reckless", "Wrathful"], ["Craven"]),
("combat sadomasochist", [], "Loves pain on both ends of the blade; every wound is a thrill.", "cruel", "any", "FLAW", ["Lustful", "Reckless"], ["Craven", "Chaste"]),
("affably evil", ["polite monster", "smiling villain"], "Polite, charming and friendly, and utterly ruthless underneath.", "cruel", "any", "VIL", ["Calm", "Gregarious", "Cruel"], ["Kind", "Wrathful"]),
("noble demon", ["villain with standards"], "Wicked and proud of it, but keeps their word and their lines.", "cruel", "any", "ND", ["Cruel", "Honest", "Proud"], ["Deceitful", "Craven"]),
("vengeful", ["best served cold", "the resenter"], "Never forgets a slight and repays each one exactly, with interest.", "cruel", "any", "FLAW", ["Patient", "Wrathful", "Stubborn"], ["Kind", "Fickle"]),
("control freak", ["bad boss", "tyrant"], "Needs everyone and everything under their thumb and cannot bear disorder.", "cruel", "any", "STOCK", ["Diligent", "Cruel", "Stubborn"], ["Lazy", "Humble"]),
# ---- sly
("trickster", ["the prankster", "karmic trickster", "harlequin", "class clown"], "Playful, mischievous and sly; lives to fool, prank and outwit.", "sly", "any", "STOCK", ["Deceitful", "Fickle", "Gregarious"], ["Honest"]),
("smiling schemer", ["genial plotter"], "Genial, patient and smiling, and always two moves ahead.", "sly", "any", "ART", ["Patient", "Deceitful", "Gregarious"], ["Honest", "Reckless"]),
("manipulator", ["manipulative bastard", "schemer", "puppet master"], "Cold and calculating; plays people's feelings like pieces on a board.", "sly", "any", "MB", ["Deceitful", "Calm", "Cruel"], ["Honest", "Reckless"]),
("smug snake", [], "Smug, sarcastic and sure they are cleverer than everyone, which they are not.", "sly", "any", "SS", ["Proud", "Deceitful", "Craven"], ["Humble", "Honest"]),
("lovable rogue", ["sly rogue", "gentleman thief", "scapino", "scoundrel"], "Charming, roguish and light-fingered, yet oddly decent at heart.", "sly", "any", "HIRED", ["Greedy", "Deceitful", "Kind"], ["Cruel"]),
("flatterer", ["sycophant", "toady", "yes-man", "the affable man"], "Fawning and agreeable to anyone with power, always angling for advantage.", "sly", "any", "THEO", ["Craven", "Deceitful", "Humble"], ["Proud", "Honest"]),
("two-faced", ["the dissembler", "the backbiter", "dorodere", "usodere"], "Sweet to your face, vicious behind your back.", "sly", "any", "THEO", ["Deceitful", "Cruel", "Fickle"], ["Honest"]),
("smooth talker", ["con man", "silver tongue", "the charmer"], "Silver-tongued and charming; could sell you your own boots.", "sly", "any", "STOCK", ["Gregarious", "Deceitful", "Greedy"], ["Quiet", "Honest"]),
# ---- greedy
("heartless sellsword", ["professional killer", "cold mercenary"], "Cold, dry and businesslike; fights for coin and nothing else.", "greedy", "any", "ART", ["Greedy", "Cynical", "Cruel"], ["Zealous", "Kind"]),
("in it for the money", ["only in it for the money", "coin-counter"], "Cheerfully mercenary; loyal to whoever pays best, and honest about it.", "greedy", "any", "HIRED", ["Greedy", "Honest", "Cynical"], ["Zealous"]),
("miser", ["the scrooge", "pantalone", "the penurious man", "the mean man"], "Stingy to the bone; counts every copper and begrudges every expense.", "greedy", "any", "THEO", ["Greedy", "Stubborn", "Cynical"], ["Reckless"]),
("kanedere", ["gold digger"], "Affectionate exactly as far as your purse reaches; loves wealth and status first.", "greedy", "any", "LINGO", ["Greedy", "Lustful", "Fickle"], ["Temperate", "Humble"]),
("freeloader", ["the shameless man", "moocher"], "Shameless and cheerful; eats your food, borrows your coin, never pays back.", "greedy", "any", "THEO", ["Lazy", "Greedy", "Gregarious"], ["Diligent"]),
("opportunist", ["the corruptible", "fair-weather friend", "turncoat"], "Goes wherever the advantage is; loyal only to the winning side.", "greedy", "any", "FLAW", ["Fickle", "Greedy", "Craven"], ["Stubborn", "Zealous"]),
# ---- lazy
("lazy slacker", ["lazy bum", "darudere", "procrastinator"], "Lazy, drowsy and unbothered; does the bare minimum and somehow gets away with it.", "lazy", "any", "FLAW", ["Lazy", "Fickle", "Cynical"], ["Diligent", "Zealous"]),
("laid-back", ["lazy / laid-back", "easygoing", "cool old guy"], "Relaxed and carefree; nothing is worth hurrying or worrying over.", "lazy", "any", "ART", ["Calm", "Lazy", "Patient", "Temperate"], ["Wrathful", "Zealous"]),
("brilliant but lazy", ["lazy genius"], "Gifted and sharp, and too idle to use it unless forced.", "lazy", "any", "FLAW", ["Lazy", "Proud", "Cynical"], ["Diligent"]),
("nemuidere", ["heavy sleeper", "sleepyhead"], "Always drowsy, dozing anywhere, and only half awake at the best of times.", "lazy", "any", "LINGO", ["Lazy", "Quiet", "Calm"], ["Reckless", "Diligent", "Wrathful"]),
("drunkard", ["town drunk", "the alcoholic", "cheerful drunk"], "Merry, rumpled and rarely sober; the bottle comes first, then the job.", "lazy", "any", "FLAW", ["Greedy", "Lazy", "Gregarious"], ["Temperate"]),
# ---- zealous
("zealot", ["true believer", "the fundamentalist"], "Devout and fervent; their faith answers every question.", "zealous", "any", "FAN", ["Zealous", "Stubborn", "Chaste"], ["Cynical", "Fickle"]),
("knight templar", ["well-intentioned extremist", "principles zealot"], "So sure they are righteous that any cruelty becomes justified.", "zealous", "any", "FAN", ["Zealous", "Cruel", "Wrathful"], ["Cynical", "Fickle"]),
("crusader", ["church militant", "holy warrior"], "Fighting faithful; carries their creed into every battle, sword first.", "zealous", "any", "STOCK", ["Zealous", "Brave", "Wrathful"], ["Craven", "Cynical"]),
("holy saint", ["serene saint", "living saint"], "Serene, gentle and devout; radiates calm goodness, with a sly earthy streak.", "zealous", "any", "ART", ["Zealous", "Calm", "Kind", "Patient", "Chaste"], ["Cruel", "Wrathful"]),
("obsessive", ["single-minded", "one-track mind"], "Fixated on one thing, utterly devoted to it, and blind to the rest.", "zealous", "any", "ART", ["Zealous", "Diligent", "Stubborn"], ["Fickle", "Lazy"]),
("honor-bound", ["honor before reason", "lawful stupid"], "Keeps every oath and code, even when it costs everything.", "zealous", "any", "FAN", ["Honest", "Stubborn", "Chaste"], ["Deceitful", "Fickle"]),
("superstitious", ["the superstitious man", "omen-reader"], "Reads omens in everything and fears every unlucky sign.", "zealous", "any", "THEO", ["Craven", "Zealous", "Fickle"], ["Cynical"]),
# ---- cowardly
("lovable coward", ["cowardly comic"], "Runs from every danger without shame, and is somehow endearing about it.", "cowardly", "any", "LC", ["Craven", "Gregarious", "Lazy"], ["Brave", "Proud"]),
("cowardly lion", [], "Terrified of everything, but stands their ground when friends need them.", "cowardly", "any", "CHAR", ["Craven", "Kind", "Diligent"], ["Cruel"]),
("nervous wreck", ["worrywart", "the ditherer"], "Jittery, anxious and always expecting the worst.", "cowardly", "any", "FLAW", ["Craven", "Fickle", "Quiet"], ["Calm", "Reckless", "Brave"]),
("dirty coward", ["the craven"], "Saves their own skin first and will throw anyone to the wolves.", "cowardly", "any", "FLAW", ["Craven", "Cruel", "Greedy"], ["Brave", "Kind", "Honest"]),
("braggart soldier", ["miles gloriosus", "il capitano", "the braggart"], "Boasts of great deeds and terrible strength, then vanishes when the fighting starts.", "cowardly", "any", "MILES", ["Proud", "Craven", "Deceitful"], ["Humble", "Quiet"]),
("paper tiger", ["all bark, no bite"], "Loud and threatening until someone calls their bluff.", "cowardly", "any", "FLAW", ["Wrathful", "Craven", "Gregarious"], ["Calm", "Brave"]),
# ---- chaotic
("cloudcuckoolander", ["space case", "the wonka"], "Lives in their own odd world; says baffling things that are sometimes brilliant.", "chaotic", "any", "CHAR", ["Fickle", "Quiet", "Honest"], ["Cynical"]),
("chuunibyou", ["delusions of grandeur"], "Grandiose and theatrical; convinced they hold secret powers and a dark destiny.", "chaotic", "any", "CHUNI", ["Zealous", "Proud", "Reckless"], ["Cynical", "Humble"]),
("mad scientist", ["genius scientist", "gadgeteer genius", "absent-minded professor"], "Brilliant, obsessive and reckless; would blow up the camp for a breakthrough.", "chaotic", "any", "WSTOCK", ["Reckless", "Diligent", "Zealous"], ["Lazy"]),
("wild barbarian", ["wild child"], "Wild, loud and untamed; acts on instinct, fights joyfully, and laughs at rules.", "chaotic", "any", "STOCK", ["Reckless", "Lustful", "Honest"], ["Calm", "Craven"]),
("berserker", ["battle frenzy", "battle-mad warrior"], "Quiet off the field; in a fight a red frenzy takes them, and they swing until nothing stands.", "chaotic", "any", "STOCK", ["Wrathful", "Reckless", "Brave"], ["Calm", "Craven"]),  # D-1103 point 1203
("delinquent", ["yankee", "sukeban", "japanese delinquent"], "Rough, cocky and quick with their fists, but fiercely loyal to their crew.", "chaotic", "any", "JP", ["Wrathful", "Kind", "Reckless"], ["Calm", "Craven"]),
("loose cannon", ["leeroy jenkins", "fearless fool"], "Impulsive and explosive; acts first and thinks never.", "chaotic", "any", "FLAW", ["Reckless", "Wrathful", "Fickle"], ["Patient", "Calm"]),
("mood swinger", ["drama queen"], "Laughing one moment, sobbing or raging the next; every feeling is huge.", "chaotic", "any", "FLAW", ["Fickle", "Wrathful", "Lustful"], ["Calm", "Patient"]),
("gambler", ["gambling addict", "the gambler"], "Lives for the risk; bets coin, limbs and luck on every throw.", "chaotic", "any", "FLAW", ["Reckless", "Greedy", "Fickle"], ["Patient", "Temperate"]),
("dumb muscle", ["big lug", "brainless brawler"], "Big, strong and simple; meets every problem with brute force.", "chaotic", "any", "CHAR", ["Brave", "Honest", "Wrathful"], ["Deceitful", "Patient"]),
# ---- lustful
("lecher", ["handsome lech", "chivalrous pervert", "dirty old man"], "Flirty, shameless and charming; ogles everyone and flirts with anything.", "lustful", "any", "STOCK", ["Lustful", "Lazy", "Gregarious"], ["Chaste"]),
("lusty", ["lovable sex maniac", "bawdy"], "Bawdy, frank and unashamed; enjoys pleasure loudly and openly.", "lustful", "any", "STOCK", ["Lustful", "Honest", "Greedy"], ["Chaste", "Quiet"]),
("casanova", ["the casanova", "serial romeo", "rake", "playboy"], "Smooth, confident seducer who collects hearts and keeps none.", "lustful", "any", "STOCK", ["Lustful", "Fickle", "Deceitful"], ["Chaste", "Quiet"]),
("femme fatale", ["seductress", "black widow"], "Seductive, dangerous and scheming; uses charm as a blade.", "lustful", "woman", "STOCK", ["Lustful", "Deceitful", "Cruel", "Calm"], ["Chaste", "Honest"]),
("yottadere", ["tipsy flirt"], "Constantly tipsy and flirtatious, but sobers up when someone they love is in danger.", "lustful", "any", "SMART", ["Lustful", "Lazy", "Greedy"], ["Temperate", "Chaste"]),
("kekkondere", ["marriage-mad"], "Falls hard and fast and is planning the wedding by the second meeting.", "lustful", "any", "SMART", ["Lustful", "Zealous", "Reckless"], ["Cynical"]),
("shameless flirt", ["hiyakasudere", "playful tease"], "Teases, winks and flirts lightly with everyone, just to see them blush.", "lustful", "any", "LINGO", ["Lustful", "Gregarious", "Fickle"], ["Chaste", "Quiet"]),
("secret pervert", ["covert pervert", "mutsuri"], "Prim and proper in public, with a very dirty mind behind it.", "lustful", "any", "STOCK", ["Lustful", "Quiet", "Deceitful"], ["Chaste"]),
# ---- weary
("jaded cynic", ["the cynic", "bishop cynic", "cynical mentor"], "Dry, weary and sharp-eyed; has seen it all and believes none of it.", "weary", "any", "CYN", ["Cynical", "Calm", "Temperate"], ["Zealous"]),
("deadpan snarker", ["the snark knight"], "Meets every crisis with a dry, sarcastic one-liner.", "weary", "any", "FLAW", ["Cynical", "Calm", "Honest"], ["Zealous"]),
("knight in sour armor", ["sour supporter"], "Grumbles that the world is rotten, then does the right thing anyway.", "weary", "any", "CYN", ["Cynical", "Kind", "Brave"], ["Cruel", "Deceitful"]),
("curmudgeon", ["grumpy old man", "ancient sage", "old windbag", "cranky neighbor"], "Crotchety, long-winded and contrary; complains about everything, wiser than they look.", "weary", "any", "ELD", ["Stubborn", "Wrathful", "Cynical"], ["Fickle"]),
("shundere", ["the eeyore", "pierrot", "sad clown"], "Gloomy and melancholic for no clear reason; rarely smiles, never quite gives up.", "weary", "any", "SMART", ["Quiet", "Lazy", "Humble"], ["Gregarious", "Reckless"]),
("tough survivor", ["zen survivor", "hardened survivor"], "Hard, wry and self-reliant; has lived through worse and expects to again.", "weary", "any", "INTRO", ["Temperate", "Brave", "Stubborn"], ["Craven"]),
("stepford smiler", ["forced smile"], "All bright smiles and cheer on the surface, hiding a deep well of pain.", "weary", "any", "EXTRA", ["Deceitful", "Gregarious", "Patient"], ["Wrathful", "Honest"]),
("death seeker", ["fatalist"], "Fearless because they no longer care whether they survive.", "weary", "any", "STOCK", ["Reckless", "Cynical", "Brave"], ["Craven"]),
# ---- stoic
("the stoic", ["stoic warrior", "man of few words"], "Grave, disciplined and silent; feels deeply and shows almost nothing.", "stoic", "any", "INTRO", ["Quiet", "Calm", "Temperate", "Chaste"], ["Fickle", "Wrathful", "Gregarious"]),
("consummate professional", ["the professional", "cold professional"], "Precise, unemotional and reliable; does the job right and leaves.", "stoic", "any", "HIRED", ["Diligent", "Temperate", "Quiet"], ["Reckless", "Lazy"]),
("strict disciplinarian", ["drill sergeant nasty", "stickler"], "Severe and exacting; demands perfect order from everyone, themselves first.", "stoic", "any", "STOCK", ["Diligent", "Stubborn", "Chaste"], ["Lazy", "Fickle"]),
("strict perfectionist", ["the perfectionist", "neat freak", "craftsman"], "Exacting and tireless; nothing is ever quite good enough.", "stoic", "any", "FLAW", ["Patient", "Diligent", "Proud"], ["Lazy", "Reckless"]),
("zen master", ["elderly sensei", "serene sage", "hermit guru"], "Serene, patient and wise; nothing disturbs the still water of their mind.", "stoic", "any", "ELD", ["Temperate", "Patient", "Calm", "Humble", "Chaste"], ["Wrathful", "Reckless", "Greedy"]),
("silent protector", ["beware the quiet ones", "mysterious protector"], "Quiet, watchful and gentle until someone threatens those they guard.", "stoic", "any", "INTRO", ["Quiet", "Brave", "Kind"], ["Craven"]),
("the reliable one", ["the rock", "steady hand"], "Steady, dependable and level-headed; the one everyone leans on.", "stoic", "any", "STOCK", ["Honest", "Temperate", "Diligent", "Humble"], ["Fickle", "Reckless", "Lazy"]),
]

# ======== designer rulings 2026-11-14 (atomic labels) ========
_I = {e[0]: i for i, e in enumerate(A)}
def _get(n): return list(A[_I[n]])
def _set(n, **kw):
    e = _get(n)
    keys = ["name", "aliases", "what", "family", "gender", "src", "pref", "clashes"]
    for k, v in kw.items(): e[keys.index(k)] = v
    A[_I[n]] = tuple(e)
def _rename(old, new, extra_aliases=(), **kw):
    e = _get(old)
    al = [old] + [a for a in e[1] if a not in (new, old)] + list(extra_aliases)
    _set(old, name=new, aliases=al, **kw)
    _I[new] = _I.pop(old)
def _drop(n): A[_I[n]] = None
def _add(*e):
    A.append(tuple(e)); _I[e[0]] = len(A) - 1

RENAMES = {}
_drop("brilliant but lazy")
_add("genius", ["brilliant but lazy", "boy genius", "girl genius"], "Gifted and sharp, sure of it, and usually a step ahead of everyone.", "proud", "any", "FLAW", ["Proud", "Cynical", "Calm"], [])
RENAMES["brilliant but lazy"] = ["genius", "slacker"]
_rename("psycho for hire", "psycho", what="Unhinged and gleeful; enjoys violence and needs only the thinnest excuse."); RENAMES["psycho for hire"] = ["psycho"]
_rename("in it for the money", "mercenary professional", ["hired gun"], what="Works for whoever pays, plainly and without grudge; the job is the job."); RENAMES["in it for the money"] = ["mercenary professional"]
_set("mercenary professional", aliases=["hired gun", "in it for the money", "only in it for the money", "coin-counter"])
_rename("combat sadomasochist", "masochist", what="Relishes pain and hardship; every wound and ordeal is a thrill."); RENAMES["combat sadomasochist"] = ["masochist"]
_rename("lovable coward", "coward", ["cowardly lion", "dirty coward", "the craven"], what="Afraid of danger and quick to run; their own skin comes first.", pref=["Craven", "Lazy", "Greedy"], clashes=["Brave"])
_drop("cowardly lion"); _drop("dirty coward")
for o in ("lovable coward", "cowardly lion", "dirty coward"): RENAMES[o] = ["coward"]
_rename("jerk with a heart of gold", "jerk", ["jerkass"], what="Rude, abrasive and self-centred; always says the nastiest thing first."); RENAMES["jerk with a heart of gold"] = ["jerk"]
_set("bully", aliases=["the rough", "jerk jock"])
_drop("knight in sour armor"); RENAMES["knight in sour armor"] = ["cynic"]
_drop("noble demon"); RENAMES["noble demon"] = ["honor-bound", "affably evil"]
_rename("earnest hard worker", "workaholic", what="Tireless and sincere; never stops working and never cuts a corner."); RENAMES["earnest hard worker"] = ["workaholic"]
_set("workaholic", aliases=["earnest hard worker", "married to the job", "hard worker"])
_add("rookie", ["greenhorn", "new blood"], "Green and untested, eager or nervous, still learning how anything works.", "earnest", "any", "ART", ["Craven", "Humble", "Fickle"], ["Cynical"])
_rename("wide-eyed idealist", "idealist"); RENAMES["wide-eyed idealist"] = ["idealist"]
_rename("gruff grump", "grump"); RENAMES["gruff grump"] = ["grump"]
_add("tease", ["playful tease"], "Loves getting a rise out of people, lightly and without malice.", "cheerful", "any", "LINGO", ["Gregarious", "Fickle", "Kind"], ["Quiet"])
_set("shameless flirt", aliases=["hiyakasudere"])
_rename("smug snake", "smug", what="Self-satisfied and superior; sure they are cleverer than everyone, often wrongly."); RENAMES["smug snake"] = ["smug"]
_rename("brutally honest", "blunt"); RENAMES["brutally honest"] = ["blunt"]
_rename("spoiled rich snob", "snob", what="Snobbish and dismissive of anyone beneath them, which is everyone.", pref=["Proud", "Cruel", "Greedy"])
_set("snob", aliases=["spoiled rich snob", "upper class twit"])
_add("spoiled rich", ["rich bitch", "royal brat", "spoiled heir"], "Pampered heir who has never once heard the word no.", "proud", "any", "JERK", ["Greedy", "Lazy", "Fickle"], ["Humble", "Temperate"])
RENAMES["spoiled rich snob"] = ["snob", "spoiled rich"]
_rename("jaded cynic", "cynic", ["knight in sour armor", "sour supporter"], what="Believes in nothing and no one, and says so dryly.", pref=["Cynical", "Honest", "Brave"])
_add("jaded", ["world-weary", "seen it all"], "Worn down and hard to surprise; has seen too much to be shocked.", "weary", "any", "CYN", ["Temperate", "Calm", "Lazy"], ["Zealous"])
RENAMES["jaded cynic"] = ["cynic", "jaded"]
_rename("smiling schemer", "schemer"); RENAMES["smiling schemer"] = ["schemer"]
_set("manipulator", aliases=["manipulative bastard", "puppet master"])
_rename("lovable rogue", "rogue"); RENAMES["lovable rogue"] = ["rogue"]
_rename("braggart soldier", "braggart"); RENAMES["braggart soldier"] = ["braggart"]
_set("braggart", aliases=["braggart soldier", "miles gloriosus", "il capitano"])
_rename("lazy slacker", "slacker", ["lazy genius"]); RENAMES["lazy slacker"] = ["slacker"]
_rename("holy saint", "saint"); RENAMES["holy saint"] = ["saint"]
_rename("hero otaku", "otaku", what="Obsessive fan who gushes over whatever they love, to anyone who listens."); RENAMES["hero otaku"] = ["otaku"]
_set("onee-san", aliases=["big sister", "cool big sis", "onee-sama"], what="Big-sister type: mature, teasing and doting, looking after everyone with amused calm.")
# ======== designer rulings 2026-11-14, second round (the two games' proposals; the unruled labels are Claude's) ========
SRC["SURVEY"] = "the Nikke / Live A Hero character survey"
_add("inudere", ["puppy type", "loyal puppy", "good dog"], "Eager, loyal and affectionate as a puppy; lives for praise and a pat on the head.", "cheerful", "any", "SURVEY", ["Gregarious", "Honest", "Diligent"], ["Cynical", "Deceitful", "Quiet"])
_add("spendthrift", ["shopaholic", "big spender", "wastrel"], "Spends every coin the moment it arrives, on whatever catches the eye.", "greedy", "any", "SURVEY", ["Greedy", "Reckless", "Fickle"], ["Temperate", "Patient"])
_add("glutton", ["bottomless stomach", "food hoarder"], "Always hungry; eats anything, anytime, and guards their food like treasure.", "greedy", "any", "SURVEY", ["Greedy", "Lazy"], ["Temperate", "Chaste"])
_add("by-the-book", ["dutiful soldier", "good soldier", "company man", "rule follower"], "Obedient and correct; follows orders and rules to the letter and buries their own wants.", "stoic", "any", "SURVEY", ["Diligent", "Honest", "Humble"], ["Fickle", "Reckless", "Deceitful"])
_add("thrill-seeker", ["adventurer", "explorer", "daredevil"], "Restless and bold; always off to the next danger, ruin or horizon for the rush of it.", "cheerful", "any", "SURVEY", ["Reckless", "Brave", "Fickle"], ["Craven", "Lazy"])
RENAMES["adventurer"] = ["thrill-seeker"]
RENAMES["big kid"] = ["genki"]; RENAMES["revolutionary"] = ["idealist"]  # not added; their characters resolve to the nearest
R2 = {}
_rename("team mom", "team mom/dad", gender="any"); _set("team mom/dad", aliases=["team mom", "team dad", "mother hen", "mama bear", "papa bear"]); R2["team mom"] = "team mom/dad"
GENDERED = {"team mom/dad": {"woman": "team mom", "man": "team dad"}}  # the word a unit of that gender is dealt
_rename("otaku", "nerd", what="Knows everything about the thing they love and gushes about it to anyone who listens.")
_set("nerd", aliases=["otaku", "geek", "fanboy", "fangirl", "hero worshipper", "starstruck fan", "hero otaku"]); R2["otaku"] = "nerd"  # hero otaku kept as an alias: it is the art-table family
_set("obsessive", aliases=["obsessed", "single-minded", "one-track mind"])
_rename("strict disciplinarian", "disciplinarian"); R2["strict disciplinarian"] = "disciplinarian"
_rename("strict perfectionist", "perfectionist"); R2["strict perfectionist"] = "perfectionist"
_rename("extreme doormat", "doormat"); R2["extreme doormat"] = "doormat"
_rename("innocent sweetheart", "innocent"); _set("innocent", aliases=["innocent sweetheart", "ingenue", "naive", "pure soul"]); R2["innocent sweetheart"] = "innocent"
_rename("big brother mentor", "big brother"); _set("big brother", aliases=["big brother mentor", "aniki", "big bro", "mentor"]); R2["big brother mentor"] = "big brother"
for _o, _n in R2.items():
    RENAMES[_o] = [_n]
for _o in RENAMES: RENAMES[_o] = [R2.get(n, n) for n in RENAMES[_o]]  # earlier renames point at the new names (hero otaku -> nerd)
A[:] = [e for e in A if e is not None]
# brilliant but lazy's Proud slot goes to genius; Proud already holds 3 proud-family types, so kamidere (also in Zealous, Cruel) yields its Proud slot
POOL_EDITS = {"Proud": {"add": ["genius"], "drop": ["kamidere"]}}
