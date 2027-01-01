#!/usr/bin/env python3
"""E-0787: are the persons' measured sizes clearly better than today's? Only those whose size changes. Two drafts side by side, four looks, the order turned round each time; and the measured size against itself 1.35 times as large or as small, to see whether the look can tell.
people.py [trial15|trial60|N by chance]"""
import json, random, sys
from concurrent.futures import ThreadPoolExecutor
import bulk as B, size as S
OUT = B.HERE / 'raw/people.jsonl'
HAVE = {one['q']: one for one in map(json.loads, OUT.read_text().splitlines())} if OUT.exists() else {}


def look(one, pair, turn):
    key = f'{pair[0]}-{pair[1]}/{turn}/{one["id"]}'
    if key not in HAVE:
        order = pair if turn % 2 else pair[::-1]
        got = S.call(S.beside(one, [cm for cm in order]), f'Two drafts, 1 and 2, of the same scene of a game: on the left of each the same grown man, and beside him {S.what(one)}\nOnly the size of the right picture differs. The person in it, if an ordinary one, is as big a person as the man: body, head, hands and legs, were they to stand up side by side; whoever sits, kneels or lies is then lower than he is. What is around them has the size that fits such a person. In which draft is that better so? Answer with JSON only: {{"why": "under twelve words", "draft": 1 or 2}}')
        HAVE[key] = {'q': key, 'chose': order[int(got['said']['draft']) - 1], 'why': got['said']['why'], 'usd': got['usd']}
        with B.LOCK, OUT.open('a') as f: f.write(json.dumps(HAVE[key]) + '\n')
    return HAVE[key]['chose']


if __name__ == '__main__':
    how, every = B.read(B.HERE / 'raw/how.json'), B.rows()
    people = B.TRIAL(every) if sys.argv[1] == 'trial15' else B.FRESH(every) if sys.argv[1] == 'trial60' else [one for one in every if one['is'] == 'person' and one['id'] in how]
    people = [B.with_wide(one) for one in people if one['id'] in how]
    if sys.argv[1].isdigit(): people = random.Random(5).sample([one for one in people if S.apart([how[one['id']]['height'], 178]) > 1.1], int(sys.argv[1]))
    jobs = []
    for one in people:
        its = how[one['id']]['height']
        if S.apart([its, 178]) > 1.1: jobs += [(one, (178, its), turn) for turn in (1, 2, 3, 4)]
        jobs += [(one, (its, round(its * wrong)), turn) for wrong in (1.35, 1 / 1.35) for turn in (1, 2)]
    def safe(job):
        try: return look(*job)
        except Exception as wrong: print(repr(wrong)[:200])
    with ThreadPoolExecutor(4) as pool: said = list(pool.map(safe, jobs))
    total = {'measured against now': [0, 0], 'measured against wrong': [0, 0]}
    for one in people:
        its = how[one['id']]['height']; mine = [(pair, got) for (who, pair, _), got in zip(jobs, said) if who is one and got]
        now, wrong = [got == its for pair, got in mine if pair[0] == 178 and pair[1] == its and its != 178], [got == its for pair, got in mine if pair[0] == its]
        for name, which in (('measured against now', now), ('measured against wrong', wrong)): total[name][0] += sum(which); total[name][1] += len(which)
        poses = [B.ANSWERS[f'B{turn}/{one["id"]}']['said'] for turn in (1, 2, 3) if f'B{turn}/{one["id"]}' in B.ANSWERS]
        print(f'{one["id"]:13} {its:4}', '' if how[one['id']]['sure'] else 'unsure', f'for measured {sum(now)} of {len(now)}, against wrong {sum(wrong)} of {len(wrong)}', '/'.join(f'{said["pose"]} {said["times"]}' for said in poses), '|', one['concept'][:120])
    print(total)
    for name in ('monster or tiny', 'lying', 'low', 'around', 'plain'):
        group = [one for one in people if B.group(B.ANSWERS[f'B1/{one["id"]}']['said']) == name]
        votes = [[got == how[who['id']]['height'] for (who, pair, _), got in zip(jobs, said) if who is one and got and pair[0] == 178 and how[one['id']]['height'] != 178 and pair[1] == how[one['id']]['height']] for one in group]
        votes = [one for one in votes if one]
        print(f'{name:16} {len(group)} persons, {len(votes)} change; looks for measured {sum(map(sum, votes))} of {sum(map(len, votes))}; persons with more than half {sum(sum(one) > len(one) / 2 for one in votes)}, with less {sum(sum(one) < len(one) / 2 for one in votes)}')
