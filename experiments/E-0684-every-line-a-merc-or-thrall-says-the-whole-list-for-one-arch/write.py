"""The writer (E-0684 BRIEF.md): one voice and one gender a call, a group of moments at a time, told what is worn. Local claude CLI, Opus thinks first (D-1103; --fast tells it not to plan, which alone stops it: cheaper, a little weaker); one spare line a moment; resumes; waits out a usage limit.
python3 write.py run TAG [--top: only what is short, one call a voice] [--model opus] [--group a,b] [--skills "a;b"] [--voices "a;b"] [--lanes 4] [--fast]   -> raw/TAG/<voice>.jsonl, dropped.jsonl, calls.jsonl
python3 write.py prompt VOICE GROUP [--skills "a;b"]    the whole prompt of the first call"""
import json, os, re, sys, time, random, collections, subprocess, tempfile, threading, hashlib
from concurrent.futures import ThreadPoolExecutor
import lines as L, rules as Q
EMPTY = tempfile.gettempdir() + '/airaider-empty'; os.makedirs(EMPTY, exist_ok=True)  # where the calls start: an empty folder, for each of them lists the one it stands in
RAW = L.H / 'raw'; A = sys.argv; opt = lambda f, d=None: A[A.index(f) + 1] if f in A else d
slug = lambda v: re.sub(r'[^a-z0-9]+', '-', v.lower()).strip('-')
SYSTEM = """You write the spoken lines of a finished fantasy game sold on Steam. The player leads a company of mercenaries who live together in a fort, work there, and go out on jobs with a squad. Each of them is one of about two hundred kinds of person, and every kind has its own lines for every moment of the game. You write one kind at a time.

A line is shown in a small speech bubble over the speaker's head, alone, for a few seconds. The player hears the person in it, understands it at once and believes it.

What makes a line good, in this order:

1. IT IS THIS PERSON. Start from who they are: what would only somebody like this feel, notice, want, fear or do at this moment? Somebody who knows the kinds can tell who speaks without being told. The way they talk is in every line; their signature words are in about one line in three.
2. IT MAKES SENSE, every time it is shown. The same line is shown in many different games, whenever its moment comes, so the only facts it rests on are those the moment gives. What the moment calls "not known" stays open: "it", "this", "that one". Everything that is the speaker's own is free: feelings, opinions, habits, wishes, plans for tonight, small things from their life before (family comes up seldom, in one line in fifty at most, and then as "my brother", never counted, for another line would count it otherwise; whether they are married or have children is the game's to say, so it is not known; nor is what they look like, for every game draws them anew: big or small, pale or dark, which race, what they wear) or their own corner of the fort, as long as nothing on the screen could prove it wrong.
3. IT IS SPOKEN. Plain everyday words that a real person says aloud, in one or two short sentences, with contractions where this person would use them. Every word means what it says. The bar is the dialogue of Animal Crossing: warm, clear, particular, never written-sounding. When it is funny, it is because this person means it. People do not talk in sayings: a line that sums life up neatly, or would look good carved over a door, is not speech. Say the small, true, particular thing instead. A line is heard alone: it never goes on from one the player has not heard.
4. THE LINES OF ONE MOMENT ARE DIFFERENT THOUGHTS, never one thought in other words: one feels something, one wants something, one speaks to somebody, one does or plans something small, one notices something, one remembers. They also open differently: a question, an order, a single word, a name for what they see, a half thought.

For every line:
- As short as this person's own lines, whose length is given with them; never over 14 words. Say one thing and stop.
- British spelling. Numbers as words. Only the words the people of that world would use: a "job", never a quest; no word for how the game counts things.
- {n} stands for the other person's name, and the game fills it in. A moment that speaks of {n} has {n} in every line; no other moment has it. {n} may be a man or a woman, so {n} is "you", "{n}" or "they". So may leaders of enemies, newcomers, captives, and whoever cooks, forges or stands guard in the fort: "the cook" and "they", never "the lad". Everybody in the company is a grown adult and is spoken to as one, never as "child" or "children", however old or motherly the speaker is.
- Nobody else gets a name. The leader is "you".
- Adult and safe for work.
- A comma, a full stop, a question mark, an exclamation mark or three dots; no quotation marks, dashes or stage directions.

Write each moment as its number after a #, then its lines, one to a row, and nothing else:
# 1
(line)
(line)
# 2
(line)"""
THRALL = """
THIS SPEAKER IS A THRALL: a captive who was made to work for the company. They sleep in a cell, work at the fort, and sometimes go out with the squad. They know what they are and speak from that place, whatever they feel about it: the leader decides, and they are told, not asked. Wishes and memories of home are fine; asking for freedom or pay never comes up, and nobody mentions the chains or other gear on them. When the company does well or badly, or has guests, gold or a feast, they see it from where they stand: below, beside, through the bars, carrying the plates. Their lines are said straight, without wit. They are in the fort at Prestige and the paper's news like everybody else."""
UNAWARE = {'thrall: Still in charge'}  # does not know it: the others "know what they are"
def thrall_text(v):
    t = THRALL.replace(' at Prestige and the paper\'s news', ' for good news and bad')
    if v not in UNAWARE: return t
    a, b = "They know what they are and speak from that place, whatever they feel about it: the leader decides, and they are told, not asked.", " When the company does well or badly, or has guests, gold or a feast, they see it from where they stand: below, beside, through the bars, carrying the plates."
    assert a in t and b in t
    return t.replace(a, "But this one has not noticed: they speak as if the leader and everybody else worked for them. They are really in the cell, at the work and in the squad all the same, and take it for their room, their household and their escort. So nothing they say comes true because they say it.").replace(b, '')
OTHER = dict(man='woman', woman='man'); HE = dict(man=('he', 'him', 'his'), woman=('she', 'her', 'her'))
def who(v, sex):
    """which of the two this call writes for: point 2801. Tried and left out: a life of small things dealt into each call (it pulled people out of their voice)"""
    he, him, his = HE[sex]; n = L.called(v, sex)
    return f"THIS ONE IS A {sex.upper()}, and every line is {his} own." + (f" The {OTHER[sex]} of this kind has another set of lines: two different people of the same nature, who talk alike. {he.capitalize()} has lived something else and notices other things, and so {his} lines are other thoughts." if len(L.genders(v)) == 2 else '') + f" {he.capitalize()} is {'this friendly person who scares easily first' if v in PLAIN else f'the {n} first: whoever knows the kind hears the kind in every line'}, and only then, here and there, the {sex}. That comes from living as one, seen through the eyes of a person of exactly this kind: how people treat {him}, what was expected of {him}, what {he} gets teased for or told, whom {he} measures {him}self against, what {he} is proud of. Seldom in the word \"{sex}\" itself, and only where {he} would truly say it. Housework, clothes, drink and shaving are what any writer thinks of first, so they show nothing about this one. In this land women fight, trade and lead, and men cook, sew and cry, and nobody remarks on it, so nobody is surprised at {him} for being a {sex}. {he.capitalize()} is a real {sex} somebody could know, and most lines need no sign of it. {{n}}, the leader and everybody else stay as open as before."
