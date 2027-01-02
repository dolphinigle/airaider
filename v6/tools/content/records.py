#!/usr/bin/env python3
"""The goals and the awards (after fort.py, factions.py, items.py, epithets.py, prestige.py):

    content/records/goal-families.json   the 15 subjects, and when each opens
    content/records/goals.json           66 goals with 198 steps: what each waits for, and where its button leads
    content/records/awards.json          the eight of a year
    content/text/en/records/...          their words

The sentences are the accepted ones of docs/design/goals.md (E-0696 paths.py). The conditions are written here by hand from them, one a step, in the
order of the steps; so are the places the buttons lead to (from E-0701 go.js). Which decoration a goal wins: the assets' decorations.json.
"""
import importlib.util
import json

from rows import CONTENT, at_least, decorations_won_by, experiment, hundredths, key, said, share, stop, told, write_rows, write_words


def paths():
    of = importlib.util.spec_from_file_location('paths', experiment('E-0696') / 'paths.py')
    module = importlib.util.module_from_spec(of)
    of.loader.exec_module(module)
    return module


PATHS = paths()
BALANCE = json.loads((CONTENT / 'balance.json').read_text())
BUILDINGS = json.loads((CONTENT / 'fort/buildings.json').read_text())
ITEMS = [row['key'] for row in json.loads((CONTENT / 'items/items.json').read_text())]
FACTIONS = ['northern-jarldom', 'western-kingdom', 'eastern-empire', 'southern-isles', 'wolfkin-tribes', 'catfolk-bazaar', 'elven-woods', 'dragon-throne', 'orc-horde']  # as the steps name them
THERE = {'isThere': True}


def any_of(*these):
    return said('AnyOf', these=list(these))


def stands(building, **how):
    return said('BuildingStands', building=building, **how)


def bought(*upgrades):
    all_of = [said('UpgradeIsBought', upgrade=one) for one in upgrades]
    return all_of[0] if len(all_of) == 1 else any_of(*all_of)


def some_upgrades(*groups, **how):
    return said('SomeUpgrades', of=list(groups), **how)


def those_that(can):
    """The buildings with an ability, such as GivesControl."""
    return [row['key'] for row in BUILDINGS if any(can in one for one in row['can'])]


def of_group(*groups):
    return [row['key'] for row in BUILDINGS if row['group'] in groups]


def some_stand(buildings, at_least=1):
    return said('SomeStand', of=buildings, atLeast=at_least) if at_least > 1 else said('SomeStand', of=buildings)


MORALE_WORKERS = {'bathhouse': 'attendant', 'common-room': 'entertainer', 'dormitory': 'maid', 'infirmary': 'doctor', 'laundry': 'launderer', 'mess-hall': 'server', 'tavern': 'barkeep'}


def somebody_works_in(buildings, at_least=1):
    return said('SomebodyWorksIn', of=buildings, atLeast=at_least) if at_least > 1 else said('SomebodyWorksIn', of=buildings)


def level(standing, number):
    return said('PeopleHere', standing=standing, level=number)


def manpower(number):
    return said('ManpowerIsUsed', atLeast=hundredths(number))


def efficiency(more, *groups):
    """+70% of what it does without."""
    each = [said('EffectivenessAtLeast', least=share(1 + more), group=group) for group in groups]
    return any_of(*each) if len(each) > 1 else each[0] if each else said('EffectivenessAtLeast', least=share(1 + more))


def tier(name):
    return said('TierAtLeast', tier=key(name))


def rung_at(prestige):
    """The step of the Prestige ladder (prestige.py) where that much is asked."""
    return next(key.rsplit('/', 1)[1] for key, row in BALANCE.items() if key.startswith('prestige/rungs/') and row['at'] == hundredths(prestige))


def reached(prestige):
    """What opens there can be built from then on, and the goal about it comes along (D-1103 points 4417, 4437)."""
    return said('RungWasReached', rung=rung_at(prestige))


def done(short):
    """One goal comes after another (point 4435)."""
    return said('GoalIsDone', goal=key(next(path[1] for path in PATHS.PATHS if path[0] == short)))


