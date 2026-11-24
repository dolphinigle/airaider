# E-0405 the sound set: one row per take (one file). Picked by file name, folder and measured length only (D-1103 point 199).
# Row: (section, event, use, source, kind, opts, vary)
#   source: a path under /home/irvan/airaider-assets/sound/ ; K* = Kenney packs, S/ = sonniss-gdc2026
#   kind: 'one' (mono one-shot, -16 LUFS, trimmed of silence) or 'amb' (stereo loop, -24 LUFS, crossfaded)
#   opts: start/dur (s) = the window taken first; cap (s) = max length with a fade-out; seg='first' = the first take of a multi-take file;
#         len (s) = the loop length for 'amb'; tile = repeat a short source loop before looping;
#         at_peak (s) = start this long before the loudest moment (a thunder crack late in a long file); cand = a round-2 candidate (A/B/C)
#   vary: (pitch lo, hi, volume lo, hi); the volume is the mix level, since every one-shot is normalized alike
KI = 'kenney-impact-sounds/Audio/'
KF = 'kenney-interface-sounds/Audio/'
KR = 'kenney-rpg-audio/Audio/'
KU = 'kenney-ui-audio/Audio/'
S = 'sonniss-gdc2026/'
X = 'sonniss-extra/'  # round 2: single files from the Sonniss GDC bundles 2015-2024 (fetch.py), <year>/<pack>/<file>

HIT = (0.92, 1.08, 0.8, 1.0)
SOFT = (0.95, 1.05, 0.6, 0.8)
CAST = (0.95, 1.05, 0.75, 0.9)
VOX = (0.94, 1.06, 0.7, 0.85)
UI = (0.97, 1.03, 0.35, 0.45)
STEP = (0.9, 1.1, 0.25, 0.4)
AMB = (1.0, 1.0, 0.5, 0.6)
STING = (1.0, 1.0, 0.85, 0.95)

