"""E-0208 recolor helper. python3 colortool.py <man|woman> conflicts | suggest <table> <key> [n]
conflicts: offending pairs (same table < 35, across races < 30) for that gender, worst first.
suggest: palette colors that, put in place of each slot of the row's scheme, clear every rule."""
import json, os, sys, math, itertools
HERE = os.path.dirname(os.path.abspath(__file__))
PALETTE = {  # name: hex; jewel tones, pastels, deep and light, cool and warm
 'ruby':'#9b111e','garnet':'#6e0f1f','crimson':'#b3202a','scarlet':'#d0312d','cherry red':'#c41e3a','coral':'#f07a63','salmon pink':'#f2a08a','rose':'#d9607a','blush pink':'#f3c1c6','dusty rose':'#b97a80','hot pink':'#e0408a','magenta':'#c2185b','fuchsia':'#d03fbf','raspberry':'#a8235a','wine':'#5e1a2c','burgundy':'#6d1a36','oxblood':'#4a0f12',
 'tangerine':'#f28c28','burnt orange':'#c4561c','amber':'#e09b1a','apricot':'#f6b98a','peach':'#f7cfb0','terracotta':'#b5543a','copper':'#b8733a','rust':'#8f3b1b',
 'mustard':'#c9a227','saffron':'#f4b400','lemon':'#f2e04a','butter yellow':'#f3e3a0','honey':'#d99b30','gold':'#c9a23a','pale gold':'#e6d28a','brass':'#b5913f','ochre':'#b07a1e',
 'chartreuse':'#9fc131','lime':'#7fbf3f','mint':'#a8e0c0','sage':'#9caf88','pistachio':'#b8d39a','olive':'#6b6b2a','moss':'#5d6b2e','forest green':'#244a2a','emerald':'#11845b','jade':'#3a9e7a','bottle green':'#0d4a32','hunter green':'#355e3b',
 'teal':'#1a7a7a','deep teal':'#0e4f55','turquoise':'#30c0b8','aqua':'#7fd8d0','seafoam':'#9fd8bf','verdigris':'#4a9a8a','petrol':'#1d4e5e',
 'sky blue':'#7ab8e8','powder blue':'#b8d4ec','ice blue':'#d6ecf6','cornflower':'#6488d8','azure':'#2a7fd4','cobalt':'#1f45a8','sapphire':'#1b3f8b','royal blue':'#2850c8','navy':'#1b2747','midnight blue':'#121a38','steel blue':'#4a6a8c','slate blue':'#5a5aa0','denim blue':'#3b5f8a',
 'periwinkle':'#a0a8e8','lavender':'#c3b1e1','lilac':'#c8a2c8','wisteria':'#a98ad0','violet':'#7a3fb0','amethyst':'#8a4fbf','purple':'#5e2a8a','royal purple':'#4b1f7a','plum':'#5a2048','aubergine':'#3a1a3a','mauve':'#9c6b8e','orchid':'#c060b0',
 'ivory':'#f2ead6','cream':'#efe4c4','pearl':'#e8e4dc','snow white':'#f6f6f4','bone':'#e0d6bc','silver':'#b8c0c8','ash grey':'#8a8a86','slate grey':'#5a6470','charcoal':'#2e2f33','jet black':'#141416','iron grey':'#4a4e52','pewter':'#7d8288',
 'tan':'#c8a878','camel':'#b08a5a','chestnut':'#7a3e1e','chocolate':'#4a2a18','mahogany':'#5a1e14','sand':'#d8c49a','khaki':'#a8a070','taupe':'#8a7a6a','umber':'#5a3e24',
 'bronze':'#8c6a2e','rose gold':'#d0907a','steel':'#7e8a96','blackened steel':'#2a2d31',
}
rgb = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)]
dist = lambda a, b: math.dist(rgb(a), rgb(b))
P = list(itertools.permutations(range(3)))
def sd(s, t): return min(sum(dist(s[i][1], t[p[i]][1]) for i in range(3)) / 3 for p in P)
def load(g):
    D = os.path.join(HERE, 'table')
    return {f[:-5]: json.load(open(os.path.join(D, f))) for f in sorted(os.listdir(D)) if f.endswith('-' + g + '.json')}
def th(a, b): return 35 if a == b else 30
def conflicts(T):
    rs = [(t, r) for t in T for r in T[t]]; out = []
    for i in range(len(rs)):
        for j in range(i + 1, len(rs)):
            v = sd(rs[i][1]['colors'], rs[j][1]['colors'])
            if v < th(rs[i][0], rs[j][0]): out.append((v, rs[i][0] + '/' + rs[i][1]['key'], rs[j][0] + '/' + rs[j][1]['key']))
    return sorted(out)
def margin(T, t, key, colors):
    m = 99
    for t2, rows in T.items():
        for r in rows:
            if t2 == t and r['key'] == key: continue
            m = min(m, sd(colors, r['colors']) - th(t, t2))
    return m
if __name__ == '__main__':
    g, cmd = sys.argv[1], sys.argv[2]; T = load(g)
    if cmd == 'conflicts':
        c = conflicts(T); print(len(c))
        for v, a, b in c: print(f'{v:5.1f} {a} ~ {b}')
    elif cmd == 'suggest':
        t, key = sys.argv[3], sys.argv[4]; row = next(r for r in T[t] if r['key'] == key)
        print(row['colors'], 'margin now', round(margin(T, t, key, row['colors']), 1))
        for slot in range(3):
            ok = []
            for n, h in PALETTE.items():
                c = [list(x) for x in row['colors']]; c[slot] = [n, h]
                m = margin(T, t, key, c)
                if m >= 0: ok.append((round(m), n))
            print('slot', slot, sorted(ok, reverse=True)[:int(sys.argv[5]) if len(sys.argv) > 5 else 40])