def opens_at(short):
    """Its own Prestige, or that of a goal before it: what an earlier company did opens nothing too early."""
    _, _, after, *_ = next(path for path in PATHS.PATHS if path[0] == short)
    return max([PATHS.OPENS.get(short, 0), *map(opens_at, after.split())])


def not_yet(what):
    return said('NotYet', waitsFor=what)


def won(**how):
    """The quest they just came back from."""
    return [told('QuestEnded'), said('QuestWas', won=True, **how)]


def begins_converting(standing):
    return told('LessonBegan', lesson__aim={'Become': {'as': standing}})


def opened(kind, stars=None):
    return told('Opened', finds={'some': {'kind': kind, **({'star': at_least(stars)} if stars else {})}})


def side_quest(**how):
    return told('SideQuestDone', **how)


def a(standing):
    return said('StandingIs', who='A', standing=standing)


def likes_us(step):
    return said('SomebodyLikesUs', step=step)


EARNERS, MAKERS, CONTROLLERS, MORALE = those_that('EarnsPrestige'), of_group('gatherers', 'workshops'), those_that('GivesControl'), of_group('morale')
BOUGHT_FOR_CONTROL = {'for': CONTROLLERS}
AGAINST_ESCAPES = ['torture-chamber/iron-locks', 'pillory-hall/leg-irons', 'watchtower/patrol-lanterns']
# Bombs, Scrolls, Coatings or Blessings, of both tiers.
AGAINST_HARD_ONES = ['arsenal/bomb-bins', 'arsenal/scroll-rack', 'arsenal/weapon-coating-jars', 'arsenal/blessing-bowl']
HAS_CAPTIVE, HAS_THRALL = said('PeopleHere', standing='captive'), said('PeopleHere', standing='thrall')

