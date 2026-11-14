# Dialogue inventory (v5, worktree airaider-persona, branch code/persona-archetype @ 8eb60159)

Test (D-0620): "who says that?" Plain talk a real person says out loud. No recited backstory, metaphor, aphorism, punchline, or line built to be quoted. Personality shows in manner only.
Paths are relative to `/home/irvan/airaider-persona/v5/`.

Where players see spoken lines:
- **Greeting**: the speech bubble on a just-met Stranger's card (Unknowns screen, `web/screens/Unknowns.tsx:85`), and the CLI's Met list. Written by the AI (recruit call), else built from stock OPENER + HOOK.
- **Card line**: the merc card's speech bubble (`web/screens/Merc.tsx:396,484`, CLI roster). The AI's first `speechExamples` entry, else the stock CARD table.
- **Everyday remark**: the second `speechExamples` entry. The player never sees it; it is fed to the run calls as a voice sample.
- **Run bubbles**: the Run screen, and the CLI run log as "Name: “...”". AI-written (before and after calls), else stock (ensureDialogue, AFTER).
- **Reward comment**: one per living merc (`web/screens/Reward.tsx:191`, CLI quest). AI-written (after call `reward.end` / `.retreat`), else stock END.
- **Report bubbles**: end of week, by the speaker's face (`web/screens/Report.tsx:204`, CLI `screen.ts:119`). AI-written (report call), else stock REPORT_LINES.
- **Quest hook**: a crier's notice on the board card. No character speaks it, so it is listed for completeness only.
- **Not speech, excluded**: forge, material and theme flavor lines; ability names; Bio; Persona; ticket lines; event flavor; fixture lines in `test/*.test.ts`.

---

## 1. AI prompts (`src/ai/prompts/`)

### 1a. recruit.ts: system line, `recruit.ts:88`
- Who and when: shapes every recruit-call field (greeting, card line, remark).
- Instruction: "You write character cards for a gritty fantasy mercenary game. Plain, concrete words."
- Cleverness ask: "gritty" pulls toward grim, doom-toned lines.

### 1b. recruit.ts: greeting instruction, `recruit.ts:77` (rendered in `test/prompts/recruit.txt:22` and `recruit-quirk.txt:23`)
- Who and when: the AI writes the recruit's first words. They show on the just-met card.
- Instruction: "like a character's first line in a gacha game: their first name, then what they are good at, as an offer ... in plain words; one or two short sentences, eight to sixteen words ... Their traits colour how they say it."
- Cleverness ask: **"like a character's first line in a gacha game"**. A gacha intro is a crafted tagline. **"as an offer"** pushes the "Need X? I do Y." ad-copy shape.

### 1c. recruit.ts: card line and remark instruction, `recruit.ts:78-80` (rendered `recruit.txt:23`, `recruit-quirk.txt:24`, `recruit-captive.txt:22`)
- Who and when: AI-written. The first line is the merc card's bubble. The second is the hidden voice sample.
- Instruction: "two lines in their tone, three to eight words each ... first to that leader looking in on them later, as a {trait} one might say "{dealt CARD_SAMPLE}"; second a plain everyday remark, as "Oh, lovely, soup again!"". The captive variant is "two plain everyday remarks ... as "Fine. I will go." or "Oh, lovely, soup again!"".
- Cleverness ask: none.
- Inline samples:
  - "Fine. I will go." PASS
  - "Oh, lovely, soup again!" PASS

### 1d. recruit.ts: CARD_SAMPLES, `recruit.ts:23-27`
One sample is dealt per call by hash. The snapshot shows the Proud one.
- (Lustful) "Hey cutie, checking up on me?" PASS
- (Greedy) "Boss! Got work for me?" PASS
- (Cynical) "Let me guess. More work?" PASS
- (Craven) "Is something wrong? Did I mess up?" PASS
- (Kind) "You look worn out. Sit a while." PASS
- (Proud) "Hmph. Took you long enough." PASS
- (Lazy) "Shh. I was napping." PASS
- (Wrathful) "What? Who needs hitting?" FAIL (built as a quip)

