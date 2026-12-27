"""tab.py <id> <name> <picture> <line>: puts or renews a kingdom's tab, in the order they were painted, before the style tabs; then packs the page."""
import json, sys, subprocess
i, n, pic, say = sys.argv[1:]; T = [t for t in json.load(open('mock/tabs.json')) if t['id'] not in (i, i + '-1')]
k = next(j for j, t in enumerate(T) if t['id'] == 'map-3'); T.insert(k, dict(id=i, name=n, img=f'raw/pics/{pic}.png', say=say)); json.dump(T, open('mock/tabs.json', 'w'), indent=1, ensure_ascii=False)
subprocess.run(['python3', '-W', 'ignore', 'mock/pack.py'], check=True)
