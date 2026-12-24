"""Room scale without an opinion: on the grid Haiku measures the ground-floor bookcase nearest the front and one row of its books; code sets them beside a person at the front.  python3 scalecheck.py library-d1 ..."""
import sys, statistics as St, spots as S, point as P; from concurrent.futures import ThreadPoolExecutor
Q = """A room in a side-view game under a thin grid: lines every tenth of the picture's height, numbered 0-10 from the top edge; 5 on the grid is 0.5. Take the bookcase on the ground floor that stands nearest the viewer and measure it: "bottom" = the y where it meets the floor, "top" = the y where that bookcase ends (0 if it runs out of the picture's top; a railing or a gallery floor above it ends it), "row" = the height of ONE row of its books, shelf to shelf, as a fraction of the picture.
Answer with only JSON: {"which":"where it stands","bottom":0.0,"top":0.0,"row":0.0}"""
def f(k):
    G = P.grid(S.room(k)[0]); a = [S.tries(lambda: S.js(P.raw([G], Q))) for _ in range(3)]; b, t, r = (St.median(float(x[n]) for x in a) for n in ('bottom', 'top', 'row')); F = S.full(k)/100
    return f"{k:12} bookcase from {t:.2f} to {b:.2f} = {(b-t)/F:.1f} people tall{' and more' if t < .02 else ''}; a row of books {r:.2f} = {r/F:.0%} of a person | tops {[x['top'] for x in a]} rows {[x['row'] for x in a]}"
with ThreadPoolExecutor(3) as ex:
    for l in ex.map(f, sys.argv[1:]): print(l, flush=True)
