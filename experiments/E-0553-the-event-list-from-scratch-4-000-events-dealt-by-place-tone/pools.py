# E-0553, D-1103 point 3975: how many events each reward needs so that one playthrough hardly repeats one -> table/conditions/need.json
# The company, the chances and "a playthrough = 330 random events" (events.md, "How many events") are a model, Claude's estimates; the triggers are the list's own.
import json, collections, sys, numpy as np
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()): import reward_table as T
R, WANT, key = T.R, T.WANT, T.key; rng = np.random.default_rng(7); N, PLAYS, EPOCHS = 330, 24, 6
vals = collections.defaultdict(set)
for e in R:
    for w in e['when']:
        if w.get('u'): vals[w['t']].add(w.get('is'))
V = {k: sorted(map(str, v)) for k, v in vals.items()}
def company(ep):
    U = []
    for kind, n in (('merc', [10, 16, 22, 26, 30, 30][ep]), ('thrall', [2, 6, 9, 11, 12, 12][ep])):
        for _ in range(n):
            d = dict(kind=kind, personality=set(rng.choice(V['personality'], rng.integers(1, 4), replace=False)), past={rng.choice(V['past'])}, people={rng.choice(V['people'])}, body=set(rng.choice(V['body'], min(3, len(V['body'])), replace=False)),
                     temper={rng.choice(V['temper'])} if rng.random() < .2 else set(), disposition={rng.choice(V['disposition'])} if kind == 'thrall' else set(), life=set(np.array(V['life'])[rng.random(len(V['life'])) < .12]))
            U.append(d)
    return U
# captives and thralls count as there: a reward about them is not rolled without them
STAY = dict(land=1/14, region=1/9, building=.7, favour=.2, switch=.5, have_people=.95, have_thralls=1, captives_in_training=1, many_thralls=.7, famous=.6, use=.7, job=.5)  # true or not for years
WEEK = dict(quest_at=1/360, quest_against=1/27, weather=.12, season=.25, relation=.05, day=.08, gold=.2, stock=.2, need=.2, bond=.7)  # thrown each week
def stays(e, U, coin):
    need = collections.defaultdict(list)
    for w in e['when']:
        if w.get('u') and w['t'] != 'job': need[w['u']].append((w['t'], str(w.get('is'))))
        elif w['t'] == 'job': need[w.get('u', 'A')].append(('kind', 'merc'))
        if w['t'] in STAY and coin.setdefault((w['t'], str(w.get('is')), str(w.get('f')), str(w.get('b')), str(w.get('need'))), rng.random()) > STAY[w['t']]: return False
    ok = lambda u, c: all((u['kind'] == v if t == 'kind' else v in u[t] if t in u else True) for t, v in c)
    L = [[i for i, u in enumerate(U) if ok(u, c)] for c in need.values()]
    return all(L) and (len(L) < 2 or len(set(L[0]) | set(L[1])) > 1)
def week(e):
    p = 1.
    for w in e['when']:
        if w['t'] == 'quest': p *= {'won': .75, 'lost': .15}.get(w.get('is'), .95)
        else: p *= WEEK.get(w['t'], 1)
    return p
Q = np.array([week(e) for e in R]); F = np.zeros((PLAYS, EPOCHS, len(R)), bool)
for p in range(PLAYS):
    coin = {}
    for ep in range(EPOCHS):
        U = company(ep); F[p, ep] = [stays(e, U, coin) for e in R]
SH = {1: 50/96, 2: 25/96, 3: 12/96, 4: 6/96, 5: 3/96}; SD = dict(good=.6, bad=.4)
def miss(ix, n, reps=4):  # share of the picks that repeat an event or find none
    bad = tot = 0
    for p in range(PLAYS):
        for _ in range(reps):
            seen = set(); k = rng.poisson(n); tot += k
            for ep in np.sort(rng.integers(0, EPOCHS, k)):
                fit = ix[F[p, ep, ix] & (rng.random(len(ix)) < Q[ix])]; new = [i for i in fit if i not in seen]
                if new: seen.add(new[rng.integers(len(new))])
                else: bad += 1
    return bad / max(tot, 1)
CELL = collections.defaultdict(list)
for i, e in enumerate(R):
    K = {key(d) for d in e['does']}
    if ('quest_harder', '') in K: K.discard(('quest_pay', 'up'))
    for k in K:
        n = (T.GOOD if e['side'] == 'good' else T.BAD).get(k)
        if n: CELL[e['side'], n, e['star']].append(i)
plain = {s: np.array([i for i, e in enumerate(R) if e['star'] == s and not any(w['t'] == 'quest_at' for w in e['when'])]) for s in range(1, 6)}
def need(mix, n):  # the fewest events of this mix with at most 5% repeats
    for m in list(range(1, 40)) + list(range(40, 120, 5)) + list(range(120, 900, 20)):
        if m < n * .9: continue
        if np.mean([miss(rng.choice(mix, m, replace=len(mix) < m), n, 1) for _ in range(6)]) <= .05: return m
    return 999
if __name__ == '__main__':
    out = {}; tot = collections.Counter()
    print('fits in a given week, share of the list by star:', {s: round(float((F[:, :, [i for i, e in enumerate(R) if e['star'] == s]] * Q[[i for i, e in enumerate(R) if e['star'] == s]]).mean()), 2) for s in range(1, 6)}, 'without the place events', {s: round(float((F[:, :, plain[s]] * Q[plain[s]]).mean()), 2) for s in plain})
    for side in WANT:
        for name, w in WANT[side].items():
            row = []
            for s in range(1, 6):
                have = np.array(CELL[side, name, s], int); n = N * SH[s] * SD[side] * w[s-1] / 100
                if not w[s-1]: row.append([len(have), 0, 0, 0.]); continue
                now = miss(have, n) if len(have) else 1.; add = 0
                if now > .05:  # add ordinary events until it is enough
                    for add in range(1, 200):
                        if np.mean([miss(np.concatenate([have, rng.choice(plain[s], add)]), n, 2) for _ in range(4)]) <= .05: break
                    should = len(have) + add
                else: should = min(len(have), need(have, n))
                row.append([len(have), int(should), int(add), round(n, 1)]); tot[side, s] += add
            out[f'{side}|{name}'] = row; print(f'{side:4} {name:28}', row, flush=True)
    json.dump(out, open('table/conditions/need.json', 'w'), indent=0); print('to add', dict(tot), sum(tot.values()))
