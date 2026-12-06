"""D-1103 point 1145 (the designer: "ok ad all"): add E-0467's gaps to the archetype source, as D-0955 added the chuunibyou pair:
straight into E-0215's archetypes-v2.json (its data.py builder predates D-0955), the talk cues into its scripts/talk.json and the
temperaments into E-0358's temperaments.json; then E-0215's export.py writes v5's archetypes.json.
Each new archetype goes into at most three trait pools (its fits, best first), so no pool passes 15 (the builder's target is 12, max 14;
five pools reach 15). The aliases that named a new one move to it; misfiled aliases are dropped (gaps.json aliasSplitOuts).
Idempotent: an archetype already present is replaced.  python3 experiments/E-0467-…/scripts/add.py"""
import json, glob, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..', '..')
E215 = glob.glob(os.path.join(ROOT, 'experiments', 'E-0215-*'))[0]
V2, TALK = os.path.join(E215, 'archetypes-v2.json'), os.path.join(E215, 'scripts', 'talk.json')
TEMPS = glob.glob(os.path.join(ROOT, 'experiments', 'E-0358-*', 'temperaments.json'))[0]
SRC = 'E-0467 archetype coverage sweep'

# name, aliases, what, family, fits (pools, best first), clashes, temperament, talk cue
NEW = [
 ("born leader", ["the leader", "the captain", "a father to his men", "benevolent boss", "commanding presence"],
  "Takes charge without being asked; people fall in behind them, and they carry everyone's weight.", "earnest",
  ["Brave", "Gregarious", "Honest"], ["Craven", "Lazy"], "Defiant", "steady and sure, gives a quick order; asks whether everyone has eaten"),
 ("rival", ["the rival", "competition freak", "spirited competitor", "sore loser"],
  "Competitive to the bone; must win at everything, and has one person they simply have to beat.", "proud",
  ["Proud", "Stubborn", "Wrathful"], ["Humble", "Lazy"], "Defiant", "cocky and keen, sizes you up; brings up the score between you"),
 ("penitent", ["the atoner", "guilt-ridden", "seeking redemption"],
  "Carries a wrong they once did; quietly makes amends and never quite forgives themselves.", "weary",
  ["Humble", "Kind", "Honest"], ["Proud", "Cruel"], "Resigned", "quiet and earnest, a little heavy; offers to take the hard job"),
 ("haunted veteran", ["shell-shocked veteran", "war-weary", "survivor's guilt"],
  "Grim and steady, but the war never ended for them; old memories still catch them off guard.", "weary",
  ["Quiet", "Cynical", "Brave"], ["Fickle"], "Enduring", "low and clipped, glances at the door; mentions sleeping badly"),
 ("blind loyalist", ["psycho supporter", "just following orders", "attack dog", "the dragon"],
  "Total obedience to their leader; the boss's word is their conscience, whatever it asks.", "zealous",
  ["Zealous", "Diligent", "Cruel"], ["Cynical", "Fickle"], "Devoted", "crisp and eager, waiting for orders; asks what the boss wants done"),
 ("reluctant hero", ["reluctant warrior", "martial pacifist", "reluctant ruler", "cowardly lion", "lover not a fighter"],
  "Never wanted this fight or this job; would rather be anywhere else, but steps up when it matters.", "weary",
  ["Craven", "Kind", "Patient"], ["Reckless", "Cruel"], "Resigned", "sighing but polite; wishes they were somewhere quiet"),
 ("ambitious", ["social climber", "the usurper", "the starscream"],
  "Hungry to rise; every job, friend and favour is a rung on the ladder to the top.", "greedy",
  ["Greedy", "Diligent", "Deceitful"], ["Lazy", "Humble"], "Schemer", "smooth and hungry; asks who matters around here"),
 ("hero worshipper", ["fanboy", "fangirl", "starstruck fan", "hero worship"],
  "Idolises someone they look up to and copies everything they do, down to the way they talk.", "earnest",
  ["Humble", "Zealous", "Gregarious"], ["Cynical", "Proud"], "Devoted", "bright and breathless; says how much they look up to you"),
 ("joker", ["class clown", "comic relief", "wacky guy", "punster"],
  "Always cracking jokes and terrible puns; clowns around to keep everyone laughing, even at the worst moments.", "cheerful",
  ["Gregarious", "Fickle"], ["Quiet"], "Cheerful survivor", "grinning, tries a terrible pun; laughs at their own joke"),
 ("old hand", ["mentor", "veteran instructor", "sergeant rock", "retired badass"],
  "Seasoned veteran who teaches the young ones the hard way and is quietly proud when they grow.", "stoic",
  ["Patient", "Calm"], ["Reckless", "Fickle"], "Enduring", "dry and patient; gives a bit of hard-won advice"),
 ("ruthless pragmatist", ["the unfettered", "combat pragmatist", "ends justify the means"],
  "Does whatever works; mercy, honour and rules come second to getting it done.", "cold",
  ["Cruel", "Cynical", "Deceitful"], ["Kind", "Zealous"], "Cold", "flat and businesslike; asks what gets the job done fastest"),
 ("free spirit", ["wanderer", "drifter", "rebellious spirit"],
  "Goes where the wind blows; hates ties, rules and cages, and lives to be free.", "cheerful",
  ["Fickle", "Reckless"], ["Stubborn"], "Cheerful survivor", "breezy and easy; talks about the road and the open sky"),
 ("aesthete", ["art lover", "doing it for the art", "starving artist"],
  "Lives for beauty; judges every person, meal and fight by whether it is beautiful.", "proud",
  ["Proud", "Temperate"], ["Humble"], "Dramatic", "fussy and delighted; remarks on something beautiful, or ugly"),
]
MOVE = {"trickster": ["class clown"], "nerd": ["fanboy", "fangirl", "hero worshipper", "starstruck fan"], "tomboy": ["spirited competitor"],
        "daddy": ["a father to his men"], "big brother": ["mentor"], "coward": ["cowardly lion"],
        "earnest rookie": ["goudere"], "mad scientist": ["absent-minded professor"], "death seeker": ["fatalist"]}  # the last three: misfiled, dropped

