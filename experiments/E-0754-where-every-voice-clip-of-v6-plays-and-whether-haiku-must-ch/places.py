"""Where every voice clip plays. A row: when | clip kinds, or LINE (read from the written line), or None (silent) | the written line shown beside it (E-0684 key) | new = Claude's proposal | a note.
Read from: voices.md section 4, sound.md, concept-art.md, v6-modules, archetypes.md (313 moments)."""
LINE = 'line'
def r(when, kind, line='', new=0, note=''): return dict(when=when, kind=kind, line=line, new=new, note=note)
OWN = {'greet': 'Greeting | The first time you meet: the reveal, Who stays', 'look': 'You look in on them | On their own page', 'remark': 'Everyday remark | Now and then, in the fort', 'job': 'Put to work | By the skill of that job; a lesson and teaching too', 'quest': 'Sent on a quest | Put in the squad; lent to a client too', 'relic': 'Given a relic | They get it to wear or use'}
P = [
('At the fort', [
 ('You drop somebody somewhere', 'drag-guide/06-dropped.jpg', [
  r('On a job, a lesson, or to teach', 'Given a job', 'own:job'),
  r('In a bed of the Infirmary', 'Thankful', 'orders/Put to bed hurt | A bed in the Infirmary'),
  r('Where they can’t work', 'Refusing', '', 1, 'They fly back and the note says why, as now.'),
  r('Two people swap places', 'Given a job', '', 1, 'Only the one you dragged speaks.')]),
 ('You open their page', 'merc/unit-page-1-merc.jpg', [
  r('The page opens', 'Hello', 'own:look', 0, 'New: when you flip from one person to the next, only the one you stop at speaks.'),
  r('You press their figure again and again', 'Annoyed')]),
 ('You give them something', 'inventory-guide/03-star-used.jpg', [
  r('A relic or a battle item', 'Thankful', 'own:relic'),
  r('An item works: a new star, a level, an injury healed', 'Pleased', '', 1),
  r('A risky star goes down', 'Sad', '', 1)]),
]),
('New people', [
 ('You uncover them', 'opening/reveal-5-five-star-recruit.jpg', [
  r('A recruit greets you on the big card', LINE, 'own:greet', 1, 'Never the Hello clips: 1 in 7 of those already knows you (“You again?!”).'),
  r('A captive says one line', LINE, '', 0, 'By personality, skill and gender, like a recruit’s greeting. The voice is the one they would have as a thrall, so it doesn’t change later.'),
  r('The end, with five bubbles at once', None, '', 1, 'Press a bubble to hear it.')]),
 ('Who stays', 'opening/stays-1-recruit.jpg', [
  r('You press Hire', LINE, 'orders/Hired | Kept in Who stays'),
  r('Dismiss, Capture, Let go', None, '', 1)]),
 ('You choose your own voice', 'character-guide/02-voice.jpg', [
  r('New company: you pick a voice', 'Hello', '', 1, 'Then one Attacking clip, so you hear both sides of it.'),
  r('The Character page, Voice', 'Any', '', 1, 'All 25 kinds to press. The mock still has the six old sounds.')])]),
('Leaving on a quest', [
 ('You choose the squad', 'screens/quest-2-assignment.jpg', [
  r('Put in a seat, or lent to a client', 'Sent on a quest', 'own:quest'),
  r('The squad is filled in one press', 'Sent on a quest', '', 1, 'Only one of them speaks.')]),
 ('The shout', 'screens/quest-7-shout.jpg', [
  r('The first in the squad shouts as they march', LINE, "out/The leader's shout | The front one, as they march", 0, 'The crowd’s cheer after it stays.')]),
 ('The envoy sees them off', 'screens/midquest-13-envoy-speaks.jpg', [
  r('The envoy speaks', None, '', 0, 'Envoys are heard only on their faction’s page.'),
  r('One of the squad answers', LINE, 'envoy/Jarldom envoy | Short and honest')])]),
('On the quest', [
 ('Talking on the way', 'screens/midquest-7-merc-speaks.jpg', [
  r('Setting out, and arriving in the land', LINE, 'out/A plain job'),
  r('Before a fight, before the boss', LINE, 'foes/Bandits'),
  r('After a fight', LINE, 'after/Won | Nothing special happened', 0, 'When two of them speak, the second waits for the first.')]),
 ('At a curio', 'screens/midquest-2-curio-check.jpg', [
  r('They step up to it', 'Leave it to me', 'curio/Stepping up to a curio | Whatever it is: a chest, a person, an animal'),
  r('They talk somebody round', 'Telling', '', 1),
  r('They threaten somebody', 'Angry', '', 1),
  r('It is a person, and it works', 'Pleased', 'person', 1, 'The person at the curio speaks, in one of our voices that suits them.'),
  r('It is a person, and it fails', 'Annoyed', 'person', 1)]),
 ('In a fight', 'screens/midquest-1-fight.jpg', [
  r('They strike: 3 blows in 10', 'Attack'),
  r('They are hit: half of the blows', 'Hurt'),
  r('They fall: every time', 'Knocked out'),
  r('Enemies who are people', 'Attack', 'person', 0, 'Attack as the fight opens, Hurt on a heavy blow and as they fall, from our voices, until enemies get their own (B36).')]),
 ('Their big move', 'screens/midquest-6-move-cut-in.jpg', [
  r('With their picture across the screen', 'Attacking')])]),
('Afterwards', [
 ('Coming home', 'loot/quest-end.jpg', [
  r('Each of the squad says a line, one after the other', LINE, 'home/A good quest')]),
 ('The week’s report', 'screens/week-1-merc-company.jpg', [
  r('Up to four people comment', LINE, 'week/I went up a level', 0, 'All comments are there to read. Each time you open it, one at random speaks and their face moves. Press a face to hear it.')]),
 ('The paper', 'screens/paper-1-quiet-week.jpg', [
  r('A comment under the news, and in the special edition', LINE, 'paper/A wedding', 0, 'The same: all there to read, one at random speaks each time you open it.')]),
 ('A new Prestige tier', 'prestige/tier-1.jpg', [
  r('Five to eight people in the hall', LINE, 'prestige/Tier 10 | Popular', 0, 'One at random speaks, moving. Press the others.')]),
 ('The Embassy', 'screens/building-13-embassy-faction.jpg', [
  r('The envoy greets you as the bubble pops out', 'Any', 'envoy', 0, 'One of ten clips of their own: five while favour is under 10, five from 10 on.')])])]
RULES = ['One voice at a time. Where several people comment, one at random speaks each time you open the screen, and moves while speaking.', 'In quests and other conversations the speaker is seen large in the talk pose, and their bubble pops out as they speak.', 'Leave the screen and the voice stops. Press a face to hear it.', 'One clip as somebody starts to speak, none for the rest of the line.', 'Never the same take twice in a row.', 'By the line: Haiku gives every written line its expression beforehand, and that picks the clip, the face and the pose. When the AI writes a line in the game, it gives the expression with it.', 'Lines the player types: a question gets Asking, all others Telling.']
NONE = 'No voice at all: a fight begins, a friend falls, the fight is won (you turned these down). New: selling somebody, sending somebody away, End week, the calendar, goals and menus.'