### 1e. recruit.ts: GREET_SAMPLES, `recruit.ts:29-39`
One sample is dealt per call by hash. The snapshot (`recruit.txt:30`, `recruit-quirk.txt:31`) shows the Mira line.
- (Cynical, Calm; Nature) "Name's Erik. Hear ya looking for someone good with plants?" PASS (designer's anchor)
- (Proud, Brave; Melee) "I am Aldric. Nobody stands against me up close." FAIL (boast tagline, too written)
- (Quiet, Kind; Doctor) "Um, I'm Lina. I can tend your wounds, if you'll have me." PASS
- (Greedy, Gregarious; Negotiation) "Call me Dario! I'll haggle any merchant down. For a cut." FAIL (punchline tag "For a cut")
- (Lazy, Temperate; Cooking) "Bram. I cook. Just don't ask me to run anywhere." FAIL (joke tag, punchline)
- (Zealous, Honest; Spirit) "I am Odile. The gods heal through my hands, and they smite." FAIL (grand, too written)
- (Gregarious, Reckless; Mining) "Hi, I'm Pell! Got rock to break? I love a good dig!" PASS
- (Lustful, Fickle; Ranged) "Name's Vex, cutie. I never miss from range." FAIL (boast tagline)
- (Proud, Kind; Tailoring) "I'm Mira. It's not like I want to mend your clothes or anything!" FAIL (tsundere trope, built to quote)

### 1f. recruit.ts: Persona samples and archetype list (steering, not speech)
- `recruit.ts:15-19`: "Tsundere ice queen with a good heart", "Genki femme fatale", "Diligent klutz".
- `src/engine/data/archetypes.json`: the dealt `what` lines, e.g. `:468` "Snobbish and dismissive of anyone beneath them, which is everyone."
- These are not spoken, but they feed the voice. Anime archetype labels (tsundere, kamidere) invite trope lines like Mira's. Some `what` text is itself written as a quip.

### 1g. run.ts: before call, `run.ts:216, 236-243` (rendered `test/prompts/run.txt:1-13`)
- Who and when: the AI writes one bubble per speaking node before it plays. Shown on the Run screen.
- Instruction: "Plain spoken words, three to eight words per bubble." / "before: one bubble about what lies just ahead." / VOICE: "Each merc's speech and speechExamples set their tone, persona and traits their attitude ... Every bubble is the plain thing that merc would say." / "for the writing level".
- Cleverness ask: none.
- Samples:
  - "Stay close, Isolde." PASS
  - "Give me a moment with this winch." PASS

### 1h. run.ts: after call, `run.ts:251-259` (rendered `test/prompts/run-after.txt:1-17`)
- Who and when: the AI writes one or two bubbles after each node, plus each merc's Reward comment (`end`, `retreat`).
- Instruction: "Plain spoken words, three to eight words per bubble." / "the second speaker may answer, tease or agree with the first" / "what that merc says on the way home, in their own tone".
- Cleverness ask: **"tease"** invites banter and punchlines. The snapshot is solo, so this phrase is not shown there.
- Samples:
  - "Isolde! Stay down, I have this." PASS
  - "Just a rib. I am fine." PASS
  - "Blasted lock. Sorry." PASS
  - "Next round is on me, Isolde." PASS
  - "You owe me a rib." FAIL (punchline)
  - "We were not ready." PASS

### 1i. report.ts: report bubbles, `report.ts:272-277` (rendered `test/prompts/report.txt:5-10`)
- Who and when: the AI writes one bubble per end-of-week speaker, shown on the Report screen.
- Instruction: "Each speaker says one plain remark about their week, three to eight words, in the tone in brackets" / "a later speaker may answer, tease or agree with an earlier one" / "for the level only".
- Cleverness ask: **"tease"**. System line is `common.ts:96`: "gritty fantasy mercenary game. Plain, concrete words."
- Samples:
  - "We earned this one." PASS
  - "Pay me first, Hale!" PASS
  - "A quiet week, thank you." PASS

### 1j. quest.ts: quest hook, `quest.ts:168-169` (rendered `test/prompts/quest.txt:5-6`)
- Who and when: AI-written card text in a crier's voice. No character speaks it.
- Instruction: "Voice: a plain notice a town crier shouts, one breath."
- Cleverness ask: none.
- Samples:
  - "Bandits infest a deep cave rumoured full of riches!" PASS
  - "Hunt the wolf that drags off the miller's goats!" PASS

### 1k. common.ts: CALLOUT, `common.ts:99-102` (exported, used nowhere: dead)
- Instruction: "Voice: arcade callouts: short present-tense lines, **a little wry**."
- Cleverness ask: **"a little wry"**. (The forge and material flavor lines also say "plain and a little wry", but those are not speech.)
- Samples:
  - "The chapel bells ring every night. Make them stop!" PASS
  - "Skeletons rise from the water!" PASS
  - "{m} swims across and ties off a rope." Narration, not counted.

### 1l. atoms.ts: QUIRKS, `src/engine/text/atoms.ts:146-150`
These verbal habits are dealt rarely into speech and shown in one line per call.
- 'often ends a line with ", friend"' PASS
- 'often ends a line with ", eh?"' PASS
- 'gives everyone a nickname' PASS
- 'calls everyone "boss"' PASS
- 'speaks of themselves by their own name' PASS
- 'often says "mark my words"' FAIL (stagey catchphrase)
- 'often starts with "Right then"' PASS
- 'often starts with "Hm."' PASS
- 'tells everyone "easy now"' PASS
- 'calls their weapon "old girl"' FAIL (written gimmick, breeds quips)
- 'says "aye" and "nay"' FAIL (stagey archaic)
- 'often says "by the old gods"' FAIL (lore oath, too written)

---

## 2. Stock lines (AI off, or a late or bad reply): `src/engine/quest/dialogue.ts`

General note: many stock lines avoid contractions ("I am", "We are", "That is me"), which reads stiff. This is not counted as a FAIL on its own.

### 2a. ensureDialogue: before-node fallbacks, `dialogue.ts:24-25`
- Who and when: stock. The squad's first merc (or the check's actor) speaks before a speaking node.
- "That's the one we're here for." PASS
- "Stay close." PASS
- "Here they come." PASS
- "Watch the flank." PASS
- "Let me try." PASS

