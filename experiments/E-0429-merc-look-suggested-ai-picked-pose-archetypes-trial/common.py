"""E-0429 shared data: paths, the temperament of a table family, the kit of a fight style."""
import glob, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '../..'))
EXP = os.path.join(REPO, 'experiments')
E54 = glob.glob(os.path.join(EXP, 'E-0354-*'))[0]; E13 = glob.glob(os.path.join(EXP, 'E-0213-*'))[0]
ARCH = json.load(open(os.path.join(REPO, 'v5/src/engine/data/archetypes.json')))['archetypes']
TEMP = {a['name']: a['temperament'] for a in ARCH}
for a in ARCH:
    for w in (a.get('words') or {}).values(): TEMP[w] = a['temperament']
# the art table's archetype families that are not v5 archetype names, mapped to the v5 temperament of their nearest archetype
FAMILY_TEMP = {'stoic warrior': 'Enduring', 'jaded cynic': 'Resigned', 'bishop cynic': 'Resigned', 'golden himbo': 'Docile', 'hot-blooded hero': 'Defiant',
               'earnest hard worker': 'Earnest worker', 'smiling schemer': 'Schemer', 'gruff grump': 'Resentful', 'sly rogue': 'Schemer',
               'innocent sweetheart': 'Devoted', 'lazy / laid-back': 'Unruffled', 'sadistic villain': 'Menacing', 'holy saint': 'Serene',
               'strict disciplinarian': 'Earnest worker', 'strict perfectionist': 'Earnest worker', 'genius scientist': 'Earnest worker',
               'craftsman': 'Earnest worker', 'idol / diva': 'Dramatic', 'ancient sage': 'Serene', 'lazy slacker': 'Unruffled', 'divine entity': 'Captured noble',
               'hero otaku': 'Dramatic', 'chuunibyou': 'Dramatic', 'daddy': 'Enduring', 'schemer': 'Schemer'}
def temperament(family): return FAMILY_TEMP.get(family) or TEMP.get(family) or TEMP.get(family.split(' / ')[0])
TEMPERAMENTS = sorted(set(a['temperament'] for a in ARCH))
# a fight style's kit: what the merc carries and fights with (the pose archetypes' kit tags)
KIT = {'Two-handed heavy': 'heavy', 'Two-handed graceful': 'heavy', 'Polearm': 'heavy', 'Weapon and shield': 'shield', 'Dual wield': 'dual',
       'Single weapon': 'melee', 'Unarmed': 'unarmed', 'Natural weapons': 'unarmed', 'Beast form': 'unarmed', 'Bow': 'bow', 'Crossbow': 'bow',
       'Throwing': 'thrown', 'Firearm': 'gun', 'Fire': 'caster', 'Frost': 'caster', 'Lightning': 'caster', 'Dark': 'caster', 'Elemental': 'caster',
       'Blood': 'caster', 'Fae': 'caster', 'Holy': 'caster', 'Nature': 'caster', 'Faith': 'caster', 'Draconic': 'caster', 'Animal companion': 'companion'}
KITS = ['melee', 'heavy', 'shield', 'dual', 'unarmed', 'bow', 'gun', 'thrown', 'caster', 'companion', 'tool']
# the art table's keys (E-0354) by fight style, for the gear pool; work keys are the trades
STYLE_KEY = {'Two-handed heavy': 'two-handed-heavy', 'Two-handed graceful': 'two-handed-graceful', 'Polearm': 'polearm', 'Weapon and shield': 'weapon-and-shield',
             'Dual wield': 'dual-wield', 'Single weapon': 'single-weapon', 'Unarmed': 'unarmed', 'Natural weapons': 'natural-weapons', 'Beast form': 'beast-form',
             'Bow': 'bow', 'Crossbow': 'crossbow', 'Throwing': 'throwing', 'Firearm': 'firearm', 'Fire': 'fire-magic', 'Frost': 'frost-magic',
             'Lightning': 'lightning-magic', 'Dark': 'dark-magic', 'Elemental': 'elemental-magic', 'Blood': 'blood-magic', 'Fae': 'fae', 'Holy': 'holy',
             'Nature': 'spirit-nature', 'Faith': 'faith', 'Draconic': 'draconic', 'Animal companion': 'animal-companion'}
def kit_of_key(key):
    for s, k in STYLE_KEY.items():
        if k == key: return KIT[s]
    return {'unorthodox-melee': 'melee', 'unorthodox-ranged': 'thrown', 'unorthodox-magic': 'caster', 'unorthodox-spirit': 'caster'}.get(key, 'tool')
TABLE_RACE = {'catfolk': 'catkin'}  # v5 race -> art table race
def table_rows(race, gender):
    return json.load(open(os.path.join(E54, 'table', f'{TABLE_RACE.get(race, race)}-{gender}.json')))
def all_specs():
    out = {}
    for f in sorted(glob.glob(os.path.join(E54, 'specs', '*.json'))):
        t = os.path.basename(f)[:-5]
        for k, v in json.load(open(f)).items():
            if not k.startswith('_'): out[f'{t}/{k}'] = v
    return out
