# E-0516 full run, the limit monitor (after E-0450's limit-monitor.py, cut down: a placeholder backfill, no art holds to protect).
# The ChatGPT plan has a hidden image cap (E-0439); a refused draw logs ImageGen's HTTP 429 `usage_limit_reached` with `resets_at` (epoch)
# and/or `resets_in_seconds`. Usage: limit-monitor.py LOG...  -> prints the epoch to resume at (the reset + 60 s) and exits 0 when a log
# shows the cap; exits 1 when none does. A cap with no readable reset prints now + 1 h (a probe then).
import os, re, sys, time

def resume_at(path):
    try: text = open(path, errors='replace').read()
    except OSError: return None
    if not re.search(r'usage_limit_reached|usage limit', text, re.I): return None
    seen = os.path.getmtime(path)
    clean = re.sub(r'\\+(?=")', '', text)
    best = 0
    for m in re.finditer(r'usage_limit_reached|usage limit', clean, re.I):
        near = clean[max(0, m.start() - 600): m.end() + 600]
        a = re.search(r'"?resets_at"?\s*[:=]\s*(\d{10})', near)
        s = re.search(r'"?resets_in_seconds"?\s*[:=]\s*(\d+)', near)
        if a and seen < int(a.group(1)) <= seen + 7 * 86400: best = max(best, int(a.group(1)))
        if s and 0 < int(s.group(1)) <= 7 * 86400: best = max(best, int(seen) + int(s.group(1)))
    return (best or int(time.time()) + 3600) + 60

hits = [r for r in (resume_at(p) for p in sys.argv[1:]) if r]
if hits:
    print(max(hits)); sys.exit(0)
sys.exit(1)