### 2b. AFTER: after-node fallbacks, `dialogue.ts:45-59`
- Who and when: stock. The merc the fact names, or a squadmate, speaks after a node on the Run screen.
- fell (`:46`):
  - "{n}! No..." PASS
  - "We lost {n}." PASS
  - "{n} isn't getting up." PASS
  - "Rest now, {n}." FAIL (dramatic, too written)
  - "Not {n}. Not like this." FAIL (movie cliché)
- down (`:47`):
  - "{n}! Stay with me!" PASS
  - "Get up, {n}!" PASS
  - "Easy, {n}. I have you." PASS
  - "{n}'s down! Cover them!" PASS
  - "Breathe, {n}. Just breathe." PASS
- hurt (`:48`):
  - "That one went deep." PASS
  - "Ow. That will scar." PASS
  - "I can still walk. Barely." FAIL (punchline beat)
  - "Just a scratch. Mostly." FAIL (punchline beat)
  - "Somebody hold this shut." PASS
- killer (`:49`):
  - "And stay down!" FAIL (action-movie one-liner)
  - "That's the one we came for." PASS
  - "Down it goes." PASS
  - "Done. It's dead." PASS
  - "That's for the job." FAIL (action one-liner)
- close (`:50`):
  - "Too close. Far too close." FAIL (too written, repetition)
  - "Still breathing. Somehow." FAIL (punchline beat)
  - "That nearly had me." PASS
  - "I need a minute." PASS
  - "I saw my grave just then." FAIL (metaphor)
- top (`:51`):
  - "{n}, save some for us!" PASS
  - "Remind me never to anger {n}." FAIL (quip)
  - "{n} did half the work there." PASS
  - "Nice work, {n}." PASS
  - "Where did you learn that, {n}?" PASS
- flawless (`:52`):
  - "Not a scratch on us." PASS
  - "Clean work, that." FAIL (too written, archaic tag)
  - "Easy. Too easy." FAIL (movie cliché)
  - "Was that all of them?" PASS
  - "Barely broke a sweat." PASS
- slow (`:53`), all PASS:
  - "That took forever."
  - "My arms are dead."
  - "They just kept coming."
  - "Finally. That dragged on."
  - "Long fight. I'm spent."
- win (`:54`), all PASS:
  - "Still standing. Good."
  - "That's that."
  - "On we go."
  - "Not bad at all."
  - "Keep moving."
- cut (`:55`), all PASS:
  - "Get back!"
  - "Fall back, now!"
  - "Out! Everyone out!"
  - "Pull back!"
  - "Run!"
