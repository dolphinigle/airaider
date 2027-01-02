#!/usr/bin/env python3
"""Buildings and their upgrades: v5's tables with the paper's prices, the needs of Fort.md, the names of E-0648."""
import json

from rows import DESIGN, REPO, experiment, hundredths, key, stop, v5, without_empty, write_balance, write_rows, write_words

V5 = v5()
OLD = {building['name']: building for building in V5['buildings']}
NEW = {'Holiday Room': 'holiday-room.md', 'Mail Room': 'mail-room.md'}  # Priced as the Inn is: their pages, "Price and words".
ORDER = [*V5['workOrder'], *NEW]
TIERS_NAMED = 6
# v5 had them open at tier 2 and priced so; now Prestige holds them back, and they cost what all others do (D-1103 point 4700).
OPENED_LATE = {'Training Ground', 'Embassy', "Broker's Hall"}

FROM_START = {'Dormitory', 'Gate'}  # D-1103 point 4406; v5 had the Work Yard and the War Room too
STANDS = {'Farm': 'on-ground', 'Mine': 'below-ground', 'Port': 'below-ground', 'Gate': 'in-the-middle'}
ONLY_MERCS = {'Torture Chamber', 'Pillory Hall', 'Watchtower', 'Inn', 'Captive Market', "Broker's Hall"}
# Fort.md part 9, "What must stand first". A list in the list: any one of them.
NEEDS = {
    **dict.fromkeys(['Mess Hall', 'Tavern', 'Bathhouse'], ['Dormitory']),
    **dict.fromkeys(['Laundry', 'Infirmary', 'Common Room'], ['Mess Hall', 'Tavern', 'Bathhouse']),
    **dict.fromkeys(['Tailor', 'Kitchen', 'Brewery', 'Pasture', 'Alchemy Lab', 'Scriptorium'], ['Farm']),
    'Apothecary': ['Tailor'], 'Atelier': ['Scriptorium'],
    **dict.fromkeys(["Hunter's Lodge", 'Mage Tower', 'Shrine', 'Workshop', 'Mine'], ['Work Yard']),
    'Smithy': ['Mine'],
    **dict.fromkeys(['Training Pit', 'Captive Market', "Broker's Hall"], ['Prison']),
    **dict.fromkeys(['Torture Chamber', 'Pillory Hall', 'Watchtower'], ['Training Pit']),
    **dict.fromkeys(['Captive Yard', 'Thrall Mess', 'Discipline Yard'], [['Torture Chamber', 'Pillory Hall', 'Watchtower']]),
    **dict.fromkeys(['Arsenal', 'Contracts Office'], ['War Room']),
    **dict.fromkeys(['Training Ground', 'Holiday Room', 'Mail Room'], ['Inn']),
    'Embassy': ['Market'],
}
BEDS, PENS = V5['params']['base']['housing']['beds'], V5['params']['captives']['pens']
COUNTS = {'Guild Hall': 'epithets', 'Colosseum': 'enemies-beaten', 'Tournament Grounds': 'places-won', 'Museum': 'curios-met', 'Garden': 'goods-made',
          'Salon': 'blueprints', 'Armory': 'traits-met', 'Port': 'items-gained', 'Library': 'prestige-in-use', 'Zoo': 'morale-or-terror'}