END_SPELL = " The rest are simply their slow, halting way of talking, about exactly this moment. Nobody says who cast the spell, and it was never the leader. The spell is the only reason they are like this: they never speak of people who made them so, of anybody teaching, training, praising, scolding, hitting or cleaning them, or of being owned. They don't explain magic either: it is a small, odd, honest thing they notice."  # points 4044, 4047
DOSE = {
    'brainwashed': "THE SPELL: magic holds this person's mind, like an enchanted sleep. In about two of every three lines now asked for one hears that it is a spell, by another side each time: it hums; it goes quiet for a moment and they look about; it says one thing and they, shyly, another; it answers before they do; it slips when they laugh, get wet, are surprised or hear music; something they like, remember or feel is their own and not the spell's, and that is new to them; they forget to obey and nothing happens; they wonder what they were like before it, or whether they want it gone."+END_SPELL,
    'thrall: Brainwashed': "THE SPELL: magic holds this person's mind, like an enchanted sleep. In about two of every three lines now asked for one hears that it is a spell, by another side each time: it hums, it is warm, it pulls their hand or their foot, it says go and they go; the world is far away, soft and slow, as in a dream; their mouth answers before they do; pain, cold and noise reach them late; the one asleep underneath stirs, almost wakes, has half a name, a song, a smell, and it is gone again; they ask, once, whether they are awake."+END_SPELL,
    'thrall: Protector': "OVER MANY LINES: this person looks after the other thralls, and it has many sides, another one each time: they ask for something somebody else needs; they take the blame, or the heavier half; they give their word for somebody; they stand, polite and hard as iron, in front of whoever is threatened; they share out what they get; they notice who is tired, hungry, new or frightened; they keep the others out of trouble; they are relieved when everybody is back; they are worn out by it, or proud of somebody, or afraid and firm all the same because somebody counts on them. Somebody else is in nearly every line, also when the moment is about the speaker alone: a wound, a lesson, a gift, a fright or a good night's sleep turns at once into what it means for the others, what it lets them do for somebody, or who should have it instead. On a job the squad is who they look after. Mostly they speak of them as anybody would: \"they\", \"them\", \"the others\", \"all of us\", \"anybody\", \"whoever\", or straight to them as \"you\"; often the others are only felt, in what this person offers, asks, promises or refuses. One person picked out by a label (\"the shy one\", \"the old hand\", \"the new one\", \"the one who coughs\") sounds like a list when it comes back, so that is one line in fifteen at most. Never he or she.",
    'thrall: Snitch': "OVER MANY LINES: this person tells the leader things about the others and hopes to be treated better for it, and it has many sides, another one each time: they pass on what they heard or saw; they say whose fault it was before anybody asks; they offer to keep an ear open; they hint at what would be nice to get for it (a warmer corner, the thicker soup), never freedom or pay; they flatter; they are jealous of what somebody else got; they are afraid the others will find out, or already know; they notice that nobody sits with them; they are pleased with how useful they are. The one who tells is in nearly every line, also when the moment is about the speaker alone: a wound is somebody's fault, a lesson is a place to listen, a gift is for something they told, a hungry week is about who got more, a fright is about what was said of them. A wish for soup or a blanket is always the price of something they have for you. What they tell is small, or only half told, so nothing on the screen could prove it wrong, and the one they tell on is another one each time: the one by the door, two of the others, the loud one, a guard, the cook, whoever had the watch, they, all of them (\"somebody\" in one line of ten at most), never he or she, and never a name except {n} where the moment has {n}. On a job they tell on the squad, blame others to the enemy's face, and would sooner somebody else went first.",
    'thrall: Still in charge': "OVER MANY LINES: this person has not noticed that they are the thrall. They speak as the one who runs the place, to somebody who works for them, and it has many sides, another one each time: they give an order; they put something right; they praise from above; they wait for service that is late; they look the place, the squad or the enemy over; they are generous with what isn't theirs; they take the credit; they are honestly surprised; they decide what happens tomorrow; they remember how things were done where they gave the orders (a house, a ship, a workshop, a kitchen, a regiment: another one each time, and most lines need none). They are at ease and good-humoured about it, never angry, and they mean every word: they are no joker. It is said to exactly this moment. What they order is always something that could be asked for at such a moment.",
    'thrall: Enduring': "OVER MANY LINES: this person has made up their mind to outlast this, and that will is in nearly every line, never announced: it shows in what they count, save, mend, put up with, get up for or refuse to make a fuss of. They say it with very little, so each line holds one plain, solid thing that belongs to exactly this moment, small and particular enough to be remembered, never only a report (\"we won\", \"it hurts\") that anybody could give. It is another one each time: what is so, and what they make of it; the next small thing to do (sleep, eat, mend, sit down, get up); how many days, or how far still; something harder they came through before, now and then, each time another; a small habit that keeps them going; a short honest word that something hurts or is good; plain thanks; a plain question; plain respect for somebody who holds out too. \"I've had worse\", \"still here\" and \"one more day\" are what any writer thinks of first, so each is worth one or two lines in a hundred. They neither hope aloud nor give up, they ask nobody for anything, only what is so (how long, how far, when), they look after themselves and leave others their own business, though they are never unkind.",
    'outsider': "HOW OFTEN: an English saying taken literally is this person's best known joke, and it stays fresh by being one of many: about one line in eighteen, so five or six in a hundred, never two at one moment. All the rest is their other sides: the careful, slightly wrong English, politeness that goes too far, how things are done in their country, honest puzzlement at what people here do, the notebook, small worries and joys.",
    'bard': "HOW OFTEN: a run of rhyming words is this person's best known trick, and it stays fresh by being one of many: about one line in thirteen, so seven or eight in a hundred, never two at one moment. All the rest is their other sides: making everything grander than it was, worrying about the ending, listening to how things sound, vanity, gossip, plain good company.",
    'crybaby': "ON A CALM DAY: a friendly person who scares easily, and it has shaped their whole small life. Nobody cries on a calm day and nothing is wrong, yet about three lines in four could only be said by the one who jumps at noises. It colours the line lightly and warmly, inside something ordinary they say about exactly this moment. It has many sides, another one each time: they like company and ask somebody along; they look, knock or ask before they touch, open or go in; they are glad it was nothing after all; they are sheepish about a fright they had yesterday; they are proud of a small brave thing nobody else would call brave; they have little arrangements of their own for feeling safe; they like what is bright, quiet, tame and near; they are tender with whoever else is scared; they are teased for it, and answer. What scares them comes out of the moment itself and is another thing each time (spiders, moths, ghosts and the dark are any writer's first idea, so each is worth two or three lines in a hundred; so are wobbly knees, squeaking, and screaming). The fourth line in four is an ordinary, friendly, particular thing with no fear in it.\nIt stays light: said once, half smiling, and over. They don't fret about what may go wrong, and they never try to get out of going.\nREALLY FRIGHTENED (an enemy, a horrible place, their own blood) they are scared at once and out loud. Really crying (\"Waah!\") is for real fright only, so it is rare, and they never cry because they are happy, sad, moved or grateful. Once in a while they are embarrassed about it afterwards."}
