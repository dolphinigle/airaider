"""The 16 small news samples (the designer, 2026-12-22: "yes you want the small news sample. and DO NOT FORGET the principles of writing them"): two in each of the eight groups of small.py.
python3 small_samples.py -> table/p100/small-raw.jsonl: two different ideas a seed, written side by side; small_pick.py keeps one each."""
import json
from llm import ask, lines
import pilot100 as P
# (group, what the paper line reports, star, cast, what is true and what to mind)
S = [('The fort grows', 'Our Bathhouse is built', 3, 'none', 'A new building stands in the fort for the first time: a house with hot baths for the whole company. Until now there was only cold water from the well.'),
 ('The fort grows', 'We make cheese for the first time', 3, 'none', 'Our own Kitchen has made its first cheese.'),
 ('Between two units', '{A} and {B} become friends', 2, '{A} a merc, a man; {B} a merc, a woman', 'They got on so well for weeks that they are friends now. The game says nothing of their trait or trade, so what makes them friends must be something any two mercs here could share.'),
 ('Between two units', '{A} and {B} fall in love', 3, '{A} a merc, a woman; {B} a merc, a man', 'They are a couple from today. The text fits any two mercs. SFW.'),
 ('People come and go', '{A} joins us, a farmer until now', 1, '{A} a merc, a man', 'He was a farmer, and has just hired on as a merc. The first day with us.'),
 ('People come and go', '{A}, our captive, is now a thrall', 3, '{A} a captured noblewoman, now a thrall', 'Until today she sat in our cells; today she gets the iron collar and is put to work. She was a noble, and that is why she takes it the way she does.'),
 ('One unit', '{A} has mastered Doctor and earned a nickname', 5, '{A} a merc, a man', 'He is now as good a healer as anybody alive, so people have started to call him by a new name. Never say the name (the game prints it), only how he came to it.'),
 ('One unit', '{A} comes home badly hurt', 4, '{A} a merc, a woman', 'A grave wound from the quest, one that keeps her in bed for weeks. The text fits any wound and any quest, so it names no part of the body and no enemy. She lives.'),
 ('Quests and raids', 'Our quest at the plague city', 1, 'our squad, nobody named', 'Last week our squad did a quest in a walled city that died of plague; only ghosts live in it now. The game prints beside it whether we won or lost and what the job was, so the text fits a win, a loss and any job. It is about the whole place and being there, never one room.'),
 ('Quests and raids', 'We beat dragons for the first time', 3, 'our squad, nobody named', 'The squad has never beaten a dragon before this week.'),
 ('Side quests done', '{A} is back from a loan: somebody needed a cook', 2, '{A} ours, a woman, a merc or a thrall: the text must fit both', 'Somebody outside the fort borrowed her for a week because they needed a good cook. The loan is done and she is home. The game prints who it was and what they paid.'),
 ('Side quests done', 'We deliver the goods our Smithy made', 2, 'our people, nobody named', 'Somebody asked for goods of the kind our Smithy makes (iron, tools, weapons or armour: do not say which one), and we have delivered them. The game prints who the buyer is, which goods and the pay.'),
 ('Our name and the factions', 'Our fame drops a step', 4, 'none', 'Our name has faded for weeks and we are plainly less famous than we were. Somebody treats us as a company less known than before.'),
 ('Our name and the factions', 'The Northern Jarldom has no more work for us', 2, 'none', 'The Jarldom (northerners, a Jarl, longhouses, snow and sea) used to hire us; now it likes us too little to bring us its quests. We are not enemies.'),
 ('The year and the stores', 'Autumn begins', 1, 'none', 'The first week of autumn, in any land. An ordinary day in the fort.'),
 ('The year and the stores', 'A week without food', 3, 'none', 'The stores are empty, and nobody in the fort had enough to eat this week.')]
if __name__ == '__main__':
    told = [e['title'] for f in ('ideas/pairs', 'ideas/families', 'p100/pilot', 'p100/favour', 'p100/samples') for e in map(json.loads, open(f'table/{f}.jsonl'))]
    q = ('''These are not the week's event cards but the SMALL NEWS: things that surely follow from what the player did or the week brought. The newspaper prints one small line ("the news" below), and a click on it opens a card with a picture and your text. It is only there to be read and looked at.

So the text does two things: it says in plain words that this thing happened, and it shows the one small moment of it that a player is glad to see. It brings nothing and costs nothing: never tell of a gain, a loss, a payment or a number that the news does not name. Low stakes, whatever the star; a higher star is only a rarer moment.

The news:
''' + '\n'.join(f'{i}. [{g}] {w} ({s}★; {c}). {m}' for i, (g, w, s, c, m) in enumerate(S, 1)) + '''

For each one write two cards, a and b, from two different ideas. The idea is the plain, natural thing such people would really do on that day in this fort; the reason for it is in the words, so that one read is enough. Where the news gives a trade, a past or a feeling, it is the cause of what happens. The feel is a classic fantasy RPG. Everybody who is not {A} or {B} is named by what they are.

Plan all of them side by side first, so that no two share a moment, a kind of joke, a gesture or a way to end, and the moods range as widely as life does. Then read each once as a player who knows nothing: would these people do this, for this reason? Is it clear what happened? If not, take a plainer idea.

Titles told already, never told again: ''' + '; '.join(told) + '''

One JSON line a card and nothing else:
{"n":the news number,"v":"a or b","title":"two to five words, what happened","text":"15 to 40 words, two or three short sentences","concept":"the picture in one plain sentence of 10 to 20 words: who does what, where, and the one thing to see","mood":"one word"}''')
    t, k = ask(P.SYS, q, 'medium'); E = lines(t); print(len(E), k)
    for e in E: print(e['n'], e['v'], S[e['n'] - 1][1], '|', e['title'], '|', e['text'], f"({len(e['text'].split())})", '|', e['concept'], '|', e['mood'])
    open('table/p100/small-raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