CAN = {
    'Gate': [{'GivesPrestige': {'byTier': [hundredths(held) for held in V5['params']['prestige']['gate']]}}],
    'Dormitory': [{'Houses': {'whom': 'merc', 'each': BEDS}}],
    'Prison': [{'Houses': {'whom': 'thrall', 'each': BEDS}}, {'HoldsCaptives': {'each': PENS}}],
    'Infirmary': [{'Heals': {}}],
    'Training Ground': [{'Teaches': {'whom': 'merc', 'places': 2}}],
    'Training Pit': [{'Teaches': {'whom': 'thrall', 'places': 2}}],
    "Broker's Hall": [{'TrainsCaptives': {}}, {'TemptsCaptiveBuyers': {}}],
    'Captive Market': [{'FindsCaptives': {}}, {'SellsCaptives': {}}],
    'Inn': [{'FindsRecruits': {}}],
    'War Room': [{'OpensBoard': {}}],
    'Arsenal': [{'OpensBattleItems': {}}],
    'Reliquary': [{'OpensRelics': {}}],
    'Warehouse': [{'OpensInventory': {}}],
    'Market': [{'SellsGoods': {}}],
    'Contracts Office': [{'BringsSideQuests': {}}],
    'Embassy': [{'MeetsFactions': {}}],
    'Holiday Room': [{'GivesVacation': {'byTier': [0, 1, 2, 3, 4, 5]}}],  # The first tier has none (D-1103 point 4699).
    'Mail Room': [{'KeepsRetired': {'byTier': [10, 20, 30, 100]}}],
}
NEED_KEYS = {'ThrallFood': 'thrall-food'}
A_TENTH = 10_000
RAISES = {'Warehouse': 'Keeping', 'Arsenal': 'BattleItemUpkeep', 'Reliquary': 'RelicStrength'}  # All others: Effectiveness.

GOLD_LEVELS = [300, 600, 900, 1200, 2000]  # The designer's for v6 (4109); v5 keeps its own. The last one is the first that holds Prestige.
STAIR_REACH, FIRST_STAIR = 14, 78  # In hundredths of a place: the accepted fort page, E-0674 page4.html stairsNow().

LOOT, SURE = V5['params']['loot'], {'Kin notice': 'likely', 'Sharp notice': 'very-likely', 'Exact notice': 'near-sure'}
# What each special upgrade does, by v5's name of it.
SPECIAL = {
    'Iron Locks': {'bonuses': [{'stat': 'EscapeGap', 'plus': hundredths(12)}]},
    'Leg Irons': {'bonuses': [{'stat': 'EscapeGap', 'plus': hundredths(12)}]},
    'Night Patrols': {'bonuses': [{'stat': 'EscapeGap', 'plus': hundredths(12)}]},
    'Wanted notice': {'can': [{'AsksForSkill': {}}]},
    **{name: {'can': [{'AsksForPeople': {'surely': surely}}]} for name, surely in SURE.items()},
    **{f'{name} quests': {'can': [{'OffersQuests': {'difficulty': name.lower()}}]} for name in ('Medium', 'Hard', 'Nightmare')},
    'Reward targeting': {'can': [{'AimsReward': {'times': LOOT['leanMult']}}]},
    'Strong lean': {'can': [{'AimsReward': {'times': LOOT['strongLeanMult']}}]},
    'Super lean': {'can': [{'AimsReward': {'times': LOOT['superLeanMult']}}]},
    'Do not drop': {'can': [{'ShunsReward': {'times': round(LOOT['offMult'] * 100_000)}}]},
    'Winter Stall': {'can': [{'SellsInWinter': {'timesPrice': V5['params']['calendar']['winterStall']['mult']}}]},
    'Second Offer': {'can': [{'MoreSideQuests': {'board': 'goods-and-loans'}}]},
    'Second Request': {'can': [{'MoreSideQuests': {'board': 'captives'}}]},
    'Combinator': {'can': [{'CombinesRelics': {}}]},
    'Guild Vaults': {'bonuses': [{'stat': 'Keeping', 'share': A_TENTH}]},
    'Own comforts': {'can': [{'OwnComforts': {'tier': 2}}]},
    'Fine own comforts': {'can': [{'OwnComforts': {'tier': 3}}]},
    'Lavish own comforts': {'can': [{'OwnComforts': {'tier': 4}}]},
}
# A place of its own among v5's upgrades; the Infirmary's beds need none any more (3845), and all requests come from the Contracts Office (2437).
GONE, MOVED = {('Infirmary', 'Patient beds')}, {("Broker's Hall", 'Second Request'): 'Contracts Office'}


