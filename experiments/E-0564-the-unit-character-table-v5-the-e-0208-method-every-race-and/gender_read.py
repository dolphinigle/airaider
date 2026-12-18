"""E-0564: the repeat read over one gender's nine tables (D-1103 pt 1769), after all are finished. Opus low reads, twice: every job across the races, then every archetype across the jobs.
  python3 gender_read.py man|woman [LANES]  -> tables/gender-GEN.json (every repeat found) and tables/<table>/gender-notes.json {id: {"what", "note"}}, the look to change of each pair
  python3 gender_read.py man|woman count    -> code's counts only: one job's archetype in more than 3 races, the same job's colours under 30 apart
The fixes are unit_table.py redo (a person) and mend (an outfit), table by table. Drawn and kept looks are never the one to change."""
import glob, json, os, sys, concurrent.futures as cf
from collections import defaultdict
GEN, arg = sys.argv[1], sys.argv[2:]
sys.argv = ['unit_table.py', '', f'elf-{GEN}']; import unit_table as U
H = U.HERE + '/tables'; R = []
for rc in U.B.RACES:
    for f in sorted(glob.glob(f'{H}/{rc}-{GEN}/rows/*.json')):
        for x in json.load(open(f)): R.append(x | {'race': rc, 'key': f'{rc}/{x["id"]}'})
BY = {x['key']: x for x in R}; keep = {f'{t.split("-")[0]}/{k}-1' for t, k in U.KEEP if t.endswith('-' + GEN)}
for f in glob.glob(f'{H}/*-{GEN}/*/prompts*/*.txt') + glob.glob(f'{H}/*-{GEN}/*/prompts/*.txt'): keep.add(f.split('/tables/')[1].split('-')[0] + '/' + os.path.basename(f)[:-4])
def line(x): return f'{x["key"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["body"]} | {x["face"][:150]} | {x["clothingFamily"] or "rags"}: {x["clothes"][:170]} | {x["variant"]}'
def chunks(field, size=230):
    g = defaultdict(list); [g[x[field]].append(x) for x in R]; out, cur = [], []
    for k in g:
        if cur and len(cur) + len(g[k]) > size: out.append(cur); cur = []
        cur = cur + g[k]
    return out + [cur]
SYS = ('You look for repeats in the character tables of a fantasy mercenary game: nine races of one gender, every look a collectible character. A player meets all of them side by side.\n'
       '- "person": a player who met both would say "that is the same one again, in another race": the same archetype in the same role with the same idea, build and manner (two weary executioners who count the dead, two smiling ghost lawyers). The same archetype in another role, or the same trade with another personality, is no repeat. Plain sentences may sound alike.\n'
       '- "outfit": both draw as the same main garment in the same cut with the same silhouette, however coloured, in the same kind of job.\nReport only what a player would notice at once, never a shared theme; popular archetypes and garments come often on purpose. When in doubt, leave it out.')
def read(a):
    n, what, b = a; msg = f'Sorted by {what}; compare inside each {what} first.\n' + '\n'.join(line(x) for x in b) + '\n\nReply with one JSON object per repeat, each on ONE line: {"change": the key of the weaker one, "like": the key it repeats, "what": "person" or "outfit", "why": up to 20 words}. Then one last line: END'
    def go():
        txt, tok = U.ask(SYS, msg, effort='low'); assert 'END' in txt[-200:], 'no END'; return [x for x in U.P_lines(txt) if x.get('change') in BY and x.get('like') in BY and x['change'] != x['like']]
    r = U.tries(go, f'{GEN} {what} {n}'); print(f'  {len(b)} looks, {len(r)} repeats', flush=True); return r
def count():
    g = defaultdict(lambda: defaultdict(set)); [g[x['group']][x['archetypeFamily']].add(x['race']) for x in R if x['kind'] == 'merc']
    over = [(k, f, sorted(r)) for k, d in g.items() for f, r in d.items() if len(r) > 3]; print(len(over), 'archetypes of one job in more than 3 races', *over, sep='\n  ')
    j = defaultdict(list); [j[x['group']].append(x) for x in R if x['kind'] == 'merc']
    near = [(round(U.dist(a['palette'], b['palette'])), a['key'], b['key']) for v in j.values() for i, a in enumerate(v) for b in v[:i] if a['race'] != b['race'] and U.dist(a['palette'], b['palette']) < 30]; print(len(near), 'schemes of one job under 30 apart', *sorted(near)[:40], sep='\n  ')
if __name__ == '__main__':
    print(len(R), 'looks,', len({x['race'] for x in R}), 'races,', len(keep), 'kept'); count()
    if arg[:1] != ['count']:
        W = [(n, 'job', b) for n, b in enumerate(chunks('group'))] + [(n, 'archetype', b) for n, b in enumerate(chunks('archetypeFamily'))]; print(len(W), 'reads', flush=True)
        with cf.ThreadPoolExecutor(int(arg[0]) if arg else 4) as ex: F = [x for r in ex.map(read, W) for x in r]
        N = defaultdict(dict); seen = set()
        for x in F:
            if x['change'] in keep: x['change'], x['like'] = x['like'], x['change']
            if x['change'] in keep or frozenset((x['change'], x['like'])) in seen: continue
            seen.add(frozenset((x['change'], x['like']))); rc, i = x['change'].split('/'); o = BY[x['like']]; n = N[rc].setdefault(i, {'what': x['what'], 'note': ''})
            if x['what'] == 'person': n['what'] = 'person'
            n['note'] = (n['note'] + '; ' if n['note'] else '') + f'{x["what"]} of the {o["race"]} {o["name"]} ({o["twist"]} {o["clothes"][:110]}): {x["why"]}'
        json.dump(F, open(f'{H}/gender-{GEN}.json', 'w'), indent=1, ensure_ascii=False)
        for rc, d in N.items(): json.dump(d, open(f'{H}/{rc}-{GEN}/gender-notes.json', 'w'), indent=1, ensure_ascii=False); print(rc, sum(v['what'] == 'person' for v in d.values()), 'persons', sum(v['what'] == 'outfit' for v in d.values()), 'outfits')
