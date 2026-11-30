# E-0421 step 5: the numbers per group, from results.json (round 2) and raw/results-r1.json (round 1), and the luna price projection.
#   python3 experiments/E-0421-merged-ai-calls/summary.py
import json, statistics as st, os
here = os.path.dirname(os.path.abspath(__file__))
r2 = json.load(open(os.path.join(here, 'results.json')))
r1 = json.load(open(os.path.join(here, 'raw/results-r1.json')))

# the claude CLI adds its own environment block to every call: the intercept of Haiku's reported input over our estimate
xs = [(x['estIn'], x['haikuIn']) for x in r2 if x['haikuIn'] and x['haikuIn'] < 6000]
mx, my = st.mean(a for a, _ in xs), st.mean(b for _, b in xs)
slope = sum((a - mx) * (b - my) for a, b in xs) / sum((a - mx) ** 2 for a, _ in xs)
over = my - slope * mx
print(f'Haiku input = {slope:.2f} x estimate + {over:.0f} (the CLI block per call), n={len(xs)}')

# today's gpt-6-luna calls (saves/ai-calls.jsonl, provider luna, since 2026-11-19): mean tokens in / out per call, USD at P.ai.price
LUNA = {'run': (450, 188), 'run-after': (646, 284), 'report': (368, 285), 'moment': (252, 102), 'quest': (415, 293), 'recruit': (941, 598), 'abilities': (332, 168)}
PRICE = (0.1, 0.5)
usd = lambda i, o: (i * PRICE[0] + o * PRICE[1]) / 1e6
# calls per week today (the log and the captured games): the run's before call 1.3 times (a changed plan asks it again: the log has
# 116 before calls to 89 after calls on luna since 2026-11-19, 75 to 55 on codex-luna) + one after call, three quest cards, one
# report, one moment; a recruit (and its fight call) about once in six weeks. The merged run call is asked once, at departure.
WEEK = {'run': {'run': 1.3, 'run-after': 1}, 'end': {'report': 1, 'moment': 1}, 'start': {'quest': 3}, 'recruit': {'recruit': 1, 'abilities': 1}}
PER_WEEK = {'run': 1, 'end': 1, 'start': 1, 'recruit': 1 / 6}

def group(rows, g):
    sep = [x for x in rows if x['group'] == g and x['mode'] == 'separate']
    mer = [x for x in rows if x['group'] == g and x['mode'] == 'merged']
    return sep, mer

out = {}
for g in ['run', 'end', 'start', 'recruit']:
    sep, mer = group(r2, g)
    _, mer1 = group(r1, g)
    s = lambda xs, k: sum(x[k] for x in xs)
    hin = lambda xs: sum(x['haikuIn'] - over for x in xs)
    rin, rout, rh = s(mer, 'estIn') / s(sep, 'estIn'), s(mer, 'estOut') / s(sep, 'estOut'), s(mer, 'haikuOut') / s(sep, 'haikuOut')
    bundles = sorted({x['bundle'] for x in sep})
    lat_sep = st.mean(max(x['ms'] for x in sep if x['bundle'] == b) for b in bundles) / 1000
    lat_mer = st.mean(x['ms'] for x in mer) / 1000
    bad = lambda xs: sum(len(a['rejected']) for x in xs for a in x['arts'])
    today_in = sum(LUNA[k][0] * n for k, n in WEEK[g].items()); today_out = sum(LUNA[k][1] * n for k, n in WEEK[g].items())
    today = usd(today_in, today_out)
    # the merged call's tokens: the one-call-per-artifact tokens (re-asks left out) scaled by the measured ratios
    base_in = sum(LUNA[k][0] for k in WEEK[g]) if g == 'run' else today_in; base_out = sum(LUNA[k][1] for k in WEEK[g]) if g == 'run' else today_out
    merged_lo = usd(base_in * rin, base_out * min(1, rh)); merged_hi = usd(base_in * rin, base_out * max(1, rh))
    merged_mid = usd(base_in * rin, base_out * rh)
    out[g] = dict(calls_sep=len(sep) // len(bundles), est_in=(s(sep, 'estIn'), s(mer, 'estIn')), est_out=(s(sep, 'estOut'), s(mer, 'estOut')),
                  haiku_in_no_cli=(round(hin(sep)), round(hin(mer))), haiku_out=(s(sep, 'haikuOut'), s(mer, 'haikuOut')),
                  ratio_in=round(rin, 2), ratio_answer=round(rout, 2), ratio_haiku_out=round(rh, 2),
                  latency_s=(round(lat_sep, 1), round(lat_mer, 1)), rejected_r1=(bad(group(r1, g)[0]), bad(mer1)), rejected_r2=(bad(sep), bad(mer)),
                  usd_week_today=round(today * PER_WEEK[g] * 1e6), usd_week_merged=round(merged_mid * PER_WEEK[g] * 1e6),
                  usd_week_merged_range=(round(min(merged_lo, merged_mid) * PER_WEEK[g] * 1e6), round(max(merged_hi, merged_mid) * PER_WEEK[g] * 1e6)))
    print(g, json.dumps(out[g]))
tot_t = sum(v['usd_week_today'] for v in out.values()); tot_m = sum(v['usd_week_merged'] for v in out.values())
print(f'all groups: today {tot_t} micro-USD a week, merged {tot_m} (x{tot_m / tot_t:.2f}); a 100-week game: ${tot_t * 100 / 1e6:.3f} vs ${tot_m * 100 / 1e6:.3f}')
json.dump(out, open(os.path.join(here, 'summary.json'), 'w'), indent=1)
