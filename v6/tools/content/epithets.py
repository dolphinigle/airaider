#!/usr/bin/env python3
"""The 107 epithets (after units.py, attacks.py, fight.py, lines.py):

    content/epithets/epithets.json                     each with its deed as conditions; the order is that of the core document
    content/epithets/numbers.json
    content/text/en/epithets/epithets.json             what each is called in the list, its deed, and what is also true (for the AI)
    content/big/en/epithets/mercs/<archetype>.json     "man/late-bloomer": {"cooking": ["Slow Simmer", "Proved Like Dough"], ...}; "any" where it goes by no skill
    content/big/en/epithets/thralls/<disposition>.json

The sentences are the core document's (docs/design/epithets.md). The conditions are written here by hand from them, one a deed.
"""
import json
import re

from big_words import write_big
from rows import CONTENT, HERE, decorations_won_by, experiment, key, stop, write_rows, write_words

DOCUMENT = (HERE.parents[2] / 'docs' / 'design' / 'epithets.md').read_text()
NAMES = experiment('E-0714') / 'final'
SKILLS = [row['key'] for row in json.loads((CONTENT / 'units/skills.json').read_text())]
ANY = 'any'
# As they stand in E-0714, after its 17 skills.
STYLES = ['melee/two-handed-heavy', 'melee/two-handed-graceful', 'melee/polearm', 'melee/weapon-and-shield', 'melee/dual-wield', 'melee/single-weapon', 'melee/unarmed', 'melee/natural-weapons',
          'melee/beast-form', 'melee/unorthodox', 'ranged/bow', 'ranged/crossbow', 'ranged/throwing', 'ranged/firearm', 'ranged/unorthodox', 'magic/fire', 'magic/frost', 'magic/lightning', 'magic/dark',
          'magic/elemental', 'magic/blood', 'magic/unorthodox', 'spirit/fae', 'spirit/holy', 'spirit/nature', 'spirit/faith', 'spirit/draconic', 'spirit/animal-companion', 'spirit/unorthodox']


def said(name, **fields):
    return {name: fields}


def of_a(name, **fields):
    return said(name, who='A', **fields)


is_a = lambda trait: of_a('HasTrait', trait=trait)
AFTER_A_QUEST = said('Told', fact='QuestEnded')
NIGHTMARE = said('QuestWas', difficulty='nightmare')
WON_NIGHTMARE = said('QuestWas', difficulty='nightmare', won=True)
VERY_HANDSOME = 'very-handsome'
NO_FIGHTER = of_a('IsNoFighter')
RUINED = 5


def on_a_quest(*conditions, quest=NIGHTMARE):
    return [AFTER_A_QUEST, *([quest] if quest else []), *conditions]


def boss(*conditions, **how):
    return on_a_quest(of_a('StruckDownBoss', **how), *conditions)


def check(trait, skill):
    return on_a_quest(is_a(trait), of_a('TriedChecks', passed=True, skill=skill))


def converted_soon(trait):
    return [said('Told', fact='Converted', teacher='A', unit='B', **{'as': 'merc'}, weeks={'atMost': 10}), is_a(trait), said('HasStars', who='B', atLeast=5)]


