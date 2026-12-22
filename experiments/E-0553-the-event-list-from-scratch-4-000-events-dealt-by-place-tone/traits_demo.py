# Demo (the designer, 2026-12-22: "1-3 events per personality right, then events for conflicting personalities, then a bunch of events for two persoanliteis etc. demo them first"). -> table/traits/demo.jsonl
import json, os, concurrent.futures as cf
os.environ.update(TABLE_RUN='traits', TABLE_PLAN='slice', TABLE_FREE='1', TABLE_CALLS='6')
import table; from llm import lines; from mix import MIX
ONE = 'one personality: the event comes from this one trait of {A}, alone or with whoever is around'
CLASH = 'two of the company with opposite personalities, {A} and {B}: what happens because they are opposites'
TWO = 'two of the company with these two different personalities, {A} and {B} (they are not opposites): what only these two together would get up to'
B = [('one', ONE, ['Brave', 'Wrathful', 'Humble', 'Reckless']), ('one', ONE, ['Quiet', 'Cruel', 'Fickle', 'Zealous']), ('one', ONE, ['Lustful', 'Deceitful', 'Greedy', 'Diligent']),
     ('clash', CLASH, ['Brave + Craven', 'Kind + Cruel', 'Chaste + Lustful']), ('clash', CLASH, ['Honest + Deceitful', 'Zealous + Cynical', 'Calm + Wrathful']),
     ('two', TWO, ['Cruel + Lazy', 'Lustful + Proud', 'Reckless + Greedy']), ('two', TWO, ['Quiet + Kind', 'Wrathful + Brave', 'Deceitful + Gregarious'])]
def one(n):
    g, what, T = B[n]
    q = (f'Category: {what}.\n\nWrite {len(T)} events, one for each of these, slots 1 to {len(T)}: ' + '; '.join(f'{i}. {t}' for i, t in enumerate(T, 1)) + '. The star is what the idea deserves, 1★ to 3★; most are 1★.\n'
         + 'Atmosphere words to choose from once the event is written:\n' + '\n'.join(f'- {k}: {v[1]}' for k, v in MIX.items()) + '\n\nOne JSON line each, and nothing else.')
    out = lines(table.gated(table.brief(), q, effort='medium')[0])
    for e in out: e['group'] = g; e['traits'] = T[e['slot'] - 1]; e['id'] = f'{g}-{e["traits"].replace(" + ", "-").lower()}'; e['cat'] = 'trait'
    return out
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(7) as x: E = [e for r in x.map(one, range(len(B))) for e in r]
    open('table/traits/demo.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); K = table.known(); print(len(E), 'events')
    for e in E:
        print(f'\n## {e["traits"]} | {e["star"]} {e["side"]} {e.get("atmosphere")} | {e["general"]} | {[x["what"] for x in e["effects"]]} {table.faults(e, K) or ""}')
        for v in e['variations']: print('  -', v['title'] + ':', v['text'])
