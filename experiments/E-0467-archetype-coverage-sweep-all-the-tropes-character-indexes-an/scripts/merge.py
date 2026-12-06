# Merges the two game-mapping halves (work/characters-a.json, work/characters-b.json, written by two
# Opus forks) into characters.json, applies the coordinator's second read (gap renames, extra gap
# evidence on characters rated good), and builds gaps.json from characters.json + tropes.json.
import json, os
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
LIVE = {a['name']: a for a in json.load(open(os.path.join(ROOT, '../../v5/src/engine/data/archetypes.json')))['archetypes']}

# gap names the forks used -> the merged proposal
RENAME = {'reluctant leader': 'reluctant hero', 'mentor': 'old hand', 'pragmatist': 'ruthless pragmatist',
          'ambitious climber': 'ambitious', 'self-loathing': 'penitent', 'class clown': 'joker',
          'good soldier': None}  # good soldier: by-the-book's own meaning covers it (fork B's Ashley call)
# coordinator's second read: (game, name) -> extra gaps this character also evidences
ALSO = {
    ('Persona 5 Royal', 'Yusuke Kitagawa'): ['aesthete'],
    ('Fire Emblem: Three Houses', 'Linhardt'): ['reluctant hero'],
    ('Fire Emblem: Three Houses', 'Leonie'): ['rival'],
    ('Fire Emblem: Three Houses', 'Alois'): ['hero worshipper'],
    ('Fire Emblem: Three Houses', 'Edelgard'): ['ambitious'],
    ('Limbus Company', 'Don Quixote'): ['hero worshipper'],
    ('Limbus Company', 'Sinclair'): ['scared but brave'],
    ('Limbus Company', 'Gregor'): ['penitent'],
    ('Limbus Company', 'Vergilius'): ['old hand'],
    ('Genshin Impact', 'Xiao'): ['penitent'],
    ('Genshin Impact', 'Ningguang'): ['ambitious'],
    ('Arknights', 'SilverAsh'): ['ambitious'],
    ('Dragon Age: Inquisition', 'Vivienne'): ['ambitious'],
    ("Baldur's Gate 3", 'Minthara'): ['ruthless pragmatist'],
    ('Dragon Age: Origins', 'Alistair'): ['reluctant hero'],
}
games, sources = [], []
for f in ('characters-a.json', 'characters-b.json'):
    d = json.load(open(os.path.join(ROOT, 'work', f)))
    sources += [dict(s, file=f) for s in d['sources']]
    for g in d['games']:
        for c in g['characters']:
            for a in c['archetypes']:
                assert a in LIVE, (c['name'], a)
            if c.get('gap') in RENAME:
                new = RENAME[c['gap']]
                c['gapAsFiled'] = c['gap']; c['gap'] = new
                if new is None: c['fit'] = 'good'
            extra = ALSO.get((g['game'], c['name']))
            if extra: c['alsoGaps'] = extra
        games.append(g)
found = {(g['game'], c['name']) for g in games for c in g['characters']}
assert not set(ALSO) - found, set(ALSO) - found
json.dump({'about': 'Every mapped character: personality line, one or two live archetypes, fit (good / stretch), gap when the fit is a stretch, alsoGaps = a second gap the character evidences while the archetypes still read well (coordinator second read). Personalities are mostly from model knowledge (see sources); spot-checked pages are listed.',
           'sources': sources, 'games': games}, open(os.path.join(ROOT, 'characters.json'), 'w'), indent=1, ensure_ascii=False)

tropes = json.load(open(os.path.join(ROOT, 'tropes.json')))['tropes']
chars = defaultdict(list); also = defaultdict(list); trop = defaultdict(list)
for g in games:
    for c in g['characters']:
        if c['fit'] != 'good' and c.get('gap'): chars[c['gap']].append(f"{c['name']} ({g['game']})")
        for x in c.get('alsoGaps', []): also[x].append(f"{c['name']} ({g['game']})")
for t in tropes:
    if t['gap'] and t['status'] in ('missing', 'folded'): trop[t['gap']].append(t['trope'])