- pass (`:56`), all PASS:
  - "That should do it."
  - "There we go."
  - "Easy enough."
  - "Done. Move on."
  - "Told you I could."
- fail (`:57`):
  - "That didn't work." PASS
  - "Well, that went badly." PASS
  - "Not my finest moment." FAIL (wry stock quip)
  - "Don't look at me like that." PASS
  - "Blast it all." PASS
- ends (`:58`), all PASS:
  - "That's as far as we go."
  - "No way through. We turn back."
  - "I'm sorry. That's the end of it."
  - "It's no use. We're done."
  - "That ends it, then."

### 2c. END: Reward comments, `dialogue.ts:90-95`
- Who and when: stock. Each living merc speaks on the Reward screen.
- win (`:91`), all PASS:
  - "We earned this one."
  - "Good work, all of you."
  - "That went well."
  - "I could use a drink."
  - "Easy money."
  - "Home, then."
- costly (`:92`):
  - "We won. It cost us." PASS
  - "Get the healer ready." PASS
  - "Worth it? Ask me tomorrow." FAIL (punchline)
  - "Paid in blood, that one." FAIL (metaphor, doom)
  - "Slowly home, then." FAIL (too written)
- fail (`:93`):
  - "We were not ready." PASS
  - "That could have gone better." PASS
  - "Next time." PASS
  - "I need a rest." PASS
  - "We live to try again." FAIL (aphorism)
- retreat (`:94`):
  - "At least we got out." PASS
  - "Better alive than paid." FAIL (aphorism)
  - "We pull back. This time." FAIL (punchline beat, doom)
  - "Not today, then." PASS
  - "Live to fight another day." FAIL (aphorism)

### 2d. REPORT_LINES: end-of-week bubbles, `dialogue.ts:121-143`
- Who and when: stock. Two or three speakers per week, plus held mercs, by the face on the Report screen.
- death (`:122`):
  - "We lost a good one." PASS
  - "I keep looking for them." PASS
  - "Drink one for the fallen." FAIL (toast cliché, too written)
  - "It should have been me." FAIL (melodrama, doom)
  - "Say their name tonight." FAIL (too written)
- left (`:123`):
  - "One less bed to fill." FAIL (cold quip)
  - "They just walked out." PASS
  - "Can you blame them?" PASS
  - "Who is next, then?" FAIL (doom)
  - "Gone without a word." PASS
- leveled (`:124`), all PASS:
  - "I feel sharper already."
  - "Moved up at last."
  - "I have learned a thing or two."
  - "Ready for more."
  - "Watch what I can do now."
- held (`:125`):
  - "I have more in me. Not today." FAIL (punchline beat)
  - "My heart is not in it." PASS
  - "Give me a reason to try harder." PASS
  - "I know I can do better." PASS
  - "Cheer me up first." PASS
- hurt (`:126`):
  - "It only hurts when I breathe." FAIL (stock joke)
  - "Stitch me up, please." PASS
  - "That one will leave a scar." PASS
  - "Not my best week." PASS
  - "Someone get me a bandage." PASS
- rung (`:127`):
  - "People speak our name now." FAIL (too written)
  - "The company is moving up." PASS
  - "Folk tip their hats at us." PASS
  - "We are somebody now." PASS
  - "Word of us is spreading." PASS
- ticket (`:128`), all PASS:
  - "Look what we brought back!"
  - "Found something worth keeping."
  - "Open it, boss!"
  - "Not a bad haul."
  - "Lucky find, that one."
- rich (`:129`):
  - "Now that is a payday." PASS
  - "Heavy purse this week." PASS
  - "Drinks are on the quest." FAIL (quip)
  - "We should do that again." PASS
  - "The coin was good this time." PASS
- skill (`:130`):
  - "Getting good at this." PASS
  - "My hands know the work now." FAIL (metaphor, too written)
  - "Practice pays off." FAIL (aphorism)
  - "Did you see that?" PASS
  - "One step better." FAIL (too written)
- win (`:131`): the same 6 lines as END win, all PASS.
- loss (`:132`):
  - "We live to try again." FAIL (aphorism)
  - "Next time." PASS
  - "That could have gone better." PASS
  - "At least we got out." PASS
  - "I need a rest." PASS
  - "We were not ready." PASS
