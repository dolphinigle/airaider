"""Counts the words of the concepts, pose by pose: which verbs and things come back too often. python3 -B motif.py [table-kind regex] [min share %]"""
import collections, re, sys, table as T
STOP = set('a an the his her on in with to of from at into over under up down and for one two off by like own as out it through its between behind across round around against their little tiny small big huge long both hands hand head arms arm fist fists left right free high back low while still then open him them himself herself that'.split())
stem = lambda w: re.sub(r'(ing|es|s|ed)$', '', w) if len(w) > 4 else w
if __name__ == '__main__':
    rx = sys.argv[1] if len(sys.argv) > 1 else ''; lo = float(sys.argv[2]) if len(sys.argv) > 2 else 3; K = T.concepts(); R = {s: x for s, x in K.items() if re.search(rx, s.split('/')[0] + '-' + T.get(s)[0]['kind'])}
    print(len(R), 'people')
    for c in T.C:
        n = collections.Counter(w for x in R.values() for w in {stem(w) for w in re.findall(r"[a-z]+", x[c].lower()) if w not in STOP}); print(f'{c:10}', ', '.join(f'{w} {100 * k / len(R):.0f}' for w, k in n.most_common(26) if 100 * k / len(R) >= lo))