G = [  # ranked proposals (claude's ranking: strength of trope + cast evidence, weight on a mercenary roster)
 dict(name='born leader', tier='strong', meaning='Takes charge without being asked; people fall in behind them, and they carry the weight of every one.',
      notIs='daddy and big brother (men only) protect and advise the young; the reliable one is leaned on; kamidere and control freak demand obedience. None takes command so that others want to follow.',
      tropeNames='The Leader, A Father to His Men (now a daddy alias), The Captain, Colonel Badass, Commanding Coolness, Benevolent Boss',
      traits=['Brave', 'Proud', 'Gregarious', 'Honest'], temperament='Defiant'),
 dict(name='rival', tier='strong', meaning='Competitive to the bone; must win at everything and has one person they simply have to beat.',
      notIs='tomboy holds the competitor alias but is woman-only and is about being one of the lads; proud warrior lives for glory, blood knight for the fight itself; braggart boasts. None is fixed on beating someone.',
      tropeNames='The Rival, Competition Freak, Spirited Competitor (now a tomboy alias), Sore Loser, Always Second Best, Driven by Envy',
      traits=['Proud', 'Stubborn', 'Reckless', 'Wrathful'], temperament='Defiant'),
 dict(name='penitent', tier='strong', meaning='Carries a wrong they once did; works quietly to make up for it and never quite forgives themselves.',
      notIs='honor-bound keeps an unbroken code (the opposite of having broken it); shundere is gloom without cause; death seeker no longer cares. Includes the self-loathing variant (hates what they are, e.g. Abomination).',
      tropeNames='The Atoner, Must Make Amends, Guilt Complex, Redemption Quest, Reformed Criminal, It\'s All My Fault',
      traits=['Humble', 'Honest', 'Kind', 'Chaste'], temperament='Resigned',
      caveat='D-0616: a Persona is a nature, never an event from the past. Penitent is written as the present nature (guilt, making amends); the bio keeps what they did.'),
 dict(name='haunted veteran', tier='strong', meaning='The war never ended for them; grim and steady, but old memories still catch them off guard.',
      notIs='jaded is weariness, tough survivor shrugs hardship off, the stoic hides feeling by discipline; death seeker no longer cares. None carries the scars of what they saw.',
      tropeNames='Shell-Shocked Veteran, Returning War Vet, Survivor Guilt, Broken Hero, Heartbroken Badass, Hurting Hero',
      traits=['Quiet', 'Cynical', 'Calm', 'Brave'], temperament='Enduring',
      caveat='Same D-0616 note as penitent: the nature (haunted), not the event.'),
 dict(name='blind loyalist', tier='strong', meaning='Gives their leader total obedience; the boss\'s word is their conscience, and they do whatever is asked without a second thought.',
      notIs='loyal retainer is solemn devotion with its own honour; by-the-book follows rules and orders, not a person; inudere is a puppy\'s affection; flatterer fawns for advantage. The surrendered conscience is the missing part.',
      tropeNames='Psycho Supporter, Just Following Orders (now under by-the-book\'s good soldier alias), My Country Right or Wrong, The Dragon, Praetorian Guard, Corporate Samurai, Failure Knight',
      traits=['Zealous', 'Humble', 'Cruel', 'Diligent'], temperament='Devoted',
      caveat='The designer\'s own example (Heishou Pack, Limbus Company).'),
 dict(name='reluctant hero', tier='medium', meaning='Never wanted this fight or this job; would rather be anywhere else, but steps up when it matters.',
      notIs='coward runs (own skin first); nervous wreck is anxious, not unwilling; gentle giant is slow to anger, not opposed to fighting; saint is serene. Covers the pacifist who fights only when they must and the leader who never wanted command.',
      tropeNames='I Just Want to Be Normal, Reluctant Warrior, Martial Pacifist, Actual Pacifist, Reluctant Ruler, Halfhearted Henchman, Lover Not a Fighter',
      traits=['Kind', 'Craven', 'Patient', 'Temperate'], temperament='Resigned'),
 dict(name='ambitious', tier='medium', meaning='Hungry to rise; every job, friend and favour is a rung on the ladder to the top.',
      notIs='kamidere is already sure they are on top; schemer plots but need not climb; opportunist follows the winner rather than becoming one; showman wants applause, not power.',
      tropeNames='Ambition Is Evil, The Starscream, The Usurper, Bastard Understudy, Lady Macbeth (half), Self-Made Man (half)',
      traits=['Greedy', 'Proud', 'Diligent', 'Deceitful'], temperament='Schemer'),
 dict(name='hero worshipper', tier='medium', meaning='Idolises someone they look up to, copies them, and lights up at a word of praise from them.',
      notIs='nerd holds it as an alias but reads as a hobby otaku; inudere is puppy affection for anyone kind; blind loyalist obeys, the worshipper admires. A merc who idolises the leader is a natural fit for the game.',
      tropeNames='Hero Worshipper and Big Brother Worship (now nerd aliases), Fan Boy, Ascended Fanboy, Like a God to Me, I Just Want to Be You',
      traits=['Humble', 'Zealous', 'Gregarious'], temperament='Devoted', splitOutOf='nerd'),
 dict(name='joker', tier='medium', meaning='Always cracking jokes and terrible puns; clowns around to keep everyone laughing, even at the worst moments.',
      notIs='trickster holds class clown as an alias but pranks and outwits; deadpan snarker is dry; showman wants applause; genki is energy. The goofy, self-mocking joker has no home.',
      tropeNames='Class Clown (now a trickster alias), Plucky Comic Relief, Wacky Guy, The Idiot From Osaka, Non-Ironic Clown',
      traits=['Gregarious', 'Fickle', 'Kind'], temperament='Cheerful survivor', splitOutOf='trickster'),
 dict(name='old hand', tier='weak', meaning='Seasoned veteran who teaches the young ones the hard way and is quietly proud when they grow.',
      notIs='big brother (alias mentor) and daddy are men\'s words; onee-san teases; zen master is serene, disciplinarian demands order, curmudgeon complains. Only a woman or an old teacher lacks a home, so it may be fixed instead by making big brother any gender.',
      tropeNames='Mentor Archetype and The Obi-Wan (now under big brother\'s mentor alias), Old Soldier, Sergeant Rock, Veteran Instructor, Sink-or-Swim Mentor, Retired Badass',
      traits=['Patient', 'Diligent', 'Calm'], temperament='Enduring'),
 dict(name='ruthless pragmatist', tier='weak', meaning='Does whatever works; mercy, honour and rules come second to getting it done.',
      notIs='knight templar needs a righteous creed; heartless sellsword works for coin; consummate professional is unemotional but follows the contract; schemer plots. Close to heartless sellsword + consummate professional, hence weak.',
      tropeNames='Combat Pragmatist, Unscrupulous Hero, The Unfettered',
      traits=['Cruel', 'Calm', 'Cynical', 'Deceitful'], temperament='Cold'),
 dict(name='free spirit', tier='weak', meaning='Goes where the wind blows; hates ties, rules and cages, and lives for being free.',
      notIs='laid-back is calm sloth, thrill-seeker chases the rush, lone wolf distrusts people, bad boy (man-only) defies rules. Partly expressible as laid-back + thrill-seeker, hence weak.',
      tropeNames='The Drifter, New Age Retro Hippie, I Just Want to Be Free, Rebellious Spirit, Granola Girl',
      traits=['Fickle', 'Reckless', 'Gregarious'], temperament='Cheerful survivor'),
 dict(name='aesthete', tier='weak', meaning='Lives for beauty; judges every person, meal and fight by whether it is beautiful.',
      notIs='narcissist loves their own reflection, snob looks down on people, obsessive is fixed on any one thing. Borderline: close to a hobby, which D-0616 keeps out of a Persona.',
      tropeNames='Doing It for the Art, Mad Artist, Starving Artist, Warrior Poet (half)',
      traits=['Proud', 'Fickle', 'Temperate'], temperament='Dramatic'),
]
NOT_PROPOSED = [
 dict(name='scared but brave', why='Cowardly Lion, The So-Called Coward, Unlikely Hero; folded as a coward alias, and coward means the opposite (own skin first). Once reluctant hero exists, nervous wreck + reluctant hero says it; split it out only if the designer wants the comic coward-who-rises on its own. Evidence: Sinclair (Limbus).'),
 dict(name='chatterbox', why='Motor Mouth, Cannot Keep a Secret, Gossipy Hens. E-0215 cut gossip as a habit; no cast member needed it.'),
 dict(name='good soldier', why='Alias of by-the-book, whose own meaning (follows orders and rules to the letter) covers it; the person-loyal kind is blind loyalist.'),
 dict(name='dutiful heir', why='Heir duty (Petra, Ingrid, Hong Lu, Edelgard in part): honor-bound covers it.'),
 dict(name='strategist', why='The Strategist, The Chessmaster, Guile Hero: genius + schemer says it.'),
 dict(name='prude', why='Sour Prudes, Holier Than Thou, Dry Crusader: disciplinarian + zealot says it.'),
 dict(name='determinator', why='Alias of earnest rookie (green); a veteran who never gives up is obsessive + tough survivor.'),
 dict(name='hedonist', why='The Hedonist, Life of the Party, Big Fun: lusty, drunkard, foodie, boisterous bruiser and genki cover it in pairs.'),
 dict(name='envious', why='Green-Eyed Monster, Driven by Envy: rival (for a person) and yandere (for a lover) cover it.'),
 dict(name='big kid / revolutionary', why='The designer turned both down in E-0215; Man Child is genki + airhead, Rebel Leader goes to born leader.'),
]
for g in G:
    g['gender'] = 'any'
    g['tropes'] = trop[g['name']]; g['characters'] = chars[g['name']]; g['alsoCharacters'] = also[g['name']]
    g['evidence'] = {'tropes': len(g['tropes']), 'characters': len(g['characters']), 'alsoCharacters': len(g['alsoCharacters'])}