DEEDS = {
    'the Whole Army': boss(of_a('StruckDownAll', inAllFights=False)),
    'By a Hair': on_a_quest(of_a('StoodAtTheEnd', ofBoss=True, hpAtMost=100)),
    'Thunderclap': boss(hadMoreThan=50000),
    'Frying Pan': boss(NO_FIGHTER),
    'Last Word': boss(by='poison', whileDown=True),
    'One Good Arm': boss(of_a('LeftHurt', star=RUINED, kind='arm'), fightingWith='melee'),
    'First Day': on_a_quest(said('Not', that=of_a('HereForWeeks', weeks=1)), quest=WON_NIGHTMARE),
    'the Brains': on_a_quest(NO_FIGHTER, of_a('TriedChecks', passed=True, atLeast=3)),
    'Against the Odds': on_a_quest(of_a('TriedChecks', passed=True, chanceAtMost=1000), quest=None),
    'Lucky Boot': on_a_quest(of_a('TriedChecks', passed=True, prize='mythic'), quest=None),
    'Butterfingers': on_a_quest(of_a('TriedChecks', passed=False, atLeast=3)),
    'Never Good at It': [of_a('WentBeyondTalent', levels=3)],
    'Late Bloomer': [of_a('CameWithAtMost', star=3), of_a('HasStars', atLeast=5)],
    'the Genius': [of_a('SkillsAtLevel', level=21, atLeast=2)],
    '(their core epithet)': [of_a('ServedFor', weeks=320)],
    'Nowhere to Run': on_a_quest(is_a('craven'), of_a('StoodAtTheEnd', ofBoss=True, alone=True)),
    'the Big Speech': check('quiet', 'negotiation'),
    'Had a Thought': check('dim', 'lore'),
    'Wouldn’t Hurt a Fly': on_a_quest(is_a('kind'), of_a('StruckDownAll', inAllFights=True)),
    'Not the Face': boss(is_a(VERY_HANDSOME), of_a('LeftHurt', star=RUINED, kind='face')),
    'Forgot the Bag': boss(said('NoBattleItem')),
    'Started Badly': on_a_quest(of_a('StoodAtTheEnd', alone=True, beforeAnyFoeFell=True)),
    'Same Leg Again': on_a_quest(of_a('HurtThereAgain', star=RUINED), quest=None),
    'Patchwork': boss(of_a('LeftHurt', star=RUINED, atLeast=2)),
    'Jack of All Trades': [of_a('SkillsAtLevel', level=18, atLeast=6)],
    'the Hard Way': boss(said('NoBattleItem', againstTheBoss=True)),
    'the Show-Off': [is_a('humble'), of_a('HasEpithets', atLeast=3)],
    'Never Sat Down': on_a_quest(is_a('lazy'), of_a('DidOften', what='questsInARow', atLeast=16), quest=None),
    'Nothing Left to Learn': [of_a('SkillsAtLevel', level=20), of_a('LearnedAll', top=20)],
    'the Wrong Talent': [of_a('OutdidTalent', level=20)],
    'All Theory': [is_a('brave'), of_a('SkillsAtLevel', level=20, skill='melee'), said('Not', that=of_a('DidOften', what='quests', atLeast=1))],
    'Raised Their Voice': check('calm', 'intimidation'),
    'Just One More': [is_a('temperate'), of_a('DidOften', what='itemsOfChange', atLeast=10)],
    'Made for Them': [of_a('RelicSuits', star=5, effects=3)],
    'Too Much Talent': [of_a('SkillsWithStars', star=5, atLeast=5)],
    'Steady Hands': check('reckless', 'doctor'),
    'Even the Dog Likes Them': check('cruel', 'animal-handling'),
    'Only Looked at the Monster': on_a_quest(is_a('lustful'), of_a('AllBeside', are=[said('HasTrait', who='B', trait=VERY_HANDSOME)]), quest=WON_NIGHTMARE),
    'Trusted the Science': check('zealous', 'alchemy'),
    'Sang From the Heart': check('cynical', 'artistry'),
    'Picked the Lock': check('honest', 'roguery'),
    'Follow Me, I’m Honest': check('deceitful', 'leadership'),
    'Took a Step Back': check('stubborn', 'athletics'),
    'the Rental': [of_a('DidOften', what='loans', atLeast=50)],
    'Count to Ten': converted_soon('wrathful'),
    'Already Friends': converted_soon('gregarious'),
    'For Rent': [is_a('proud'), of_a('DidOften', what='loans', atLeast=20)],
    'Could Have Run': on_a_quest(of_a('StoodAtTheEnd', ofBoss=True, alone=True), of_a('AllBeside', are=[said('StandingIs', who='B', standing='merc')]), quest=WON_NIGHTMARE),
}
MASTER = 'Master of a skill'
SEVERAL = {'Late Bloomer', MASTER, 'the Genius', '(their core epithet)'}
# The first 18 of E-0714, by its short names; their names go by a skill.
BY_SKILL = {'army': 'the Whole Army', 'hair': 'By a Hair', 'thunder': 'Thunderclap', 'pan': 'Frying Pan', 'last': 'Last Word', 'arm': 'One Good Arm', 'first': 'First Day', 'stayed': 'Could Have Run',
            'brains': 'the Brains', 'odds': 'Against the Odds', 'lucky': 'Lucky Boot', 'butter': 'Butterfingers', 'rental': 'the Rental', 'nogood': 'Never Good at It', 'late': 'Late Bloomer',
            'master': MASTER, 'genius': 'the Genius', 'core': '(their core epithet)'}