# how scared this voice is in each group of moments, said last in the call (D-1103 point 3888)
CALM = "HOW SCARED HERE: nothing frightening happens at these moments, so nobody cries, sniffs or wails. In about three lines of every four one still hears, lightly, that this is the one who scares easily: in what they like, ask, check, arrange, are proud of or are sheepish about, as it belongs to this very moment, and never the same side or the same thing twice in one moment. The rest are ordinary, friendly and particular"
MOOD = {'crybaby': {**dict.fromkeys(['prestige', 'week', 'paper', 'retire', 'own', 'orders'], CALM + '. Where the moment itself is frightening (a wound of their own, somebody dangerous loose, tougher enemies about), one of its lines may be scared.'),
    'home': CALM + '. They are home and safe again. Where they nearly died, were hurt or lost to a terrible enemy, one of its lines may still be shaken, or embarrassed about having cried.',
    'envoy': "HOW SCARED HERE: they are polite and friendly to an envoy, as anybody well brought up would be, and say something real to that one. A loud, haughty or grim envoy makes them jump or feel small in about one line in three; with the gentle ones it shows lightly, in what they ask, promise or are glad of. Nobody cries.",
    'out': "HOW SCARED HERE: when a job is plain or odd, they set out in good company, friendly, with their easily scared nature showing lightly in most lines. When the moment says it is dangerous or something is wrong out there, they are plainly scared, and go along all the same. Real crying in one or two lines of the whole call at most, where it is worst.",
    'lands': "HOW SCARED HERE: in an open, ordinary place nobody cries, and their easily scared nature shows lightly in most lines, in how they look at exactly this kind of land. Where it is dark, dead or strange, they are scared, each time of something particular that such a place could always have. Real crying in one or two lines of the whole call at most.",
    'foes': "HOW SCARED HERE: this is where they are truly frightened, at once and out loud, of exactly what these enemies are: a yelp, a plea to stay close, a question they don't want answered, a word to the enemy, a small brave thing said in a shaky voice. The fear sounds different every time. Real crying (\"Waah!\") in about one line in eight, at the worst enemies. They stay and fight. Where the enemy is not so terrible, one line of the moment may be steady.",
    'after': "HOW SCARED HERE: the fright is going away. Most lines are relief, surprise at themselves, thanks, care for somebody, getting their breath back. Where they were hurt or came close to it, they are scared and loud about it. Real crying in about one line in fifteen, only where it was terrible; now and then they are embarrassed about having cried."}}
MOOD['crybaby'] |= {'year': CALM + '. Most Hurt may be one where they are still a little shaken.', 'road': "HOW SCARED HERE: nothing has happened yet, so nobody cries, wails or screams. They step up all the same, friendly and a little jumpy, and it shows lightly in about three lines of four: in what they ask, arrange, promise or are glad of. The fourth is ordinary, friendly and particular."}
LAST = {'road': "\n\nTRY EACH LINE OUT. About a thing or an animal: would it be true at a shut box, a sleeping bear, a holy stone and a fallen bridge alike? To a person: could it be said to a robber, a prisoner, a pedlar and a ghost alike, by somebody who may be about to help them or to fight them? Name none of these; where the answer is no, say something else. What the squad is doing or feels just now is not known either, so no line says they limp, shiver or whisper. Shaking knees, a racing heart, a deep breath, supper afterwards and the tale told tonight are any writer's first ideas, so each is worth one line in a whole set. And could the person next to them in the squad have said the same? Then it is not yet theirs.", 'leave': "\n\nTRY EACH LINE OUT. Somebody hears it with their eyes shut: do they know which number it belongs to, and who of the company is calling? Take hold of each number by something of its own that exactly this person would pick out, want, dread, mock, ask or plan there. Over all the numbers the lines begin differently and are built differently: a call to one or to all, a question, an order, a wish, a boast, a worry, a promise, a short cry; no turn of phrase comes back with only the place or the danger changed. Keep close, mind your step, last one there, hold your nose, who's coming, and wishing for home or supper are anybody's first ideas, so each is worth one line in the whole set.",
        'check': "\n\nTRY EACH LINE OUT. Is it true of a shut box, a sleeping bear, a holy stone and a stubborn guard alike, as far as this skill could be used on them? Name none of these. Does one hear which skill it is, and which person? With a good chance they may be easy, glad or careful about it; with a poor one the line is about that it may go wrong; after it, whether it worked or not is heard at once. Over all the skills the lines begin differently and are built differently, and no turn of phrase comes back with only the tool changed. Steady hands, holding one's breath, my old teacher, beginner's luck and nobody saw that are anybody's first ideas, so each is worth one line in the whole set.",
        'building': "\n\nTRY EACH LINE OUT. Does one hear which building it is, and would only this person say that about it? Over all the buildings the lines begin differently and are built differently. 'I'll do my best', 'when do I start' and 'leave it to me' are anybody's first ideas, so each is worth one line in the whole set.",
        'year': "\n\nTRY EACH LINE OUT: is it still true if the speaker came to the fort only in autumn, and whatever the year was like? A title is heard in what they say of it, and the title's own name is in one line in three at most. Being surprised to be picked, thanking everybody, hanging up or sending home the picture, asking for a prize and promising to do better next year are what everybody says first, so each is worth one line in the whole set."}  # said at the very end of a call for these groups
