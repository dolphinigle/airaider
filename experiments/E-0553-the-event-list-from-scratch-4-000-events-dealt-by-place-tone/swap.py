# E-0553: which events that give goods could give something else, picture kept, words changed, still perfect sense.
# RUN=1 python3 swap.py propose JOBS | judge JOBS | count
import json, os, sys, time, collections, contextlib, io, re
from concurrent.futures import ThreadPoolExecutor
with contextlib.redirect_stdout(io.StringIO()): import reward_table as T
import llm, guide
O = 'raw/swap/'; E = {e['id']: e for e in T.R}
G = sorted((e for e in T.R if e['side'] == 'good' and any(d['t'] == 'good' and d.get('by') == 'up' for d in e['does'])), key=lambda e: (e['star'], e['id']))
MEAN = {'Gold gained': 'gold comes in', 'Somebody works more': '{A}, {B}, the mercs, the thralls or everybody get more work done this week', 'A building makes more': 'one named building of the fort makes more this week', 'A need met free': 'one need (food, drink, sleep, washing, warmth, leisure...) of all mercs or all thralls costs nothing this week', 'A need used up slower': 'the goods of one need last longer this week', 'Morale up': 'somebody\'s or everybody\'s Morale goes up',
 'Terror up': 'the thralls fear us more and obey better', 'Two become friends': '{A} and {B} become friends', 'Two become lovers': '{A} and {B} become lovers', 'XP': '{A}, {B}, the squad or the mercs learn something and gain experience', 'Captives trained sooner': 'the captives in training obey sooner', 'A recruit': 'somebody new joins our company (a stranger with no name)', 'A captive': 'somebody new becomes our captive', 'An unknown relic': 'we get an old thing with magic in it that nobody knows yet',
 'A lootbox': 'we get a closed chest and do not know yet what is inside', 'A healing potion': 'we get a healing potion', 'A skill item': 'we get a book, scroll or tool that teaches somebody a skill', "This week's quest pays more": 'the pay for this week\'s quest is higher', 'An extra quest': 'an extra, well-paid quest is on our board', 'Favour up': 'one of the nine factions likes us better', "A land's good week": 'quests in one kind of land pay more this week'}
wanted = {s: [r[0] for r in T.D['good'] if r[4][s-1] and r[6][s-1] > r[1][s-1]] for s in range(1, 6)}; allowed = {s: [r[0] for r in T.D['good'] if r[4][s-1] and r[0] != 'Goods gained'] for s in range(1, 6)}
SIZE = {1: 'a small thing', 2: 'something people talk about at supper', 3: 'a real gain, for weeks', 4: 'rare and huge', 5: 'the biggest thing of the year'}
ROLE = '''You change the endings of finished event stories so that they bring another reward. Every event has four stories; all four must bring the same reward. Each story already has a finished picture that was drawn from the old text and is never drawn again. The picture shows the place, the people and the things of the old text, the goods too when they are at hand. So everything the picture can show must stay true: the same people do the same thing in the same place with the same things around them.

You may write the last sentence new, and touch the others lightly. The new reward must come straight out of what happens, as if the story had always been about it. A player who reads the new story and sees the old picture must not notice that anything was changed.

Be very strict. Most events cannot be changed, and "no" is a good answer. Say no when the goods are the point of the story or fill the picture and the new reward would be something extra tacked on; when the new thing would have to be in the picture (a stranger who joins, a captive, a chest, a relic, a book, a bottle) and the old text has nothing that could be it; when only two or three of the four stories work; when the reward needs an explanation; or when it is too small or too big for the event's stars.'''
def tell(e): return f"{e['id']} | {e['star']} stars: {SIZE[e['star']]} | when: {e.get('needs') or 'any week'} | gives now: {e['effect']}\n" + '\n'.join(f"  {c['v']}. {c['title']}: {c['text']}" for c in e['cards'])
def run(name, B, f, jobs):
    os.makedirs(O + name, exist_ok=True)
    def one(k):
        p = f'{O}{name}/{k:03}.txt'
        if os.path.exists(p): return
        r = f(B[k]); open(p + '.tmp', 'w').write(r); os.rename(p + '.tmp', p); print(time.strftime('%H:%M:%S'), name, k, len(llm.lines(r)), flush=True)
    with ThreadPoolExecutor(jobs) as x: list(x.map(one, range(len(B))))
def got(name): return [r for p in sorted(os.listdir(O + name)) if p.endswith('.txt') for r in llm.lines(open(O + name + '/' + p).read())]
def propose(jobs):
    B = []
    for s in range(1, 6): L = [e for e in G if e['star'] == s]; B += [L[i:i+25] for i in range(0, len(L), 25)]
    print(len(G), 'events', len(B), 'calls', flush=True); assert sum(map(len, B)) == len(G)
    def f(L):
        s = L[0]['star']; rest = [x for x in allowed[s] if x not in wanted[s]]; say = lambda X: '\n'.join(f'- {x}: {MEAN[x]}' for x in X)
        q = f'''Rewards we need most; take one of these when it makes perfect sense:\n{say(wanted[s])}\n\nOther rewards, only when none of the first fits perfectly:\n{say(rest)}\n\nAnswer with one JSON line for EVERY event, in order. No change possible: {{"id":"..","to":"no"}}. Possible: {{"id":"..","to":"the reward's name exactly as above","what":"the reward in a few words","also":["other rewards of both lists that would make just as perfect sense"],"stories":[{{"v":1,"title":"..","text":"the whole new text"}}, ... all four]}}. Keep the title unless it names the goods.\n\n''' + '\n\n'.join(map(tell, L))
        return llm.ask(guide.text() + '\n\n---\n' + ROLE, q, 'medium')[0]
    run('propose', B, f, jobs)
