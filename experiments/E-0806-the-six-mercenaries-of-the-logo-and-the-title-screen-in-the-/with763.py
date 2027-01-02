"""E-0763's scripts for the sheets, on ours: RUN=1 python3 -B with763.py sheetlook|second|panel|after|redraw ARGS ..   (their own docstrings say what each does; `after seen` writes E-0744 raw/bulk/cast-seen/8060.json)
label.py, sway.py and portions.sh of E-0763 take names, so they run from there as they are."""
import sys, os; import join as Jn; os.environ['RUN'] = '1'; c, A = sys.argv[1], sys.argv[2:]; os.makedirs(Jn.H + '/raw/look', exist_ok=True); open(Jn.H + '/raw/look/second.txt', 'a').close()
sys.argv = ['x']; Jn.run('sprites', 'sprites.py', ("== 325", "== %d" % len(Jn.NOW)), ("E-0763.json", f"E-0806{Jn.T}.json"), ("/rows/*-*.json", f"/rows{Jn.T}/*-*.json"), ("if __name__ == '__main__':\n", "if 0:\n"))
if c in ('panel', 'childs'): Jn.run('second', 'second.py'); Jn.run('childs', 'childs.py')
sys.argv = [c + '.py', *A]; s = open(f'{Jn.W}/{c}.py').read().replace('7630', '8061' if Jn.ONE else '8060').replace('E-0763.json', f'E-0806{Jn.T}.json'); sys.modules['__main__'].__dict__.update(__file__=f'{Jn.H}/{c}.py'); exec(compile(s, f'{Jn.W}/{c}.py', 'exec'), sys.modules['__main__'].__dict__)