MOOD['crybaby']['boss'] = MOOD['crybaby']['foes'].replace('these enemies are', 'this leader is').replace('the worst enemies', 'the worst leaders').replace('Where the enemy is not so terrible', 'Where the leader is not so terrible')
PLAIN = {'crybaby'}  # an ordinary person: what the prompt asks of every other kind (heard as that kind in every line, signature words in one of three) would make them cry all day
def system(v): return SYSTEM if v not in PLAIN else SYSTEM.replace("Somebody who knows the kinds can tell who speaks without being told. The way they talk is in every line; their signature words are in about one line in three.", "With this one it is heard lightly: an ordinary, true, particular thing, said by somebody who scares easily and is good company all the same.")
assert system('crybaby') != SYSTEM
HABIT = {'outsider': (re.compile(r"\b(?:you|they|people|somebody|the cook)(?: here| all)? (?:said|say|says|call|calls|told me|called)\b|\bthe saying|\bit is called|'\w[^']* [^']*'", re.I), .06), 'bard': (re.compile(r"\b\w+, \w+(?:, |\.\.\.|,? and | )\w+(?:\.\.\.|!|\.|\?)|\b\w+, \w+\.\.\."), .085)}
def rhymes(t):  # a run of words that end alike
    w = [x.lower() for x in re.findall(r"[A-Za-z]+(?=(?:,|\.\.\.|!|\?|\.| and|$))", t)]; return any(a != b and (a[-2:] == b[-2:] or a[-1] == b[-1] and len({*a[-3:]} & {*b[-3:]}) > 1) for a, b in zip(w, w[1:])) and bool(HABIT['bard'][0].search(t))
habit = lambda v, t: rhymes(t) if v == 'bard' else bool(v in HABIT and HABIT[v][0].search(t))
def length(v):  # as long as the entry's own six lines (a writer fills whatever limit it is given: prompts.md, "As long as its sample")
    a = round(sum(Q.words(x) for x in L.VOICES[v]['lines'].values()) / 6); return f"THEIR LENGTH: about {a} words a line; every third one is shorter, down to {max(Q.LOW[v], a // 2)}, and none is over {min(14, a + 3)}." if a > 3 else "THEIR LENGTH: one to three words a line, never a whole sentence."
def voice(v, writer=True, sex=None):
    e = L.VOICES[v]; n = L.called(v, sex)
    return '\n'.join([f"THE KIND OF PERSON: {n}" + ('' if e['gender'] == 'any' else f" (always a {e['gender']})" if e['gender'] in ('man', 'woman') else ' (an elf or a dragonkin, so a very long life)') + '.', f"Who they are: {e['who']}", f"How they talk: {e['talks']}", *([f"Apart from their neighbours: {e['apart']}"] if e['apart'] else []),
        *([f"Their recorded voice: {' / '.join(('him: ' if k == 'man' else 'her: ') + x for k, x in e['voice'].items() if x)}"] if e.get('voice') else []), 'How they sound at other moments. This is the bar for voice and length; the lines and their ideas are taken, so find others:', *(f'- {k}: {x}' for k, x in e['lines'].items()), *([length(v)] if writer else []), *([DOSE[v]] if writer and v in DOSE else [])] + ([thrall_text(v)] if L.thrall(v) else []))
FAST = '--fast' in A
def last(v, xs, groups=()):
    """said last, where the writer still hears it: the four faults the reader found most in the first twenty voices of the bulk"""
    n = L.called(v, xs[0] if len(xs) == 1 else None); mood = '\n\n' + '\n'.join(dict.fromkeys((f'({", ".join(g for g in gs if MOOD[v][g] == MOOD[v][x])}) ' if len({MOOD[v][g] for g in gs}) > 1 else '') + MOOD[v][x] for x in gs)) if v in MOOD and (gs := [g for g in groups if g in MOOD[v]]) else ''
    who = "it is this person who speaks, friendly, plain and easily scared, with something of their own to say: a reason, a plan, a detail, a question. Before a line goes down, ask: could any friendly person say it word for word? Three times in four the answer must be no, and it is never because of tears" if v in PLAIN else f"it is the {n} who speaks, with the {n}'s way of talking and the {n}'s own view of what happens; if any good-humoured person could say it, it is not yet theirs"
    return f"{mood}\n\nIN EVERY LINE: {who}. They mean what they say: most lines are a plain feeling, wish, question, offer, order or worry, with no joke in them, and none is built as a set-up and a punchline. What a picture shows, what is on the table and what somebody is doing at that moment is not known, so no line states it. The player understands the line with nothing before it. It answers this very moment: somebody who hears it could tell which moment it is." + ''.join(LAST.get(g, '') for g in groups) + ("\n\nWrite the lines straight away. Do not plan, draft or check anything first." if FAST else '')
SPARE = int(opt('--spare', 1))  # one line more a moment than the game needs: what the reader fails is replaced from it
def spare(k): return SPARE * 2 if L.wants(k) >= 8 else 0 if PACKS and L.wants(k) <= 5 else SPARE  # in a conversation what is refused is written again at once
def ask_n(k, had=0): return L.wants(k) + spare(k) if not had else L.wants(k) - had + (2 if L.wants(k) - had > 4 else 1)  # a key written again gets one to spare
def worn(rows, v):
    n = len(rows)
    if n < 40: return ''
    op = collections.Counter(' '.join(Q.W(r['t'])[:2]) for r in rows); ph = collections.Counter(p for r in rows for p in {' '.join(x) for x in Q.grams(r['t'], 4)} if p.count(' ') == 3); c = collections.Counter(w for r in rows for w in set(Q.W(r['t'])) if len(w) > 3 and w not in STOP)
    o = [x for x, m in op.most_common(16) if m >= max(3, .02 * n) and x.count(' ')]; p = [x for x, m in ph.most_common(20) if m >= max(3, .004 * n)]; s = [x for x, m in c.most_common(24) if m >= max(4, .015 * n)]
    return ''.join(f'\n\n{h}: ' + '; '.join(x) + '.' for h, x in [('This person has opened too many lines this way already; open otherwise', o), ('Said too often already; say something else', p), ('These words have come up a lot already; leave most of them alone now and find other things to speak of', s)] if x)
