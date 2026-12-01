"""E-0429 OpenAI spend log (cost.json) with the hard budget: $1.00, stop before $1.95 (budget raised to $2, 2026-12-02)."""
import json, os, time
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, 'cost.json'); STOP = 1.95
def log(): return json.load(open(F)) if os.path.exists(F) else []
def total(): return sum(e['cost'] for e in log())
def guard(expected, what):
    t = total()
    if t + expected > STOP: raise SystemExit(f'BUDGET: {what} would take ${t:.4f} + ${expected:.4f} past ${STOP}')
def add(**e):
    L = log(); L.append({'at': time.strftime('%Y-%m-%dT%H:%M:%S'), **e}); json.dump(L, open(F, 'w'), indent=1)
    return e['cost']
def key():
    for line in open(os.path.join(HERE, '../../.env')):
        if line.startswith('OPENAI_API_KEY='): return line.split('=', 1)[1].strip().strip('"')
