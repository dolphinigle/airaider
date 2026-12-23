"""Puts table/rewrite/*.jsonl into table/final/ (finalize.py calls it last, so a new run keeps them). python3 rewrite_apply.py"""
import glob, json
def main():
    N = {r['id']: r for f in sorted(glob.glob('table/rewrite/*.jsonl')) for r in map(json.loads, open(f))}; done = 0
    for f in ('four', 'one'):
        p = f'table/final/{f}.jsonl'; L = [json.loads(l) for l in open(p)]
        for e in L:
            for k, c in enumerate(e['cards'], 1):
                r = N.get(f"{e['id']}-{k}")
                if not r: continue
                assert c['text'] in (r['was']['text'], r['text']), (r['id'], c['text']); c.update(title=r['title'], text=r['text'], sprites=r['sprites']); done += 1
        open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
    assert done == len(N), (done, len(N)); print(done, 'stories rewritten (nobody we care for dies)')
if __name__ == '__main__': main()