GOLD = '''The new reward is always GOLD. The goods stay in the story when the picture shows them: we found, made, won or were given them, and somebody buys them, or it is plain why gold comes in. When the goods were only the payment and are not drawn as the heart of the scene, the same person may simply pay us in gold. The gold must make as much sense as the goods did, or more; the best ones read as if the story had always been about gold. "We sold it" is fine only when selling is what these people would really do with it: nobody sells the food that they are eating, a gift between friends, or something the fort was desperate for. Never the same closing sentence twice in one event: say who bought, why, or what they paid for. Say no when it does not make perfect sense in all four stories.'''
def gold(jobs):
    B = []
    for s in range(1, 6): L = [e for e in G if e['star'] == s]; B += [L[i:i+20] for i in range(0, len(L), 20)]
    print(len(G), 'events', len(B), 'calls', flush=True); assert sum(map(len, B)) == len(G)
    f = lambda L: llm.ask(guide.text() + '\n\n---\n' + ROLE + '\n\n' + GOLD, 'Answer with one JSON line for EVERY event, in order. No change possible: {"id":"..","to":"no"}. Possible: {"id":"..","to":"Gold gained","what":"where the gold comes from, in a few words","stories":[{"v":1,"title":"..","text":"the whole new text"}, ... all four]}. Keep the title unless it no longer fits.\n\n' + '\n\n'.join(map(tell, L)), 'medium')[0]
    run('gold', B, f, jobs)
def fits(src='propose'):
    out = {}
    for r in got(src):
        e = E.get(r.get('id'))
        if e and r.get('to') in MEAN and len(r.get('stories') or []) == 4: out[r['id']] = r
    return out
JUDGE = '''You check stories of a game before they are printed. Each event has four stories with one reward. A finished picture stands beside each story. It was drawn from the "drawn from" text and shows the people, place and things of that text. Judge the story as a player who reads it once and looks at the picture. For each event give every story a mark from 1 to 5:
5 = perfect sense: the reward follows by itself, the size is right, nothing in the picture contradicts it, nothing looks added.
4 = good, one small thing is a little loose.
3 or less = the reward feels tacked on, needs explaining, the picture shows something else as the prize, or something that must be visible is missing from it.
Be strict and honest; a 5 is rare. One JSON line an event: {"id":"..","marks":[m1,m2,m3,m4],"worst":"what is wrong with the weakest story, in a few words"}'''
def judge(jobs, src='propose'):
    F = list(fits(src).values()); B = [F[i:i+15] for i in range(0, len(F), 15)]; print(len(F), 'to judge', len(B), 'calls', flush=True)
    f = lambda L: llm.ask(JUDGE, '\n\n'.join(f"{r['id']} | {E[r['id']]['star']} stars: {SIZE[E[r['id']]['star']]} | when: {E[r['id']].get('needs') or 'any week'} | the reward: {r['to']}: {r['what']}\n" + '\n'.join(f"  {c['v']}. {n['title']}: {n['text']}\n     drawn from: {c['title']}: {c['text']}" for c, n in zip(E[r['id']]['cards'], sorted(r['stories'], key=lambda x: x['v']))) for r in L), 'medium', writes=False)[0]
    run('judge' if src == 'propose' else 'judge-gold', B, f, jobs)
def count(src='propose'):
    said = {r['id'] for r in got(src) if r.get('id') in E}; F = fits(src); J = {r['id']: r for r in got('judge' if src == 'propose' else 'judge-gold') if len(r.get('marks', [])) == 4 and r['id'] in F}
    print('events', len(G), 'answered', len(said), 'missing', len({e['id'] for e in G} - said), 'proposed', len(F), 'judged', len(J)); best = {i: r for i, r in J.items() if min(r['marks']) >= 4}
    print('all four 4 or 5:', len(best), '| all four 5:', sum(min(r['marks']) == 5 for r in best.values())); C = collections.Counter((F[i]['to'], E[i]['star']) for i in best); C5 = collections.Counter((F[i]['to'], E[i]['star']) for i in best if sum(best[i]['marks']) >= 18)
    print('by star: all', {s: sum(e['star'] == s for e in G) for s in range(1, 6)}, 'can', {s: sum(E[i]['star'] == s for i in best) for s in range(1, 6)})
    for r in T.D['good']:
        row = [(C[r[0], s], max(0, r[6][s-1] - r[1][s-1])) for s in range(1, 6)]
        if any(a or b for a, b in row): print(f'{r[0]:30}', 'can, short:', row, sum(a for a, _ in row))
    json.dump({i: dict(F[i], marks=J[i]['marks'], worst=J[i].get('worst', '')) for i in J}, open(f'table/conditions/swap{"" if src == "propose" else "-gold"}.json', 'w'), indent=0, ensure_ascii=False)
if __name__ == '__main__': dict(propose=lambda: propose(int(sys.argv[2])), judge=lambda: judge(int(sys.argv[2])), gold=lambda: gold(int(sys.argv[2])), judgegold=lambda: judge(int(sys.argv[2]), 'gold'), count=count, countgold=lambda: count('gold'))[sys.argv[1]]()