# D-1103 point 4702: an upgrade of its tier's upper half in the Gate's line, which is what the Gate's own second tier costs. It holds no Prestige.
FLAGPOLE = {'tier': 2, 'costs': next(up['costs'] for up in OLD['Gate']['upgrades'] if up['kind'] == 'tier'), 'does': "Change your company's name and flag at the Gate"}


def cost(of_v5):
    held = hundredths(of_v5['prestige'])
    pays = {'gold': hundredths(of_v5['gold']), **{key(good): hundredths(much) for good, much in of_v5['goods'].items()}}
    return {'pays': {what: much for what, much in pays.items() if much}, **({'holds': {'prestige': held}} if held else {})}


def names_of_tiers():
    """E-0648 tiers.txt: "= v5's name > first / second | what it is | …", then "1 Kitchen | what this tier is"."""
    names, building = {}, None
    for line in (experiment('E-0648') / 'tiers.txt').read_text().splitlines():
        if line.startswith('= '):
            building, rest = line[2:].split(' > ')
            names[building] = {'about': rest.split(' | ')[1]}
        elif line[:2].strip().isdigit():
            number, rest = line.split(' ', 1)
            names[building][f'tier-{number}'] = rest.split(' | ')[0]
    for building, page in NEW.items():
        text = (DESIGN / page).read_text()
        tiers = text.split('by tier: ')[1].split('.')[0].split(', ')
        names[building] = {'about': text.split('**On the building page:** "')[1].split('"')[0], **{f'tier-{number}': name for number, name in enumerate(tiers, 1)}}
    return names


def names_of_upgrades():
    """E-0648 upgrades.txt: "tier | v5's name | v6's name, = the same | what one sees". By building: those of a tier in v5's order; and the gold level's."""
    names, gold = {}, {}
    for line in (experiment('E-0648') / 'upgrades.txt').read_text().splitlines():
        if line.startswith('= '):
            building = line[2:].strip()
            names[building] = {}
        elif line and not line.startswith('#'):
            tier, old, new, _ = [cell.strip() for cell in line.split(' | ')]
            name = old if new == '=' else new
            if tier == 'gold':
                gold[building] = name
            else:
                names[building].setdefault(int(tier), []).append(name)
    return names, gold


def job_rows(name):
    jobs = OLD[name]['jobs'] if name in OLD else []
    is_need, trains = bool(OLD.get(name, {}).get('need')), name in ('Training Ground', 'Training Pit')
    for job in [] if trains else jobs:
        is_bed = job['kind'] == 'patient'
        yield {'name': key(job['name']), 'skill': key(job['skill']) if job['skill'] else None, 'alsoUnskilled': name == 'Colosseum' and not is_bed,
               'onlyMercs': name in ONLY_MERCS, **({'seats': 0} if is_need and not is_bed else {})}


