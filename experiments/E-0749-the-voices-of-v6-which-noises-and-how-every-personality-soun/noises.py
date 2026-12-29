"""The noises every set gets: (name, 0 today's / 1 new / 2 only an idea, where, how often, clips, [(the tsundere's text, direction), ...])
Dialogue follows Fire Emblem Awakening (awakening.py counts its script)."""
N = [
 ('Dialogue', 'One clip as somebody starts to speak, none for the rest of what they say. The clip is chosen by what the line does, so it must fit in front of any line of that kind: a word or two that say nothing in particular, or a small noise.', [
  ('Telling', 0, 'Any plain line', 'Most of all', 3, [('So.', 'brisk, to the point'), ('Well...', 'a little reluctant'), ('Listen.', 'bossy')]),
  ('Asking', 1, 'The line is a question', 'Very often', 2, [('Hm?', 'curious, trying not to show it'), ('What is it?', 'impatient')]),
  ('Thinking', 1, 'Not sure, weighing it, looking closely', 'Often', 2, [('Hmm...', 'thinking it over'), ('Let me see.', 'serious, focused')]),
  ('Agreeing', 1, 'Yes, all right, will do', 'Often', 2, [('Fine.', 'giving in'), ('Obviously.', 'proud')]),
  ('Refusing', 1, 'No, never, stop that', 'Sometimes', 1, [('No way!', 'sharp')]),
  ('Calling out', 1, 'Turning to somebody, saying hello', 'Often', 2, [('Hey.', 'casual'), ('Hey, you!', 'sharp, wanting attention')]),
  ('Pleased', 0, 'Good news, praise, a good day', 'Very often', 2, [('Heh.', 'a small, pleased laugh'), ('Not bad.', 'trying to hide a smile')]),
  ('Laughing', 1, 'A joke, a win', 'Often', 1, [('Haha!', 'a laugh that slips out')]),
  ('Proud', 1, 'Showing off, sure of it', 'Sometimes', 1, [('Hah! Of course.', 'smug')]),
  ('Thankful', 1, 'Somebody was kind to them', 'Sometimes', 1, [('Th-thanks.', 'embarrassed, very small')]),
  ('Flustered', 1, 'Praise, love, caught at something', 'Sometimes', 2, [('W-what?!', 'flustered'), ('I-I mean...', 'flustered, looking for words')]),
  ('Annoyed', 0, 'Grumbling, teasing, a small complaint', 'Often', 2, [('Hmph.', 'an offended huff'), ('Ugh.', 'fed up')]),
  ('Angry', 1, 'Real anger, a threat', 'Sometimes', 1, [('Enough!', 'furious')]),
  ('Surprised', 0, 'Did not expect that', 'Often', 2, [('What?!', 'shocked'), ('Oh!', 'a small gasp')]),
  ('Worried', 1, 'Unsure, sorry, afraid for somebody', 'Often', 2, [('Um...', 'unsure, quiet'), ('But...', 'worried')]),
  ('Sighing', 1, 'Tired, giving up, hurt in bed', 'Sometimes', 1, [('Haah...', 'a long, weary sigh')]),
  ('Sad', 1, 'Somebody left, a quest failed, low spirits', 'Sometimes', 1, [('Oh...', 'quiet, sad')]),
  ('Scared', 1, 'Real fear. The one place where the crybaby sobs', 'Rare', 1, [('N-no...', 'frightened, voice shaking')]),
 ]),
 ('When you do something with them', 'These answer your click, so they are real little lines.', [
  ('Hello', 1, 'You open their own page', 'Often', 3, [("What? I'm busy.", 'annoyed, secretly glad'), ('Oh. You again.', 'cool, then softer'), ('H-hi.', 'caught off guard, flustered')]),
  ('Given a job', 0, 'Put to work, in a lesson, or set to teach', 'Very often: every time', 3, [("Fine! I'll do it.", 'offended, with a huff before the first word'), ("It's not for you!", 'too loud, too fast, defensive'), ('Must I?', 'haughty, not really against it')]),
  ('Sent on a quest', 0, 'Put into a squad, or lent to a client', 'Very often: every time', 3, [('Me? Well, obviously.', 'haughty, pleased'), ('W-whatever!', 'flustered'), ("Don't slow me down.", 'cocky, brisk')]),
  ('Given a gift', 0, 'A relic to wear, a battle item, a bed in the Infirmary', 'Sometimes: every time', 2, [("I-it's nothing!", 'flustered, voice cracking'), ('For me? Hmph.', 'touched, hiding it')]),
 ]),
 ('Fights', 'Heard over and over, so the common ones get three clips.', [
  ('Attack', 0, 'Their own blow', 'Constantly: 3 blows in 10', 3, [('Hah!', 'a short, sharp cry of effort'), ('Yah!', 'a quick, fierce cry of effort'), ('Haaah!', 'a cry of effort with all her strength')]),
  ('A big blow', 1, 'Their big move, with their picture across the screen', 'Often: every time', 2, [('Take this!', 'a fierce shout at full strength'), ('HAAAH!', 'a long battle cry at full strength')]),
  ('Hurt', 0, 'A blow lands on them', 'Constantly: half of the blows', 3, [('Ngh!', 'a sharp grunt of pain'), ('Ow!', 'a yelp through her teeth'), ('Tch!', 'an annoyed hiss of pain')]),
  ('Knocked out', 1, 'They fall', 'Rare: every time', 1, [('Uhh...', 'a weak groan, fading')]),
 ]),
 ('More ideas', 'Not counted yet: say which you want.', [
  ('First meeting', 2, 'They are revealed, or stand at the door as a recruit: a big moment, heard once for each person', 'Once a person', 1, [("Don't get the wrong idea.", 'haughty, a little nervous')]),
  ('Goodbye', 2, 'You send them away, or they leave', 'Rare', 1, [("I won't miss you. Idiot.", 'voice cracking, holding back tears')]),
  ('Clicked too often', 2, 'You press them again and again, as in Warcraft', 'Rare', 2, [('Stop poking me!', 'annoyed'), ('What do you WANT?!', 'at the end of her patience')]),
 ]),
]
C = [r for g in N for r in g[2] if r[1] < 2]; CLIPS = sum(r[4] for r in C); KINDS = len(C)
for g in N:
    for r in g[2]: assert len(r[5]) == r[4], r[0]
if __name__ == '__main__': print(KINDS, 'kinds', CLIPS, 'clips;', {g[0]: (len(g[2]), sum(r[4] for r in g[2])) for g in N}, 'all voices and clips $', round(383*.015+383*CLIPS*.0003, 1))