STOP = set("that this with have your from what they them their will just been were more some about like when then than here there very much only good never always would could should come came back know want into over must need make made take said look that's it's don't can't i'll i'm i've you're we're they're everyone somebody nobody something nothing think going again still being where which even also down does doesn't didn't isn't won't well".split())
def click_old(v, had):
    """some of what this person says at the same moments by skill, so that the writer keeps clear of it"""
    g = random.Random(v); o = []
    for m, n in (('You look in on them', 'own page'), ('Put to work', 'given a job'), ('Sent on a quest', 'picked for a job outside'), ('Everyday remark', 'by themselves')):
        a = [r['t'] for r in had if r['k'].startswith('own/') and r['k'].split('/', 3)[3].startswith(m)]; o.append(f"{n}: " + ' / '.join(g.sample(a, min(14, len(a)))))
    return ' They also have lines that go by their trade. Some of those, so that none of their thoughts comes again: ' + '. '.join(o) + '.'
def pair_text(v, part, had, again):
    """a group of L.PAIR: each moment once, his and hers under it (# 1 man, # 1 woman)"""
    out, head, by = [], {}, collections.OrderedDict(); [by.setdefault(L.base(k), []).append(k) for k in part]; g0 = None; many = {ask_n(k, sum(r['k'] == k for r in had)) for k in part}; usual = collections.Counter(ask_n(k, sum(r['k'] == k for r in had)) for k in part).most_common(1)[0][0]
    for i, (b, ks) in enumerate(by.items(), 1):
        g, t = b.split('/', 1); H = {x: [r['t'] for r in had if r['k'] == L.put(b, x)] for x in L.genders(v)}
        if g != g0: out.append('WHERE THEY ARE. ' + L.M[g][0] + (' Only mercs retire. This speaker is a thrall and stays, and does not ask or wonder about leaving too.' if L.thrall(v) and g == 'retire' else '') + (" Until now this person said one line at all of them, so it is taken: " + ' / '.join(r['t'] for r in had if r['k'].startswith('curio/')) if g == 'road' else '') + (click_old(v, had) if g == 'skill' else '')); g0 = g
        for k in ks: head[f'{i}{L.sex(k)}'] = k
        if len(L.genders(v)) == 1: head[str(i)] = ks[0]
        out.append(f"{i}. {L.name(g, t)}: {L.M[g][1][t]}" + (' (' + ', '.join(f'the {L.sex(k)} {ask_n(k, len(H[L.sex(k)]))}' for k in ks) + ' lines)' if len(many) > 1 and {ask_n(k, len(H[L.sex(k)])) for k in ks} != {usual} or len(ks) < len(H) else '') + ''.join(f" The {x} already says, so none of these thoughts again: " + ' / '.join(a) for x, a in H.items() if a)
                   + (' Others of the company have used these ideas up here, so think of something only this person would: ' + ' / '.join(u) if again and (u := again.worn(ks[0], v)) else ''))
    x = ' where no other number stands' if len(many) > 1 else ''; out.append((f"{usual} line{'s' * (usual > 1)} for the man and {usual} for the woman at each number{x}. " if len({L.sex(k) for k in part}) == 2 else f"{usual} line{'s' * (usual > 1)} at each number{x}. ") + ('The headers are the number and who speaks: # 1 man, then # 1 woman' if len(L.genders(v)) == 2 else ''))
    return '\n'.join(out), head
def who_both(v):
    n = L.called(v)
    return f"TWO SPEAKERS, A MAN AND A WOMAN of this kind. They are two different people of the same nature, who talk alike. Each has lived something else and notices other things, so all the lines under one number, his and hers, are different thoughts. Both are {'this friendly person who scares easily first' if v in PLAIN else f'the {n} first: whoever knows the kind hears the kind in every line'}, and only then, here and there, the man or the woman, as somebody of exactly this kind would live it: what was expected of them, what they are teased for, whom they measure themselves against. Most lines need no sign of it, and it is seldom in the word itself. Housework, clothes, drink and shaving are what any writer thinks of first, so they show nothing about these two. In this land women fight, trade and lead, and men cook, sew and cry, and nobody remarks on it. {{n}}, the leader and everybody else stay as open as before."
PACKS = opt('--packs', '').split(',') if '--packs' in A else []
paired = lambda part: bool(PACKS) or part[0].split('/')[0] in L.PAIR
def group_text(v, part, had, again):
    """part: the keys of this call -> the user text and the header each key answers to"""
    if paired(part): return pair_text(v, part, had, again)
    out, head = [], {}
    if part[0].startswith('own/'):
        th = L.thrall(v); by = collections.OrderedDict()
        for k in part: _, s, g, m = k.split('/', 3); by.setdefault(s, collections.OrderedDict()).setdefault(g, []).append(k)
        letters = {m: 'ABCDEF'[i] for i, m in enumerate(L.OWN)}; used = [m for m in L.OWN if any(k.endswith('/' + m) for k in part)]
        out.append('THE MOMENTS, all between the speaker and the leader. These lines are about what the speaker is good at, in this person\'s voice: what a cook of this kind says is about pots and hungry people, what an archer says is about the wind. The trade changes what they talk about, never how they talk.\n' + '\n'.join(f"{letters[m]}. {m.split(' | ')[0]}: {L.S['own'][1][m]}" for m in used))
        out.append('THE SPEAKERS. ' + ('Each number is another person of this kind.' if len(L.genders(v)) == 1 else 'Each number is another person of this kind.'))
        i = 0
        for s, gs in by.items():
            for g, ks in gs.items():
                TW = {k: [r['t'] for r in had if L.base(r['k']) == L.base(k) and r['k'] != k] for k in ks}; i += 1; H = {k: [r['t'] for r in had if r['k'] == k] for k in ks}; main = [k for k in ks if not k.endswith('/' + L.JOBM)]; job = [k for k in ks if k.endswith('/' + L.JOBM)]
                b = [f'{i}. A {g}.'] + ([f"Good at: {s.replace(':', ', ').lower()}. {L.S['main'][1][s]}"] if main else []) + ([f"The work given at {letters[L.JOBM]}: " + L.text(job[0], v).split(' THE WORK: ')[1]] if job else [])
                out.append(' '.join(b) + ' Write: ' + ', '.join(f"{letters[k.split('/', 3)[3]]} {ask_n(k, len(H[k]))}" + (f" (already there: {' / '.join(H[k])})" if H[k] else '') for k in ks) + '.' + (f" The {OTHER[g]}'s set has these, so none of their thoughts or jokes again: " + ' / '.join(t for k in ks for t in TW[k]) if any(TW.values()) else '') + (' Others have used these ideas up here, so think of something only this person would: ' + ' / '.join(u) if again and (u := [x for k in ks for x in again.worn(k, v, 2)]) else ''))
                for k in ks: head[f"{i}{letters[k.split('/', 3)[3]]}"] = k
        out.append('How many lines each moment needs stands after its letter. The headers are the number and the letter: # 1A')
    else:
        g0 = None; i = m = 0; both = len({L.sex(k) for k in part}) == 2; many = {ask_n(k, sum(r['k'] == k for r in had)) for k in part if not k.startswith('curio')}
        for k in part:
            g, t = k.split('/', 1)
            if g != g0: out.append('WHERE THEY ARE. ' + L.M[g][0]); g0 = g
            i += 1; head[str(i)] = k; twin = [r['t'] for r in had if L.base(r['k']) == L.base(k) and r['k'] != k]; t = t.split('/', 1)[1]; a = [r['t'] for r in had if r['k'] == k]; m = max(m, ask_n(k, len(a)))
            tt = re.sub(r'\bTorv\b', '{n}', t.split(' | ')[0]) if g != 'prestige' else 'The step'
            out.append(f"{i}. {tt}: {L.M[g][1][t]}" + (f' (said by the {L.sex(k)})' if both else '') + (' (one line)' if g == 'curio' else f' ({ask_n(k, len(a))} lines)' if len(many) > 1 else '') + (' Already there, so think of something else: ' + ' / '.join(a) if a else '') + (f" The {OTHER[L.sex(k)]}'s set has these, so none of their thoughts or jokes again: " + ' / '.join(twin) if twin else '') + (' Others of the company have used these ideas up here, so think of something only this person would: ' + ' / '.join(u) if again and (u := again.worn(k, v)) else ''))
        out.append(('As many lines as stand after each number' if len(many) > 1 else f"{m} lines for each number") + (', but one for the last' if part[-1].startswith('curio') and len(part) > 1 else '') + '.')
    return '\n'.join(out), head