def buildings():
    names, (_, gold) = names_of_tiers(), names_of_upgrades()
    rows, words, prices = [], {}, {}
    for order, name in enumerate(ORDER, 1):
        old = OLD.get(name)
        priced = old or OLD['Inn']
        can = list(CAN.get(name, []))
        if name in COUNTS:
            can.append({'EarnsPrestige': {'counts': COUNTS[name]}})
        if old and old['production']:
            # Whom to win over is the player's word from the first tile on.
            can.append({'MakesGoods': {'startsEmpty': True} if name == 'Embassy' else {}})
        if old and old['control']:
            can.append({'GivesControl': {}})
        if old and old['need']:
            can.append({'Serves': {'need': NEED_KEYS.get(old['need'], key(old['need']))}})
        needs = [[key(one) for one in ([need] if isinstance(need, str) else need)] for need in NEEDS.get(name, [])]
        jobs = [without_empty(job) for job in job_rows(name)]
        has_gold = bool(old and old['goldLevels'])
        rows.append({
            'key': key(name), 'order': order, 'group': 'quests' if not old or old['category'].startswith('Quest') else key(old['category']),
            'stands': STANDS.get(name), 'needs': needs, 'fromStart': name in FROM_START, 'can': can, 'jobs': jobs,
            'eachTier': [{'stat': RAISES.get(name, 'Effectiveness'), 'share': A_TENTH}] if old and old['effectiveness'] else [],
            'fromTiers': [{'tier': 2, 'bonuses': [{'stat': 'BoardCards', 'plus': hundredths(1)}]}] if name == 'War Room' else [],
            'hasGoldLevels': has_gold, 'hasTiles': bool(old and old['production'])})
        words[key(name)] = {**names[name], **({'job': {job['name']: real['name'] for job, real in zip(jobs, old['jobs'])}} if jobs else {}),
                            **({'gold-level': gold[name]} if has_gold else {})}
        if len(names[name]) != TIERS_NAMED + 1:
            stop(f'{name} has {len(names[name]) - 1} names')
        tiers, usual = ([cost(up['costs'][0]) for up in one['upgrades'] if up['kind'] == 'tier'] for one in (priced, OLD['Inn']))
        late = name in OPENED_LATE
        prices[key(name)] = {'build': cost((OLD['Inn'] if late else priced)['build']), 'raise': [usual[0], *tiers[1:]] if late else tiers}
    write_rows('fort/buildings.json', rows, expect=55)
    write_words('fort/buildings.json', words)
    write_balance('fort/buildings', prices)


def upgrades():
    names, _ = names_of_upgrades()
    rows, words, prices = [], {}, {}
    key_of = {}  # v5's id of an upgrade -> its key

    def add(building, old, made, name=None, **fields):
        row = {'key': f'{key(building)}/{made}', 'building': key(building), 'tier': old['tier'], **fields}
        key_of[building, old['id']] = row['key']
        if after := old.get('after'):
            row['after'] = key_of[building, after]
        rows.append(row)
        prices[row['key']] = {'costs': [cost(one) for one in old['costs']]}
        if name:
            words[row['key']] = {'name': name}

    for name, old in OLD.items():
        in_room = {tier: list(those) for tier, those in names.get(name, {}).items()}
        for up in old['upgrades']:
            kind, label = up['kind'], up['label']
            building = MOVED.get((name, label), name)
            if kind == 'tier' or (name in ('Training Ground', 'Training Pit') and kind == 'slot'):
                continue
            if (name, label) in GONE:
                in_room[up['tier']].remove('Patient Beds')
            elif kind == 'yield':
                add(name, up, key(up['good']), group='makes', good=key(up['good']))
            elif kind == 'room':
                add(name, up, 'room', group='room', isEndless=True, laterTiers=up['copyTiers'][1:])
            elif kind == 'slot' or up['id'] == 'special:place':
                job = key(old['jobs'][up.get('job') or 0]['name'])
                copies = up['max']
                later = up.get('copyTiers', [up['tier']])[1:copies]
                add(name, up, f'seat-{job}', group='seat', job=job, isEndless=copies is None, copies=copies if copies != 1 else None,
                    laterTiers=later if any(tier != up['tier'] for tier in later) else [])
            elif up['id'].startswith('special:supplies'):
                add(name, up, f'supplies-{up["tier"]}', group='supplies')
            elif up['id'] == 'special:T5':
                add(name, up, 't5', group='special', needsBlueprint=True, bonuses=[{'stat': RAISES.get(name, 'Effectiveness'), 'share': A_TENTH}])
            else:
                shown = label if up['id'].startswith('special:own') else (names[building] if building != name else in_room)[up['tier']].pop(1 if building != name else 0)
                shown = shown[0].upper() + shown[1:]
                if kind == 'toggle':
                    add(name, up, key(shown), shown, group='need-toggle' if up.get('item') else 'work-toggle', good=key(up['consumes'][0]))
                else:
                    what = {} if name == 'Arsenal' else SPECIAL[label]
                    add(building, up, key(shown), shown, group='special', copies=up['max'] if up['max'] != 1 else None, **what)
        if left := {tier: those for tier, those in in_room.items() if those and name not in MOVED.values()}:
            stop(f'{name}: names without an upgrade: {left}')
    like = next(up for up in OLD['Common Room']['upgrades'] if up['id'] == 'special:place')
    add('Holiday Room', {**like, 'id': 'thralls-welcome'}, 'thralls-welcome', 'Thralls Welcome', group='special', can=[{'TakesThrallsOnVacation': {}}])
    add('Gate', {**FLAGPOLE, 'id': 'sign-and-flagpole'}, 'sign-and-flagpole', 'Sign and Flagpole', group='special', can=[{'ChangesNameAndFlag': {}}])
    # Toggles, goods, seats, rooms, supplies, T5 upgrades, specials.
    write_rows('fort/upgrades.json', rows, expect=195 + 105 + 31 + 2 + 66 + 50 + 41)
    # What it does in words of its own; for the others the game says it by their group (D-1103 point 4382).
    says = json.loads((experiment('E-0685') / 'upgrade-words.json').read_text())['own']
    for row in rows:
        if row.get('can') or row['group'] == 'room':
            words.setdefault(row['key'], {})['does'] = FLAGPOLE['does'] if row['building'] == 'gate' else '\n'.join(says[row['key']])
    write_words('fort/upgrades.json', words)
    write_balance('fort/upgrades', prices)


