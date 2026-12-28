"""Fresh reader of the changed rows: alike (outfit, look) and sense. python3 -B rowread.py -> rows-read.json"""
from rows import *
import work_read as WR
N = done(); D = people(); BIG = [i for i in N if D[i]['how'] != 'only the bell goes']; SM = [i for i in N if i not in BIG]
def a(z):
    n, ids = z; return WR.objs('You check rows of the character table of a medieval-fantasy mercenary-company game that players collect. You know nothing else.', '\n'.join(json.dumps({'id': i, 'job in games': D[i]['new'] if D[i]['how'] == 'a classic RPG job' else '', **{k: N[i].get(k) for k in ('name', 'twist', 'personality', 'face', 'bodyText', 'clothes', 'kit', 'work', 'restraint', 'before', 'keepsake') if N[i].get(k)}}, ensure_ascii=False) for i in ids) + '\n\nName only real faults: two people of this list a player would mix up (nearly the same outfit and gear); somebody with "job in games" whom a player would not recognise at a glance; clothes, gear, body and story that contradict each other; gear nobody could carry or use; a thrall whose restraint makes the gear impossible; a bell, chime or gong; anybody young; something sexual. Odd and funny is welcome. One JSON object on ONE line for each fault: {"id": "...", "field": "clothes, kit, ...", "why": "under 25 words"}. If there is none, reply NONE.', f'rows read {n}')
Z = [BIG[k::4] for k in range(4)] + [SM[k::3] for k in range(3)]
with cf.ThreadPoolExecutor(4) as ex: q = [x for y in ex.map(a, enumerate(Z)) for x in y if x.get('id') in N]
json.dump(q, open(ME + '/rows-read.json', 'w'), indent=0, ensure_ascii=False); [print(x['id'], '|', x['field'], '|', x['why']) for x in q]
