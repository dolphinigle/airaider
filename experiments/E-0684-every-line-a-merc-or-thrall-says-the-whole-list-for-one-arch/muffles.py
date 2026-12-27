"""The two gagged thralls: never a word, one small set each, the same for man and woman, picked by the mood of the moment (hand-written by Claude, to be judged). python3 muffles.py -> final/thrall-gagged-*.json, in final.py's shape"""
import json, re, collections, lines as L
from write import slug
SET = {'thrall: Gagged defiant': dict(
    glad=["Mm! Mm-mm! Mmph!", "Hmph. ...Mm.", "Mmm-HMM!", "Mmph! Hm-hm-hmm!", "Mm. Mm-mm. Hmph."],
    low=["Mmmph! Mm-mm-MMPH!", "Hmmmph...", "Mm-MM! Mm-MM!", "Nnnnh. Mmph!", "Mmmmph?! Mmph!"],
    hurt=["Nnngh! Mmmph!", "Mmf! Nnn! MMPH!", "Nnnh... mmph!", "Mmmmgh!", "Hnngh! Mm-mm!"],
    loud=["MMMMPH!", "Mm-MMMPH! Mmmph!", "Mmmrrrgh!", "MMPH! MMPH! MMPH!", "Hhhmmmmmph!"],
    plain=["Mmph! Mm-mm-mmph!", "Mm-mm. Mm-MM.", "Hmph!", "Mmph mm-mmph! Mm!", "Mmmmph? Mmph. Mmph!"]), 'thrall: Gagged obedient': dict(
    glad=["Mm-hm! Mm-hm!", "Mmmh!", "Mm! Mm-mm-hm!", "Hm-hmm...", "Mmm. Mm-hm!"],
    low=["Mmh...", "Mm. ...Mm.", "Mmmn...", "Mm-mm. Mmh...", "Hmm... mm."],
    hurt=["Mmn... mm...", "Nnh! ...Mm-hm.", "Mmf...", "Nnn... mmh.", "Mm! Mmn..."],
    loud=["Mm! Mmmm!", "Mm-hm! Mmh!", "Mmmm-hm!", "Mmh! Mm! Mm!", "Mm-mm! Mm-hm!"],
    plain=["Mm-hm.", "Mm? Mm-hm.", "Mmh. Mmh.", "Mm-hmm...", "Mm. Mm-hm."])}
R = [('hurt', r"hurt|nearly died|down$|^Barely|huge blow|very close|blow|week in bed"), ('loud', r"shout|attacked|^We ran|several at once|hit them all|perfect hit|felled"),
     ('low', r"fail|beat us|No pay|Part of|worse|Nothing for|ran out|running low|left us|sent somebody away|sold|enemy$|drifted|trouble|broke up|cage|stolen|badly|less|weak|afraid|bad mood|quarrel|Bad news|war|cost us|captive|thrall$|worries|Winter"),
     ('glad', r"^Tier|Won|good|better|friend|peace|love|together again|family|Healed|Given|well|pay|found|worked|worth|helped|healed|shielded|new|rare|Spring|Summer|gift|free|wedding|calm|came|joined|box|relic|Quickly|Nobody was hurt|over$|kind|bed")]
FIX = {'Nobody was hurt': 'glad', 'A week of lessons': 'plain', 'We ran out of something': 'low', 'We use less this week': 'plain', 'A lesson went faster': 'glad', 'Captives obey better': 'plain', 'Something new for their discipline': 'low', "I'm new here": 'low', 'A faction likes us more': 'glad', 'I went up a level': 'glad', 'Too little food': 'low', 'A captive may escape': 'plain', "An enemy's perfect hit": 'hurt', "The week's news": 'plain', 'A long event is over': 'plain'}
def mood(g, m): return FIX[m.split(' | ')[0]] if m.split(' | ')[0] in FIX else 'loud' if g == 'boss' else 'plain' if g in ('foes', 'lands', 'curio') else next((a for a, r in R if re.search(r, m.split(' | ')[0], re.I)), 'plain')
if __name__ == '__main__':
    for v, S in SET.items():
        assert not any(re.search(r'[^MNHFGRPmnhfgrp\-.,!? ]', t) for x in S.values() for t in x), v
        d = dict(voice=v, lines=collections.defaultdict(dict), own=collections.defaultdict(lambda: collections.defaultdict(dict)), placeholder=[]); c = collections.Counter()
        for k in L.keys(v):
            g = k.split('/')[0]; p = k.split('/', 3 if g == 'own' else 2); a = mood(g, p[-1]); c[a] += 1
            if g == 'own': d['own'][p[1]][p[2]][p[3]] = S[a]
            else: d['lines'][L.base(k)][L.sex(k)] = S[a]
        d['placeholder'] = [k for k in d['lines'] if k.startswith('curio/')]; (L.H / 'final').mkdir(exist_ok=True); (L.H / 'final' / f'{slug(v)}.json').write_text(json.dumps(d, ensure_ascii=False, indent=0)); print(v, dict(c))
