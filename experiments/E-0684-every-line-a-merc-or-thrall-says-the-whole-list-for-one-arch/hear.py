"""Can the man and the woman be heard, and are the two sets two sets? A cold listener (Opus, low) gets both sets of a moment without labels.
python3 hear.py TAG N SEED [--voices "a;b"] [--group a,b]   N moments picked by code"""
import json, random, re, collections
from concurrent.futures import ThreadPoolExecutor
import lines as L
from write import A, opt, ask, voice
from show import rows
S = """A game has two people of one kind, a man and a woman, who talk alike. For each moment you get what is true then, and the two sets of lines, A and B, in chance order. One set is the man's, the other the woman's.

For each moment say:
- "same": pairs of one line of A and one of B that are the same thought or the same joke in other words, as ["A1","B3"]. Only truly the same idea, not merely the same subject or mood; the moment itself is always shared.
- "man": lines in which you hear that a man speaks: a woman would hardly say just this. "woman": lines in which you hear that a woman speaks. Only where the line really shows it; most lines show nothing.
- "his": which set is the man's, "A" or "B", if you had to bet; "?" if there is nothing to go by.

Answer with JSON lines only, one a moment: {"n": 1, "same": [], "man": [], "woman": [], "his": "?"}"""
if __name__ == '__main__':
    R = rows(A[1]); V = opt('--voices'); V = [v for v in (V.split(';') if V else R) if len(L.genders(v)) == 2 and v in R]; G = opt('--group'); G = G and G.split(','); g = random.Random(int(A[3])); jobs = []; tot = collections.Counter(); show = []
    for v in V:
        by = collections.defaultdict(lambda: collections.defaultdict(list))
        for r in R[v]:
            if not G or r['k'].split('/')[0] in G: by[L.base(r['k'])][L.sex(r['k'])].append(r['t'])
        ks = [k for k in by if len(by[k]) == 2]; g.shuffle(ks); ks = ks[:max(1, int(A[2]) // len(V))]
        jobs += [(v, [(k, dict(by[k]), g.random() < .5) for k in ks[i:i + 12]]) for i in range(0, len(ks), 12)]
    def one(j):
        v, ks = j; u = voice(v, False).split('\n\nTHIS SPEAKER')[0].split('\nTHIS SPEAKER')[0] + '\n'
        for i, (k, d, f) in enumerate(ks, 1): a, b = (d['man'], d['woman']) if f else (d['woman'], d['man']); t = k.split('/')[-1].split(' | ')[0]; u += f"\n{i}. {t if not k.startswith('prestige') else 'A step up'}: {L.text(L.put(k, 'man'), v)}\n" + '\n'.join(f'A{n}. {x}' for n, x in enumerate(a, 1)) + '\n' + '\n'.join(f'B{n}. {x}' for n, x in enumerate(b, 1)) + '\n'
        o, _, _, _ = ask(S, u, 'opus', 'low', True); out = []
        for l in o.splitlines():
            try: x = json.loads(l.strip().rstrip(',')); out.append((v, *ks[x['n'] - 1], x))
            except Exception: pass
        return out
    with ThreadPoolExecutor(int(opt('--lanes', 4))) as ex: res = [x for r in ex.map(one, jobs) for x in r]
    for v, k, d, f, x in res:
        me = lambda s: ('man' if f else 'woman') if s[0] == 'A' else ('woman' if f else 'man'); at = lambda s: d[me(s)][int(s[1:]) - 1]
        tot['moments'] += 1; tot['lines'] += len(d['man']) + len(d['woman']); tot['same'] += len(x['same']); tot['bet ' + ('none' if x['his'] == '?' else 'right' if (x['his'] == 'A') == f else 'wrong')] += 1
        for s, q in [('man', x['man']), ('woman', x['woman'])]:
            for y in q:
                try: tot[f"heard {me(y)} {'rightly' if me(y) == s else 'wrongly'}"] += 1; show.append(f"   {v} | {me(y)}{'' if me(y) == s else ' HEARD AS ' + s} | {at(y)}")
                except Exception: pass
        for p in x['same']:
            try: show.append(f'   SAME {v} | {at(p[0])} / {at(p[1])}')
            except Exception: pass
    print('\n'.join(show)); n = tot['lines']; print(A[1], dict(tot), f"| gender heard rightly {100 * (tot['heard man rightly'] + tot['heard woman rightly']) / n:.1f}% of lines, wrongly {100 * (tot['heard man wrongly'] + tot['heard woman wrongly']) / n:.1f}% | same thought {100 * tot['same'] / (n / 2):.1f}% of a set")
