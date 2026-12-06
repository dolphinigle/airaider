# Builds tropes.json: every personality trope picked from the All The Tropes indexes
# (category member lists fetched by cat.py/pull.py, kept in raw/list*.txt), judged against
# the 136 live archetypes (v5/src/engine/data/archetypes.json).
# Line format: Trope | status | target | note
#   status: covered (one archetype says it) | blend (two archetypes together say it)
#           folded (sits only as an alias of an archetype whose meaning differs; the AI never sees aliases)
#           missing (no archetype or pair expresses it; target = proposed gap)
# Titles that are not a way a person IS (plot roles, bodies, jobs, powers, gags, situations) are left out;
# raw/list*.txt keeps every title scanned.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
LIVE = json.load(open(os.path.join(HERE, '../../../v5/src/engine/data/archetypes.json')))
NAMES = {a['name'] for a in LIVE['archetypes']}
GAPS = {'born leader', 'penitent', 'haunted veteran', 'blind loyalist', 'rival', 'ambitious', 'joker',
        'hero worshipper', 'reluctant hero', 'scared but brave', 'old hand', 'ruthless pragmatist',
        'free spirit', 'aesthete', 'chatterbox'}

DATA = """
## Stock Characters (Category:Stock Characters)
Ax Crazy | covered | psycho |
Battle Butler | covered | loyal retainer |
The Berserker | covered | wild barbarian |
Best Served Cold | covered | vengeful |
Big Eater | covered | glutton |
Blood Knight | covered | blood knight |
Brainless Beauty | blend | airhead + narcissist |
Bumbling Sidekick | covered | klutz |
The Caligula | blend | psycho + kamidere |
The Casanova | covered | casanova |
The Charmer | covered | smooth talker |
Chivalrous Pervert | covered | lecher |
Church Militant | covered | crusader |
Class Clown | folded | joker | alias of trickster; a trickster pranks and outwits, a class clown clowns for laughs and attention
Control Freak | covered | control freak |
Covert Pervert | covered | secret pervert |
Cowboy Cop | blend | loose cannon + bad boy | bad boy is man-only
Cranky Neighbor | covered | curmudgeon |
Crazy Awesome | blend | cloudcuckoolander + blood knight |
Crazy Survivalist | blend | paranoid + tough survivor |
Crusty Caretaker | covered | grump |
Cute Mute | covered | dandere |
Danger Deadpan | covered | cool guy |
Death Seeker | covered | death seeker |
Defrosting Ice Queen | covered | ice queen |
Determinator | folded | earnest rookie | alias of earnest rookie, which is green; a veteran who never gives up is obsessive + tough survivor (blend), so not a gap
Dirty Coward | covered | coward |
The Ditz | covered | airhead |
Dogged Nice Guy | covered | nice guy |
Doting Parent | covered | team mom/dad |
Drill Sergeant Nasty | covered | disciplinarian |
The Eeyore | covered | shundere |
The Everyman | blend | nice guy + the reliable one |
Femme Fatale | covered | femme fatale |
The Fighting Narcissist | covered | narcissist |
Genius Ditz | blend | cloudcuckoolander + genius |
Glory Hound | covered | showman |
Glory Seeker | covered | proud warrior |
Gold Digger | covered | kanedere |
Handsome Lech | covered | lecher |
Hardboiled Detective | blend | jaded + cynic |
Heavy Sleeper | covered | nemuidere |
The Hermit | covered | recluse |
Idiot Savant | blend | airhead + genius |
Know-Nothing Know-It-All | covered | know-it-all |
The Klutz | covered | klutz |
Literal-Minded | blend | kuudere + cloudcuckoolander |
Lovable Sex Maniac | covered | lusty |
Lower Class Lout | blend | boisterous bruiser + jerk |
Miles Gloriosus | covered | braggart |
Mysterious Waif | covered | mysterious |
Narcissist | covered | narcissist |
One of the Boys | covered | tomboy |
Proud Warrior Race Guy | covered | proud warrior |
Psycho Supporter | missing | blind loyalist | follows another's cause because they are unhinged; psycho gives the madness, nothing gives the leash
The Reliable One | covered | the reliable one |
The Rival | missing | rival | no archetype says "must beat that one person"
The Scrooge | covered | miser |
Serial Romeo | covered | casanova |
Spirited Competitor | folded | rival | alias of tomboy, which is woman-only; a competitive man has no archetype
The Stoic | covered | the stoic |
Strange Girl | covered | cloudcuckoolander |
The Trickster | covered | trickster |
Jewish Mother | blend | team mom/dad + control freak |
Kindly Housekeeper | covered | team mom/dad |
Apron Matron | covered | team mom/dad |
Grande Dame | blend | snob + ice queen |
Evil Matriarch | blend | control freak + queen bee |
Sickly Neurotic Geek | blend | nervous wreck + nerd |
Southern Belle | covered | yamato nadeshiko |
Starving Artist | missing | aesthete | weak: art-above-all; obsessive is the nearest
Self-Made Man | blend | tough survivor + ambitious | the drive to rise has no archetype (see ambitious)
Bunny Ears Lawyer | blend | cloudcuckoolander + consummate professional |
Unsatisfiable Customer | covered | sourpuss |
Absent-Minded Professor | folded | genius + cloudcuckoolander | alias of mad scientist (reckless); the blend genius + cloudcuckoolander says it
Dad the Veteran | missing | haunted veteran | the veteran half; the father half is daddy

## Always Female / Usually Female / Always Male / Unisex
Black Widow | covered | femme fatale |
Bokukko | covered | tomboy |
Broken Bird | blend | shundere + cynic |
Clingy Jealous Girl | blend | yandere + inudere |
Crazy Jealous Guy | covered | yandere |
Cool Big Sis | covered | onee-san |
Cool Old Lady | covered | laid-back |
Cool Old Guy | covered | laid-back |
Dojikko | covered | klutz |
Cute Clumsy Girl | covered | klutz |
Dragon Lady | blend | femme fatale + control freak |
Earth Mother | blend | team mom/dad + saint |
Emotionless Girl | covered | kuudere |
The Fake Cutie | covered | two-faced |
Girl Next Door | covered | deredere |
Hard-Drinking Party Girl | covered | drunkard |
Lady Drunk | covered | drunkard |
The Ingenue | covered | innocent |
Innocent Flower Girl | covered | innocent |
Naive Everygirl | covered | innocent |
Iron Lady | blend | disciplinarian + ice queen |
The Ladette | covered | tomboy |
Lady of War | blend | the stoic + proud warrior |
Lady Macbeth | blend | schemer + ambitious | the ambition half has no archetype
Lovable Alpha Bitch | covered | queen bee |
Alpha Bitch | covered | queen bee |
Mama Bear | covered | team mom/dad |
Papa Wolf | covered | daddy |
Overprotective Dad | covered | daddy |
Manic Pixie Dream Girl | blend | genki + cloudcuckoolander |
Mrs. Robinson | blend | onee-san + lusty |
Ojou | covered | ojou-sama |
Onee-Sama | covered | onee-san |
Passionate Sports Girl | blend | tomboy + rival | her competitiveness needs the rival gap when she is not a tomboy
Plucky Girl | covered | earnest rookie |
Proper Lady | covered | yamato nadeshiko |
Yamato Nadeshiko | covered | yamato nadeshiko |
Silk Hiding Steel | covered | yamato nadeshiko |
Rebellious Princess | blend | ojou-sama + delinquent |
Rich Bitch | covered | spoiled rich |
Schoolmarm | covered | disciplinarian |
Spirited Young Lady | blend | tomboy + hot-blooded |
Spoiled Sweet | blend | ojou-sama + innocent |
The Tease | covered | tease |
Tiny Tyrannical Girl | blend | kamidere + loose cannon |
The Vamp | covered | femme fatale |
Valley Girl | covered | gyaru |
Woman Scorned | covered | vengeful |
Team Mom | covered | team mom/dad |
Team Dad | covered | team mom/dad |
The Cutie | covered | innocent |
Hysterical Woman | covered | nervous wreck |
Bratty Teenage Daughter | covered | smug tease |
Class Representative | covered | by-the-book |
Dumb Blonde | covered | airhead |
Education Mama | blend | control freak + team mom/dad |
Evil Diva | covered | narcissist |
Fiery Redhead | covered | hot-blooded |
Fragile Flower | covered | shrinking violet |
Glacier Waif | covered | the stoic |
Gossipy Hens | missing | chatterbox | considered, not proposed: E-0215 cut gossip as a habit
Lonely Doll Girl | covered | recluse |
Little Miss Snarker | covered | smug tease |
Battleaxe Nurse | blend | disciplinarian + grump |
Granola Girl | missing | free spirit | weak
Agent Peacock | blend | narcissist + proud warrior |
Bastard Boyfriend | covered | bad boy |
Big Man on Campus | blend | showman + boisterous bruiser |
Casanova Wannabe | blend | casanova + braggart |
Cultured Badass | blend | gentleman + proud warrior |
The Dandy | covered | narcissist |
Dirty Old Man | covered | lecher |
Dumb Muscle | covered | dumb muscle |
A Father to His Men | folded | born leader | alias of daddy (protects the young); the commander others follow has no archetype
Gentleman Adventurer | blend | gentleman + thrill-seeker |
Gentleman Thief | covered | rogue |
The Gambler | covered | gambler |
Good Ol' Boy | blend | nice guy + laid-back |
The Good King | missing | born leader | the ruler half; knight in shining armor gives the goodness
Henpecked Husband | covered | doormat |
Keet | covered | genki |
Knight Errant | blend | knight in shining armor + thrill-seeker |
Knight in Shining Armor | covered | knight in shining armor |
Lazy Husband | covered | slacker |
Manipulative Mentor | covered | manipulator |
Millionaire Playboy | blend | casanova + spendthrift |
Mountain Man | blend | recluse + wild barbarian |
Mysterious Protector | covered | silent protector |
Non-Action Snarker | covered | deadpan snarker |
Officer and a Gentleman | covered | gentleman |
Old School Chivalry | covered | gentleman |
The Patriarch | blend | daddy + control freak |
Prince Charming | blend | knight in shining armor + gentleman |
Prince Charmless | blend | two-faced + jerk |
Princely Young Man | covered | aloof prince |
The Proud Elite | blend | snob + proud warrior |
Rebel Prince | blend | aloof prince + bad boy |
Sensei for Scoundrels | missing | old hand |
The Slacker | covered | slacker |
Southern Gentleman | covered | gentleman |
Stoic Spectacles | covered | the stoic |
Surfer Dude | covered | laid-back |
Troubled but Cute | blend | bad boy + shundere |
Understanding Boyfriend | covered | nice guy |
Upper Class Wit | blend | gentleman + deadpan snarker |
Warrior Prince | blend | aloof prince + proud warrior |
The Wise Prince | blend | aloof prince + zen master |
Young Gun | blend | earnest rookie + hot-blooded |
Testosterone Poisoning | covered | boisterous bruiser |
Egomaniac Hunter | blend | narcissist + thrill-seeker |
Ascended Fanboy | folded | hero worshipper | hero worshipper is an alias of nerd (hobby otaku)
Converted Fanboy | folded | hero worshipper |
Promoted Fanboy | folded | hero worshipper |
Big Brother Mentor | covered | big brother |
The Big Guy | covered | boisterous bruiser |
Cool Uncle | blend | big brother + laid-back |
Straight Man | blend | the reliable one + deadpan snarker |
Tsundere | covered | tsundere |
Tsunshun | blend | tsundere + shundere |
Yandere | covered | yandere |

## Con Man / Elders / Hired Guns / Mentors / Pupils / Normal People / Sidekick / Loser Archetype / Love Interests
Card Sharp | blend | gambler + rogue |
Hustler | covered | smooth talker |
Snake Oil Salesman | covered | smooth talker |
Little Miss Con Artist | blend | smooth talker + smug tease |
Alter Kocker | covered | curmudgeon |
Grumpy Old Man | covered | curmudgeon |
Old Windbag | covered | curmudgeon |
Rambling Old Man Monologue | covered | curmudgeon |
Screw Politeness, I'm a Senior! | blend | blunt + curmudgeon |
Eccentric Mentor | blend | cloudcuckoolander + zen master |
Elderly Sensei | covered | zen master |
Older and Wiser | covered | zen master |
Wasteland Elder | covered | zen master |
Barefoot Sage | covered | zen master |
Hermit Guru | covered | zen master |
Fun-Hating Confiscating Adult | covered | sourpuss |
Granny Classic | covered | team mom/dad |
The Obi-Wan | folded | old hand | "mentor" is an alias of big brother (man-only); a woman or an old teacher has no home
Mentor Archetype | folded | old hand | as above
Old Retainer | covered | loyal retainer |
Old Soldier | missing | old hand | the grizzled backbone of the unit; part haunted veteran
Retired Badass | missing | old hand |
Cool Teacher | missing | old hand | weak; big brother covers men
Sink-or-Swim Mentor | missing | old hand |
Trickster Mentor | blend | trickster + old hand |
Cynical Mentor | covered | cynic |
Zen Survivor | covered | tough survivor |
The Professor | covered | know-it-all |
Evil Mentor | covered | manipulator |
Mooching Master | covered | freeloader |
Fair Weather Mentor | covered | opportunist |
Sexy Mentor | covered | onee-san |
Bastard Understudy | missing | ambitious | the protege who means to replace the master
Consummate Professional | covered | consummate professional |
Hitman with a Heart | blend | heartless sellsword + nice guy |
Lovable Rogue | covered | rogue |
Only in It For the Money | covered | mercenary professional |
Professional Killer | covered | heartless sellsword |
Psycho for Hire | covered | psycho |
Punch Clock Hero | covered | mercenary professional |
Punch Clock Villain | covered | mercenary professional |
Corporate Samurai | missing | blind loyalist | loyal to the company past conscience; loyal retainer covers the honourable kind
I Just Want to Be Normal | missing | reluctant hero | never wanted the fight or the power; does it anyway
I Just Want to Be Special | blend | showman + ambitious |
Only Sane Man | blend | the reliable one + deadpan snarker |
Unfazed Everyman | covered | cool guy |
Cowardly Sidekick | covered | coward |
Hypercompetent Sidekick | blend | loyal retainer + consummate professional |
Psycho Sidekick | blend | psycho + blind loyalist |
Reckless Sidekick | covered | loose cannon |
Snarky Non-Human Sidekick | covered | deadpan snarker |
The Watson | covered | rookie |
Butt Monkey | covered | klutz |
The Woobie | blend | shundere + innocent |
Unlikely Hero | missing | scared but brave | timid and unfit, rises when it counts
Failure Hero | covered | klutz |
Dandere | covered | dandere |
Stalker with a Crush | covered | yandere |
Sugar and Ice Personality | covered | ice queen |
Insecure Love Interest | covered | shrinking violet |
Self-Proclaimed Love Interest | covered | kekkondere |
Patient Childhood Love Interest | covered | sweetheart |

## Stock Japanese / Tomboy / Youngsters
Genki Girl | covered | genki |
Hikikomori | covered | recluse |
Japanese Delinquents | covered | delinquent |
Otaku | covered | nerd |
Occidental Otaku | covered | nerd |
Oba-san | covered | team mom/dad |
The Idiot From Osaka | missing | joker | the loud comic of the group
Ronin | blend | lone wolf + mercenary professional |
Heir to the Dojo | covered | honor-bound |
Tomboy | covered | tomboy |
Outdoorsy Gal | blend | tomboy + thrill-seeker |
Adorably Precocious Child | covered | genius |
The Artful Dodger | covered | rogue |
The Bully | covered | bully |
Bratty Half-Pint | covered | smug tease |
Can Not Tell a Lie | covered | blunt |
Cheerful Child | covered | genki |
Constantly Curious | blend | innocent + nerd |
Creepy Child | covered | mysterious |
Emo Teen | covered | shundere |
Enfant Terrible | covered | psycho |
Feral Child | covered | wild barbarian |
Kid Hero | covered | earnest rookie |
Kids Are Cruel | covered | bully |
Lonely Rich Kid | blend | spoiled rich + shundere |
Mouthy Kid | covered | smug tease |
Royal Brat | covered | spoiled rich |
Spoiled Brat | covered | spoiled rich |
Teen Genius | covered | genius |
Troubled Child | covered | delinquent |
Wise Beyond Their Years | covered | zen master |
Street Urchin | covered | tough survivor |
Never Grew Up | blend | genki + airhead | the designer turned down "big kid" in E-0215
Man Child | blend | genki + airhead | as above

## Character Flaw Index
The Alcoholic | covered | drunkard |
Allergic to Routine | covered | thrill-seeker |
Ambition Is Evil | missing | ambitious | hunger to rise; kamidere is sure they are already on top, schemer plots but need not climb
Anything That Moves | covered | lusty |
Apologises a Lot | covered | shrinking violet |
Attention Deficit Ooh Shiny | covered | airhead |
Attention Whore | covered | showman |
Bad Boss | covered | control freak |
Blood Lust | covered | blood knight |
Brilliant but Lazy | blend | genius + slacker | the designer's split (E-0215)
Brutal Honesty | covered | blunt |
Cannot Keep a Secret | missing | chatterbox | considered, not proposed
Cannot Spit It Out | covered | hajidere |
Chronic Hero Syndrome | covered | knight in shining armor |
Combat Sadomasochist | covered | masochist |
Competition Freak | missing | rival |
Conspiracy Theorist | covered | paranoid |
The Corruptible | covered | opportunist |
Cute and Psycho | covered | psycho |
The Cynic | covered | cynic |
Deadpan Snarker | covered | deadpan snarker |
Desperately Craves Affection | blend | inudere + doormat |
Dismotivation | covered | slacker |
The Ditherer | blend | nervous wreck + doormat |
Drama Queen | covered | mood swinger |
Drowning My Sorrows | blend | drunkard + shundere |
Drunk with Power | blend | kamidere + control freak |
Emotionally Tongue-Tied | covered | kuudere |
Entitled Bastard | covered | spoiled rich |
Extreme Doormat | covered | doormat |
Fearless Fool | covered | loose cannon |
The Fundamentalist | covered | zealot |
Gambling Addict | covered | gambler |
Greed | covered | miser |
Green-Eyed Monster | blend | rival + yandere | envy: rival (gap) for a person, yandere for a lover
The Grinch | covered | sourpuss |
Grumpy Bear | covered | grump |
Guilt Complex | missing | penitent |
Hair-Trigger Temper | covered | loose cannon |
Hates Everyone Equally | blend | jerk + cynic |
Heroic Comedic Sociopath | blend | trickster + jerk |
Honor Before Reason | covered | honor-bound |
Hormone-Addled Teenager | covered | lusty |
In Love with Love | covered | kekkondere |
Ineffectual Loner | covered | lone wolf |
Inferiority Superiority Complex | blend | braggart + nervous wreck |
Innocently Insensitive | blend | blunt + innocent |
Insufferable Genius | covered | know-it-all |
It's All About Me | covered | narcissist |
Jerkass | covered | jerk |
Knight Templar | covered | knight templar |
Lack of Empathy | covered | heartless sellsword |
Lazy Bum | covered | slacker |
Leeroy Jenkins | covered | loose cannon |
Losing Is Worse Than Death | missing | rival |
Love Hungry | covered | kekkondere |
Love Martyr | covered | doormat |
Lust | covered | lusty |
Married to the Job | covered | workaholic |
Martyr Without a Cause | blend | saint + death seeker |
Mood Swinger | covered | mood swinger |
Motor Mouth | missing | chatterbox | considered, not proposed
Neat Freak | covered | perfectionist |
Nervous Wreck | covered | nervous wreck |
Never My Fault | covered | smug |
Nietzsche Wannabe | covered | cynic |
No Sense of Humor | covered | disciplinarian |
No Social Skills | blend | recluse + blunt |
No Sympathy | covered | jerk |
Not a Morning Person | covered | nemuidere |
Obsessed with Food | covered | glutton |
One of the Kids | blend | genki + airhead |
Paper Tiger | covered | paper tiger |
The Perfectionist | covered | perfectionist |
The Prankster | covered | trickster |
Pride | covered | narcissist |
Psychopathic Manchild | covered | psycho |
Rebellious Spirit | missing | free spirit | weak; bad boy (man-only) and delinquent cover the rule-breaking
The Resenter | covered | vengeful |
Revenge Before Reason | covered | vengeful |
Rich in Dollars, Poor In Sense | blend | spoiled rich + spendthrift |
Ridiculous Procrastinator | covered | slacker |
Schedule Fanatic | blend | control freak + perfectionist |
Schemer | covered | schemer |
Sex Is Evil and I Am Horny | covered | secret pervert |
Shrinking Violet | covered | shrinking violet |
Skilled but Naive | covered | innocent |
Slave to PR | covered | showman |
Small Name, Big Ego | covered | braggart |
Smug Super | covered | smug |
Socially Awkward Hero | covered | recluse |
Sore Loser | missing | rival |
Sour Prudes | blend | disciplinarian + zealot | considered "prude"; the pair says it
Stopped Caring | covered | jaded |
Super OCD | covered | perfectionist |
Too Clever by Half | covered | smug |
Too Dumb to Live | covered | airhead |
Toxic Friend Influence | covered | manipulator |
Trash Talk | covered | smug tease |
The Unfettered | missing | ruthless pragmatist | no restraint on the way to the goal; knight templar needs a creed
Ungrateful Bastard | covered | jerk |
Unstoppable Rage | covered | loose cannon |
Upper Class Twit | covered | snob |
Weak-Willed | covered | doormat |
Well-Intentioned Extremist | covered | knight templar |
Workaholic | covered | workaholic |

## Virtue / Ego / Extraversion / Introversion / Jerk / Cynicism / Idealism / Fanatics / Snark
Friend to All Living Things | covered | sweetheart |
Good Samaritan | covered | nice guy |
The Heart | blend | sweetheart + idealist |
Turn the Other Cheek | blend | saint + reluctant hero |
Arrogant Kung Fu Guy | blend | proud warrior + smug |
Awesome Ego | covered | narcissist |
A God Am I | covered | kamidere |
The Prima Donna | covered | narcissist |
Smug Snake | covered | smug |
Affably Evil | covered | affably evil |
Big Fun | blend | boisterous bruiser + foodie |
Boisterous Bruiser | covered | boisterous bruiser |
Cultured Warrior | blend | gentleman + proud warrior |
Extroverted Nerd | blend | nerd + genki |
Hates the Job, Loves the Limelight | covered | showman |
Hot-Blooded | covered | hot-blooded |
Life of the Party | blend | genki + showman | the joking side wants joker
Nice Guy | covered | nice guy |
Stepford Smiler | covered | stepford smiler |
Twenty-Four-Hour Party People | blend | lusty + drunkard |
Aloof Ally | covered | lone wolf |
Aloof Big Brother | blend | aloof prince + kuudere |
Beware the Quiet Ones | covered | silent protector |
Bookworm | covered | nerd | E-0215 cut it as a habit
Cloudcuckoolander | covered | cloudcuckoolander |
Hates Small Talk | covered | kuudere |
I Work Alone | covered | lone wolf |
Kuudere | covered | kuudere |
Leave Me Alone | covered | recluse |
Misunderstood Loner with a Heart of Gold | covered | lone wolf |
Nerd | covered | nerd |
The Quiet One | covered | dandere |
Reclusive Artist | blend | recluse + aesthete |
The Snark Knight | covered | deadpan snarker |
The Spock | covered | kuudere |
Stoic Woobie | covered | the stoic |
The Wonka | covered | cloudcuckoolander |
Mad Mathematician | covered | mad scientist |
Bitch in Sheep's Clothing | covered | two-faced |
For the Evulz | covered | sadist |
Jerk with a Heart of Gold | covered | jerk |
Jerkass Facade | covered | tsundere |
Jerk with a Heart of Jerk | covered | jerk |
Karmic Trickster | covered | trickster |
Troll | covered | tease |
Mean Boss | covered | control freak |
"Stop Having Fun!" Guys | covered | sourpuss |
It Amused Me | covered | trickster |
Griefer | covered | bully |
At Least I Admit It | covered | blunt |
Knight in Sour Armor | folded | cynic | the designer folded it into cynic (E-0215); it loses "still fights for good"; cynic + knight in shining armor says it
Sour Supporter | covered | cynic |
Jade-Colored Glasses | covered | jaded |
Actual Pacifist | missing | reluctant hero |
The Idealist | covered | idealist |
Dork Knight | blend | knight in shining armor + klutz |
The Fettered | covered | honor-bound |
Ideal Hero | covered | knight in shining armor |
Incorruptible Pure Pureness | covered | saint |
The Messiah | covered | saint |
The Pollyanna | covered | idealist |
Reluctant Ruler | missing | reluctant hero | the leader variant (Dante, Kokomi, Alistair)
Cincinnatus | missing | reluctant hero | the leader variant
Doing It for the Art | missing | aesthete | weak
The Fundamentalist (fanatics) | covered | zealot |
General Ripper | blend | knight templar + paranoid |
He Who Fights Monsters | covered | vengeful |
Lawful Stupid | covered | honor-bound |
My Country, Right or Wrong | missing | blind loyalist | the patriot variant
Principles Zealot | covered | knight templar |
Soulsaving Crusader | covered | crusader |
The Witch Hunter | covered | crusader |
Will Not Tell a Lie | covered | blunt |
Windmill Crusader | blend | idealist + paranoid |
Dry Crusader | blend | disciplinarian + zealot |
Totalitarian Utilitarian | covered | knight templar |
Gentleman Snarker | blend | gentleman + deadpan snarker |
Servile Snarker | blend | loyal retainer + deadpan snarker |
Sarcastic Devotee | blend | loyal retainer + deadpan snarker |
Stepford Snarker | blend | stepford smiler + deadpan snarker |
Tall, Dark and Snarky | covered | deadpan snarker |
Silent Snarker | blend | kuudere + deadpan snarker |
Sassy Secretary | covered | smug tease |

## Anger / Fear / Happiness / Sadness / Smile / Madness / Intelligence
Beware the Nice Ones | covered | sweetheart |
Suppressed Rage | blend | the stoic + vengeful |
Tranquil Fury | covered | the stoic |
Cowardly Lion | folded | scared but brave | alias of coward ("own skin first"), the opposite of standing firm when it counts
Lovable Coward | covered | coward |
The So-Called Coward | missing | scared but brave |
Cower Power | covered | coward |
Literally Fearless | covered | cool guy |
Not Afraid to Die | covered | death seeker |
Sunny Sunflower Disposition | covered | deredere |
Perpetual Smiler | covered | stepford smiler |
Perpetual Frowner | covered | grump |
Smug Smiler | covered | smug |
Angst? What Angst? | covered | tough survivor |
Broken Ace | blend | stepford smiler + perfectionist |
Emo | covered | shundere |
Heartbroken Badass | missing | haunted veteran |
Hurting Hero | missing | haunted veteran |
Iron Woobie | covered | tough survivor |
It's All My Fault | missing | penitent |
Sad Clown | covered | stepford smiler |
Survivor Guilt | missing | haunted veteran | shared with penitent
Wangst | covered | shundere |
Heroic Self-Deprecation | covered | shrinking violet |
Talkative Loon | covered | cloudcuckoolander |
Pyromaniac | covered | loose cannon |
The Mentally Disturbed | covered | psycho |
Mad Dreamer | covered | cloudcuckoolander |
Crazy Prepared | covered | paranoid |
Properly Paranoid | covered | paranoid |
Sticky Fingers | covered | rogue |
Napoleon Delusion | covered | chuunibyou |
Sociopathic Hero | covered | heartless sellsword |
Creepy Cleanliness | covered | perfectionist |
Badass Bookworm | covered | nerd |
Celibate Eccentric Genius | covered | genius |
The Chessmaster | covered | schemer |
Ditzy Genius | blend | cloudcuckoolander + genius |
Evil Genius | blend | genius + affably evil |
Genius Bruiser | blend | genius + boisterous bruiser |
Genius Slob | blend | genius + slacker |
Guile Hero | covered | schemer |
Manipulative Bastard | covered | manipulator |
Obfuscating Stupidity | blend | schemer + airhead |
The Philosopher | covered | zen master |
The Smart Guy | covered | genius |
The Social Expert | covered | smooth talker |
The Strategist | blend | genius + schemer | considered; the pair says it
Street Smart | covered | tough survivor |

## Motivation / Knight in Shining / Pacifist / Perverts / Loyalty / Hero / Emotion / Internal Conflict / Admiration / Redemption
Driven by Envy | missing | rival |
Failure Knight | missing | blind loyalist | ATT defines it as embarrassing devotion to one person
For Science! | covered | mad scientist |
I Just Want to Be Badass | covered | earnest rookie |
I Just Want to Be Beautiful | covered | narcissist |
I Just Want to Be Free | missing | free spirit | weak
I Just Want to Be You | missing | hero worshipper |
Never Be Hurt Again | covered | lone wolf |
Rich Boredom | blend | spoiled rich + thrill-seeker |
Revenge | covered | vengeful |
Undying Loyalty | covered | loyal retainer | the honourable kind; the conscience-surrendered kind is blind loyalist
Debt Detester | covered | honor-bound |
Family Honor | covered | honor-bound |
Wild Card | covered | opportunist |
Ambiguous Allegiance | covered | opportunist |
The Champion | covered | knight in shining armor |
Good Is Not Nice | blend | knight in shining armor + jerk |
Inspector Javert | blend | by-the-book + knight templar |
Noble Demon | blend | affably evil + honor-bound | the designer removed it as a label (E-0215)
The Paladin | covered | knight in shining armor |
The Paragon | covered | knight in shining armor |
Screw the Money, I Have Rules! | covered | honor-bound |
Screw the Rules, I'm Doing What's Right! | blend | knight in shining armor + loose cannon |
Self-Proclaimed Knight | covered | chuunibyou hero |
Think Nothing of It | covered | nice guy |
Warrior Monk | blend | crusader + zen master |
Worthy Opponent | blend | proud warrior + rival |
Badass Pacifist | missing | reluctant hero |
Martial Pacifist | missing | reluctant hero | gentle giant is slow to anger, not opposed to fighting
Technical Pacifist | missing | reluctant hero |
Doesn't Like Guns | missing | reluctant hero |
The Hedonist | blend | lusty + laid-back |
Ethical Slut | covered | lusty |
Really Gets Around | covered | casanova |
Sex God | covered | casanova |
The Peeping Tom | covered | lecher |
Dirty Old Monk | covered | lecher |
I Gave My Word | covered | honor-bound |
Just Following Orders | folded | blind loyalist | "good soldier" is an alias of by-the-book (rules); obeying a person past conscience has no archetype
Lickspittle | covered | flatterer |
Loyal to the Position | covered | by-the-book |
My Master, Right or Wrong | blend | loyal retainer + honor-bound | obeys a cruel lord while hating it
Patriotic Fervor | covered | zealot |
Sycophantic Servant | blend | flatterer + blind loyalist |
Yes-Man | covered | flatterer |
Hachiko | covered | inudere |
Broken Hero | missing | haunted veteran |
I'm Not a Hero, I'm X | missing | reluctant hero |
Jumped At the Call | covered | earnest rookie |
Unscrupulous Hero | missing | ruthless pragmatist |
Nominal Hero | covered | mercenary professional |
Hero with an F In Good | covered | klutz |
Classical Anti-Hero | blend | nervous wreck + shrinking violet |
Byronic Hero | blend | lone wolf + bad boy |
The Empath | covered | sweetheart |
Emotional Bruiser | blend | boisterous bruiser + mood swinger |
The McCoy | covered | hot-blooded |
Straw Vulcan | covered | kuudere |
Tin Man | covered | kuudere |
Shell-Shocked Veteran | missing | haunted veteran | jaded is weariness, tough survivor shrugs it off; neither is the war that never ended
Big Brother Worship | folded | hero worshipper |
Hero Worshipper | folded | hero worshipper | alias of nerd; nerd reads as a hobby otaku
Like a God to Me | missing | hero worshipper | shared with blind loyalist
Even Heroes Have Heroes | missing | hero worshipper |
The Atoner | missing | penitent |
Must Make Amends | missing | penitent |
Redemption Quest | missing | penitent |
Reformed Criminal | missing | penitent |
Reformed but Rejected | missing | penitent |
The Penance | missing | penitent |
Retired Outlaw | missing | penitent |
Anti-Villain | blend | affably evil + knight templar |
Hidden Heart of Gold | blend | grump + nice guy |
Fool for Love | covered | kekkondere |

## Servant / Index Team / Characters As Device / Friendship / Military / Betrayal / Sibling / Foil / Western / Schoolteachers / Villains / misc
Professional Butt-Kisser | covered | flatterer |
The Jeeves | blend | loyal retainer + consummate professional |
Praetorian Guard | missing | blind loyalist |
Legacy of Service | covered | loyal retainer |
Bodyguard Crush | covered | silent protector |
The Leader | missing | born leader | daddy, big brother and the reliable one are cared-for or leaned-on, none takes charge
The Sneaky Guy | covered | rogue |
Team Prima Donna | covered | narcissist |
Always Second Best | missing | rival |
Anything You Can Do I Can Do Better | missing | rival |
Benevolent Boss | missing | born leader |
Boisterous Weakling | covered | paper tiger |
Bourgeois Bohemian | blend | spoiled rich + free spirit |
The Caregiver | covered | team mom/dad |
Captain Oblivious | covered | airhead |
Cavalier Competitor | missing | rival |
Combat Pragmatist | missing | ruthless pragmatist |
The Comically Serious | covered | the stoic |
Consummate Liar | covered | two-faced |
Devil's Advocate | covered | tease |
Doomed Defeatist | covered | shundere |
Etiquette Nazi | covered | disciplinarian |
The Gadfly | covered | tease |
Glorious Leader | missing | born leader | the dark variant (with kamidere)
Heroic Wannabe | covered | chuunibyou hero |
Holier Than Thou | blend | snob + zealot |
The Jester | covered | trickster |
Jaded Washout | covered | jaded |
Kindhearted Simpleton | blend | innocent + airhead |
Kindhearted Cat Lover | covered | sweetheart |
Large and In Charge | missing | born leader |
Lovable Nerd | covered | nerd |
Lover Not a Fighter | missing | reluctant hero |
Mad Artist | missing | aesthete |
The Mad Hatter | covered | cloudcuckoolander |
Malaproper | covered | airhead |
Mr. Vice Guy | blend | lusty + gambler |
The Munchausen | covered | braggart |
Naive Newcomer | covered | rookie |
The Napoleon | blend | braggart + kamidere |
New Age Retro Hippie | missing | free spirit |
Non-Ironic Clown | missing | joker |
"No Respect" Guy | covered | doormat |
Not Good with People | covered | recluse |
Professional Slacker | covered | slacker |
Reasonable Authority Figure | missing | born leader |
Seemingly-Profound Fool | covered | cloudcuckoolander |
Seen It All | covered | jaded |
The Stoner | covered | laid-back |
The Storyteller | covered | showman |
Super Stoic Shopkeeper | covered | the stoic |
The Teetotaler | covered | saint |
Terrifying Teammate | covered | psycho |
Ubermensch | covered | kamidere |
Unflappable Guardian | covered | cool guy |
Very Punchable Man | covered | smug |
Wacky Guy | missing | joker |
Walking Disaster Area | covered | klutz |
Wide-Eyed Idealist | covered | idealist |
Country Mouse | covered | innocent |
Supporting Leader | missing | born leader |
The Kirk | blend | born leader + hot-blooded |
The Spymaster | covered | schemer |
Friendly Rivalry | missing | rival |
Vitriolic Best Buds | missing | rival |
Fair-Weather Friend | covered | opportunist |
I'm Not Here to Make Friends | covered | lone wolf |
Colonel Badass | missing | born leader |
Sergeant Rock | missing | old hand | also born leader; disciplinarian covers the shouting
Veteran Instructor | missing | old hand |
Returning War Vet | missing | haunted veteran |
Military Maverick | blend | loose cannon + bad boy |
The Neidermeyer | blend | control freak + coward |
Cold Sniper | covered | consummate professional |
Gung-Holier Than Thou | covered | earnest rookie |
Sociopathic Soldier | covered | psycho |
Phony Veteran | covered | braggart |
The Scrounger | covered | rogue |
Four-Star Badass | missing | born leader |
Commanding Coolness | missing | born leader |
The Captain | missing | born leader |
The Men First | missing | born leader |
Insane Admiral | blend | psycho + born leader |
Rebel Leader | missing | born leader | the designer turned down "revolutionary" (E-0215); the leading is the gap
War Is Glorious | covered | blood knight |
Chronic Backstabbing Disorder | covered | opportunist |
The Starscream | missing | ambitious | the second-in-command who means to take the throne
The Usurper | missing | ambitious |
Lovable Traitor | covered | opportunist |
Les Collaborateurs | covered | opportunist | a political role; the personality is the turncoat (opportunist alias)
The Quisling | covered | opportunist |
The Mole | covered | two-faced |
Reliable Traitor | covered | opportunist |
Big Brother Instinct | covered | big brother |
Big Brother Bully | covered | bully |
Knight Templar Big Brother | blend | big brother + knight templar |
The Dutiful Son | blend | honor-bound + by-the-book |
Sibling Rivalry | missing | rival |
Annoying Younger Sibling | covered | smug tease |
Always Someone Better | missing | rival |
Plucky Comic Relief | missing | joker |
Commander Contrarian | covered | blunt |
Privileged Rival | missing | rival |
Born Detective | blend | genius + know-it-all |
Warrior Poet | blend | gentleman + aesthete |
Mad Oracle | covered | cloudcuckoolander |
The Drifter | missing | free spirit | lone wolf covers the quiet stranger
The Gunfighter Wannabe | blend | earnest rookie + braggart |
The Gunslinger | covered | cool guy |
Meek Townsman | covered | shrinking violet |
Preacher Man | covered | zealot |
Hanging Judge | covered | knight templar |
Stern Teacher | covered | disciplinarian |
Apathetic Teacher | covered | jaded |
Sadist Teacher | covered | sadist |
Hippie Teacher | missing | free spirit |
Idiot Hero | blend | hot-blooded + airhead |
Stupid Good | blend | idealist + airhead |
Closet Geek | covered | nerd |
Shameless Self Promoter | covered | showman |
The Conscience | covered | idealist |
Grudging Thank You | covered | tsundere |
Hopeless Suitor | covered | kekkondere |
Insult Comic | blend | jerk + joker |
Super Zeroes | covered | chuunibyou hero |
Ladykiller in Love | covered | casanova |
Loving Bully | covered | tsundere |
Belligerent Sexual Tension | covered | tsundere |
Faux Affably Evil | covered | affably evil |
Magnificent Bastard | covered | schemer |
The Brute | covered | dumb muscle |
The Dragon | missing | blind loyalist | the villain's enforcer; loyal retainer covers the honourable one
Card-Carrying Villain | covered | chuunibyou villain |
Laughably Evil | covered | chuunibyou villain |
The Sociopath | covered | psycho |
Torture Technician | covered | sadist |
Visionary Villain | covered | knight templar |
Noble Top Enforcer | blend | loyal retainer + honor-bound |
Harmless Villain | covered | paper tiger |
Psycho Ex-Girlfriend | covered | yandere |
Wicked Cultured | blend | gentleman + affably evil |
Man of Wealth and Taste | blend | gentleman + affably evil |
Evil Overlord | blend | kamidere + control freak |
The Social Darwinist | blend | kamidere + ruthless pragmatist |
Minion with an F In Evil | covered | klutz |
Halfhearted Henchman | missing | reluctant hero |
Villain with Good Publicity | covered | two-faced |
Mister Danger | covered | blood knight |
Sinister Minister | blend | zealot + schemer |
Trigger Happy | covered | loose cannon |

## Dere types (no All The Tropes index: only Tsundere, Kuudere, Yandere, Dandere have pages; list from fictionhorizon.com's 20 and E-0215's Lingopie / TheSmartLocal lists)
Deredere | covered | deredere |
Dorodere | covered | two-faced |
Hiyakasudere | covered | shameless flirt |
Goudere | folded | control freak + kekkondere | alias of earnest rookie, a misfile: goudere is the overbearing suitor who pushes lavish gestures; the pair says it
Ahodere | covered | airhead |
Megadere | covered | kekkondere |
Onidere | covered | chuunibyou villain |
Sadodere | covered | sadist |
Usodere | covered | two-faced |
Kamidere | covered | kamidere |
Inudere | covered | inudere |
Shundere | covered | shundere |
Masodere | covered | masochist |
Erodere | covered | lecher |
Bakadere | covered | airhead |
Himedere | covered | himedere |
Oujidere | covered | aloof prince |
Bodere | covered | tsundere |
Undere | covered | doormat |
Darudere | covered | slacker |
Nemuidere | covered | nemuidere |
Kanedere | covered | kanedere |
Yottadere | covered | yottadere |
Kekkondere | covered | kekkondere |
Hajidere | covered | hajidere |
Oujoudere | covered | yamato nadeshiko |
Utsudere | covered | shundere |
"""

