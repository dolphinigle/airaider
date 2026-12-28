"""The fixed words before a minor event's title, "FLOWER GARDEN BUILT: Roses for Potato Peels" (D-1103 points 3439, 3468: in capitals): every minor row of one.jsonl gets "head".
{A} {B} are the units' names, which the game puts in capitals here too; {Difficulty} {Skill} what the game knows. The AI never rewrites it. put_in() is called last by finalize.py; python3 heads.py = one of each"""
import json, re
P = 'table/final/one.jsonl'; cap = lambda s: ' '.join(w if w in ('of', 'and', 'the') else w[:1].upper() + w[1:] for w in s.split())
TIE = {'trouble': 'in Trouble', 'drifting apart': 'Drift Apart', 'making peace': 'Make Peace', 'engaged': 'Engaged', 'the wedding': 'Married', 'breaking up': 'Break Up', 'good friends': 'Now Good Friends', 'best friends': 'Now Best Friends', 'sworn enemies': 'Now Sworn Enemies', 'falling in love': 'in Love', 'friends': 'Now Friends', 'rivals': 'Now Rivals', 'divorced': 'Divorced', 'back together': 'Back Together', 'lost family found': 'Are Family', 'family in chains': 'Are Family'}
tie = lambda e: '{A} and {B} ' + TIE[e['thing']]; pick = lambda **d: lambda e: d[e['thing'].replace(' ', '_')]; F = lambda s: lambda e: s.replace('@', e['thing'])
H = {
 'A building reaches tier 2, 3 or 4': lambda e: e['to'] + ' Built', 'A new building stands': F('@ Built'), 'We make something for the first time': lambda e: 'Our First ' + cap(e['thing']),
 'The two that happen most': tie, 'The other ties': tie, 'The rare ones': tie,
 'A merc joins, by what they were before': '{A} Joins', 'A merc joins, by people': '{A} Joins', 'Somebody rare joins (4★ or 5★)': '{A} Joins', 'A captive agrees to join us as a merc': 'Captive {A} Joins',
 'A captive becomes a thrall, by disposition': '{A} Is Now a Thrall', 'We send a merc away': '{A} Sent Away', 'A merc walks out': '{A} Walked Out', 'How an escape ended': pick(got_away_for_good='{A} Escaped', brought_back='{A} Caught Again'), 'A rare captive is taken (4★ or 5★)': '{A} Captured',
 'Somebody comes home hurt': '{A} Injured', 'A wound has healed': '{A} Healed', 'The first injury': 'First Injury', "A merc's skill reaches 4★": "{A}'s {Skill} Reaches 4★",
 'The first win at each difficulty': pick(easy='First Quest Won', medium='First Medium Quest Won', hard='First Hard Quest Won', nightmare='First Nightmare Quest Won'), 'The first lost quest': 'First Quest Lost', 'A hard or nightmare quest is lost': '{Difficulty} Quest Lost', 'Another nightmare quest is won': 'Nightmare Quest Won',
 'The first time we beat each enemy': lambda e: 'First Win Against ' + cap(e['thing']), 'The squad brings home something rare (4★ and 5★ only)': pick(a_relic='Rare Relic Found', an_item='Rare Item Found', a_lootbox='Rare Chest Found', news_of_a_recruit='Rare Recruit Found'),
 'The raiders attack this week': 'Raid This Week', 'We beat the raiders': 'Raid Beaten',
 'A merc or a thrall comes home from a loan, by the skill they were asked for': '{A} Back from a Side Quest', 'We deliver the goods somebody needed, by who made them': 'Side Quest Goods Delivered', 'A captive is handed over to a buyer': '{A} Handed Over', 'The first 5★ captive sold through a captive request': 'First 5★ Captive Sold',
 'An epithet is earned again': '{A} Earns a Nickname', 'A gift, again': F('Gift from the @'), 'Favour falls under 10: no more work from them': F('No More Work from the @'), 'Favour is back over 10: they give us work again': F('Work Again from the @'), 'Favour falls under −10 again: they may raid us': F('The @ May Raid Us'), 'Favour is back over −10: the debt is settled': F('Debt Settled with the @'),
 'Our fame slips, but our name still holds (grace left)': 'Our Fame Is Slipping', 'Our fame drops a step (no grace left)': 'Our Fame Has Dropped',
 'Winter arrives, spring arrives': lambda e: cap(e['thing']) + ' Begins', 'Summer and autumn begin': lambda e: cap(e['thing']) + ' Begins', 'The new year': 'New Year', 'A week without food or drink': lambda e: 'No ' + cap(e['thing']) + ' This Week'}
UP = lambda s: re.sub(r'\{\w+\}|[^{}]+', lambda m: m[0] if m[0][0] == '{' else m[0].upper(), s)
def head(e): h = H[e['row']]; return UP(h if isinstance(h, str) else h(e))
def put_in():
    L = [json.loads(l) for l in open(P)]; n = 0; seen = set()
    for e in L:
        if e['slot'] != 'minor': continue
        e['head'] = head(e); n += 1; t = e['cards'][0]; assert all('{' + u + '}' not in e['head'] or all('{' + u + '}' in c['text'] for c in e['cards']) for u in 'AB'), e
        if __name__ == '__main__' and (e['row'], e['thing'] if len(seen) and e['row'] in ('The other ties', 'The rare ones', 'How an escape ended') else '') not in seen: seen.add((e['row'], e['thing'] if e['row'] in ('The other ties', 'The rare ones', 'How an escape ended') else '')); print(f"{e['head']}: {t['title']} | {t['text'][:150] if e['row'] == 'The rare ones' else ''}")
    open(P, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print('heads:', n, 'of the minor news; the longest', max((e['head'] for e in L if 'head' in e), key=len))
if __name__ == '__main__': put_in()