# One for each step, in their order.
STEPS = {
    'q1': [stands('war-room'), said('QuestIsPicked'), said('SquadIsSent'), told('SquadLeft'), told('QuestWon')],
    'q10': [[told('SquadLeft'), said('FighterWentAlong')]],
    'q2': [told('CheckDone', tried__isPassed=True), said('WeakSpotWasHit')],
    'q9': [stands('arsenal'), some_upgrades('special', **{'for': ['arsenal']}),
           [told('QuestEnded', walk__isWon=True, walk__squad={'some': {'item': THERE}})]],
    'q3': [bought('war-room/region-map'), won(difficulty='medium'), bought('war-room/scout-reports')],
    'q4': [bought('war-room/danger-map'), bought(*AGAINST_HARD_ONES), won(difficulty='hard'), [told('QuestEnded'), said('HadTheRightItem')]],
    'q5': [bought('war-room/nightmare-map'), won(difficulty='nightmare'), [*won(difficulty='nightmare'), said('NobodyWasHurt')]],
    'q6': [stands('infirmary'), told('Treated'), told('ItemUsed', item__kind='healing-potion')],
    'q7': [said('SquadIsSent', atHome=True), won(atHome=True)],
    'q8': [told('UnitCaughtAgain'), bought(*AGAINST_ESCAPES)],
    's1': [stands('contracts-office'), side_quest()],
    's2': [stands('contracts-office', tier=2), side_quest(sideQuest__asks={'isA': 'AsksGoods'}), side_quest(sideQuest__asks={'isA': 'AsksLoan'}), bought('contracts-office/second-notice-board')],
    's3': [stands('contracts-office', tier=3), [side_quest(), said('DeliveredGoods', tier=3)], side_quest(sideQuest__deal=THERE)],
    'p1': [some_stand(EARNERS), somebody_works_in(EARNERS)],
    'p2': [tier('Obscure'), some_stand(EARNERS, 2), said('OwnBonusAtLeast', share=share(0.05)), said('AnUpgradeHoldsPrestige')],
    'p3': [tier('Familiar'), tier('Popular'), tier('Celebrated'), tier('Legendary')],
    'p4': [tier('Legends Tier 1'), *(not_yet(f'the Prestige tier “Legends Tier {number}” (v6-todo C2)') for number in (2, 3, 4, 5))],
    'p5': [stands('gate', tier=tier) for tier in (2, 3, 4)],
    'i1': [stands('work-yard'), somebody_works_in(['work-yard']), said('MadeGood', good='wood')],
    'i4': [[told('TilePainted', recipe=THERE), said('Not', that=told('TilePainted', building='embassy'))], told('TilesBought')],
    'i3': [some_stand(MAKERS, 2), said('MadeGoodOutOfAnother')],
    'i2': [said('MadeGoodOfTier', tier=number) for number in (2, 3, 4)],
    'b1': [told('PlaceOpened'), any_of(*(told(fact, where__floor=floor) for fact in ('BuildingBuilt', 'RoomAdded') for floor in (at_least(1), {'atMost': -1})))],
    'b2': [some_upgrades('makes'), said('RoomForWorkers', atLeast=2), told('BuildingMoved'), told('TierRaised')],
    'b3': [told('TierRaised', tier=at_least(3)), told('AutoBought'), told('TierRaised', tier=at_least(4))],
    'w1': [some_upgrades('work-toggle', 'need-toggle'), efficiency(0.7, 'gatherers', 'workshops'), efficiency(0.7, 'prestige')],
    'w2': [some_upgrades('work-toggle', 'need-toggle', atLeast=2, inOneBuilding=True), some_upgrades('supplies')],
    'w3': [told('GoldLevelRaised'), efficiency(2.5)],
    'n1': [said('NeedsServed', whose='merc', atLeast=1), said('NeedsServed', whose='merc', atLeast=3), level('merc', 2)],
    # A company begins with more than that, so it counts from the goal's first autumn on.
    'n2': [[any_of(said('SeasonIs', season='autumn'), said('SeasonIs', season='winter')), said('FoodInStore', atLeast=hundredths(30))], [told('SeasonTurned'), said('NobodyWentHungryIn', season='winter')]],
    'n5': [any_of(*(said('UpgradeIsBought', upgrade=f'{building}/seat-{worker}') for building, worker in MORALE_WORKERS.items())), somebody_works_in(MORALE)],
    'n3': [some_upgrades('need-toggle', **{'for': MORALE}), said('NeedsServed', whose='merc', atLeast=5), level('merc', 4)],
    'n4': [said('SomeGoodIsOff', whose='merc'), *(level('merc', number) for number in (7, 10, 15, 20))],
    'e1': [opened('recruit'), told('UnitHired')],
    'e7': [stands('inn'), stands('dormitory', rooms=2), manpower(6)],
    'e2': [somebody_works_in(['inn']), said('WishIsSet', about='skill')],
    'e6': [stands('training-ground'), [told('LessonGiven', pupil='A'), a('merc')]],
    'e3': [manpower(number) for number in (10, 20, 30, 40)],
    'e4': [stands('holiday-room'), stands('holiday-room', tier=2), [told('WasOnVacation', unit='A'), a('merc')]],
    'e5': [stands('mail-room'), told('UnitLeft', by='retired'), told('UnitJoined', **{'from': 'retirement'})],
    'e8': [said('YouHave', what='love-interest'), said('YouHave', what='spouse')],
    'e9': [said('YouHave', what='trying-for-a-child'), said('YouHave', what='grown-up-child')],
    'm1': [stands('market'), told('GoodsBought'), stands('market', tier=2)],
    'o1': [told('ChestOpened'), opened('relic')],
    'o2': [opened(kind, 5) for kind in ('chest', 'recruit', 'relic')],
    'r1': [stands('reliquary'), told('RelicGiven')],
    'r2': [told('ItemUsed', item__kind='reroll-orb'), told('ItemUsed', item__kind='exalt-orb'), stands('warehouse', tier=2), bought('warehouse/relic-combining-bench'), told('RelicsCombined')],
    'r3': [said('OwnsRelic', star=5), said('OwnsRelic', value=5)],
    'x1': [stands('warehouse'), told('ItemUsed', on={'isA': 'AtUnit'})],
    'c1': [stands('prison'), HAS_CAPTIVE],
    'c4': [stands('training-ground'), begins_converting('merc'), told('Converted', **{'as': 'merc'})],
    'c5': [[told('Recovered', unit='A'), a('merc')], told('Converted', **{'as': 'merc'}, weeks={'atMost': 4})],
    'c2': [stands('captive-market'), somebody_works_in(['captive-market']), stands('broker-s-hall'), told('CaptiveTrained'), told('CaptiveSold')],
    'c3': [stands('contracts-office'), bought('contracts-office/captive-buyers-board'), side_quest(sideQuest__asks={'isA': 'AsksCaptive'})],
    't1': [stands('training-pit'), begins_converting('thrall'), told('Converted', **{'as': 'thrall'})],
    't7': [[told('Recovered', unit='A'), a('thrall')], told('Converted', **{'as': 'thrall'}, weeks={'atMost': 4}), told('SentToPens')],
    't3': [some_stand(CONTROLLERS), somebody_works_in(CONTROLLERS)],
    't6': [some_upgrades('work-toggle', **BOUGHT_FOR_CONTROL), some_stand(CONTROLLERS, 2), somebody_works_in(CONTROLLERS, 2)],
    't2': [said('NeedsServed', whose='thrall', atLeast=1), said('NeedsServed', whose='thrall', atLeast=3), level('thrall', 4)],
    't4': [some_upgrades('need-toggle', **{'for': of_group('captives')}), said('SomeGoodIsOff', whose='thrall'), level('thrall', 7)],
    't5': [level('thrall', number) for number in (10, 15, 20)],
    'f1': [stands('embassy'), somebody_works_in(['embassy']), told('TilePainted', building='embassy', recipe=THERE), likes_us('acknowledged')],
    'f2': [told('QuestWon', quest__client=THERE), told('SideTaken')],
    'f3': [told('BlueprintCame'), told('UnitCame'), told('GiftCame')],
    'f4': [likes_us(step) for step in ('trusted', 'favour-40', 'favour-80', 'favour-160', 'favour-320', 'favour-640', 'favour-1000')],
    'f5': [said('LikesUs', faction=faction, step='favour-1000') for faction in FACTIONS],
}

