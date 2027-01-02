"""The accepted people into the cast (D-1103 points 4534, 4583; who waits stands in HELD), as E-0784's join.py did, with E-0763's own scripts (join.py, bg.py, sprites.py), which read the people from here instead.
  python3 -B join.py install | pictures | webp     rows and splash lines into E-0564 and E-0620 and ADDED; the splashes into the final folder; WebP and the cut-out faces
  python3 -B join.py bg                            backgrounds.json, and into E-0710 backgrounds/map.json
  RUN=1 python3 -B join.py sprites concept|read|fix|art|final|install|sheets [N] [REGEX] [ROUND]     the poses and sounds (sprites.sh has the order), then the sheets' prompts and inputs"""
import sys, os, glob, json; H = os.path.dirname(os.path.abspath(__file__)); W = glob.glob(H + '/../E-0763-*')[0]; J = lambda f: json.load(open(f)); sys.path[:0] = [W]
ONE = os.environ.get('WHO', ''); LATE = ['orc-man/athletics-6']; NOW = [ONE] if ONE else [i for i in J(H + '/pilot/rows.json') if i not in LATE]; T = '-' + ONE.split('/')[0] if ONE else ''   # WHO=orc-man/athletics-6: him alone, who was accepted later, with files of his own (rows-orc-man, E-0806-orc-man.json)
def people(): R, S = J(H + '/pilot/rows.json'), J(H + '/pilot/splash.json'); assert set(R) == set(S); return tuple({i: d[i] for i in NOW} for d in (R, S))
def run(name, f, *swap, **early):
    s = open(f'{W}/{f}').read()
    for a, b in swap: assert s.count(a) >= 1, (f, a); s = s.replace(a, b)
    m = type(sys)(name); m.__file__ = f'{H}/{f}'; sys.modules[name] = m; exec(compile(s, f'{W}/{f}', 'exec'), m.__dict__); return m
def joined(): m = run('join', 'join.py', ("sys.path.insert(0, H)", "sys.path.insert(0, H); sys.path.insert(1, %r)" % W), ("else 763", "else 806"), ("if __name__ == '__main__':", "if 0:")); m.people = people; m.BULGE = []; return m
if __name__ == '__main__':
    c = sys.argv[1]
    if c in ('install', 'pictures', 'webp'): m = joined(); sys.argv = ['x']; getattr(m, c)()
    if c == 'bg': joined(); sys.argv = ['x']; run('bg', 'bg.py', ('/backgrounds.json', f'/backgrounds{T}.json'), ('for k in range(4)', 'for k in range(min(4, len(I)))'))
    if c == 'sprites':
        os.makedirs(H + '/sprites', exist_ok=True); os.makedirs(H + '/rows' + T, exist_ok=True); R, _ = people()
        for t in {i.split('/')[0] for i in R}: json.dump({i.split('/')[1]: R[i] for i in R if i.startswith(t + '/')}, open(f'{H}/rows{T}/{t}.json', 'w'), indent=1, ensure_ascii=False)
        sys.argv = ['sprites.py', *sys.argv[2:]]; A = list(sys.argv); os.chdir(H)
        m = run('sprites', 'sprites.py', ("== 325", "== %d" % len(NOW)), ("E-0763.json", f"E-0806{T}.json"), ("/rows/*-*.json", f"/rows{T}/*-*.json"), ("/raw/sheets.txt", f"/raw/sheets{T}.txt"), ("from broken_out import put", "sys.path.insert(0, %r); from broken_out import put" % W), ("if __name__ == '__main__':\n", "if 0:\n"))
        sense = m.M.sense; m.M.sense = lambda t, k, n: sense(t, k, n) if list(m.M.new(t)[0])[k::n] else []   # one new person in a table: the second half is nobody, and an empty question fails
        N = int(A[2]) if len(A) > 2 else 6; rx = A[3] if len(A) > 3 else ''; rd = A[4] if len(A) > 4 else '1'
        {'concept': lambda: m.write('concept', N), 'art': lambda: m.write('art', N), 'read': lambda: m.M.read(N, rx, rd), 'fix': lambda: m.M.fix(N, rx, rd), 'final': m.final, 'install': m.install, 'sheets': m.sheets}[A[1]]()