PICKS = [
  # ---------------------------------------------------------------- fights
  ('fight', 'hit-flesh', 'a hit lands on flesh, fur or cloth (most units)', KI + 'impactPunch_medium_000.ogg', 'one', {}, HIT),
  ('fight', 'hit-flesh', 'a hit lands on flesh, fur or cloth (most units)', KI + 'impactPunch_heavy_002.ogg', 'one', {}, HIT),
  ('fight', 'hit-metal', 'a hit lands on metal or armour', KI + 'impactPlate_medium_001.ogg', 'one', {}, HIT),
  ('fight', 'hit-wood', 'a hit lands on wood or a shield', KI + 'impactWood_medium_000.ogg', 'one', {}, HIT),
  ('fight', 'hit-stone', 'a hit lands on stone (gargoyles, golems, statues)', KI + 'impactMining_000.ogg', 'one', {}, HIT),
  ('fight', 'hit-jelly', 'a hit lands on jelly or slime', S + 'Epic Stock Media - Tower Defense Game/WOODImpt_Hit Blood Spill Splat Wood Impact Light Hit Squelch Small Thump 03_ESM_TDG.wav', 'one', {}, HIT),
  ('fight', 'hit-jelly', 'a hit lands on jelly or slime', S + '344 Audio - Elemental Palette Designed Vol. 1/WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, Hit 04_344 Audio_Elemental Palette Designed Vol 1.wav', 'one', {'cap': 0.8}, HIT),
  ('fight', 'hit-bone', 'a hit lands on bone (skeletons, undead)', S + 'Alexander Kopeikin - 100 kHz Designed Ice/ice, block of ice crushed, heavy-015.wav', 'one', {'cap': 0.7}, (1.05, 1.2, 0.8, 1.0)),
  ('fight', 'hit-small', 'tier layer under the material: a small hit (under a fifth of HP)', KI + 'impactSoft_medium_000.ogg', 'one', {}, SOFT),
  ('fight', 'hit-medium', 'tier layer under the material: a medium hit', S + 'Epic Stock Media - Anime Game/FGHTImpt_Combat Punch Impact Light Hit Delay Crunchy Vintage Quick Smack 05_ESM_AG.wav', 'one', {}, HIT),
  ('fight', 'hit-big', 'tier layer under the material: a big hit (half the HP or more)', S + '344 Audio - Cinematic Fight Vol. 1/FGHTImpt_4 x Punch, Body 02_344 Audio_Cinematic Fight Vol 1.wav', 'one', {'seg': 'first'}, HIT),
  ('fight', 'crit', 'a critical hit, over the material hit (D-1103 point 294: the hit-medium take)', S + 'Epic Stock Media - Anime Game/FGHTImpt_Combat Punch Impact Light Hit Delay Crunchy Vintage Quick Smack 05_ESM_AG.wav', 'one', {}, (0.95, 1.05, 0.9, 1.0)),
  ('fight', 'miss', 'an attack whiffs past (miss or dodge)', S + 'Cinematic Sound Design - Ultra Transitions & Impacts/Woosh Sweep Slide Infographics Basic.wav', 'one', {}, (0.9, 1.1, 0.6, 0.75)),
  ('fight', 'swing-light', 'the wind-up of a light melee attack (dagger, sword, claw)', KR + 'knifeSlice.ogg', 'one', {}, (0.9, 1.1, 0.5, 0.65)),
  ('fight', 'swing-light', 'the wind-up of a light melee attack (dagger, sword, claw)', KR + 'knifeSlice2.ogg', 'one', {}, (0.9, 1.1, 0.5, 0.65)),
  ('fight', 'swing-heavy', 'the wind-up of a heavy melee attack (axe, hammer, greatsword)', S + 'David Dumais Audio - Melee Weapons Sound Effects Pack 2/METLFric_SWING SCRAPE Swift Melee Weapon Swing With A Long Blade 14_DDUMAIS_MWP2.wav', 'one', {'cap': 1.2}, (0.85, 1.0, 0.6, 0.75)),
  ('fight', 'shot-bow', 'a bow or crossbow shot (the arrow landing)', S + 'Cinematic Sound Design - Cartoon Bloopers/Arrow Hit Rattle.wav', 'one', {}, (0.95, 1.08, 0.6, 0.75)),
  ('fight', 'shot-bow', 'a bow or crossbow shot (the string snap)', S + 'David Dumais Audio - Melee Weapons Sound Effects Pack 2/WEAPWhip_WHIP Snap Crack 05_DDUMAIS_MWP2.wav', 'one', {'cap': 0.6}, (1.0, 1.15, 0.45, 0.6)),
  ('fight', 'shot-gun', 'a gun shot (pistol, musket)', S + 'InMotionAudio - Christmas Cracker/OBJMisc_CrackerPull_WithBang_Effected_03_InMotionAudio_ChristmasCracker.wav', 'one', {}, (0.75, 0.9, 0.85, 1.0)),
  ('fight', 'throw', 'a thrown object (rock, knife, flask) flies', S + 'Cinematic Sound Design - Colossal Impacts/Woosh Debris.wav', 'one', {'cap': 1.2}, (0.95, 1.1, 0.6, 0.75)),
  ('fight', 'bomb', 'a bomb or blast bursts (short)', X + '2017/Gamemaster Audio -  Explosion Sound Pack/explosion_large_no_tail_03.wav', 'one', {'cap': 1.2, 'cand': 'A'}, (0.9, 1.05, 0.85, 1.0)),
  ('fight', 'bomb', 'a bomb or blast bursts (short)', X + '2020/David Dumais Audio - Magic Sound FX Pack 1/Magic_Explosion_Short19.wav', 'one', {'cap': 1.2, 'cand': 'B'}, (0.9, 1.05, 0.85, 1.0)),
  ('fight', 'bomb', 'a bomb or blast bursts (short)', X + '2018/Olivier Girardot - Guns & Explosions/Explosion 8.wav', 'one', {'cap': 1.2, 'cand': 'C'}, (0.9, 1.05, 0.85, 1.0)),
  ('fight', 'cast-physical', 'a Physical skill or special move goes off', S + 'Epic Stock Media - Tower Defense Game/DSGNStngr_Action Deploy Units Sword Slice Special Move Layered Swish 04_ESM_TDG.wav', 'one', {'cap': 1.8}, CAST),
  ('fight', 'cast-fire', 'a Fire spell goes off', S + 'Epic Stock Media - Elemental Mutation Whooshes and Impacts/FIREWhsh_Whoosh Fire Deep Growl Monster Saturated Crisp 03_ESM_EMWI.wav', 'one', {'cap': 2.0}, CAST),
  ('fight', 'cast-frost', 'a Frost spell goes off', S + 'Epic Stock Media - Tower Defense Game/ICEBrk_Skill Freeze Whoosh Break Impact Layered Movement Shatter 03_ESM_TDG.wav', 'one', {'cap': 2.0}, CAST),
  ('fight', 'cast-storm', 'a Storm spell goes off (a lightning strike and its thunder)', X + '2018/Soundrangers – Thunder/thunder_strike_03.wav', 'one', {'at_peak': 0.25, 'cap': 1.8, 'cand': 'A'}, CAST),
  ('fight', 'cast-storm', 'a Storm spell goes off (a lightning strike and its thunder)', X + '2015/Soundopolis - Natures Fury_Thunder/Thunder_Crack_Fienup_016.wav', 'one', {'at_peak': 0.25, 'cap': 1.8, 'cand': 'B'}, CAST),
  ('fight', 'cast-storm', 'a Storm spell goes off (a lightning strike and its thunder)', X + '2019/InspectorJ - 44.1 General Library/Thunder_Very-Close_Rain_08.wav', 'one', {'at_peak': 0.25, 'cap': 1.8, 'cand': 'C'}, CAST),
  ('fight', 'cast-dark', 'a Dark spell goes off (hex, curse, shadow)', S + 'Epic Stock Media - Anime Game/DSGNMisc_Misc Monster Tentacle Modulated Creature Shadow Abstract Swept Wobble Lfo 02_ESM_AG.wav', 'one', {}, CAST),
  ('fight', 'cast-spirit', 'a Spirit (holy) spell goes off', S + 'Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms/MAGAngl_Magic Light Spell Enchantment Potion Effect Tonal Bright 03_ESM_FG2.wav', 'one', {'cap': 2.5}, CAST),
  ('fight', 'heal', 'a unit is healed', S + 'Cinematic Sound Design - User Interface/Button Arp Twinkle.wav', 'one', {}, (0.97, 1.03, 0.55, 0.7)),
  ('fight', 'ward', 'a ward or shield goes up on a unit', KI + 'impactBell_heavy_000.ogg', 'one', {}, (0.95, 1.05, 0.5, 0.65)),
  ('fight', 'buff', 'a buff lands (strengthened, hastened)', S + 'CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX/UIMisc_Kalimba 3 Up_CB Sounddesign_APPlicable Sounds.wav', 'one', {}, (0.97, 1.03, 0.55, 0.7)),
  ('fight', 'debuff-weaken', 'a unit is weakened (a stat down)', S + '344 Audio - Bass Drops & Downers Vol. 1/DSGNBass_Bass Drop & Downer Fast 16_344 Audio_Bass Drops & Downers.wav', 'one', {'cap': 1.5}, (0.95, 1.05, 0.55, 0.7)),
  ('fight', 'debuff-poison', 'a unit is poisoned (and each poison tick, quieter)', S + 'Cinematic Sound Design - Cartoon & Animation Vol 2/Cartoon Bubbles Short.wav', 'one', {}, (0.85, 1.0, 0.5, 0.65)),
  ('fight', 'debuff-stun', 'a unit is stunned', S + 'Cinematic Sound Design - Cartoon Bloopers/Cartoon Confused Dizzy.wav', 'one', {}, (0.95, 1.05, 0.55, 0.7)),
  ('fight', 'debuff-mark', 'a unit is marked (the next hits on it are stronger)', S + 'Epic Stock Media - HD Game Materials/METLImpt_Metal Old File Impact Tap Against Tire Iron Metallic Hit 01_ESM_HDGM.wav', 'one', {}, (1.0, 1.1, 0.5, 0.65)),
  ('fight', 'kill', 'a foe dies (the blow)', S + 'Epic Stock Media - Anime Game/EXPLDsgn_Explosion Small Blast Enemy Death Crunchy Boom Cartoon Noisy Crash Impact Delay 03_ESM_AG.wav', 'one', {}, (0.9, 1.05, 0.75, 0.9)),
  ('fight', 'kill', 'a foe dies (the body falls)', KI + 'impactSoft_heavy_000.ogg', 'one', {}, (0.85, 1.0, 0.7, 0.85)),
  ('fight', 'merc-downed', 'a merc falls at 0 HP (a low sting)', S + '344 Audio - Bass Drops & Downers Vol. 2/DSGNBass_Bass Drop & Downer Medium 15_344 Audio_Bass Drops & Downers Vol 2.wav', 'one', {'cap': 2.5}, STING),
  ('fight', 'boss-death', 'the boss dies', S + 'Epic Stock Media - Humanoid Creatures Vol 4 - Monstrous and Undead Creature Vocalization Sound Sets/CREAMnstr_Designed Sea Beast Creature Pain Intense Yell Long 04_ESM_HC4.wav', 'one', {}, STING),
  ('fight', 'cutin', 'the cut-in whoosh when a skill banner or close-up slides in', S + 'Cinematic Sound Design - Colossal Impacts/Transition Frantic Shaker Snap.wav', 'one', {}, (0.97, 1.03, 0.6, 0.75)),
  ('fight', 'cry-man', "a man's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", S + "344 Audio - Anime Fight Voices Vol. 1/VOXMale_Male Adventurer, Active Yell 19_344 Audio_Anime Fight Voices.wav", 'one', {}, VOX),
  ('fight', 'cry-man', "a man's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", S + "344 Audio - Anime Fight Voices Vol. 1/VOXMale_Warrior Opponent Attack, 'Ai yah' 2_344 Audio_Anime Fight Voices.wav", 'one', {}, VOX),
  ('fight', 'cry-man', "a man's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", X + '2020/344 Audio - Medieval Battle/Male Warrior 2 Scream, Battle, War, Cry, Fight, Shout 3.wav', 'one', {'cand': 'A'}, VOX),
  ('fight', 'cry-man', "a man's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", X + '2017/Gamemaster Audio -  Human Vocalizations/voice_male_b_battle_shout_short_09.wav', 'one', {'cand': 'B'}, VOX),
  ('fight', 'cry-man', "a man's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", X + '2019/Articulated Sounds - Fight Vocalizations/EMOTE David, Man, Anger Fight Grunt Special Power 03.wav', 'one', {'cand': 'C'}, VOX),
  ('fight', 'cry-woman', "a woman's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", S + '344 Audio - Anime Fight Voices Vol. 2/VOXFem_Anime, Warrior Elf Princess Aggressive Yell_344 Audio_Anime Fight Voices Vol 2_14.wav', 'one', {}, VOX),
  ('fight', 'cry-woman', "a woman's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", X + '2020/344 Audio - Medieval Battle/Female Warrior 3 Scream, Battle, War, Cry, Fight, Shout 3.wav', 'one', {'cand': 'A'}, VOX),
  ('fight', 'cry-woman', "a woman's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", X + '2017/Gamemaster Audio -  Human Vocalizations/voice_female_a_attack_02.wav', 'one', {'cand': 'B'}, VOX),
  ('fight', 'cry-woman', "a woman's battle cry: a merc's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", X + '2018/Articulated Sounds - Universal Emotes/EMOTE Ashley, Woman, Anger Fight Grunt Big 02, Mic B.wav', 'one', {'cand': 'C'}, VOX),
  ('fight', 'cry-monster', "a monster's roar: a foe's big attack, an elite's entrance, and the start of a boss fight (the boss plays its battle-cry pose)", S + 'Epic Stock Media - Humanoid Creatures Vol 4 - Monstrous and Undead Creature Vocalization Sound Sets/CREAHmn_Designed Orc Male Attack Long Heavy Hit Charged Up 03_ESM_HC4.wav', 'one', {}, VOX),
  ('fight', 'cry-monster', "a monster's roar: a foe's big attack, an elite's entrance, and the start of a boss fight (the boss plays its battle-cry pose)", S + 'Epic Stock Media - Halloween Game - Haunted House and Horror Audio Scare Kit/CREABeast_Creature Werewolf Growl Menacing Monstrous 06_ESM_HALG.wav', 'one', {'cap': 2.5}, VOX),
  ('fight', 'cry-monster', "a monster's roar (insects, crawlers): a foe's big attack, and the start of a boss fight (the boss plays its battle-cry pose)", S + 'SoundBits - Vox Bestiae - Source Elements/CREAInsc_Insectoid Creature Tremble Attack Long 1_SNDBTS_VB-SE.wav', 'one', {}, VOX),
  # ---------------------------------------------------------------- checks
  ('check', 'check-step', 'the checker steps up to the curio', KR + 'clothBelt.ogg', 'one', {}, (0.95, 1.05, 0.5, 0.6)),
  ('check', 'roll-tick', "the roll's needle ticks past a mark", KF + 'tick_002.ogg', 'one', {}, (0.9, 1.15, 0.35, 0.45)),
  ('check', 'pass', 'the check passes (a chime)', S + 'Cinematic Sound Design - User Interface/Interface Plucks Happy.wav', 'one', {}, (1.0, 1.0, 0.7, 0.8)),
  ('check', 'fail', 'the check fails: a soft, clearly negative thud or sting', X + '2023/InspectorJ - RPG Orchestral Essentials (Music FX)/Failure_01-10_Ensemble-Small_DRY.wav', 'one', {'cand': 'A'}, (1.0, 1.0, 0.7, 0.8)),
  ('check', 'fail', 'the check fails: a soft, clearly negative thud or sting', X + '2023/InspectorJ - RPG Orchestral Essentials (Music FX)/Failure_05-01_Piano-A_DRY.wav', 'one', {'cap': 2.5, 'cand': 'B'}, (1.0, 1.0, 0.65, 0.75)),
  ('check', 'fail', 'the check fails: a soft, clearly negative thud or sting', X + '2023/David Dumais Audio - Melee Weapons Sound Effects Pack 1/WOODImpt_Impact Wood 23_DDUMAIS_NONE.wav', 'one', {'cand': 'C'}, (0.8, 0.9, 0.75, 0.85)),
  ('check', 'lock-open', 'a lock opens', KR + 'metalClick.ogg', 'one', {}, (0.95, 1.05, 0.6, 0.7)),
  ('check', 'chest', 'a chest lid creaks open', KR + 'creak1.ogg', 'one', {}, (0.9, 1.05, 0.6, 0.7)),
  ('check', 'door', 'a door opens (a room, a gate)', KR + 'doorOpen_1.ogg', 'one', {}, (0.9, 1.05, 0.6, 0.7)),
  ('check', 'coins-few', 'a few coins (a small gold prize, a payout tick)', KR + 'handleCoins2.ogg', 'one', {}, (0.95, 1.08, 0.55, 0.65)),
  ('check', 'coins-pile', 'a pile of coins (a big gold prize, quest pay)', KR + 'handleCoins.ogg', 'one', {}, (0.95, 1.05, 0.7, 0.8)),
  ('check', 'loot-common', 'a common item drops (a rising reward chime)', X + '2020/The Sound Pack Tree - Money/262703 - Drop Couple of Gold Coins on Coins 03.wav', 'one', {'cand': 'A'}, (1.0, 1.0, 0.5, 0.6)),
  ('check', 'loot-common', 'a common item drops (a rising reward chime)', X + '2019/3maze - UI FX/marimba_tone_007.wav', 'one', {'cand': 'B'}, (1.0, 1.0, 0.5, 0.6)),
  ('check', 'loot-common', 'a common item drops (a rising reward chime)', X + '2017/Gamemaster Audio -  Fun Casual Sounds/collect_item_14.wav', 'one', {'cand': 'C'}, (1.0, 1.0, 0.5, 0.6)),
  ('check', 'loot-rare', 'a rare item drops (a rising reward chime)', X + '2016/Mechanical Wave - Toys/Xylophone Toy Stick Gliss Up_TS 05.wav', 'one', {'cap': 1.5, 'cand': 'A'}, (1.0, 1.0, 0.65, 0.75)),
  ('check', 'loot-rare', 'a rare item drops (a rising reward chime)', X + '2019/The Chris Alan - Gliss Bliss/Bell Guitar Gliss Up 01.wav', 'one', {'cand': 'B'}, (1.0, 1.0, 0.65, 0.75)),
  ('check', 'loot-rare', 'a rare item drops (a rising reward chime)', X + '2019/The Chris Alan - Gliss Bliss/Xylophone Gliss Up Down Flourish Slow 01.wav', 'one', {'seg': 'first', 'cand': 'C'}, (1.0, 1.0, 0.65, 0.75)),
  ('check', 'loot-epic', 'an epic item drops (a rising reward chime)', X + '2018/Sounds Visual - 50 Flat Design Sound Effects/33 FX3184 Ascending Harp Glissando.wav', 'one', {'cap': 2.5, 'cand': 'A'}, (1.0, 1.0, 0.75, 0.85)),
  ('check', 'loot-epic', 'an epic item drops (a rising reward chime)', X + '2023/CB Sound Design - Dreamcatcher - The Sound of Dreams & Magic/Harp_Glissando_10b.wav', 'one', {'cap': 2.5, 'cand': 'B'}, (1.0, 1.0, 0.75, 0.85)),
  ('check', 'loot-epic', 'an epic item drops (a rising reward chime)', X + '2019/Sound Spark LLC – Magic Spells, Buffs and Attacks/Ice_Spell_Ice_Spell_Buff_Positive_02.wav', 'one', {'cand': 'C'}, (1.0, 1.0, 0.75, 0.85)),
  ('check', 'loot-legendary', 'a legendary item drops (a rising reward chime)', X + '2023/InspectorJ - RPG Orchestral Essentials (Music FX)/Discovery_01-03_Organ-A_WET.wav', 'one', {'cap': 3.5, 'cand': 'A'}, (1.0, 1.0, 0.85, 0.95)),
  ('check', 'loot-legendary', 'a legendary item drops (a rising reward chime)', X + '2019/Airborne Sound - Crisis Accents/Impact,Sound Design,Hit,Chime,Resonant Hit,Chime Accent,Tinkle,Fast.wav', 'one', {'cap': 3.0, 'cand': 'B'}, (1.0, 1.0, 0.85, 0.95)),
  ('check', 'loot-legendary', 'a legendary item drops (a rising reward chime)', X + '2019/Chris Logsdon - Ambient Puzzle SFX Pack/Success 2a.wav', 'one', {'cand': 'C'}, (1.0, 1.0, 0.85, 0.95)),
  ('check', 'bag', 'a loot bag lands on the ground', KR + 'dropLeather.ogg', 'one', {}, (0.9, 1.05, 0.6, 0.7)),
  # ---------------------------------------------------------------- walk and world
  ('walk', 'step-dirt', 'a footstep on dirt or grass', KI + 'footstep_grass_000.ogg', 'one', {'cap': 0.35}, STEP),
  ('walk', 'step-dirt', 'a footstep on dirt or grass', KI + 'footstep_grass_002.ogg', 'one', {'cap': 0.35}, STEP),
  ('walk', 'step-stone', 'a footstep on stone', KI + 'footstep_concrete_000.ogg', 'one', {}, STEP),
  ('walk', 'step-stone', 'a footstep on stone', KI + 'footstep_concrete_003.ogg', 'one', {}, STEP),
  ('walk', 'step-wood', 'a footstep on wood (floors, bridges, decks)', KI + 'footstep_wood_001.ogg', 'one', {}, STEP),
  ('walk', 'step-snow', 'a footstep in snow', KI + 'footstep_snow_000.ogg', 'one', {}, STEP),
  ('walk', 'step-mud', 'a footstep in water or mud (a wet slap)', S + 'TheWorkRoom - Flip Flops/FFW003.wav', 'one', {'start': 1.0, 'dur': 3.0, 'seg': 'first', 'cap': 0.4}, (0.8, 0.95, 0.3, 0.4)),
  ('walk', 'rustle', 'cloth and gear rustle as a unit moves or turns', KR + 'cloth1.ogg', 'one', {}, (0.9, 1.1, 0.3, 0.45)),
  ('walk', 'amb-wilderness', 'ambience loop: Wilderness (forest, fields)', S + '344 Audio - East Coast America Vol. 1/AMBSubn_Ambience, Forest Crickets, Birds, Connecticut 02_344 Audio_East Coast America.wav', 'amb', {'start': 24, 'len': 24}, AMB),
  ('walk', 'amb-mountains', 'ambience loop: Mountains / Frozen North (high wind over grass)', S + 'Just Sound Effects - Highlands of Norway/AMBSwmp_Meadow Pipits calling many Insects humming Wind blowing through Grass_JSE_HoN_Stereo.wav', 'amb', {'start': 30, 'len': 24}, AMB),
  ('walk', 'amb-caves', 'ambience loop: Caves / Undercity (a dark low room tone)', S + 'Cinematic Sound Design - Sci-Fi Drones/Dark Industrial Ambience.wav', 'amb', {'start': 3, 'len': 24}, AMB),
  ('walk', 'amb-waterside', 'ambience loop: Waterside (waves on a pebble shore)', S + 'Just Sound Effects - Rocky Coast of Norway/WATRWave_Medium Waves at Pebble Beach_JSE_RCoN_Stereo.wav', 'amb', {'start': 20, 'len': 26}, AMB),
  ('walk', 'amb-wastes', 'ambience loop: Wastes (an open storm wind)', S + '344 Audio - Extreme Winds Vol. 1/WINDDsgn_EXT, Eye Of The Storm_344 Audio_Extreme Winds Vol 1.wav', 'amb', {'start': 30, 'len': 24}, AMB),
  ('walk', 'amb-ruins', 'ambience loop: Ruins (a haunted, ghostly air)', S + '344 Audio - Ghostly Presences Vol. 1/AMBDsgn_Evil Spell Ambience_344 Audio_Ghostly Presences.wav', 'amb', {'start': 20, 'len': 24}, AMB),
  ('walk', 'amb-settlement', 'ambience loop: Settlement (a tavern crowd)', S + 'Jake Fielding - British Walla and Crowd/CRWDWalla_Pub Walla, Crowd, Bar, _Jake Fielding_British Walla and Crowd_14.wav', 'amb', {'start': 15, 'len': 24}, AMB),
  ('walk', 'amb-stronghold', 'ambience loop: Stronghold (dark heavy knocks, a prison keep)', S + "344 Audio - Haunting Ambiences Vol. 3/WOODImpt_Wooden Hit, Dark, Heavy Hit, Vampire's Prison_344 Audio_Haunting Ambiences Vol 3.wav", 'amb', {'start': 20, 'len': 26}, AMB),
  ('walk', 'amb-sanctum', 'ambience loop: Sanctum (a spellbound drone)', S + 'Alexander Kopeikin - Emotion and Magic/magic, drone, tension, spellbound, evanescence-002.wav', 'amb', {'start': 6, 'len': 24}, AMB),
  ('walk', 'amb-otherworld', 'ambience loop: Otherworld (an astral energy flow)', S + 'Alexander Kopeikin - Emotion and Magic/magic, energy flow, astral travel-015.wav', 'amb', {'start': 6, 'len': 24}, AMB),
  ('walk', 'wx-rain', 'weather loop: rain (indoor rooms play it quieter, as on a window)', S + 'Jake Fielding - Interior Wind Rain and Storms/RAINInt_Heavy Rain on Window,  Constant _JF_INT Storm.wav', 'amb', {'start': 2, 'len': 24}, AMB),
  ('walk', 'wx-storm', 'weather loop: storm (rain and thunder)', S + 'InMotionAudio - Back Garden Storm/STORM_StormAmbience11_InMotionAudio_BackGardenStorm.wav', 'amb', {'start': 100, 'len': 30}, AMB),
  ('walk', 'wx-storm', 'weather one-shot: a thunder roll, every 15-40 s in a storm', S + 'Jake Fielding - Interior Wind Rain and Storms/THUN_Interior Thunder Rumble_JF_INT Storm_01.wav', 'one', {'cap': 9.0}, (0.9, 1.05, 0.6, 0.8)),
  ('walk', 'wx-wind', 'weather loop: wind (a howl, works indoors too)', S + 'InMotionAudio - Chimney Wind/WINDInt_ChimneyWind05_InMotionAudio_ChimneyWind.wav', 'amb', {'start': 10, 'len': 24}, AMB),
  ('walk', 'wx-fog', 'weather loop: fog, gloom (a hush, a low eerie tone)', S + 'Epic Stock Media - Strange Game Ambient Loops 3/DSGNSynth_Dark Loop Mystic Forest Tonal Steady Synth_ESM_SGA3.wav', 'amb', {'start': 4, 'len': 24}, AMB),
  ('walk', 'wx-snow', 'weather loop: snowfall, cold snap (a thin cold wind)', S + 'Epic Stock Media - Synthesized Nature Loops and Sounds/WINDInt_Loop Weather Wind Whipping Constricted Flow Turbulent 01_ESM_SNLS.wav', 'amb', {'tile': 3, 'len': 18}, (1.0, 1.0, 0.35, 0.45)),
  ('walk', 'fire', 'a fire crackle loop (camp, hearth, brazier, burning rooms)', S + 'Epic Stock Media - Synthesized Nature Loops and Sounds/FIREBurn_Loop Elements Fire Crackling Crunchy Flame Burn 03_ESM_SNLS.wav', 'amb', {'tile': 2, 'len': 22}, AMB),
  # ---------------------------------------------------------------- the board and home
  ('home', 'send-off', 'the squad leaves on a quest (a departure bell)', S + 'Ivo Vicic - Church Bells/04 Church Bells, Near Distance, In Church Tower-3 Different Bell 02.wav', 'one', {'start': 1.5, 'dur': 6.0, 'cap': 5.5}, (1.0, 1.0, 0.7, 0.8)),
  ('home', 'stamp', 'the SENT stamp lands on the quest card', KI + 'impactWood_heavy_000.ogg', 'one', {}, (0.85, 0.95, 0.85, 0.95)),
  ('home', 'homecoming', 'the squad comes home (a short cheer)', S + 'Sonik Sound Library - Spanish Crowds/CRWDCheer_Small Club, 50 People, Crowd, Spanish, Cheering and Applause-Surround_KSL_KS015.wav', 'one', {'cap': 3.5}, (1.0, 1.0, 0.55, 0.65)),
  ('home', 'level-up', 'a merc levels up', S + 'Epic Stock Media - Anime Game/DSGNStngr_Power Up Bright Positive Successful Light Saturation Crash Shimmer 05_ESM_AG.wav', 'one', {}, (1.0, 1.0, 0.75, 0.85)),
  ('home', 'xp-tick', 'the XP bar ticks up', KF + 'glass_002.ogg', 'one', {}, (0.95, 1.2, 0.3, 0.4)),
  # ---------------------------------------------------------------- the UI
  ('ui', 'click', 'a button press', KU + 'click1.ogg', 'one', {}, UI),
  ('ui', 'hover', 'the pointer moves onto a button (very soft)', KU + 'rollover2.ogg', 'one', {}, (0.97, 1.03, 0.12, 0.18)),
  ('ui', 'toggle', 'a toggle or tab switches', KF + 'toggle_001.ogg', 'one', {}, UI),
  ('ui', 'open', 'a panel or popup opens', KF + 'open_002.ogg', 'one', {}, UI),
  ('ui', 'close', 'a panel or popup closes', KF + 'close_002.ogg', 'one', {}, UI),
  ('ui', 'deny', 'an action is refused (not enough gold, slot full)', KF + 'error_004.ogg', 'one', {}, UI),
  ('ui', 'confirm', 'an action is confirmed (hire, assign, buy)', KF + 'confirmation_001.ogg', 'one', {}, UI),
  ('ui', 'pick-up', 'a card or merc is picked up to drag', KR + 'handleSmallLeather.ogg', 'one', {}, (0.95, 1.05, 0.4, 0.5)),
  ('ui', 'drop', 'a dragged card or merc is dropped in place', KF + 'drop_002.ogg', 'one', {}, UI),
  ('ui', 'notify', 'a notification (an event, a letter, a request)', KF + 'glass_004.ogg', 'one', {}, (1.0, 1.0, 0.45, 0.55)),
  ('ui', 'week-end', 'the week ends', S + 'Cinematic Sound Design - System & UI Feedback Elements/Interface Arp Reveal Down Long.wav', 'one', {}, (1.0, 1.0, 0.6, 0.7)),
]