EFFORT = opt('--effort', 'low')
late = lambda: time.time() > float(os.environ.get('STOP_AT', 'inf'))  # STOP_AT=<epoch seconds>: no new call after it
ASKED = threading.local()  # .inp: tokens read by this thread's last call
def ask(s, u, model, effort=EFFORT, think=False):
    env = {k: x for k, x in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}; env['CLAUDE_CODE_MAX_OUTPUT_TOKENS'] = '32000'; env['DISABLE_PROMPT_CACHING'] = '1'  # no prompt is used twice
    if not think: env['MAX_THINKING_TOKENS'] = '0'
    for k in range(400):
        if late() and k: raise SystemExit('stopped: STOP_AT')
        t = time.time(); m = ''
        try:
            p = subprocess.run(['nice', os.path.expanduser('~/.local/bin/claude'), '-p', '--model', model, '--effort', effort, '--system-prompt', s, '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=u, capture_output=True, text=True, timeout=900, env=env, cwd=EMPTY)
            J = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; j = next((x for x in J if x['type'] == 'result'), None) or {'is_error': 1, 'result': (p.stdout[-200:] + p.stderr[-300:]) or 'no answer'}
            for x in J:
                if x['type'] == 'rate_limit_event':
                    with open(RAW / 'meter.jsonl', 'a') as h: h.write(json.dumps([round(time.time()), {a: b.get('utilization') for a, b in (x['rate_limit_info'].get('unifiedWindows') or {}).items()}, x['rate_limit_info'].get('status')]) + '\n')
            if not j.get('is_error'): ASKED.inp = sum(j['usage'].get(x) or 0 for x in ('input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens')); return j['result'], j['usage'].get('output_tokens', 0), time.time() - t, j.get('total_cost_usd', 0)
            m = str(j.get('result'))
        except Exception as e: m = str(e)
        lim = re.search(r'limit|overload|quota|\b429\b|\b529\b', m[:500], re.I); print(time.strftime('%H:%M'), 'WAIT' if lim else 'AGAIN', m[:160], flush=True)
        if not lim and k > 3: raise RuntimeError(m[:300])
        time.sleep((120 if re.search(r'limit reached|usage limit|hit your|resets', m, re.I) else 20 + 40 * random.random()) if lim else 20)
def finished(v):
    d = json.loads((L.H / 'final' / f'{slug(v)}.json').read_text()); old, new = "out/The leader's shout | The front one, as they march", 'out/The shout as they leave | Anybody of the squad'
    if old in d['lines']: d['lines'][new] = d['lines'].pop(old)  # its name until group 4 is in final/
    return [dict(k=L.put(b, x), t=t) for b, g in d['lines'].items() for x, ts in g.items() for t in ts] + [dict(k=f'own/{s}/{x}/{m}', t=t) for s, g in d['own'].items() for x, ms in g.items() for m, ts in ms.items() for t in ts]
class Local:
    """one turn of phrase over a voice's many lines of one kind (360 locations, 21 skills by four): how it begins, four words in a row, a pattern with one word changed, one uncommon word"""
    GROUPS = ('leave/at/', 'leave/land/', 'leave/mod/', 'leave/odd/', 'check/', 'building/', 'foes/')
    def __init__(s, v, rows, part): s.v = v; s.c = collections.defaultdict(collections.Counter); s.n = collections.Counter(); [s.add(r['t'], r['k']) for r in rows if s.kind(r['k']) in {s.kind(k) for k in part}]
    def kind(s, k): b = L.base(k); return next(('leave/' if g.startswith('leave') else g for g in s.GROUPS if b.startswith(g)), None)
    def marks(s, t, k):
        w = Q.W(t); own = {Q.st(x) for x in Q.W(L.M[L.base(k).split('/')[0]][1][L.base(k).split('/', 1)[1]] + ' ' + L.name(*L.base(k).split('/', 1)))}
        return [('begins', ' '.join(w[:2])), ('begins', ' '.join(w[:3])), *(('words', ' '.join(w[i:i + 4])) for i in range(len(w) - 3)), *(('pattern', ' '.join(w[i:i + 5][:j] + ['_'] + w[i:i + 5][j + 1:])) for i in range(len(w) - 4) for j in (1, 2, 3)), *(('word', x) for x in {Q.st(x) for x in w} - Q.STOP - own - {'', '{n}'} if x not in Q.Jokes.PLAIN)]
    def add(s, t, k):
        g = s.kind(k)
        if g: s.n[g] += 1; s.c[g].update(set(s.marks(t, k)))
    def worn(s, t, k):
        g = s.kind(k); n = g and s.n[g]
        if not g or n < 30: return None
        sign = {Q.st(x) for x in Q.W(Q.ENTRY[s.v])}
        most = dict(begins=max(5, .035 * n), words=max(3, .01 * n), pattern=max(3, .01 * n), word=max(5, .035 * n))
        return next((f'{a} "{b}"' for a, b in s.marks(t, k) if s.c[g][a, b] >= (most[a] / 2 if a == 'begins' and b.count(' ') > 1 else .35 * n if a == 'word' and b in sign else most[a])), None)
class Run:
    def __init__(s, tag):
        s.d = RAW / tag; s.d.mkdir(parents=True, exist_ok=True); s.near = Q.Near(); s.jokes = Q.Jokes(); s.jokes.CAP = int(opt('--cap', 8)); s.rows = collections.defaultdict(list); s.lock = threading.Lock(); s.busy = collections.defaultdict(threading.Lock); s.n = 0
        fresh = opt('--fresh', '').split(';')  # --fresh "a;b": voices written anew, their lines in the base don't count
        for v, p in [(v, d / f'{slug(v)}.jsonl') for d in ([RAW / opt('--base')] if '--base' in A else []) + [s.d] for v in L.SPEAK if d == s.d or v not in fresh]:  # --base TAG: lines of another run that count as written and are kept clear of, never touched
            if p.exists():
                for r in map(json.loads, p.read_text().splitlines()): s.rows[v].append(r); s.near.add(r['t'], r['k'], v, True); s.jokes.add(r['t'], r['k'], v)
        packed = {b for p in PACKS for b in L.PACK[p]}
        if opt('--base') == 'final':  # what the game has now, every voice
            for v in L.SPEAK:
                for r in finished(v) if v not in fresh and (L.H / 'final' / f'{slug(v)}.json').exists() else []: s.rows[v].append(r); s.near.add(r['t'], r['k'], v, True); L.base(r['k']) in packed and s.jokes.add(r['t'], r['k'], v)
        s.out = collections.defaultdict(list)
        if (s.d / 'dropped.jsonl').exists():
            for r in map(json.loads, (s.d / 'dropped.jsonl').read_text().splitlines()): s.out[r['v'], r['k']].append(r)
    def log(s, f, r):
        with s.lock, open(s.d / f, 'a') as h: h.write(json.dumps(r, ensure_ascii=False) + '\n')
    def call(s, v, part, model, extra=True):
        """one call: writes what holds; returns the keys still short"""
        rows = s.rows[v]; read_out = [f"{r['t']} ({r['why']})" for k in part for r in s.out.get((v, k), []) if r['why'].startswith('reader')][-14:]
        com, own = [k for k in part if k[:4] != 'own/'], [k for k in part if k[:4] == 'own/']; body, head = '', {}
        for p in (com, own):
            if p: b, h = group_text(v, p, rows, s.jokes); body += ('\n\n' if body else '') + b; head.update(h)
        if read_out: body += '\nTurned down before, so you know what to keep away from: ' + ' / '.join(read_out)
        xs = sorted({L.sex(k) for k in part}); u = voice(v, True, xs[0] if len(xs) == 1 else None) + '\n\n' + (who_both(v) if len(xs) == 2 and paired(part) else '\n\n'.join(who(v, x) for x in xs)) + '\n\n' + body + worn(rows, v) + last(v, xs, list(dict.fromkeys(k.split('/')[0] for k in part))); e = L.VOICES[v]; assert all(x in u for x in (e['who'], e['talks'], e['apart'], *e['lines'].values())), v; o, tok, sec, usd = ask(system(v), u, model, think=not FAST)
        return s.take(v, part, head, o, tok, sec, usd, model)
    def take(s, v, part, head, o, tok, sec, usd, model):
        """an answer, line by line: what holds is written down, the rest goes to dropped.jsonl; returns the keys still short"""
        rows = s.rows[v]; xs = sorted({L.sex(k) for k in part}); cur = None; drop = collections.Counter(); kept = raw = 0; lone = collections.Counter(r['k'] for r in rows); lone0 = dict.fromkeys(part, 0) | dict(lone)
        if paired(part): s.log('answers.jsonl', dict(v=v, o=o))
        op = collections.Counter(' '.join(Q.W(r['t'])[:3]) for r in rows); ph = collections.Counter(p for r in rows for p in Q.grams(r['t'], 4) if len(p) == 4)
        loc = Local(v, rows, part); num = ''
        for l in o.splitlines():
            l = l.strip()
            if not l: continue
            if m := re.match(r'#+\s*\(?(\d+ ?(?:man|woman|[A-F])?)\b', l): num = m[1].replace(' ', ''); cur = head.get(num); continue
            if m := re.match(r'#+\s*\(?(man|woman)\b', l, re.I): cur = head.get(re.match(r'\d*', num)[0] + m[1].lower()); continue
            if not cur: continue
            t = re.sub(r'\s+', ' ', re.sub(r'^(?:[-•*]\s+|\d+[.)]\s+)', '', l)).strip().replace('’', "'").replace('‘', "'").replace('…', '...').strip('"“”'); t = re.sub(r'\s*[—–]\s*', ', ', t); raw += 1; n = len(rows)
            w = Q.bad(t, cur, v); o3 = ' '.join(Q.W(t)[:3])
            if not w and lone[cur] >= L.wants(cur) + spare(cur): continue
            if not w and n > 100 and op[o3] >= max(6, .03 * n): w = 'opening worn'
            if not w and n > 100 and any(ph[p] >= max(5, .008 * n) for p in Q.grams(t, 4) if len(p) == 4): w = 'phrase worn'
            if not w and (x := loc.worn(t, cur)): w = f'said too often over this person\'s moments of this kind: {x}'
            if not w and v in HABIT and habit(v, t) and sum(habit(v, r['t']) for r in rows) >= max(3, HABIT[v][1] * n): w = 'habit worn'
            if not w and (x := s.near.add(t, cur, v)): w = f'too like: {x[0]}, {x[1]}: {x[2]}'
            if not w and (x := s.jokes.full(t, cur, v)): w = f'everybody says it here: {x[0]} + {x[1]}'
            if w: drop[w.split(':')[0]] += 1; r = dict(v=v, k=cur, t=t, why=w); s.log('dropped.jsonl', r); s.out[v, cur].append(r); continue
            r = dict(k=cur, t=t); rows.append(r); s.jokes.add(t, cur, v); lone[cur] += 1; loc.add(t, cur); op[o3] += 1; ph.update(p for p in Q.grams(t, 4) if len(p) == 4); kept += 1; s.log(f'{slug(v)}.jsonl', r)
        s.log('calls.jsonl', dict(v=v, g=part[0].split('/')[0], x='/'.join(xs), usd=usd, top=bool(any(lone0[k] for k in part)), keys=len(part), raw=raw, kept=kept, drop=drop, tok=tok, inp=ASKED.inp, sec=round(sec, 1), model=model, at=round(time.time())))
        print(time.strftime('%H:%M:%S'), v, '/'.join(xs), part[0].split('/')[0], f'{kept} of {raw}, {tok} tokens, {sec:.0f} s', dict(drop), flush=True)
        return [k for k in part if lone[k] < L.wants(k)]
    def back(s, keys, cap=14, dry=False):
        """before anything is written again: a line refused only because eight voices had its idea comes back where one is short, up to 14 voices; the reader sees it next"""
        s.jokes.CAP = cap; n = 0
        for v, ks in keys.items():
            c = collections.Counter(r['k'] for r in s.rows[v])
            for k in ks:
                no = {r['t'] for r in s.out.get((v, k), []) if r['why'].startswith('reader')}  # failed by the reader once: never back
                for r in s.out.get((v, k), []):
                    if c[k] >= L.wants(k): break
                    if r['t'] in no: continue
                    if not r['why'].startswith('everybody says') or s.jokes.full(r['t'], k, v) or s.near.add(r['t'], k, v): continue
                    s.jokes.add(r['t'], k, v); q = dict(k=k, t=r['t']); s.rows[v].append(q); c[k] += 1; n += 1
                    if not dry: s.log(f'{slug(v)}.jsonl', q)
        print('back', n, flush=True)
    def job(s, v, part, model):
        if late(): return
        with s.busy[(v, L.base(part[0])) if '--abreast' in A else v]:  # --abreast: calls of one voice side by side, only the man's and the woman's of the same moments one after the other; for a run of one voice
            whole = part; c = collections.Counter(r['k'] for r in s.rows[v]); part = [k for k in part if c[k] < L.wants(k)]
            if part and (len(part) >= 8 or part == whole or '--top' in A): s.call(v, part, model)  # a few moments left over wait for --top, where all of a voice's go in one call
def parts(v, groups, skills=None):
    """the calls of one voice, in order"""
    if PACKS: return [p for p in (L.pack(x, v) for x in PACKS) if p]
    out = []
    for g in groups:
        if g != 'own' and not L.moments(g, v): continue  # a thrall never answers an envoy
        if g == 'own':
            sx = L.genders(v); sk = [x for x in list(L.S['main'][1]) + [y for y in L.S['job'][1] if y not in L.S['main'][1]] if not skills or x in skills]; k = L.own_keys(v, skills); size = int(opt("--size", 12))
            out += [[x for x in k if x.split('/')[1] in sk[i:i + size] and L.sex(x) == y] for j, i in enumerate(range(0, len(sk), size)) for y in (sx if j % 2 == 0 else sx[::-1])]
        else:
            if g in L.PAIR: out.append([L.key(g, y, t) for t in L.moments(g, v) for y in L.genders(v)]); continue
            n = L.GROUPS[g]
            for j in range(n):  # the man and the woman take turns at going first
                k = [(g, t) for t in L.moments(g, v)] + ([(x, t) for x in ('orders', 'curio') for t in L.moments(x, v)] if g == 'lands' else []); q = -(-len(k) // n); sx = L.genders(v); first = (j + L.SPEAK.index(v)) % 2 == 0
                out += [[L.key(a, y, b) for a, b in k[j * q:j * q + q]] for y in (sx if first else sx[::-1])]
    return out
if __name__ == '__main__':
    V = [x.strip() for x in opt('--voices', '').split(';') if x.strip()] or L.SPEAK; G = opt('--group', ','.join(g for g, n in L.GROUPS.items() if n or g == 'own')).split(','); K = [x.strip() for x in opt('--skills', '').split(';') if x.strip()] or None
    if A[1] == 'prompt' and (PACKS or A[3] in L.PAIR): p = parts(A[2], [A[3]], K)[0]; xs = sorted({L.sex(k) for k in p}); print(system(A[2]), '\n\n=====\n\n' + voice(A[2], True, xs[0] if len(xs) == 1 else None) + '\n\n' + (who_both(A[2]) if len(xs) == 2 else who(A[2], xs[0])) + '\n\n' + group_text(A[2], p, finished(A[2]), [])[0] + last(A[2], xs, list(dict.fromkeys(k.split('/')[0] for k in p)))); sys.exit()
    if A[1] == 'prompt': p = parts(A[2], [A[3]], K)[0]; print(system(A[2]), '\n\n=====\n\n' + voice(A[2], True, L.sex(p[0])) + '\n\n' + who(A[2], L.sex(p[0])) + '\n\n' + group_text(A[2], p, [], [])[0] + last(A[2], [L.sex(p[0])], list(dict.fromkeys(k.split('/')[0] for k in p)))); sys.exit()
    r = Run(A[2]); model = opt('--model', 'opus'); jobs = []
    P = {v: parts(v, G, K) for v in V}
    if '--top' in A: r.back({v: [k for p in P[v] for k in p] for v in V}, max(14, int(opt('--cap', 14))))
    if '--top' in A:  # what is still short: all of a voice's moments of the run in one call (cut only above 60 moments)
        for v in V: c = collections.Counter(x['k'] for x in r.rows[v]); k = [k for p in P[v] for k in p if c[k] < L.wants(k)]; P[v] = [k[i:i + 60] for i in range(0, len(k), 60)]; jobs += [(v, p) for p in P[v]]
        P = {v: [] for v in V}
    if PACKS: G = []; jobs += [(v, p) for i in range(len(PACKS)) for v in V for p in P[v][i:i + 1]]
    for g in G:
        q = {v: [p for p in P[v] if p[0].split('/')[0] == g] for v in V}
        while any(q.values()): jobs += [(v, q[v].pop(0)) for v in V if q[v]]
    t = time.time()
    with ThreadPoolExecutor(int(opt('--lanes', 4))) as ex:
        for f in [ex.submit(r.job, v, p, model) for v, p in jobs]: f.result()
    print('done', sum(map(len, r.rows.values())), 'lines', f'{time.time() - t:.0f} s')