UPGRADES_ARE_AT = 'fort'
LEADS_TO = {
    'q1': ['build/war-room', 'quests', 'squad', 'week', 'quests'], 'q10': ['squad'], 'q2': ['quests', 'quests'], 'q9': ['build/arsenal', 'building/arsenal', 'squad'], 'q3': ['building/war-room', 'quests', 'building/war-room'],
    'q4': ['building/war-room', 'building/arsenal', 'quests', 'squad'], 'q5': ['building/war-room', 'quests', 'squad'], 'q6': ['build/infirmary', 'building/infirmary', 'items'],
    'q7': ['squad', 'squad'], 'q8': ['quests', 'building/torture-chamber'],
    's1': ['build/contracts-office', 'side-quests'], 's2': ['building/contracts-office', 'side-quests', 'side-quests', 'building/contracts-office'], 's3': ['building/contracts-office', 'side-quests', 'side-quests'],
    'p1': ['build/prestige', 'jobs/prestige'], 'p2': ['prestige', 'build/prestige', 'prestige', UPGRADES_ARE_AT], 'p5': ['building/gate'] * 3, 'p3': ['prestige'] * 4, 'p4': ['prestige'] * 5,
    'i1': ['build/gatherers', 'jobs/work-yard', 'week'], 'i4': [UPGRADES_ARE_AT] * 2, 'i3': ['build/workshops', 'goods'], 'i2': [UPGRADES_ARE_AT] * 3, 'b1': ['build/gatherers'] * 2,
    'b2': [UPGRADES_ARE_AT, UPGRADES_ARE_AT, 'build/gatherers', UPGRADES_ARE_AT], 'b3': [UPGRADES_ARE_AT] * 3, 'w1': ['toggles'] * 3, 'w2': ['toggles'] * 2, 'w3': [UPGRADES_ARE_AT] * 2,
    'n1': ['build/morale', 'build/morale', 'morale'], 'n2': ['goods'] * 2, 'n5': [UPGRADES_ARE_AT, 'jobs/morale'], 'n3': [UPGRADES_ARE_AT, 'build/morale', 'morale'], 'n4': ['morale'] * 5,
    'e1': ['fortune', 'recruits'], 'e7': ['build/inn', 'build/dormitory', 'fortune'], 'e2': ['jobs/inn', 'building/inn'], 'e6': ['build/training-ground', 'building/training-ground'], 'e3': ['fortune'] * 4,
    'e4': ['build/holiday-room', 'building/holiday-room', 'building/holiday-room'], 'e8': ['people'] * 2, 'e9': ['people'] * 2, 'e5': ['build/mail-room', 'people', 'building/mail-room'],
    'm1': ['build/market', 'building/market', 'building/market'], 'o1': ['fortune'] * 2, 'o2': ['fortune'] * 3, 'r1': ['build/reliquary', 'people'],
    'r2': ['relics', 'relics', 'building/warehouse', 'building/warehouse', 'relics'], 'r3': ['relics'] * 2, 'x1': ['build/warehouse', 'items'],
    'c1': ['build/prison', 'captives'], 'c4': ['build/training-ground', 'building/training-ground', 'building/training-ground'], 'c5': ['people', 'building/training-ground'],
    'c2': ['build/captive-market', 'jobs/captive-market', 'build/broker-s-hall', 'building/broker-s-hall', 'captives'], 'c3': ['build/contracts-office', 'building/contracts-office', 'side-quests'],
    't1': ['build/training-pit', 'building/training-pit', 'building/training-pit'], 't7': ['people', 'building/training-pit', 'people'],
    't3': ['build/captives', 'jobs/captives'], 't6': ['toggles', 'build/captives', 'jobs/captives'], 't2': ['build/captives', 'build/captives', 'terror'], 't4': [UPGRADES_ARE_AT, 'terror', 'terror'], 't5': ['terror'] * 3,
    'f1': ['build/embassy', 'jobs/embassy', 'factions', 'factions'], 'f2': ['quests', 'quests'], 'f3': ['factions'] * 3, 'f4': ['factions'] * 7, 'f5': ['factions'] * 9,
}

