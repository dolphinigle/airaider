"""The stories in which a merc who is not Cruel makes a thrall or captive suffer, written anew without the cruelty (D-1103 point 4051; the designer, 2026-12-31: "even for "its their job" dont make the story cruel. ok i think they should ALL be rewritten."). RUN=1 python3 gentle.py pilot | all -> raw/cruel/gentle-pilot.jsonl | table/cruel/gentle.jsonl {id, title, text, picture: stays|new, scene}. Opus writes."""
import collections, concurrent.futures as cf, json, random, re, sys, threading
import cruel, guide
from llm import ask, lines
S = cruel.stories(); M = json.load(open('table/cruel/merc.json')); X = json.load(open('table/cruel/out.json')); ev = lambda i: i.rsplit('-', 1)[0]
KEPT = set(X['keep']); L = [i for i in M if M[i]['both'] and i in S and i not in KEPT and i not in X['out']]
Q = '''Each story below goes wrong in the same way: a merc of ours makes a thrall or a captive suffer, though the merc is not a Cruel one. From now on only a Cruel merc is cruel. A greedy, cynical, lazy, hot-tempered, deceitful or pious merc is not, and neither is one whose job or old job is punisher, torturer, trafficker, trainer, handler or jailer. Write each story anew so that nobody is cruel in it and no thrall or captive is made to suffer.

- Keep the characters, what the event needs, and the outcome: the game gives it, so the new story must lead to it plainly and for a good reason.
- The trait or the job still makes the story happen, in a way that is funny, clever, stubborn, warm or simply human. The lazy one is caught out, the greedy one makes a bad bargain, the hothead shouts at a door, the punisher has an odd day at work. If fear or obedience has to go up, let it come from a rumour, a misunderstanding, an impressive sight or somebody's reputation, not from what is done to a person. If a thrall works less, let the reason be harmless: busy with something else, laughing, asleep in the sun, helping somebody.
- Make it a real little story of its own, as good as the best in the guide. Do not just take the bad line out.
- A picture is drawn already; its scene is given. If a good story fits that scene, write that one and say "picture":"stays". If the scene itself is cruel or the good story needs another one, say "picture":"new" and give in "scene" one plain sentence of what the new picture shows. A good story comes first, a picture that can stay comes second.
- 25 to 45 words, plain English, {A} and {B} as they are, he and she as they are. A new title that fits and gives nothing cruel.

One JSON line for every story, in order, nothing else: {"id":"e0006-2","title":"...","text":"...","picture":"stays","scene":""}

'''
def write(b):
    row = lambda i: f"{i} | needs: {S[i][0].get('needs')} | who: {S[i][1]['who']} | outcome: {S[i][0].get('effect')} | the old story: {S[i][1]['title']}: {S[i][1]['text']} | the picture: {re.sub(r'^The event: .*?(?=The place:|The people:)', '', cruel.scene(i))[:700]}"
    t, _ = ask('You write the events of a fantasy game about a company of mercenaries. They are read once on a small card, by players for whom English may be a second language.\n\n' + guide.text(), Q + '\n\n'.join(map(row, b)), 'medium')
    return [x for x in lines(t) if x.get('id') in b and x.get('text') and x.get('picture') in ('stays', 'new')]
if __name__ == '__main__':
    if sys.argv[1] == 'pilot':
        random.seed(11); G = collections.defaultdict(list); [G['job' if M[i]['job'] else M[i]['why']].append(i) for i in random.sample(L, len(L))]; P = G['job'][:4] + [G[k][0] for k in ('jailer', 'hot-tempered', 'deceitful', 'greedy', 'lazy', 'proud', 'cynical', 'fickle') if G[k]]
        print(len(L), 'to write', collections.Counter(ev(i) for i in L).most_common(3))
        with cf.ThreadPoolExecutor(2) as p: R = [x for xs in p.map(write, (P[:6], P[6:])) for x in xs]
        open('raw/cruel/gentle-pilot.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in R)
        for x in R: i = x['id']; print(f"\n{i} [{M[i]['why']}] {S[i][0].get('needs')} => {S[i][0].get('effect')}\n  WAS {S[i][1]['title']}: {S[i][1]['text']}\n  NOW {x['title']}: {x['text']} ({len(x['text'].split())} words, picture {x['picture']}) {x.get('scene', '')}")
