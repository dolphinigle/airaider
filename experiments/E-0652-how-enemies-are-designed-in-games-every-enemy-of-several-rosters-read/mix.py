"""E-0652 step 5: the proposed enemy mix (Claude's draft, for the designer) -> mix.json. python3 -B mix.py
The person and monster share of each type comes from the member lists the designer approved (points 287 to 292; the 1,680 rows of docs/design/enemy-concepts-data.json); the games' shares from count.py; the rest is proposed here."""
import collections, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(HERE + '/../../docs/design/enemy-concepts-data.json')); M = {}
T = [dict(name=t['name'], race=bool(t['faction']), people=round(sum(r['people'] for r in t['rows']) / len(t['rows']) * 48), members=[[m[0], m[1]] for m in t['members']], cols=[c for _, c in t['palette']]) for t in D['types']]   # 48 = 16 roles x 3 ranks; each has 2 versions
M['types'] = sorted(T, key=lambda t: (-t['race'], -t['people'], t['name']))
M['men'] = [['warlord or tyrant', 9], ['cold killer', 9], ['brute who loves to smash', 8], ['berserker', 8], ['black knight, fallen hero', 7], ['bad boy, thug', 7], ['silent enforcer', 7], ['sadist', 6], ['arrogant noble', 6], ['smiling schemer', 5], ['zealot', 5], ['mocking duelist', 5], ['seducer', 4], ['masked stranger', 4], ['mad genius', 4], ['old war veteran', 3], ['spellbound puppet', 3]]
M['women'] = [['femme fatale', 10], ['cruel mistress', 9], ['cold killer', 9], ['warlord or queen', 8], ['wicked witch', 8], ['haughty noble', 7], ['mad laughing one', 7], ['amazon bruiser', 6], ['smiling schemer', 6], ['silent guardian', 5], ['berserker', 5], ['fallen heroine', 5], ['zealot', 4], ['mocking trickster', 4], ['masked stranger', 4], ['spellbound puppet', 3]]
M['monster'] = [['cool', 40, 8], ['scary', 30, 29], ['cute', 12, 6], ['eerie', 10, 18], ['beautiful', 8, 0], ['funny', 0, 21], ['gross', 0, 11], ['plain', 0, 6]]
M['pose'] = [['Looming, threatening, weapon up', 60, 51], ['In the middle of an attack', 25, 12], ['Calm but dangerous: on a throne, crouched, floating', 15, 14], ['Just standing there', 0, 22]]
M['bodymen'] = [['hunk', 35.3], ['bara', 31.1], ['musclegut', 13.3], ['bear', 7.9], ['lean', 4.7], ['mature', 4.2], ['slender', 3.5]]; M['bodywomen'] = [['curvy', 37.3], ['slender', 27.4], ['voluptuous', 23.2], ['athletic', 9.9], ['thick', 2.2]]
def cloth(L, a):   # the mercs' clothing mix with more armour, the rest in proportion
    s = sum(v for k, v in L); return [['armoured', a]] + [[k, round(v * (100 - a) / s, 1)] for k, v in L]
CM = [('revealing', 20.4), ('skimpy', 15.9), ('body-hugging', 13.6), ('plain', 10.5), ('skintight', 9.1), ('military', 5.0), ('uniform', 4.8), ('costume', .9)]; CW = [('revealing', 24.4), ('skintight', 20.6), ('skimpy', 15.1), ('uniform', 15.3), ('body-hugging', 7.0), ('military', 5.5), ('plain', 1.9), ('costume', .2)]
M['clothmen'], M['clothwomen'] = cloth(CM, 35), cloth(CW, 20)
for k in ('men', 'women', 'monster', 'pose', 'bodymen', 'bodywomen', 'clothmen', 'clothwomen'): s = sum(x[1] for x in M[k]); assert abs(s - 100) < .6, (k, s)
n = sum(t['people'] for t in T); M['total'] = dict(types=len(T), all=len(T) * 96, men=n, women=n, monsters=(len(T) * 48 - n) * 2); print(M['total']); json.dump(M, open(HERE + '/mix.json', 'w'), indent=1, ensure_ascii=False)
