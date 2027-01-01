#!/usr/bin/env python3
"""E-0787: would a curio look silly at today's size? The designer: not the real size counts but whether it looks fine; large is the default. Which question tells the four they judged apart (fit), and does it hold on others (try)?
silly.py fit [WAYS] | fit-report"""
import json, sys, time
from concurrent.futures import ThreadPoolExecutor
import bulk as B, size as S
OUT = B.HERE / 'raw/silly.jsonl'
HAVE = {one['q']: one for one in map(json.loads, OUT.read_text().splitlines())} if OUT.exists() else {}
FOUR = {'q163-c5-11-1': 'fine', 'q109-c2-7-1': 'fine', 'q001-c1-4-1': 'silly', 'q177-c8-11-1': 'fine'}  # Blue star salt, Table with box leg, Treasure chest, Feather bed on cart
BIG = 'A scene of a cartoon-like game. On the left one of the heroes, on the right {what}\nIn this game props are drawn large on purpose, much larger than in life, so that the player sees them well. '
WAYS = {
    'a': BIG + 'Does this one still look fine, or is it so large that it looks silly? Answer with JSON only: {{"why": "under ten words", "answer": "fine or silly"}}',
    'b': BIG + 'So a large size alone is no fault. How silly does the size look beside the hero, from 0 (fine, nobody would notice) to 10 (absurd, every player would laugh)? Answer with JSON only: {{"why": "under ten words", "silly": number}}',
    'c': BIG + 'A strange, magical or unknown thing may be any size. An everyday thing that everybody has in mind at one size looks wrong sooner. Would a player take this one for a giant\'s thing, made for somebody three times as large as the hero? Answer with JSON only: {{"why": "under ten words", "answer": "yes or no"}}',
    'd': BIG + 'You are the art director and have little time: you only send back what looks really bad. Do you let this size pass, or send it back as far too large? Answer with JSON only: {{"why": "under ten words", "answer": "pass or back"}}',
    'e': 'A scene of a cartoon-like game. On the left one of the heroes, on the right {what}\nHow wrong does its size look beside the hero, from 0 (not at all) to 10 (absurd)? Answer with JSON only: {{"why": "under ten words", "silly": number}}',
    'f': 'Two drafts, 1 and 2, of a scene of a cartoon-like game: a hero, and beside the hero {what}\nOnly the size of the thing differs. Players like a thing large, so that they see it well, as long as it does not look silly. Which draft would you keep? Answer with JSON only: {{"why": "under ten words", "answer": 1 or 2}}',
    'h': 'Six drafts, A to F, of the same scene of a cartoon-like game: a hero, and beside the hero {what}\nOnly the size of the thing differs, from large to small. Players like a thing large, so that they see it well. Which is the LARGEST draft in which it does not yet look silly beside the hero? Answer with JSON only: {{"why": "under ten words", "answer": "a letter"}}',
}
FIVE = [1, .87, .75, .62, .5]  # of today's size: never below half (the designer)
STEPS = [1, .88, .77, .67, .58, .5]
LADDER = ('Five drafts, A to E, of the same scene of a cartoon-like game: a hero, and beside the hero {what}\nOnly the size of the thing differs. ', ' Answer with JSON only: {{"why": "under ten words", "answer": "a letter"}}')
WAYS |= {
    'k': LADDER[0] + 'Things in this game are drawn larger than in life on purpose, and the larger the better, until it really looks bad. Which is the LARGEST draft that still looks fine?' + LADDER[1],
    'm': LADDER[0] + 'Things in this game are drawn larger than in life on purpose. Go from the largest draft to the smallest and stop at the first that looks fine beside the hero; only one that looks really bad is passed over. A natural or strange thing may be of any size; an everyday thing that everybody knows looks bad sooner. Which draft do you stop at?' + LADDER[1],
    'n': LADDER[0] + 'Which draft would a good game artist choose, who likes things large and easy to see but not clumsy?' + LADDER[1],
}


