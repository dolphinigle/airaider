"""Search the archive's list of library sounds: python3 hunt.py 'word word' ... (all words of a query must be in the file name; | = or)"""
import sys, re, pathlib
T = pathlib.Path(__file__).resolve().parents[2] / 'tools/art-archive'; sys.path.insert(0, str(T)); import cold
F = [(f[0], f[2]) for f in cold.load('art-store-sources')['files'] if f[0].startswith('sound/') and '__MACOSX' not in f[0] and f[0].lower().endswith(('.wav', '.ogg', '.flac', '.mp3'))]
if len(sys.argv) < 2: print(len(F))
for q in sys.argv[1:]:
    m = [f for f in F if all(any(re.search(r'(?<![a-z])' + o, f[0].split('/')[-1].lower()) for o in w.split('|')) for w in q.lower().split())]
    print(f'## {q}: {len(m)}'); step = max(1, len(m) // 9); [print('  ', f[0].split('/')[-1][:95], f[1] // 1000, 'KB') for f in m[::step][:9]]
