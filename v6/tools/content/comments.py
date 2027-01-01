#!/usr/bin/env python3
"""What people say of the week (after units.py, which has the moments and their lines):

    content/records/comments.json     what is worth a word: of which fact or state, who may say it, and what comes first when there is too much

The ranks are v5's (`NOTE_RANK` in week/notes.ts), and the designer's points stand behind most of them. A speaks; if nothing says who A is, anybody here
does. B is whom it is about. The moment says whose lines they are, a merc's, a thrall's or both.
"""
from rows import content_rows, said, stop, told, write_rows

BY_A, OF_B = {'unit': 'A'}, {'unit': 'B'}
SWING = 1  # v5's P.ai.moraleSwing: so many points in a week are worth a word
NOT_FROM_THE_START = {'from': 'hired'}
# A need, its moment when it is missed, and when something new is there for it.
NEEDS = {
    'food': ('too-little-food', 'something-new-to-eat'), 'thrall-food': ('too-little-food', 'something-new-to-eat'), 'drink': ('nothing-to-drink', 'something-new-to-drink'),
    'hygiene': ('no-way-to-wash', 'something-new-to-wash-with'), 'clothing': ('no-proper-clothes', 'new-clothes'), 'medicine': ('no-medicine', 'new-medicine'),
    'entertainment': ('nothing-to-do-for-fun', 'something-new-for-fun'), 'quarters': ('bad-place-to-sleep', 'better-room'),
    'discipline': ('nothing-for-their-discipline', 'something-new-for-their-discipline'), 'wellbeing': ('nothing-for-their-wellbeing', 'something-new-for-their-wellbeing'),
}
# What happens between two, the fact and the names of its two: each of them may say it of the other.
BETWEEN_TWO = {
    'b-and-i-are-friends': ('StatusChanged', {'to': 'good-friends', 'from': 'friends'}), 'b-is-my-best-friend': ('StatusChanged', {'to': 'best-friends'}),
    'b-is-my-rival': ('StatusChanged', {'to': 'rivals', 'from': 'none'}), 'b-is-my-enemy': ('StatusChanged', {'to': 'sworn-enemies'}),
    'b-and-i-drifted-apart': ('StatusChanged', {'to': 'none', 'from': 'friends'}), 'b-and-i-made-peace': ('StatusChanged', {'to': 'none', 'from': 'rivals'}),
    'b-and-i-are-in-love': ('FellInLove', {}), 'b-and-i-are-together-again': ('MadeUp', {}), 'b-and-i-are-engaged': ('GotEngaged', {}), 'b-and-i-got-married': ('GotMarried', {}),
    'b-and-i-in-trouble': ('InTrouble', {}), 'b-and-i-broke-up': ('BrokeUp', {}), 'b-and-i-are-divorced': ('Divorced', {}), 'b-is-my-family': ('KinFound', {}),
}
THE_TWO = {'BrokeUp': ('leaver', 'left'), 'Divorced': ('leaver', 'left'), 'KinFound': ('newcomer', 'of')}
# The week's event has its own comment on the front.
NEVER = {'week/news'}


def quest(**was):
    return [told('QuestEnded', **{f'walk__{field}': value for field, value in was.items()}), said('WasInSquad', who='A')]