WAYS['o'] = WAYS['m']  # the same with steps from one and a half times today's size: does it choose a size, or a place in the row?
WAYS['j'] = 'A scene of a game: on the left a grown man, on the right, on the same ground, {what}\n' + S.LOOKS['J'].format(grades=', '.join(S.GRADES)).replace('{', '{{').replace('}', '}}')  # one size alone, one of five grades
HOW = B.read(B.HERE / 'raw/how.json')
OLD = B.read(B.HERE / 'heights.json')


def gentle(one, power=.4):
    now = S.now(one); return now * ((HOW.get(one['id']) or OLD[one['id']])['real'] / now) ** power


def look(one, way, turn, cm=None):
    cm = cm or S.now(one); key = f'{way}{turn}@{round(cm)}/{one["id"]}'
    if key not in HAVE:
        if way == 'f': order = [cm, gentle(one)][::1 if turn % 2 else -1]; picture = S.beside(one, order)
        elif way == 'o': picture = S.ladder(one, [cm * 1.5 * step for step in FIVE[::1 if turn % 2 else -1]])
        elif way in 'kmn': picture = S.ladder(one, [cm * step for step in FIVE[::1 if turn % 2 else -1]])
        elif way == 'h': picture = S.ladder(one, [cm * step for step in STEPS])
        else: picture = S.stage(one, cm, 1.8)
        try: got = S.call(picture, WAYS[way].format(what=S.what(one)))
        except Exception as wrong: return print(repr(wrong)[:150])
        if not got['said']: return None
        if way == 'f': got['said']['answer'] = ['now', 'smaller'][::1 if turn % 2 else -1][int(got['said']['answer']) - 1]
        if way == 'h': got['said']['answer'] = STEPS['ABCDEF'.index(got['said']['answer'].strip()[0])]
        if way == 'o': got['said']['answer'] = round(1.5 * FIVE[::1 if turn % 2 else -1]['ABCDE'.index(got['said']['answer'].strip()[0])], 2)
        if way in 'kmn': got['said']['answer'] = FIVE[::1 if turn % 2 else -1]['ABCDE'.index(got['said']['answer'].strip()[0])]
        HAVE[key] = {'q': key, 'said': got['said'], 'usd': got['usd'], 'seconds': got['seconds']}
        with B.LOCK, OUT.open('a') as f: f.write(json.dumps(HAVE[key]) + '\n')
    said = HAVE[key]['said']
    return said.get('silly', said.get('answer', said.get('size')))


if __name__ == '__main__':
    every = {one['id']: one for one in B.rows()}
    if sys.argv[1] == 'fit':
        end = time.time() + 32; jobs = [(B.with_wide(every[id]), way, turn) for turn in range(1, 1 + int(sys.argv[3]) if len(sys.argv) > 3 else 5) for way in (sys.argv[2] if len(sys.argv) > 2 else WAYS) for id in FOUR]
        with ThreadPoolExecutor(8) as pool: list(pool.map(lambda job: look(*job) if time.time() < end else None, jobs))
    if sys.argv[1] == 'steps':
        end = time.time() + 32; jobs = [(B.with_wide(every[id]), 'j', turn, S.now(every[id]) * step) for turn in range(1, 1 + int(sys.argv[2])) for id in FOUR for step in FIVE]
        with ThreadPoolExecutor(8) as pool: list(pool.map(lambda job: look(*job) if time.time() < end else None, jobs))
        for id, wants in FOUR.items():
            for step in FIVE: print(every[id]['name'], '| designer:', wants, '|', step, [S.GRADES.index(one['said']['size']) for q, one in HAVE.items() if q[0] == 'j' and q.endswith(f'@{round(S.now(every[id]) * step)}/{id}')])
        sys.exit()
    for way in WAYS:
        for id, wants in FOUR.items(): print(way, every[id]['name'], '| designer:', wants, '|', [HAVE[q]['said'].get('silly', HAVE[q]['said'].get('answer')) for q in HAVE if q[0] == way and q.endswith('/' + id)], '|', next((HAVE[q]['said']['why'] for q in HAVE if q[0] == way and q.endswith('/' + id)), ''))