- newcomer (`:133`), all PASS:
  - "Still finding my way around."
  - "Nice place you have."
  - "Where do I sleep again?"
  - "Everyone seems friendly enough."
  - "So many new faces."
- built (`:134`), all PASS:
  - "Look at the new place!"
  - "Smells of fresh timber."
  - "The base keeps growing."
  - "Good work on the building."
  - "More room for all of us."
- hungry (`:135`):
  - "When do we eat?" PASS
  - "My belly is empty." PASS
  - "We are short of the basics." FAIL (report-speak, too written)
  - "Water, anyone?" PASS
  - "A little comfort would be nice." PASS
- sank (`:136`):
  - "I feel low today." PASS
  - "Everything feels heavy." PASS
  - "Leave me be today." PASS
  - "I miss better days." FAIL (too written)
  - "Something has to change." PASS
- cheered (`:137`), all PASS:
  - "Good week, all round."
  - "I feel like singing."
  - "Life is not so bad."
  - "Spirits are high!"
  - "I could get used to this."
- lesson (`:138`), all PASS:
  - "I learned something today."
  - "My teacher is hard on me."
  - "Practice, practice."
  - "It is starting to make sense."
  - "Again tomorrow."
- loan (`:139`):
  - "Strange work for strangers." FAIL (wordplay)
  - "Their coin spends the same." FAIL (aphorism)
  - "Glad to be back." PASS
  - "They worked me hard out there." PASS
  - "Good to see home." PASS
- patient (`:140`), all PASS:
  - "The bed is soft at least."
  - "I am healing."
  - "Let me sleep."
  - "Better every day."
  - "The healer has cold hands."
- idle (`:141`), all PASS:
  - "Nothing to do again."
  - "I counted the ceiling beams."
  - "Give me a job."
  - "A quiet week."
  - "I am getting bored."
- work (`:142`):
  - "Honest work." PASS
  - "My back aches." PASS
  - "Another week, another pile." FAIL (aphorism pattern)
  - "The work got done." PASS
  - "Good tools make good work." FAIL (aphorism)

### 2e. OPENER: stock greeting, first half, `dialogue.ts:183-186`
- Who and when: stock, picked by voice. Its result is joined to a HOOK line, so a stock greeting fails when either half fails.
- brash:
  - "Name's {n}." PASS
  - "{n}. Remember it." FAIL (tagline, too written)
- warm:
  - "Hi! I'm {n}." PASS
  - "Call me {n}!" PASS
- timid:
  - "Um, I'm {n}." PASS
  - "I'm {n}, if that's all right." PASS
- dry:
  - "{n}. That's me." PASS
  - "I am {n}." PASS

### 2f. HOOK: stock greeting, second half by best skill, `dialogue.ts:193-215`
- Melee (`:194`):
  - "Need someone up front? I hit hard." PASS
  - "Point me at the enemy. I like it up close." FAIL (action-hero tagline)
- Ranged (`:195`):
  - "Need a sharp eye? I hit what I aim at." FAIL (stock tagline)
  - "I shoot from far off, and I rarely miss." FAIL (too written, boast)
- Magic (`:196`):
  - "I throw spells. Stand back when I do." FAIL (tag punchline)
  - "Need a spell in a fight? I have plenty." PASS
- Spirit (`:197`):
  - "The spirits answer me. I heal and I smite." FAIL (grand, too written)
  - "I call on old powers to mend and to strike." FAIL (grand, too written)
- Nature (`:198`):
  - "Hear you need someone good with plants?" PASS
  - "I can grow just about anything." PASS
- Athletics (`:199`):
  - "Need something climbed or someone chased? That is me." FAIL (too written)
  - "I run fast and climb faster." FAIL (punchline parallel)
- Mining (`:200`):
  - "Got rock that needs breaking? I dig." PASS
  - "Give me a pick and a wall of stone." FAIL (tagline, too written)
- Cooking (`:201`):
  - "Hungry? I cook a fine stew." PASS
  - "I keep bellies full. That is my trade." FAIL (too written)
- Crafting (`:202`):
  - "Anything broken? I can fix it." PASS
  - "I make and mend. Hand me the tools." FAIL (too written)
- Tailoring (`:203`):
  - "Torn cloaks? I sew a fine seam." FAIL (too written, ad copy)
  - "I can stitch you something worth wearing." PASS