# When a goal's card opens by itself (APPEAR of paths.py, in its words).
AN_ORB = [told('ItemGained', item__kind=one) for one in ('reroll-orb', 'exalt-orb')]
APPEARS = {
    'q6': [told('Wounded'), reached(15)], 'q7': [tier('Recognized')], 'q8': [told('DutyBegan', kind='escaped')], 'q9': [reached(51)], 'q10': [done('i1')],
    's1': [reached(102)], 'p5': [reached(77)], 'p1': [done('e1')], 'p2': [said('PrestigeIsShort')], 'i1': [done('p1')], 'i4': [done('i1')], 'i3': [reached(22)], 'b1': [reached(15)], 'w1': [told('TierRaised')],
    'n1': [done('b1')], 'n3': [done('n1')], 'n2': [said('SeasonIs', season='autumn')],
    'e1': [told('FindCame', kind='recruit')], 'e2': [said('SkillIsMissing')], 'e4': [reached(271)], 'e8': [said('MayCourt')], 'e9': [done('e8')], 'e5': [reached(143)], 'e6': [reached(77)], 'n5': [reached(77)], 'e7': [reached(22)],
    'm1': [reached(25)], 'o1': [reached(28)], 'r1': [reached(34)], 'r2': [any_of(*AN_ORB)], 'x1': [reached(28)],
    'c1': [reached(77)], 'c2': [HAS_CAPTIVE], 'c4': [a('captive'), said('HereForWeeks', who='A', weeks=1)], 't1': [HAS_CAPTIVE], 't3': [HAS_THRALL], 't2': [told('XpGained', unit='A', why='full'), a('thrall')],
    'f1': [reached(102)], 'f2': [said('FactionsAreAtOdds')],
}
FROM_START = 'q1'
WINS_NOTHING_YET = {'p5'}
# The game can't count yet how much of a good was ever made (D-1103 point 4753). Until then "A better life" comes after the goal before it (point 4764).
NOT_IN_THE_GAME, INSTEAD = {'n6'}, {'n6': 'n1'}
# Nobody hears of these before their moment (D-1103 point 4711).
HIDDEN = {'e8', 'e9'}