out = []; index = None; bad = []
for line in DATA.strip().splitlines():
    line = line.strip()
    if not line: continue
    if line.startswith('## '):
        index = line[3:]; continue
    trope, status, target, note = [x.strip() for x in (line + ' |').split('|')[:4]]
    targets = [t.strip() for t in target.split('+')]
    for t in targets:
        if t not in NAMES and t not in GAPS: bad.append((trope, t))
    entry = {'trope': trope, 'index': index, 'status': status,
             'archetypes': [t for t in targets if t in NAMES],
             'gap': next((t for t in targets if t in GAPS), None)}
    if note: entry['note'] = note
    out.append(entry)
assert not bad, bad
assert len({e['trope'] for e in out}) == len(out), 'duplicate trope'
from collections import Counter
summary = Counter(e['status'] for e in out)
gapcount = Counter(e['gap'] for e in out if e['gap'])
json.dump({'about': 'Personality tropes from the All The Tropes indexes judged against the 136 live archetypes. status: covered (one archetype), blend (two together), folded (only an alias of a different archetype), missing (no archetype or pair; gap names the proposal). 6,300 titles scanned (raw/list*.txt); only ways a person IS are listed.',
           'summary': dict(summary), 'gapTropeCounts': dict(gapcount.most_common()), 'tropes': out},
          open(os.path.join(HERE, '../tropes.json'), 'w'), indent=1, ensure_ascii=False)
print(len(out), dict(summary)); print(gapcount.most_common())
