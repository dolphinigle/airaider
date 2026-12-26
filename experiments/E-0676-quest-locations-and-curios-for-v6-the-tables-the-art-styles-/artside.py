"""E-0676: concept and art concept one under the other, to read a location. artside.py <location ..>"""
import sys, yaml, runpy
for n in sys.argv[1:]:
    d = yaml.safe_load(open(f'final/{n}.yaml')); A = runpy.run_path(f'art/{n}.py'); print(f"\n#### {d['location']} | {d['enemy']}")
    for r in d['rooms']: v = A['R'][r['name']]; v = (v,) if isinstance(v, str) else v; print(f"{r['name']} [{r['cover'][:3]}; {r['ground']}]\n  C {r['concept']}\n  A {v[0]}" + (f"  LIGHT {v[1:]}" if len(v) > 1 else ''))
    for c in d['curios']: b, a, h = A['C'][c['name']][:3]; print(f"{c['name']} [{c['holds'][0]}] h{h}\n  C {c['concept']}\n  B {b}\n  a {c['after']}\n  A {a}")