- Survival (`:204`):
  - "Lost in the wild? I know the way." PASS
  - "I track, I hunt, I live off the land." FAIL (rhetorical triplet)
- Artistry (`:205`):
  - "Need a song or a show? I am your act." FAIL (too written)
  - "I paint, I sing, I put on a show." FAIL (rhetorical triplet)
- Negotiation (`:206`):
  - "Want a better price? Let me do the talking." PASS
  - "I can talk any merchant down." PASS
- Leadership (`:207`):
  - "Need someone to keep the others in line? I lead." FAIL (clipped tagline)
  - "People follow me. I make them better." FAIL (boast tagline)
- Intimidation (`:208`):
  - "Need someone scared? One look from me does it." FAIL (tough-guy tagline)
  - "People do what I say. They have to." FAIL (punchline)
- Lore (`:209`):
  - "Old runes and riddles? I read them all." FAIL (boast, too written)
  - "I know old books and older secrets." FAIL (wordplay, built to quote)
- Smithing (`:210`):
  - "Need steel worked? Give me a forge." FAIL (tagline)
  - "I make blades that hold an edge." PASS
- Roguery (`:211`):
  - "Locked doors? Not for long." FAIL (punchline)
  - "Locks, traps, pockets. I open them all." FAIL (punchline list)
- Animal Handling (`:212`):
  - "Beasts listen to me. Even the mean ones." FAIL (tag punchline)
  - "I can calm any animal you have." PASS
- Doctor (`:213`):
  - "Hurt? I patch people up." PASS
  - "I tend wounds and sickness. You will need me." FAIL (ominous tag, doom)
- Alchemy (`:214`):
  - "Potions and poisons? I brew both." FAIL (alliterative tagline)
  - "I mix brews that heal, and some that do not." FAIL (punchline)

### 2g. CARD: stock card line by most telling trait, `dialogue.ts:217-243`
- Who and when: stock. The merc card's bubble when the merc has no AI speechExamples.
- Lustful:
  - "Hey cutie, checking up on me?" PASS
  - "Back again? I don't mind." PASS
- Proud:
  - "Hmph. Took you long enough." PASS
  - "Come to admire my work?" PASS
- Cruel:
  - "Got someone for me to hurt?" FAIL (edgy quip)
  - "What is it, boss? I'm busy." PASS
- Greedy:
  - "Is that a pay rise I smell?" FAIL (quip)
  - "Boss! Got coin for me?" PASS
- Wrathful:
  - "What now? Make it quick." PASS
  - "Who's bothering you? I'll handle it." PASS
- Craven:
  - "Is something wrong? Am I in trouble?" PASS
  - "Oh! You scared me, boss." PASS
- Zealous:
  - "The gods watch over us, leader." FAIL (pious, too written)
  - "Ready to serve the cause." FAIL (stock slogan, too written)
- Cynical:
  - "Let me guess. More work." PASS
  - "Checking we are all still alive?" PASS
- Deceitful:
  - "Me? I wasn't doing anything." PASS
  - "Boss! Just the person I wanted." PASS
- Reckless:
  - "Tell me we're heading out!" PASS
  - "Got something dangerous for me?" PASS
- Lazy:
  - "Is it time to eat yet?" PASS
  - "Five more minutes, boss." PASS
- Gregarious:
  - "Boss! Sit down, talk with me!" PASS
  - "There you are! I missed you." PASS
- Quiet:
  - "Oh. Hello, leader." PASS
  - "Did you need me?" PASS
- Kind:
  - "You look tired. Did you eat?" PASS
  - "Good to see you, leader." PASS
- Brave:
  - "Send me out. I'm ready." PASS
  - "Whatever it is, I'll handle it." PASS
- Stubborn:
  - "I'm doing it my way, boss." PASS
  - "Don't bother. My mind's made up." PASS
- Fickle:
  - "Oh, it's you! What's new?" PASS
  - "I've changed my mind again, boss." FAIL (announces its own trait)
- Humble:
  - "Am I doing all right, leader?" PASS
  - "Thank you for checking on me." PASS
- Honest:
  - "All fine here, truly." PASS
  - "I'll tell you straight: all's well." FAIL (announces trait, too written)
- Chaste:
  - "Knock first next time, please." PASS
  - "Everything is in order, leader." PASS