for n in NOT_PROPOSED:
    n['tropes'] = trop.get(n['name'], []); n['characters'] = chars.get(n['name'], []) + also.get(n['name'], [])
leftover = set(chars) - {g['name'] for g in G} - {n['name'] for n in NOT_PROPOSED}
assert not leftover, leftover

SPLITS = [
 dict(alias='class clown', under='trickster', to='joker', why='trickster pranks and outwits; the class clown clowns for laughs'),
 dict(alias='hero worshipper (and fanboy, fangirl, starstruck fan)', under='nerd', to='hero worshipper', why='nerd reads as a hobby otaku'),
 dict(alias='cowardly lion', under='coward', to='nervous wreck + reluctant hero (blend), or its own "scared but brave"', why='coward is "own skin first", the cowardly lion stands firm when it counts'),
 dict(alias='spirited competitor', under='tomboy', to='rival', why='tomboy is woman-only; a competitive man has no archetype'),
 dict(alias='a father to his men', under='daddy', to='born leader', why='daddy protects the young; the trope is a commander'),
 dict(alias='mentor', under='big brother', to='old hand (or make big brother any gender)', why='big brother is man-only'),
 dict(alias='good soldier', under='by-the-book', to='stay', why='by-the-book covers it; noted because the designer named it'),
 dict(alias='goudere', under='earnest rookie', to='drop the alias', why='misfiled: goudere is the overbearing suitor, not an eager rookie'),
 dict(alias='absent-minded professor', under='mad scientist', to='drop the alias', why='misfiled: scatterbrained, not reckless; genius + cloudcuckoolander says it'),
 dict(alias='fatalist', under='death seeker', to='drop the alias', why='misfiled: The Fatalist believes everything is destined, not that they do not care to live'),
 dict(alias='the determinator', under='earnest rookie', to='stay', why='only the green version fits; obsessive + tough survivor covers the rest'),
 dict(alias='knight in sour armor', under='cynic', to='stay (the designer\'s ruling)', why='loses "still fights for good"; cynic + knight in shining armor says it'),
]
MERGES = [
 dict(pair=['lecher', 'lusty'], why='"flirty, shameless, ogles everyone" vs "bawdy, frank, enjoys pleasure loudly": one archetype in two moods. Neither ruled by the designer.'),
 dict(pair=['grump', 'curmudgeon', 'sourpuss'], why='three complainers: grump (gruff, never lets you down), curmudgeon (crotchety, long-winded, wiser than they look), sourpuss (finds fault in every kindness). The designer ruled "grump good"; curmudgeon or sourpuss could fold into it.'),
 dict(pair=['kuudere', 'the stoic'], why='"cool, blunt, unreadable; care in quiet deeds" vs "grave, disciplined, silent; feels deeply, shows nothing". The most-used pair in the cast map (the stoic 22, kuudere 15). Unruled.'),
 dict(pair=['dandere', 'shrinking violet'], why='"silent and shy with strangers, warm once they trust you" vs "timid, self-effacing, tries to vanish". Unruled; dandere was never picked in 314 characters.'),
 dict(pair=['himedere', 'spoiled rich'], why='"spoiled, expects to be treated like royalty" (woman) vs "pampered heir who never heard no" (any). The designer added spoiled rich; himedere was never picked.'),
 dict(pair=['braggart', 'paper tiger'], why='"boasts, then vanishes when the fighting starts" vs "loud and threatening until someone calls their bluff". The designer ruled braggart good; paper tiger was never picked.'),
 dict(pair=['slacker', 'laid-back', 'nemuidere'], why='three lazy ones. The designer ruled slacker good; laid-back (relaxed, carefree) is the calm, not lazy, one, so the clearer merge is nemuidere into slacker.'),
 dict(pair=['zealot', 'crusader'], why='"faith answers every question" vs "carries their creed into battle, sword first". Close; unruled.'),
 dict(pair=['deredere', 'sweetheart'], why='"openly affectionate and easygoing with everyone" vs "soft, forgiving, kind, stubborn about protecting". Close; unruled.'),
 dict(pair=['chuunibyou', 'chuunibyou hero', 'chuunibyou villain'], why='one archetype in three costumes; chuunibyou villain was never picked.'),
]
KEPT_BY_DESIGNER = ['smug tease / tease ("smug tease keep, add tease")', 'rookie / earnest rookie ("keep both")', 'foodie / glutton ("glutton good")',
                    'heartless sellsword / mercenary professional / consummate professional (each kept)', 'cynic / jaded ("jaded add")', 'schemer / manipulator (kept apart in the first split)']