NAMED_BY = {'Frying Pan': 'bestAtWork', 'the Brains': 'bestAtWork', 'One Good Arm': 'howTheyFight', 'Never Good at It': 'leastTalent', 'Late Bloomer': 'mostTalent', MASTER: 'itsSkill'}
TITLES = {'(their core epithet)': 'Twenty Years'}
# The groups of the accepted page of achievements (E-0736).
NATURE = {'Nowhere to Run', 'the Big Speech', 'Had a Thought', 'Wouldn’t Hurt a Fly', 'Not the Face', 'the Show-Off', 'Never Sat Down', 'All Theory', 'Raised Their Voice', 'Just One More', 'Steady Hands',
          'Even the Dog Likes Them', 'Only Looked at the Monster', 'Trusted the Science', 'Sang From the Heart', 'Picked the Lock', 'Follow Me, I’m Honest', 'Took a Step Back'}
SKILL_DEEDS = {'Late Bloomer', 'the Genius', 'Never Good at It', 'Jack of All Trades', 'Nothing Left to Learn', 'the Wrong Talent', 'Too Much Talent'}
AT_THE_FORT = {'(their core epithet)', 'Made for Them', 'the Rental', 'For Rent', 'Count to Ten', 'Already Friends', 'Could Have Run'}


def key_of(name):
    return 'twenty-years' if name.startswith('(') else 'master' if name == MASTER else key(name.replace('’', '').replace(',', ''))


def achievement(name):
    """The decorations name two kinds of them otherwise."""
    return f'master-of-{key(name.removeprefix(f"{MASTER}: "))}' if name.startswith(MASTER) else 'twenty-years' if name == 'Twenty years of service' else key_of(name)


def group_of(name):
    return 'againstTheirNature' if name in NATURE else 'skills' if name in SKILL_DEEDS else 'lifeAtTheFort' if name in AT_THE_FORT else 'quests'


def tables():
    """Each table of the document: its heading, and its rows."""
    for heading, body in re.findall(r'^### ([^\n]+)\n(.*?)(?=^##|\Z)', DOCUMENT, re.MULTILINE | re.DOTALL):
        rows = [[cell.strip() for cell in line.strip('|').split(' | ')] for line in body.splitlines() if line.startswith('| ') and not line.startswith('| Working name')]
        if rows and len(rows[0]) == 4:
            yield heading, [[cell.strip(' |') for cell in row] for row in rows]


