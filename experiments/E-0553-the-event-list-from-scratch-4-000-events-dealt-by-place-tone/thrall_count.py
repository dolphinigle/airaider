"""How many events can come to a company without thralls: python3 thrall_count.py"""
import collections, re
import art_lean as A
E = A.everything(); PEN = {'torture chamber', 'pillory hall', 'watchtower', 'thrall mess', 'discipline yard', 'captive yard', 'training pit', 'colosseum'}; CAP = {'captive market', "broker's hall", 'prison'}
def need(e):  # '' = no thralls and no captives needed
    r = set()
    for w in e.get('when') or []:
        t = w['t']; b = str(w.get('b') if t == 'switch' else w.get('is')).lower()
        if t in ('disposition', 'many_thralls', 'have_thralls') or (t == 'kind' and w['is'] == 'thrall') or (t in ('use', 'need') and (w.get('who') == 'thralls' or w.get('need') == 'discipline')): r.add('thrall')
        if t in ('job', 'building', 'switch', 'opens') and b in PEN: r.add('building')
        if (t == 'kind' and w['is'] == 'captive') or t == 'captives_in_training' or (t in ('job', 'building', 'switch', 'opens') and b in CAP): r.add('captive')
    row, th = e.get('row') or '', str(e.get('thing') or '').lower()
    if row.startswith('A captive becomes a thrall'): r.add('thrall')
    elif row in ('A captive agrees to join us as a merc', 'A captive is handed over to a buyer', 'How an escape ended'): r.add('captive')
    if row in ('A building grows a step', 'A new building stands'): r |= {'building'} if th in PEN else {'captive'} if th in CAP else set()
    return next((x for x in ('thrall', 'building', 'captive') if x in r), '')
if __name__ == '__main__':
    st = lambda e: len(e.get('cards') or [1]); G = collections.defaultdict(list); [G[need(e)].append(e) for e in E]
    print(len(E), sum(map(st, E))); [print(k or 'neither', len(v), sum(map(st, v))) for k, v in G.items()]
    W = re.compile(r'\bthralls?\b', re.I); C = re.compile(r'\bcaptives?\b', re.I); free = G['']
    def hit(e, R): c = e.get('cards') or [e]; return sum(bool(R.search(x['title'] + x['text'])) for x in c), len(c), bool(R.search(' '.join(str(e.get(k) or '') for k in ('row', 'thing', 'needs', 'general', 'effect'))))
    H = [(e, *hit(e, W)) for e in free]; al = [x for x in H if x[1] == x[2] or x[3]]; some = [x for x in H if 0 < x[1] < x[2] and not x[3]]
    print('neither, but every story or the general line names thralls', len(al), '| some stories', len(some), sum(x[1] for x in some))
    for e, n, m, g in al[:45]: print('  ', e['id'], n, m, g, '|', e.get('row'), '|', e.get('needs'), '|', e.get('general'), '|', e.get('effect'), '|', (e.get('cards') or [e])[0]['text'][:130])
    print('by star/side etc:', collections.Counter(e.get('cat') or 'Our fame grows' for e in free).most_common())
