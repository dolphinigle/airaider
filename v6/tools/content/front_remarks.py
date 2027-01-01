"""What somebody says under the front page of the paper: which moment each event is, by what it does (week_news.py asks). The moments are E-0684's
"paper/": one for nearly each thing an event can do, and good or bad news, about me or about anybody, for the rest."""
GROUP = ('mercs', 'thralls', 'squad', 'guards', 'everybody', None)
UP = lambda better, worse: lambda fields: better if fields.get('way') == 'up' else worse
OF_ALL = lambda better, worse: lambda fields: UP(better, worse)(fields) if fields.get('of') in GROUP else None
# None: it happened to one of us, who says so.
SAYS = {
    'MovesGold': UP('gold-came-in', 'gold-stolen'),
    'MovesGood': UP('goods-came-in', 'goods-stolen-or-spoiled'),
    'RaidersTake': lambda _: 'goods-stolen-or-spoiled',
    'RuinsGoodsOfNeed': lambda _: 'goods-stolen-or-spoiled',
    'RuinsGoodsOfBuilding': lambda _: 'goods-stolen-or-spoiled',
    'MovesWork': lambda fields: (OF_ALL('whole-group-works-better', 'whole-group-works-worse') if fields['of'] in GROUP else UP('somebody-works-better', 'somebody-works-worse'))(fields),
    'MovesOutput': UP('building-does-well', 'building-does-badly'),
    'MovesNeed': lambda fields: {'free': 'something-is-free-this-week', 'faster': 'we-use-more-this-week', 'slower': 'we-use-less-this-week'}[fields['pace']],
    'MovesMorale': OF_ALL('everybody-is-in-a-good-mood', 'everybody-is-in-a-bad-mood'),
    'MovesTerror': OF_ALL('thralls-are-afraid', 'thralls-are-calm'),
    'TiesThem': lambda fields: 'two-are-quarrelling' if fields['as'] == 'rivals' else 'two-became-close',
    'TeachesThem': lambda _: 'somebody-learned-a-lot',
    'MovesTraining': lambda fields: 'captives-obey-better' if fields['sooner'] else 'captives-obey-worse',
    'MovesRecoveryOf': lambda _: None,
    'HurtsThem': lambda _: None,
    'HealsSomebody': lambda _: None,
    'BringsFind': lambda fields: {'recruit': 'stranger-at-the-gate', 'captive': 'new-captives', 'relic': 'old-thing-turned-up', 'chest': 'box-turned-up'}[fields['kind']],
    'BringsItem': lambda _: 'useful-gift',
    'MovesFavour': UP('faction-likes-us-more', 'faction-likes-us-less'),
    'MovesQuestPay': UP('quests-pay-better', 'quests-pay-worse'),
    'HardensQuest': lambda _: 'harder-enemies-richer-loot',
    'LaysOnQuests': lambda fields: {'dread-fog': 'squad-starts-out-weak', 'bounty-on-an-enemy': 'quests-pay-better', 'land-s-good-week': 'quests-pay-better', 'faction-s-region': 'faction-likes-us-more'}.get(
        fields['what'], 'harder-enemies-richer-loot'),
    'FillsBoard': lambda _: 'extra-quest',
    'BringsQuest': lambda _: 'extra-quest',
}
# What the fact behind it says, when the event itself does nothing that has lines.
BAD = ('RaidCame', 'FortFell', 'CollectorsCame', 'UnitRanAway')
ALLIANCES = ('military-alliance', 'trade-alliance', 'spy-alliance')


def is_bad(after):
    """Whoever may raid us now is no friend, and an alliance that ends is a loss; a war that ends is not."""
    told = after.get('Told', {})
    return (told.get('fact') in BAD or told.get('fact') == 'FirstReady' and told.get('what', {}).get('kind') == 'may-raid'
            or told.get('fact') == 'RelationOver' and after.get('ToldOfRelation', {}).get('kind') in ALLIANCES)


def remark_on(event):
    """{"moment": ...}: anybody says it who isn't in the story. "own": who it happened to, and what they say of it themselves."""
    after = {word: fields for one in event.get('after', ()) for word, fields in one.items()}
    if (family := event.get('family')) and family['step'] == 'wedding':
        return {'moment': 'paper/wedding'}
    if after.get('Told', {}).get('fact') == 'RelationBegan' and after.get('ToldOfRelation', {}).get('kind') == 'war':
        return {'moment': 'paper/factions-at-war'}
    for one in event.get('does', ()):
        (word, fields), = one.items()
        if says := SAYS[word](fields):
            return {'moment': f'paper/{says}'}
    if any('SendsFirstEnvoy' in one for one in event.get('when', ())):
        return {'moment': 'paper/faction-likes-us-more'}  # the points come with the opening, not by the event
    is_good = event.get('side') == 'good' or event.get('side') is None and not is_bad(after)
    news = f'paper/{"good" if is_good else "bad"}-news'
    whose = next((fields['of'] for one in event.get('does', ()) for fields in one.values() if fields.get('of') in ('a', 'b')), 'a')
    if event.get('cast', {}).get(whose) in ('merc', 'thrall', 'either'):
        return {'moment': news, 'own': {'who': whose, 'moment': f'{news}-about-me'}}
    return {'moment': news}
