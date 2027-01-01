"""E-0685: upgrade_words.py: what each upgrade does, in one or two short lines (D-1103 4382, 4400, 4401). Writes upgrade-words.json: templates by group, and own lines by upgrade; checks that all of v6's upgrades have words."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/../../v6/content/'
J = lambda p: json.load(open(V + p))
ups, names, builds, needs = J('fort/upgrades.json'), J('text/en/fort/upgrades.json'), {b['key']: b for b in J('fort/buildings.json')}, J('text/en/needs/needs.json'); items = J('text/en/items/battle-items.json')
# {good}, {item}: with its picture, can be pressed. {need}: the need's name.
groups = {
    'work-toggle': ['Uses {good}', 'Increases Effectiveness'],
    'need-toggle': ['Uses {good}', 'Improves {need}'],
    'makes': ['Can make {good}'],
    'supplies': ['Uses more of its goods', 'Increases Effectiveness further'],
    'seat': ['One more {job} can work here'],
}
stats = {'Effectiveness': ['Increases Effectiveness'], 'BattleItemUpkeep': ['Battle items use fewer goods'], 'RelicStrength': ['Relics are stronger'], 'Keeping': ['Fewer goods go bad'], 'EscapeGap': ['Escapes happen less often']}
own = {
    'infirmary/seat-patient': ['One more bed for the wounded'],
    'dormitory/room': ['Beds for 4 more mercs'],
    'prison/room': ['Room for 4 more thralls', 'and 4 more captives'],
    'inn/mercs-wanted-sign': ['Choose a skill', 'Recruits are more likely to have it'],
    'inn/races-wanted-notice': ['Choose races and genders', 'Recruits are likely to match'],
    'inn/sketched-notice': ['Recruits are very likely to match', 'the races and genders you choose'],
    'inn/painted-notice': ['Recruits nearly always match', 'the races and genders you choose'],
    'captive-market/captive-order-book': ['Choose a skill', 'Captives are more likely to have it'],
    'captive-market/catch-list': ['Choose races and genders', 'Captives are likely to match'],
    'captive-market/captive-sketches': ['Captives are very likely to match', 'the races and genders you choose'],
    'captive-market/traffickers-map': ['Captives nearly always match', 'the races and genders you choose'],
    'contracts-office/captive-buyers-board': ['One more side quest about captives'],
    'contracts-office/second-notice-board': ['One more side quest about goods or loans'],
    'dormitory/own-comforts': ['Gives each merc a comfort of their own', 'Improves Quarters'],
    'dormitory/fine-own-comforts': ['Gives each merc a finer comfort', 'Improves Quarters further'],
    'dormitory/lavish-own-comforts': ['Gives each merc a lavish comfort', 'Improves Quarters further'],
    'holiday-room/thralls-welcome': ['Thralls can go on vacation too'],
    'market/winter-stall': ['You can buy goods in winter', 'at twice the price'],
    'war-room/region-map': ['Medium quests appear'],
    'war-room/danger-map': ['Hard quests appear'],
    'war-room/nightmare-map': ['Nightmare quests appear'],
    'war-room/scout-reports': ['Choose a reward you want', 'Quests offer it 4 times as often'],
    'war-room/informants-letters': ['Quests offer the reward you want', '6 times as often'],
    'war-room/spymaster-s-desk': ['Quests offer the reward you want', '8 times as often'],
    'war-room/captain-s-orders': ["Choose a reward you don't want", 'Quests seldom offer it'],
    'warehouse/relic-combining-bench': ['Make one relic out of two'],
}
new = {'smoke-bombs': ['blinding-smoke'], 'chilling-elixirs': ['chilling-elixir'], 'climbing-ropes': ['climbing-rope'], 'weapon-coating-jars': ['corrosive-coating', 'soulbane-coating', 'venom-coating'], 'bomb-bins': ['dark-bomb', 'shrapnel-bomb', 'spirit-bomb'],
       'healing-draughts': ['healing-draught'], 'map-shelf': ['map'], 'scroll-rack': ['fire-ward-scroll', 'frost-ward-scroll', 'storm-ward-scroll'], 'acid-weapon-coating': ['melting-coating'], 'blessing-bowl': ['null-ward', 'vigil-charm', 'withering-rite'],
       'padded-jackets': ['padded-jack'], 'smelling-salts': ['smelling-salts'], 'turn-undead-scrolls': ['turn-undead-scroll']}
for k, v in new.items():
    assert all(i in items for i in v), v
    own['arsenal/' + k] = ['New battle item' + 's'*(len(v) > 1) + ':', *('{item:%s}' % i for i in v)]
# Not in upgrades.json, but bought in the same menu. Gold levels and tiers raise what the building gives (stats above).
menu = {'auto': ['Chooses by itself', 'what each tile makes'], 'gold-level': 'as the stat the building raises', 'tier': 'as the stat the building raises, where it has one; then "New upgrades to buy"'}
def words(u):
    k, g = u['key'], u['group']
    if k in own: return own[k]
    if g == 'special': (b,) = u['bonuses']; return stats[b['stat']]
    need = next((c['Serves']['need'] for c in builds[u['building']]['can'] if 'Serves' in c), None)
    return [t.replace('{need}', needs[need]['name'] if need else '{need}').replace('{job}', u.get('job', '')).replace('{good}', '[%s]' % u.get('good')) for t in groups[g]]
if __name__ == '__main__':
    all_ = {u['key']: words(u) for u in ups}; assert set(own) <= set(all_), set(own) - set(all_); assert not [k for k, v in all_.items() if re.search(r'\{(need|job|good)\}|None', ' '.join(v))]
    json.dump({'groups': groups, 'stats': stats, 'menu': menu, 'own': own}, open(H + '/upgrade-words.json', 'w'), indent=1, ensure_ascii=False)
    print(len(all_), 'have words;', len(own), 'of their own; longest line', max((l for v in all_.values() for l in v if '{item' not in l), key=len))
