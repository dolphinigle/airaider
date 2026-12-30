"""Counts over a run of actor.py: python3 check.py RUN. Missing lines, length, formula, words to look at, reasons for being caught, lines told twice"""
import re, sys
from collections import Counter
from readactor import load
V = [(a, k, *L[i - 1], *G[i]) for a, k, L, G in load(sys.argv[1]) for i in G]; T = sum(len(L) for a, k, L, G in load(sys.argv[1]))
w = [len((v[5] + ' ' + v[6]).split()) for v in V]; print(len(V), 'of', T, '| words', min(w), round(sum(w) / len(w), 1), max(w), '| over 42:', sum(x > 42 for x in w), '| was a .. who:', sum(bool(re.match(r'\w+ (was|used to be) an? [^.,]* who ', v[5])) for v in V))
P = r'\b(child|children|boys?|girls?|kids?|orphans?|childhood|teenage\w*|wife|husband|lover|brothel|raped?|suicide|tortur\w*)\b'; X = [v for v in V if re.search(P, v[5] + ' ' + v[6], re.I)]; print('to look at', len(X), Counter(m.lower() for v in X for m in re.findall(P, v[5] + ' ' + v[6], re.I)).most_common(12))
cap = [v for v in V if v[1][0] == 'c']; print('captives', len(cap), {q: f"{sum(bool(re.search(q, v[6])) for v in cap) / max(1, len(cap)):.0%}" for q in ('arrest', 'raid', 'debt|loan|owed|pay', 'slave', 'captured|taken', 'sold', 'border')})
print('archetypes with one reason in over 12 of a turn:', [(a, k, q, n) for a, k in {v[:2] for v in V} for q in ('arrest', 'raid', 'slave', 'sold') if (n := sum(q in v[6] for v in V if v[:2] == (a, k))) > 12][:20])
C = Counter(v[5] for v in V); print('same line twice', sum(n > 1 for n in C.values()), '| endings', Counter(v[6] for v in V).most_common(4))