- Diligent:
  - "Almost done here, boss." PASS
  - "Got another job for me?" PASS
- Patient:
  - "Take your time. I'm fine." PASS
  - "All in good time, leader." FAIL (aphorism)
- Calm:
  - "All quiet here, boss." PASS
  - "No trouble on my end." PASS
- Temperate:
  - "Just enough is plenty, boss." FAIL (aphorism)
  - "All's well. I need nothing more." FAIL (too written)
- plain:
  - "Boss. Need something?" PASS
  - "Everything all right, leader?" PASS
  - "Here and ready, boss." PASS

---

## 3. `docs/design/ui-ai.md` (worktree): call list and stale wording
- Call types that produce speech:
  - Reveal: greeting, card line and remark (`:107`).
  - Quest run: before and after bubbles, plus the Reward end and retreat lines (`:106`, `:113-119`).
  - Report bubbles (`:111`, `:179`).
  - The quest card hook is a crier's notice, not speech (`:105`).
  - Forge, Abilities and Theme produce no speech.
- Stale against the code:
  - `:58` still describes a captive greeting "adding a defiant, pleading or sullen tail". Since D-0613 the code gives no captive lines (`dialogue.ts:247`).
  - `:107` still says "a captive's: defiant, pleading or sullen".
  - `:107` says the greeting is "perhaps nodding to how it was met"; `recruit.ts:77` no longer asks for that.
  - `:119` says greetings are dealt "from eight across personalities"; GREET_SAMPLES holds nine.

---

## Count table

| Source | Lines | Fails |
|---|---|---|
| recruit.ts inline samples (`:79-80`) | 2 | 0 |
| recruit.ts CARD_SAMPLES (`:23-27`) | 8 | 1 |
| recruit.ts GREET_SAMPLES (`:29-39`) | 9 | 6 |
| run.ts before samples (`:241-242`) | 2 | 0 |
| run.ts after and reward samples (`:256-259`) | 6 | 1 |
| report.ts samples (`:277`) | 3 | 0 |
| quest.ts crier samples (`:169`), not character speech | 2 | 0 |
| common.ts CALLOUT (`:101`), dead code | 2 | 0 |
| atoms.ts QUIRKS (`:146-150`) | 12 | 4 |
| dialogue.ts ensureDialogue (`:24-25`) | 5 | 0 |
| dialogue.ts AFTER (`:45-59`) | 65 | 13 |
| dialogue.ts END (`:90-95`) | 21 | 7 |
| dialogue.ts REPORT_LINES (`:121-143`) | 107 | 19 |
| dialogue.ts OPENER (`:183-186`) | 8 | 1 |
| dialogue.ts HOOK (`:193-215`) | 42 | 28 |
| dialogue.ts CARD (`:217-243`) | 51 | 9 |
| **Total** | **345** | **89** |

Instruction wording that asks for cleverness:
- `recruit.ts:77` "like a character's first line in a gacha game" and "as an offer".
- `run.ts:253` and `report.ts:273` "tease".
- `recruit.ts:88` and `common.ts:96` "gritty".
- `common.ts:100` "a little wry" (dead code).

## Five worst offenders
1. **`recruit.ts:77`, the greeting instruction.** "like a character's first line in a gacha game ... as an offer" asks for a tagline pitch on every AI greeting.
2. **`recruit.ts:38`, the Mira sample.** "I'm Mira. It's not like I want to mend your clothes or anything!" is a tsundere trope line, and it is the dealt sample rendered in `test/prompts/recruit.txt:30`. Five of the other eight GREET_SAMPLES fail too.
3. **`dialogue.ts:193-215`, the HOOK table.** 28 of 42 lines fail, e.g. "I know old books and older secrets." and "Locks, traps, pockets. I open them all." It supplies every AI-off greeting, so most stock greetings are taglines.
4. **`dialogue.ts:50`, the AFTER close-call row.** "I saw my grave just then." is a metaphor, and 3 of the row's 5 lines fail. Across AFTER, the punchline beats "Barely." / "Mostly." / "Somehow." recur.
5. **`dialogue.ts:92-94` (END) and `:131-132` (REPORT loss).** Aphorism and doom lines on every Reward and Report screen: "Paid in blood, that one.", "Better alive than paid.", "Live to fight another day.", "We live to try again."
