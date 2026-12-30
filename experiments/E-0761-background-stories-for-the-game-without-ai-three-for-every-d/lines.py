"""The short shape (the designer on the pilot of 20: "too long, not interesting. we want something like the one liner of the image"): one line of who they were in the old job, and a short last line.
python3 lines.py RUN [--bg Monk:1,Healer:0] [--effort low] -> raw/stories/RUN/, the same calls and answer form as stories.py"""
import argparse, random
from concurrent.futures import ThreadPoolExecutor
import stories
from pilot3 import D
from write import rules
POOL = [p['line'] for p in D.values() if ' who ' in p['line'] and len(p['line'].split()) <= 20]
SYS = """You write one-line backgrounds for the people of a fantasy game about a mercenary company. A person's page shows a big picture and one line that is already written and says who they are now. Lines of that kind, by the same game:

""" + '\n'.join('- ' + x for x in random.Random(11).sample(POOL, 14)) + """

You write the next line: **who they were before, in their old job.** It should be as short, as clear and as much fun as those lines. They work because each is a small portrait: a job, and the one or two things this person was always doing in it, so that you know them at once and like them. Yours do the same. They are portraits, not anecdotes: no chain of events, no "one day".

You get a background, its jobs, and under each job the people who once had it, each with the kind of person they are. For each person write two parts:

- **The line:** one sentence, 12 to 20 words. It names the job plainly as something that is over ("She was a ...", "He used to be a ...", "Once a ..., she ..."), and shows what they were like at it. What they did comes straight from the kind of person they are, taken to where it gets funny, touching or a little alarming, and it could only be done in that job. Pick the thing a player would tell a friend. Show it, never name the kind of person.
- **The last line,** 5 to 12 words. For a merc: why they left or what they want now. For a captive: how they were caught or sold. It follows from the line, as the plain next fact. The game sometimes leaves a captive's out, so the line is whole without it.

The people of one job stand together so that you can make them differ: no two lines in your answer have the same idea. Vary the last lines too: few mercs "want" something, few captives are sold for debt or by slavers. Say nothing of their looks, people, present skills or the player's company. Everybody is a grown-up in every line. No name, no husband, wife, lover, child, brother or sister; nothing grim.

Answer with one line for each person and nothing else: the number, a full stop, the line, then " || ", then the last line.

The rules of good writing in this game, from its designer; where they speak of stories, a line is shorter and has only the person and the fact:

""" + rules()
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('run'); p.add_argument('--bg', default='Monk:1,Traveler:19,Craftsman:17,Healer:0'); p.add_argument('--effort', default='low'); a = p.parse_args(); stories.SYS = SYS
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda x: stories.ask(a.run, x.split(':')[0], int(x.split(':')[1]), a.effort), a.bg.split(',')))