def dump(o, path):
    with open(path, 'w') as f: f.write(json.dumps(o, indent=1, ensure_ascii=False) + '\n')

d = json.load(open(V2))
names = {n for n, *_ in NEW}
d['archetypes'] = [a for a in d['archetypes'] if a['name'] not in names]
for t in d['byTrait']: d['byTrait'][t] = [n for n in d['byTrait'][t] if n not in names]
A = {a['name']: a for a in d['archetypes']}
for old, gone in MOVE.items(): A[old]['aliases'] = [x for x in A[old]['aliases'] if x not in gone]
# the closing check (closure/README.md): loyal retainer now says it keeps its own honour, which sets it apart from the blind loyalist
A['loyal retainer']['what'] = "Solemn and dutiful, devoted unto death to the one they serve, yet keeps their own honour."
for n, aliases, what, fam, fits, clashes, temp, talk in NEW:
    assert not set(fits) & set(clashes), n
    assert len(what.split()) <= 18, (n, len(what.split()))
    d['archetypes'].append(dict(name=n, aliases=aliases, what=what, family=fam, gender='any', source=SRC, inArtTable=False, fits=fits, clashes=clashes))
    for t in fits: d['byTrait'][t].append(n)
dump(d, V2)
t = json.load(open(TALK)); t.update({n: c for n, *_, c in NEW}); dump(t, TALK)
tm = json.load(open(TEMPS))
for k, v in tm.items():
    if not k.startswith('_'): v['archetypes'] = [a for a in v['archetypes'] if a not in names]
for n, *_, temp, _talk in NEW: tm[temp]['archetypes'].append(n)
dump(tm, TEMPS)
print(len(d['archetypes']), 'archetypes; pools', {k: len(v) for k, v in d['byTrait'].items()})