def numbers():
    hold, gold, tile = V5['params']['hold'], V5['params']['base']['goldBranch'], V5['params']['base']['tile']
    write_rows('fort/numbers.json', [{'key': 'fort', 'columns': hold['cols'], 'lowest': hold['low'], 'highest': hold['high'], 'goldPerFloor': hundredths(hold['first']),
                                      'stairReach': STAIR_REACH, 'firstStair': FIRST_STAIR,
                                      'goldLevels': {'fromTier': gold['fromTier'], 'most': gold['cap'], 'each': round(gold['pct'] * 100_000), 'gold': [hundredths(price) for price in GOLD_LEVELS],
                                                     'holdsFrom': len(GOLD_LEVELS), 'prestige': hundredths(gold['prestigeStep'])},
                                      'tiles': {'fromStart': tile['start'], 'first': hundredths(tile['goldBase']), 'more': hundredths(tile['goldStep'])},
                                      'auto': [{'tier': tier, 'gold': hundredths(price)} for tier, price in zip(tile['autoTier'], tile['autoGold'])]}], expect=1)


def decorations():
    of_assets = json.loads((REPO.parent / 'assets' / 'v6/decorations/decorations.json').read_text())
    heard = json.loads((experiment('E-0758') / 'sounds/decorations.json').read_text())
    if of_assets.keys() != heard.keys():
        stop(f'pictures and sounds differ: {of_assets.keys() ^ heard.keys()}')
    rows = [{'key': name, 'tab': key(one['tab']), 'isUnlimited': one['copies'] == 'unlimited', 'fitsWall': 'wall' in one['places'], 'suits': [key(room) for room in one.get('suits', [])],
             'heard': f"ambience/{key(heard[name]['heard'])}" if heard[name]['heard'] else None} for name, one in of_assets.items()]
    if any('room' not in one['places'] for one in of_assets.values()):
        stop('one of them stands in no room')
    write_rows('fort/decorations.json', rows, expect=172)
    write_words('fort/decorations.json', {name: {'name': one['name'], 'text': one['text']} for name, one in of_assets.items()})


if __name__ == '__main__':
    numbers()
    decorations()
    buildings()
    upgrades()
