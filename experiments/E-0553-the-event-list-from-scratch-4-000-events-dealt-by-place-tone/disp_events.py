"""Every event tied to one thrall disposition: python3 disp_events.py willing enduring .. (all their stories)"""
import json, re, sys, art_lean as A
def of(d): return [e for e in A.everything() if any(isinstance(x, dict) and x.get('t') == 'disposition' and str(x.get('is')).lower() == d for x in (e.get('when') or [])) or re.search(r'\b' + d + r'\b', json.dumps([e.get('row'), e.get('needs'), e.get('thing')]), re.I)]
if __name__ == '__main__':
    for d in sys.argv[1:]:
        print('#####', d)
        for e in of(d):
            print(f"= {e['id']} {e.get('side')} | {str(e.get('row'))[:34]} | {e.get('needs')} | {e.get('thing')}")
            for c in (e.get('cards') or [e]): print(f"v{c.get('v')}", c['title'] + ':', c['text'])
