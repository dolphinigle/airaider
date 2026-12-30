"""Everything in raw/actor/bulk that the code finds wrong: python3 flag.py [-v] -> raw/actor/flags.json {key: [why]}; key = archetype|kind|background|which"""
import glob, json, re, sys
from collections import Counter, defaultdict
from readactor import load
from actor import H
def flags(V):
    F = defaultdict(list); E = Counter(v[1] for v in V.values()); seen = Counter(); S = Counter(); O = Counter(); one = Counter()
    for key, (s, t, j) in V.items():
        a, k, b, i = key.split('|'); x = s + ' ' + t; w = len(x.split()); she = k[1] == 'w'
        if re.match(r'\w+ (was|used to be) an? [^.,]* who ', s): F[key].append('built as "She was a cook who did this and that"')
        if re.search(r'\b(child|children|boys?|girls?|kids?|orphans?|childhood|teenage\w*|schoolboys?|schoolgirls?|youngsters?)\b', x, re.I): F[key].append('has somebody who is not grown up in it, or speaks of childhood')
        if re.search(r'\b(wife|wives|husband|lover|brother|sister|son|daughter)\b', x, re.I) and not re.search(r'(lay|other|older|younger|the) (brother|sister)', x): F[key].append('?family')
        if re.search(r'\b(brothels?|whores?|prostitut\w*|rap(e|ed|ist)|suicide|hanged (him|her)self|tortur\w*)\b', x, re.I): F[key].append('?grim or adult')
        if re.search(r'\d', x): F[key].append('has a number in figures')
        if not 20 <= w <= 42: F[key].append(f'{w} words long, should be 24 to 36')
        if re.search(r'\b' + re.escape(a) + r'\b', x, re.I): F[key].append('?names the archetype')
        mine, other = (r'\b(she|her|hers|herself)\b', r'\b(he|his|him|himself)\b') if she else (r'\b(he|his|him|himself)\b', r'\b(she|her|hers|herself)\b')
        if re.search(other, s, re.I) and not re.search(mine, s + ' ' + t, re.I): F[key].append('written for the other gender')
        if not re.search(mine, s, re.I): F[key].append('the first part does not say ' + ('she or her' if she else 'he or him'))
        if re.search(r'\b(this company|your company|the player|the captain here|this fort|this work)\b', x, re.I): F[key].append('speaks of the company they are in now')
        seen[t] += 1
        if seen[t] > 2: F[key].append('its last sentence is used by others word for word')
        if k[0] == 'c' and re.search(r'\b(sold (him|her|them|its|the (staff|crew|household|contract))|(was|were) (all )?sold|sold with|sold off)\b', t):
            S[a, k] += 1
            if S[a, k] > 10: F[key].append('too many of this person\'s captive stories end with being sold: give another way to be caught')
        one[s] += 1
        if one[s] > 1: F[key].append('the same as another one')
    return F
def allof(run='bulk'):
    """all stories, with remend.py's rounds laid over them"""
    V = {f'{a}|{k}|{L[i - 1][0]}|{L[i - 1][1]}': (*G[i], L[i - 1][2]) for a, k, L, G in load(run) for i in G}
    for f in sorted(glob.glob(H + '/raw/actor/mend/*/*.txt')):
        for key, (s, u) in json.load(open(f)).items(): V[key] = (s, u, V[key][2])
    return V
if __name__ == '__main__':
    V = allof(); F = flags(V); json.dump(F, open(H + '/raw/actor/flags.json', 'w'), indent=0); print(len(V), 'stories', len(F), 'flagged'); print(Counter(re.sub(r'^\d+ words', 'N words', w) for x in F.values() for w in x).most_common())
    print('missing', 47880 - len(V), '| last sentences used 3 times or more', sum(n > 2 for n in Counter(v[1] for v in V.values()).values()))
    if '-v' in sys.argv:
        for key, x in F.items():
            if any(q[0] == '?' or 'grown' in q or 'speaks' in q or 'does not say' in q for q in x): print(key, x, '|', ' || '.join(V[key][:2]))