# Title, what is added up, who it is for (events.md, "Eight awards").
AWARDS = [('Best Fighter', 'damageDealt', None, 'idle', 'damage dealt'), ('Best Worker', 'workDone', 'merc', 'work', 'work done'), ('Best Thrall', 'workDone', 'thrall', 'idle', 'work done'), ('Toughest', 'damageTaken', None, 'angry', 'damage taken'), ('Quick Thinker', 'checksPassed', None, 'talk', 'skill checks passed'),
          ('Rising Star', 'xpGained', None, 'celebrate', 'XP gained'), ('Most Hurt', 'wounds', None, 'sad', 'injuries'), ('Best Loaner', 'goldFromLoans', None, 'walk', 'gold earned on loan')]


def goals():
    wins, names = decorations_won_by('goal'), {path[0]: key(path[1]) for path in PATHS.PATHS if path[0] not in NOT_IN_THE_GAME}
    if missing := set(names) ^ set(STEPS) | set(names) ^ set(LEADS_TO) | (set(PATHS.APPEAR) - NOT_IN_THE_GAME) ^ set(APPEARS) ^ {FROM_START}:
        stop(f'goals without their conditions, or conditions without a goal: {sorted(missing)}')
    rows, words, steps_in_all = [], {}, 0
    for order, (short, name, after, is_hard, in_order, steps) in enumerate((path for path in PATHS.PATHS if path[0] not in NOT_IN_THE_GAME), 1):
        whens, leads, about = STEPS[short], LEADS_TO[short], PATHS.TOP[short]
        # These come at their moment whatever else is done (point 3186).
        by_moment = short in PATHS.EVENT
        prestige = 0 if by_moment else opens_at(short)
        if not len(steps) == len(whens) == len(leads):
            stop(f'{name}: {len(steps)} steps, {len(whens)} conditions, {len(leads)} buttons')
        steps_in_all += len(steps)
        if name not in wins and short not in WINS_NOTHING_YET:
            stop(f'{name}: which decoration?')
        made = [{'name': key(text.replace('’', '')), 'when': when if isinstance(when, list) else [when], 'leadsTo': leads_to, **({'isExplained': True} if how else {})}
                for (text, how), when, leads_to in zip(steps, whens, leads)]
        rows.append({'key': names[short], 'order': order, 'family': key(FAMILIES[short[0]]), 'after': [] if by_moment else [names[INSTEAD.get(one, one)] for one in after.split()], 'opensWhen': [reached(prestige)] if prestige else [], 'appears': APPEARS.get(short, []),
                     'hiddenUntilThen': by_moment or short in HIDDEN, 'fromStart': short == FROM_START, 'isHard': bool(is_hard), 'inOrder': bool(in_order), 'hasAbout': bool(about), 'wins': wins.get(name), 'steps': made})
        words[names[short]] = {'name': name, **({'about': about} if about else {}), 'step': {row['name']: text for row, (text, _) in zip(made, steps)}}
        if how := {row['name']: how for row, (_, how) in zip(made, steps) if how}:
            words[names[short]]['how'] = how
    if steps_in_all != 198:
        stop(f'{steps_in_all} steps, not 198')
    write_rows('records/goals.json', rows, expect=66)
    write_words('records/goals.json', words)


FAMILIES = {short: name for short, name, _ in PATHS.FAM}


def families():
    write_rows('records/goal-families.json', [{'key': key(name), 'order': order} for order, (short, name) in enumerate(FAMILIES.items(), 1)], expect=15)
    write_words('records/goal-families.json', {key(name): {'name': name} for name in FAMILIES.values()})


def awards():
    write_rows('records/awards.json', [{'key': key(name), 'order': order, 'most': most, 'onlyFor': whom, 'pose': pose, 'remark': f'year/{key(name)}'} for order, (name, most, whom, pose, _) in enumerate(AWARDS, 1)], expect=8)
    write_words('records/awards.json', {key(name): {'name': name, 'counts': counts} for name, _, _, _, counts in AWARDS})


if __name__ == '__main__':
    families()
    goals()
    awards()
