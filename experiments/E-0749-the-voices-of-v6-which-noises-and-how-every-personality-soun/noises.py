"""The noises every set gets: (name, new?, where, how often, clips, [(the tsundere's text, direction), ...])"""
N = [
 ('Words', 'Said when you do something with them, or in a fight.', [
  ('Hello', 1, 'The first time you meet them, and each time you open their own page', 'Often', 3, [("What? I'm busy.", 'annoyed, secretly glad'), ('Oh. You again.', 'cool, then softer'), ('H-hi.', 'caught off guard, flustered')]),
  ('Given a job', 0, 'Put to work, in a lesson, or set to teach', 'Very often: every time', 3, [("Fine! I'll do it.", 'offended, with a huff before the first word'), ("It's not for you!", 'too loud, too fast, defensive'), ('Must I?', 'haughty, not really against it')]),
  ('Sent on a quest', 0, 'Put into a squad, or lent to a client', 'Very often: every time', 3, [('Me? Well, obviously.', 'haughty, pleased'), ('W-whatever!', 'flustered'), ("Don't slow me down.", 'cocky, brisk')]),
  ('Given a gift', 0, 'A relic to wear, a battle item, a bed in the Infirmary', 'Sometimes: every time', 2, [("I-it's nothing!", 'flustered, voice cracking'), ('Thanks.', 'very small, embarrassed')]),
  ('A fight begins', 1, 'One of the squad, as the enemies stand before them', 'Often: once a fight', 2, [('Stay behind me, idiot.', 'tense, bossy'), ("You'll regret this!", 'fierce, sure of herself')]),
  ('A friend falls', 1, 'One of the squad, when another is knocked out', 'Rare', 1, [('No! Get up, stupid!', 'frightened, shouting')]),
  ('We won', 1, 'One of the squad, after a won fight', 'Often: once a won fight', 2, [('Hah! Too easy.', 'triumphant, out of breath'), ("I wasn't worried!", 'relieved, denying it')]),
 ]),
 ('Faces', 'A short noise as a speech bubble opens, by the face they make: at the week\'s end, coming home, in the paper, at a curio.', [
  ('Calm', 0, 'A bubble with a calm face; setting out; talking to somebody at a curio', 'Very often', 2, [('Hm.', 'a short, unimpressed hum'), ('Mm?', 'a curious little hum')]),
  ('Happy', 0, 'A bubble with a happy face: good news, a level gained, after a fight', 'Often', 2, [('Heh.', 'a small, smug laugh'), ('Haha!', 'a laugh that slips out before she can stop it')]),
  ('Angry', 0, 'A bubble with an angry face; threatening somebody at a curio', 'Often', 2, [('Hmph!', 'an offended huff'), ('Grr!', 'an angry growl through her teeth')]),
  ('Surprised', 0, 'A bubble with a surprised face', 'Sometimes', 1, [('Hah?!', 'a sharp gasp, flustered')]),
  ('Sad', 1, 'A bubble with bad news: a quest failed, somebody left, low spirits. v6 has a sad picture and no noise for it', 'Sometimes', 1, [('Haah...', 'a small, sad sigh')]),
  ('Tired', 1, 'Worn out, or in bed hurt', 'Sometimes', 1, [('Uugh...', 'a long, weary groan')]),
 ]),
 ('Fights', 'Heard over and over, so the common ones get the most clips.', [
  ('Attack', 0, 'Their own blow', 'Constantly: 3 blows in 10', 3, [('Hah!', 'a short, sharp cry of effort'), ('Yah!', 'a quick, fierce cry of effort'), ('Haaah!', 'a cry of effort with all her strength')]),
  ('A big blow', 1, 'Their big move or a perfect hit, with their picture across the screen', 'Often: every time', 2, [('Take this!', 'a fierce shout at full strength'), ('HAAAH!', 'a long battle cry at full strength')]),
  ('Hurt', 0, 'A blow lands on them', 'Constantly: half of the blows', 3, [('Ngh!', 'a sharp grunt of pain'), ('Ow!', 'a yelp through her teeth'), ('Tch!', 'an annoyed hiss of pain')]),
  ('Hit hard', 1, 'A blow takes a third of their health', 'Sometimes: every time', 1, [('Aaagh!', 'a loud cry of pain')]),
  ('Nearly beaten', 1, 'Their health falls under a quarter', 'Sometimes: once a fight at most', 1, [("I'm... fine!", 'out of breath, in pain, stubborn')]),
  ('Knocked out', 1, 'They fall', 'Rare: every time', 1, [('Uhh...', 'a weak groan, fading')]),
 ]),
]
CLIPS = sum(r[4] for g in N for r in g[2]); KINDS = sum(len(g[2]) for g in N)
for g in N:
    for r in g[2]: assert len(r[5]) == r[4], r[0]
if __name__ == '__main__': print(KINDS, 'kinds', CLIPS, 'clips; before', sum(r[4] for g in N for r in g[2] if not r[1]))