def all_comments():
    """(rank, moment, conditions)"""
    yield 100, 'week/morale-too-low-to-level', [told('XpGained', **BY_A, why='full')]
    yield from ((95, 'week/somebody-left-us', [told('UnitLeft', **OF_B, by=by)]) for by in ('hungry', 'thirsty'))
    yield 94, 'week/somebody-escaped', [told('UnitLeft', **OF_B, by='escaped')]
    yield 92, 'week/new-building', [told('BuildingBuilt')]
    yield 91, 'week/we-made-something-new', [told('GoodFirstMade'), said('MadeTheGood', who='A')]
    yield 90, 'week/i-went-up-a-level', [told('LevelRose', **BY_A)]
    yield 89, 'week/new-here-merc', [told('UnitJoined', **BY_A, **{'as': 'merc'}, **NOT_FROM_THE_START)]
    yield 89, 'week/new-here-merc', [told('Converted', **BY_A, **{'as': 'merc'})]
    yield 89, 'week/new-here-thrall', [told('Converted', **BY_A, **{'as': 'thrall'})]
    yield from ((88, f'week/rare-{kind}', [told('RareFound', find__kind=kind)]) for kind in ('recruit', 'captive', 'relic'))
    yield 86, 'week/i-got-worse', [told('SpiritsSet', **BY_A), said('SpiritsCarryLess')]
    yield 80, 'week/came-home-hurt', [told('Wounded', isAtHome=False, **BY_A)]
    yield 72, 'week/healed', [told('Healed', **BY_A)]
    yield from ((70, moment, [told('FindCame', kind=kind)]) for kind, moment in (('recruit', 'week/we-found-a-recruit'), ('captive', 'week/we-took-a-captive'), ('relic', 'week/we-found-a-relic')))
    yield 64, 'week/long-event-is-over', [told('EventWoreOff')]
    yield from ((63, f'week/{new}', [told('FirstServed', **BY_A), said('GoodWasFor', need=need)]) for need, (_, new) in NEEDS.items())
    for rank, difficulties in ((61, ('hard', 'nightmare')), (55, ('easy', 'medium'))):
        for difficulty in difficulties:
            yield rank, 'home/good-quest', quest(quest__difficulty=difficulty, end='won')
            yield rank, 'home/failed', [*quest(quest__difficulty=difficulty), said('QuestWas', won=False)]
    yield 60, 'week/i-got-better-at-my-skill', [told('SkillLevelRose', **BY_A)]
    yield 54, 'week/we-finished-somebodys-order', [told('SideQuestDone', sideQuest__asks={'isA': 'AsksGoods'})]
    yield 53, 'week/back-from-working-for-a-client', [told('SideQuestDone', sideQuest__who='A', sideQuest__asks={'isA': 'AsksLoan'})]
    yield 50, 'week/somebody-joined-us', [told('UnitJoined', **OF_B, **{'as': 'merc'}, **NOT_FROM_THE_START)]
    yield 50, 'week/somebody-joined-us', [told('Converted', **OF_B, **{'as': 'merc'})]
    yield 50, 'week/somebody-became-a-thrall', [told('Converted', **OF_B, **{'as': 'thrall'})]
    yield 49, 'week/somebody-was-sold', [told('UnitLeft', **OF_B, by='sold')]
    yield 49, 'week/somebody-was-sold', [told('UnitLeft', **OF_B, by='handed-over')]
    yield 49, 'week/you-sent-somebody-away', [told('UnitLeft', **OF_B, by='dismissed')]
    yield 48, 'week/my-training-is-done', [told('LessonFinished', pupil='A')]
    yield 45, 'week/building-got-better', [told('TierRaised')]
    yield 42, 'week/we-ran-out-of-something', [told('RanOut')]
    yield 41, 'week/something-is-running-low', [said('SomethingRunsLow')]
    yield from ((40, f'week/{missed}', [told('NeedMissed', **BY_A, need=need)]) for need, (missed, _) in NEEDS.items())
    yield from ((36, moment, [told('SpiritsSet', **BY_A), said('SpiritsMoved', up=up, atLeast=SWING)]) for moment, up in (('week/low-spirits', False), ('week/worse-mood', True)))
    yield from ((35, moment, [told('SpiritsSet', **BY_A), said('SpiritsMoved', up=up, atLeast=SWING)]) for moment, up in (('week/raised-spirits', True), ('week/better-mood', False)))
    for moment, (fact, fields) in BETWEEN_TWO.items():
        one, other = THE_TWO.get(fact, ('a', 'b'))
        yield from ((30, f'week/{moment}', [told(fact, **{mine: 'A', theirs: 'B'}, **fields)]) for mine, theirs in ((one, other), (other, one)))
    yield 30, 'week/my-family-is-in-our-cage', [told('KinInChains', captive='B', of='A')]
    yield 25, 'week/i-taught-somebody', [told('LessonGiven', pupil='B', teacher='A')]
    yield from ((21, f'week/{season}-comes', [told('SeasonTurned', season=season)]) for season in ('spring', 'summer', 'autumn', 'winter'))
    yield 20, 'week/week-of-lessons', [told('LessonGiven', pupil='A')]
    yield 16, 'week/week-in-bed', [said('IsPatient', who='A')]
    yield 12, 'week/week-without-a-job', [said('IsWithoutJob', who='A')]
    yield 11, 'week/enjoyed-something-this-week', [said('NeedWasMet', need='entertainment')]
    yield 10, 'week/week-of-work', [said('HasJob', who='A'), said('Not', that=said('IsPatient', who='A'))]


if __name__ == '__main__':
    moments, rows, times = {row['key'] for row in content_rows('units/moments.json')}, [], {}
    for rank, moment, after in all_comments():
        times[moment] = times.get(moment, 0) + 1
        name = moment.split('/')[1]
        rows.append({'key': name if times[moment] == 1 else f'{name}-{times[moment]}', 'moment': moment, 'rank': rank, 'after': after})
    if strange := {moment for moment in times if moment not in moments} | {moment for moment in moments if moment.startswith('week/')} - set(times) - NEVER:
        stop(f'moments nobody knows, or nobody speaks at: {sorted(strange)}')
    write_rows('records/comments.json', rows, expect=104)