usage = defaultdict(int)
for g in games:
    for c in g['characters']:
        for a in c['archetypes']: usage[a] += 1
json.dump({'about': 'Ranked gap proposals (strong, medium, weak), each with meaning, why no live archetype says it, the tropes (missing or folded in tropes.json) and characters (stretch fits in characters.json; alsoCharacters = the coordinator\'s second read) that need it. traits and temperament are Claude\'s suggestions for the pools and the art temperament field, not rulings.',
           'proposals': G, 'consideredNotProposed': NOT_PROPOSED, 'aliasSplitOuts': SPLITS,
           'mergeCandidates': MERGES, 'pairsTheDesignerKept': KEPT_BY_DESIGNER,
           'neverPicked': sorted(n for n in LIVE if usage[n] == 0)},
          open(os.path.join(ROOT, 'gaps.json'), 'w'), indent=1, ensure_ascii=False)
tot = sum(len(g['characters']) for g in games)
fits = defaultdict(int)
for g in games:
    for c in g['characters']: fits[c['fit']] += 1
print('characters', tot, dict(fits))
for g in G: print(g['tier'], g['name'], g['evidence'])
for n in NOT_PROPOSED: print('not', n['name'], len(n['tropes']), n['characters'])
print('never picked', sorted(n for n in LIVE if usage[n] == 0))
