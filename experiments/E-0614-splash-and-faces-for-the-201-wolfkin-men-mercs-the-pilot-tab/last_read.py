"""E-0614: one more Opus low read, two questions at once: (1) the last three rewrites against every pose, (2) faces and places across the table. -> last-read.json"""
import concurrent.futures as cf, json, re
import write as w
L = w.lines(); NEW = ['dual-wield-4', 'smithing-2', 'draconic-2']
def ask(sysm, msg, what):
    def go():
        t = w.P.ask(sysm, msg, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$', t, re.M)]; assert (r or 'NONE' in t) and all(x['id'] in L for x in r), t[:200]; return r
    return w.P.tries(go, what)
END = ' Reply with one JSON object per case, each on ONE line: {"id", "like": [ids], "why": under 12 words}. If there are none, reply NONE.'
Q = {'poses': ('These are splash pictures of wolfkin men in one game table. Three were just rewritten: ' + ', '.join(NEW) + '. Name any of the three that a player would say they have already seen in another line: the same movement or held pose with the same kind of thing in hand.' + END, '\n'.join(f"{i} | {x['pose']} | {x['place']}" for i, x in L.items())),
     'faces': ('Each line is one wolfkin man in a game table: his personality, then his four faces (neutral, happy, angry, shocked). Name the men whose whole set of four reads the same as another man\'s set, or is so general that it could be anyone\'s. One shared face is fine: two stoic men may both have a calm stare. Keep the better one of each pair and name the other.' + END, '\n'.join(f"{i} | {w.R[i]['personality']} | {'; '.join(x['faces'])}" for i, x in L.items())),
     'places': ('Each line is the place of one splash picture in a game table of 201 wolfkin men. Name groups of more than three pictures set in what would look like the same place at the same hour; keep three and name the rest, the ones whose person needs that place least.' + END, '\n'.join(f"{i} | {L[i]['plan']} | {x['place']}" for i, x in L.items()))}
with cf.ThreadPoolExecutor(3) as e: A = dict(zip(Q, e.map(lambda k: ask(*Q[k], k), Q)))
json.dump(A, open('last-read.json', 'w'), indent=1, ensure_ascii=False)
for k, r in A.items():
    print(k, len(r))
    for a in r: print('  ', a['id'], '~', a['like'], '|', a['why'], '|', L[a['id']]['faces'] if k == 'faces' else L[a['id']]['place'])
