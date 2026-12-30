"""The short shape without a formula (the designer on lines.py: "all are 'she used to be x who y'??? are you that uncreative?"). free: the writer finds the way in; dealt: each person gets a way in, the writer may trade it.
python3 shapes.py RUN free|dealt [--bg ..] [--effort medium] -> raw/stories/RUN/"""
import argparse, random
from concurrent.futures import ThreadPoolExecutor
import stories
from write import rules
WAYS = ['what people at the old place still say about them', 'a rule that was made there because of them', 'something that is still standing, hanging or in use there', 'what the master or officer over them had to put up with', 'what the customers, patients or passengers got used to', 'the one time it went wrong', 'the one time it went better than anybody hoped', 'something they refused to do', 'what they did when the work was done', 'the last day in the job', 'what they were famous for in that town', 'a thing they kept, or left behind', 'how they got the job, or why nobody else wanted it', 'a rival, a helper or a regular and what passed between them', 'what the place has been like since they left', 'what they thought of the work, and what the work thought of them']
SYS = """You write the short backgrounds on the character pages of a fantasy game about a mercenary company. A page shows a big picture and one line, already written, that says who the person is now ("A jolly catkin syrup brewer who tastes everything twice and gives out sweet cough drops."). You write what comes next: a glimpse of their old job, so good that the player reads the next person's too.

You get a background, its jobs, and under each job the people who once had it, each with the kind of person they are. For each person write two parts, 18 to 32 words together:

- **The glimpse,** one or two sentences. The player learns from it what the old job was, that it is over, and exactly what kind of person this is, without being told the last. One funny, touching or alarming fact that only this kind of person could bring about in only this job.
- **The last sentence,** 5 to 12 words. For a merc: why they left, or what they are after now. For a captive: how they were caught or sold; the game sometimes leaves it out, so the glimpse is whole without it.

**Every person comes in by another door.** The page before already said "a so-and-so who does this and that", so never say it that way again. Begin with whatever is the best part: the place, the boss, a customer, a rule, a thing, a number of times, a result that is still there, what people say. The person may turn up only in the middle. Lines of different build, written as models of how far apart they should be, not to be copied:

- The harbour has four customs officers now. It used to manage with her, and with whatever she did to the smugglers. || They were all caught by spring, and she got bored.
- "Medium" was the only size of boot he ever made, and he argued with the feet. || The army ordered two thousand, tried them on, and came looking for him.
- Nobody has beaten the inn's record for soup served in one evening. She did it out of spite, because the cook said she looked tired. || He has not apologised, so she has not gone back.
- Ask for a bed at the old ferry house and they still check under it first. He was the night porter, and he liked company. || He tried it at a governor's house.
- Three years of keeping bees taught him patience, he says. The bees moved out after two. || He followed them over a border that he had not noticed.

Read your own answer as you go: when two lines are built alike or share an idea, write the later one again. Few glimpses begin with He, She or Once, and "who" after the job's name is used up. The last sentences differ as much: not a row of "so he left".

Plain words, and it must make sense on one reading: a player sees at once what happened and why it is like this person. Say nothing of their looks, people, present skills or the player's company. Everybody is a grown-up. No name for them, no husband, wife, lover, child, brother or sister; nothing grim.

Answer with one line for each person and nothing else: the number, a full stop, the glimpse, then " || ", then the last sentence.

The rules of good writing in this game, from its designer; they speak of longer stories, so take their sense:

""" + rules()
base = stories.prompt
def dealt(b, c):
    t, L = base(b, c); r = random.Random(b + str(len(L)) + c[0][0]); W = []; out = []
    for l in t.splitlines():
        if l[:1].isdigit():
            if not W: W = r.sample(WAYS, len(WAYS))
            l += f' [{W.pop()}]'
        out.append(l)
    return '\n'.join(out) + '\n\nIn brackets is a way in for each person, dealt by chance: take it when it gives something good, trade it for a better one when it does not.\n', L
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('run'); p.add_argument('how'); p.add_argument('--bg', default='Monk:1,Traveler:19,Craftsman:17,Healer:0'); p.add_argument('--effort', default='medium'); a = p.parse_args(); stories.SYS = SYS
    if a.how == 'dealt': stories.prompt = dealt
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda x: stories.ask(a.run, x.split(':')[0], int(x.split(':')[1]), a.effort), a.bg.split(',')))