def write_epithets():
    rows, words, left = [], {}, set(DEEDS)
    wins = {achievement(name): decoration for name, decoration in decorations_won_by('achievement').items()}

    def add(epithet, name, deed, also_true, **fields):
        rows.append({'key': epithet, 'order': len(rows) + 1, **fields, 'wins': wins.pop(epithet)})
        words[epithet] = {'name': name[0].upper() + name[1:], 'deed': deed, 'also-true': also_true}

    for heading, table in tables():
        only = {'Mercs only (4)': {'onlyFor': 'merc'}, 'Thralls only (1)': {'onlyFor': 'thrall'}}.get(heading, {})
        for name, deed, also_true, who_can in table:
            if (who_can == 'several') != (name in SEVERAL):
                stop(f'{name}: who can earn it?')
            several = {'isForSeveral': True} if who_can == 'several' else {}
            named_by = NAMED_BY.get(name, 'best') if name in BY_SKILL.values() else None
            by = {'namedBy': named_by} if named_by else {}
            if name == MASTER:
                for skill in SKILLS:
                    says = skill.replace('-', ' ').title()
                    add(f'master-of-{skill}', f'Master of {says}', f'Reached level 21 in {says}', 'Past level 20, where nearly everybody stops.',
                        group='skills', when=[of_a('SkillsAtLevel', level=21, skill=skill)], skill=skill, namesOf='master', **several, **by)
            elif heading.startswith('One for each background'):
                who, enemy = re.fullmatch(r'(.+) against (.+)\.', also_true).groups()
                add(key_of(name), name, deed, also_true, group='backgrounds',
                    when=boss(of_a('HasBackground', background=key(who)), said('QuestWasAgainst', enemy=key(enemy))), **({'onlyFor': 'merc'} if key(who) == 'freed-thrall' else {}))
            else:
                left.remove(name)
                add(key_of(name), TITLES.get(name, name), deed, also_true, group=group_of(name), when=DEEDS[name], **only, **several, **by,
                    **({'sumsUpWho': True} if name.startswith('(') else {}))
    if wins:
        stop(f'decorations for epithets that are not there: {wins}')
    if left:
        stop(f'the document has no {sorted(left)}')
    write_rows('epithets/epithets.json', rows, expect=107, may_be_empty=('NoBattleItem',))
    write_words('epithets/epithets.json', words)
    # One to four words (epithets.md "Names"); the longest written one has 31 letters.
    write_rows('epithets/numbers.json', [{'key': 'epithets', 'longestName': 32, 'mostWords': 4}], expect=1)
    return {row.get('namesOf', row['key']): row for row in rows}


def write_names(epithets):
    crafts_of = {'all': SKILL_NAMES + STYLES, 'work': SKILL_NAMES, 'melee': STYLES[:10]}
    for folder, file, standing in (('mercs', 'mercs', 'merc'), ('thralls', 'thralls', 'thrall')):
        by_skill, once = (json.loads((NAMES / f'{one}.json').read_text()) for one in (file, f'{file}-once'))
        wanted = {name for name, row in epithets.items() if row.get('onlyFor', standing) == standing}
        if [key(one) for one in by_skill['skills']['all'][:17]] != SKILL_NAMES:
            stop('E-0714 has its skills in another order now')
        people = {}
        for who, deeds in by_skill['names'].items():
            voice, gender = who.split('|')
            words = {key_of(BY_SKILL[deed]): dict(zip(crafts_of['work' if deed in ('pan', 'brains') else 'melee' if deed == 'arm' else 'all'], map(both, names), strict=True)) for deed, names in deeds.items()}
            words |= {key_of(deed): {ANY: both(names)} for deed, names in once['names'][who].items()}
            if set(words) != wanted:
                stop(f'{who}: names for {sorted(set(words) ^ wanted)}')
            people.setdefault(key(voice), {}).update({f"{'man' if gender == 'm' else 'woman'}/{name}": of for name, of in words.items()})
        for voice, words in people.items():
            write_big(f'en/epithets/{folder}/{voice}.json', words)
        print(f'{folder}: {len(people)} files')


SKILL_NAMES = ['nature', 'athletics', 'cooking', 'crafting', 'tailoring', 'mining', 'artistry', 'negotiation', 'leadership', 'intimidation', 'lore', 'smithing', 'roguery', 'animal-handling', 'doctor', 'alchemy', 'survival']


def both(names):
    """Two people lack one of the two for one deed: there the one stands twice."""
    names = names.split('|')
    return names if len(names) == 2 else names * 2


if __name__ == '__main__':
    write_names(write_epithets())
