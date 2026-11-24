"""E-0400: the Unit Effects read (tools/fx-read.py, merc layout) over every v3 merc set, the skill as the hint (D-1103 point 271).
Reads go to reads/<race-gender>/<skill>.fx.json (+ overlay for the designer's gallery); each .fx.json is copied beside the set's frames
(v5/public/img/units/<race-gender>/<skill>.fx.json). Resumes: a set with a read already is skipped.  python3 run.py"""
import json, os, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
UNITS = os.path.join(REPO, 'v5', 'public', 'img', 'units')
HINT = {
 'alchemy': 'an alchemist: throws flasks and bombs', 'animal-companion': 'fights beside an animal companion (the animal is a companion item)',
 'animal-handling': 'a beast handler: a whip, goad or companion animal', 'artistry': 'an artist: fights with what is in hand (a brush, a blade, a staff)',
 'athletics': 'an athlete: fists, kicks or a light weapon', 'beast-form': 'a shapeshifter: claws and jaws (natural)', 'blood-magic': 'a blood mage: casts from an open hand or a focus',
 'bow': 'an archer: a bow (launcher)', 'cooking': 'a cook: a cleaver, ladle or pan', 'crafting': 'a crafter: a hammer or tool', 'crossbow': 'a crossbowman: a crossbow (launcher)',
 'dark-magic': 'a dark mage: casts from a focus or an open hand', 'doctor': 'a doctor: a scalpel, staff or kit', 'draconic': 'draconic power: breath from the mouth or claws',
 'dual-wield': 'two weapons, one in each hand', 'elemental-magic': 'an elemental mage: casts from a focus or an open hand', 'fae': 'fae magic: casts from an open hand or a wand',
 'faith': 'a priest: a holy symbol or a mace', 'fire-magic': 'a fire mage: casts from an open hand or a focus', 'firearm': 'a gunner: a gun (launcher)',
 'frost-magic': 'a frost mage: casts from a focus or an open hand', 'holy': 'a holy warrior or healer: a holy symbol, staff or weapon',
 'intimidation': 'a brute: a heavy weapon or fists', 'leadership': 'a captain: a sword or banner', 'lightning-magic': 'a lightning mage: casts from a focus or a weapon',
 'lore': 'a scholar: a tome or staff (focus)', 'mining': 'a miner: a pick (haft)', 'natural-weapons': 'claws, horns or jaws (natural)', 'nature': 'a druid: a staff or open hand (focus)',
 'negotiation': 'a talker: a light blade or dagger', 'polearm': 'a polearm: spear, glaive or halberd', 'roguery': 'a rogue: daggers', 'single-weapon': 'one weapon in one hand',
 'smithing': 'a smith: a hammer (haft)', 'spirit-nature': 'a shaman: a staff, totem or open hand (focus)', 'survival': 'a hunter: a knife, axe or bow',
 'tailoring': 'a tailor: shears, needle or a light blade', 'throwing': 'a thrower: throwing knives, axes or javelins (thrown)',
 'two-handed-graceful': 'a two-handed sword or katana (blade)', 'two-handed-heavy': 'a two-handed axe, hammer or greatsword', 'unarmed': 'fights barehanded: fists and kicks (unarmed)',
 'unorthodox-magic': 'odd magic: casts from an unusual focus', 'unorthodox-melee': 'an odd melee weapon', 'unorthodox-ranged': 'an odd ranged weapon (launcher or thrown)',
 'unorthodox-spirit': 'odd spirit power: casts from a focus or an open hand', 'weapon-and-shield': 'a weapon and a shield'}
art = json.load(open(os.path.join(REPO, 'v5', 'src', 'web', 'unit-art.json')))['v3']
todo = {}
for k in art:
    rg, skill = k.split('/')
    if skill.startswith('thrall'): continue
    if os.path.exists(os.path.join(HERE, 'reads', rg, f'{skill}.fx.json')): continue
    todo.setdefault(rg, []).append(skill)
print(sum(map(len, todo.values())), 'sets to read', flush=True)
for rg, skills in sorted(todo.items()):
    out = os.path.join(HERE, 'reads', rg); os.makedirs(out, exist_ok=True)
    specs = [f'{s}={UNITS}/{rg}/{s}:merc|a {rg.replace("-", " ")} mercenary, {HINT[s]}' for s in skills]
    subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'fx-read.py'), out, *specs], env={**os.environ, 'READS': '4'})
    for s in skills:
        p = os.path.join(out, f'{s}.fx.json')
        if os.path.exists(p): shutil.copy(p, os.path.join(UNITS, rg, f'{s}.fx.json'))
    print(f'== {rg} done', flush=True)
