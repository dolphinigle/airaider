# Relationships pairing math (D-1103 point 441). Run: python3 tools/relationships-pairing-math.py
# Part 1: the chemistry distribution from the trait roll plus the pair spark. Part 2: a pair that meets only through the random pairings (expected values).
import random, collections
random.seed(2)
def merc():
    n = random.choices([1,2,3],[25,50,25])[0]
    return {p: random.choice((1,-1)) for p in random.sample(range(12), n)}, random.randrange(28), random.randrange(9)
def chem(a, b):
    c = sum(3 if a[0][p] == b[0][p] else -3 for p in a[0] if p in b[0])
    c += (a[1] == b[1]) + (a[2] == b[2])
    c += random.randint(1,6) + random.randint(1,6) - 7          # the pair's spark, -5..+5
    return max(-10, min(10, c))
N = 200000; xs = [chem(merc(), merc()) for _ in range(N)]; d = collections.Counter(xs)
print(" ".join(f"{c:+d}:{100*d[c]/N:.1f}" for c in sorted(d)))
print("P(>=+6) %.1f%%  P(>=+8) %.2f%%  P(<=-6) %.1f%%" % (100*sum(x>=6 for x in xs)/N, 100*sum(x>=8 for x in xs)/N, 100*sum(x<=-6 for x in xs)/N))
print("mean weight 2^(|c|/2): %.2f" % (sum(2**(abs(x)/2) for x in xs)/N))
best = collections.Counter(); 
for _ in range(20000):
    a = merc(); best[max(chem(a, merc()) for _ in range(9))] += 1
print("best of 9:", " ".join(f"{k:+d}:{100*v/20000:.0f}" for k, v in sorted(best.items())))

Q = {0: 1.0, 1: .75, 2: .5, 3: .25}; OTHERS, SIZE, FADE = 25.0, 6, 24
def run(chem, ties0, weeks=104):
    p = min(.95, max(.05, .60+.03*chem)); net = SIZE*(2*p-1); gains = []; hit = None
    for t in range(weeks):
        O = max(-100, min(100, sum(g*(1-a/FADE) for a, g in enumerate(reversed(gains[-FADE:])))))
        tied = abs(O) >= 20
        if tied and hit is None: hit = t
        ties = ties0 + (1 if tied else 0); q = Q.get(ties, .1)
        w = 2**(abs(chem)/2)*(1+abs(O)/20)*(.25 if (not tied and ties0 >= 3) else 1)
        share = w/(w+OTHERS); r = 1-(1-q*share)**2; gains.append(net*r)
    return O, hit
print("chem | both lonely (0 other ties): settles, tie at week | both at 3 ties already")
for c in [10, 8, 6, 5, 4, 3, 0, -4, -6, -8, -10]:
    a, b = run(c, 0), run(c, 3)
    print(f"{c:+4d} | {a[0]:+6.1f}  week {a[1]} | {b[0]:+6.1f}  week {b[1]}")
