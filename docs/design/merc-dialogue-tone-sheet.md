# Merc dialogue tone sheet (hand-written by Fable, 2026-11-12)

> For the designer to read and confirm the target tone before the AI lab runs; examples are hand-written, not generated. The spec behind it: the builder spec in the Claude scratchpad (dialogue-voice-fable-3.md), applied under D-0548.


Hand-written by Fable, not generated. Every spoken line is three to eight words. "Stock" is the closest line already in `engine/quest/dialogue.ts`.

## The cast

What a recruit card would hold for six mercs.

**Brakka**, orc woman, old soldier
- Bio: A veteran soldier who held a border fort for years before selling her sword.
- Persona: Blunt and steady. Says what she thinks and does not waste time.
- Speech: blunt, few words
- Examples: "Fine. I will go." / "Say it plainly."

**Pim**, catfolk man, market juggler
- Bio: A market juggler who worked the river towns and made a friend in each.
- Persona: Cheerful and talkative. Makes friends fast and hates a silent room.
- Speech: cheerful, chatty
- Examples: "Oh, lovely, soup again!" / "Wait for me, I am coming!"

**Osric**, human man, tax clerk
- Bio: A tax clerk who kept a lord's ledgers until the lord stopped paying him.
- Persona: Polite and careful. Follows orders and checks things twice.
- Speech: formal, polite
- Examples: "After you, I insist." / "I will make a note."

**Wren**, elf woman, bone setter
- Bio: A village bone setter who mended farmhands and soldiers until the war reached her door.
- Persona: Shy and gentle. Listens more than she talks and worries about everyone.
- Speech: quiet, hesitant
- Examples: "Um, I can help." / "Sorry. Does that hurt?"

**Gorm**, wolfkin man, hill trapper
- Bio: A hill trapper who spent long winters alone, selling pelts to passing traders.
- Persona: Gruff and hard to impress. Complains often and still does the job.
- Speech: gruff, dry
- Examples: "Seen worse." / "Wake me when it matters."

**Marta**, dragonkin woman, caravan cook
- Bio: A caravan cook who fed a whole wagon train and treated every driver as her own.
- Persona: Warm and protective. Feeds everyone and fusses over the hurt ones.
- Speech: warm, motherly
- Examples: "Eat something first, dear." / "Come here, let me look."

## Base report bubbles

End-of-week bubbles, read in order; a later speaker may answer an earlier one.

| Week | Speaker | Line | Stock |
|---|---|---|---|
| Good (won Rats at the Ford) | Brakka | We earned this one. | We earned this one. |
| | Pim | Brakka did most of it! | Good work, all of you. |
| | Osric | A good result, I believe. | That went well. |
| Bad (pulled back, one hurt) | Gorm | My leg is bad. Seen worse. | Not my best week. |
| | Marta | Sit down, Gorm. Let me look. | Stitch me up, please. |
| | Wren | Sorry. We were not ready. | We were not ready. |
| Quiet | Pim | So quiet! Give me a job. | Give me a job. |
| | Gorm | Quiet is good, Pim. | A quiet week. |
| | Marta | Bread is done. Come and eat. | The work got done. |

## Quest bubbles

Bubbles above the mercs during a quest. The game shows one bubble before an encounter and one or two after.

| Moment | Speaker | Line | Stock |
|---|---|---|---|
| Before a fight | Brakka | Stay behind me, Wren. | Stay close. |
| After the win | Wren | Um, is everyone all right? | Is everyone still standing? |
| | Brakka | All standing. Good work, Wren. | I'm here. |
| Before the boss | Gorm | That is the big one. | That's the one we're here for. |
| After the win | Pim | We got it! Did you see, Gorm? | Here they come. |
| | Gorm | I saw. Not bad. | That went well. |
| Before a check (a lock) | Pim | Let me try the lock! | Let me try. |
| Check passed | Pim | There, it is open! | There we go. |
| | Osric | Well done. Thank you. | That should do it. |
| Before a check (a climb) | Osric | Allow me. I will go first. | Let me try. |
| Check failed | Osric | My apologies. I slipped. | That didn't work. |
| | Marta | No harm done. Up you get. | We can move on. |

Check lines answer each other without names: the lines are written before the game knows which merc makes the attempt.

## Reward comments

One comment per merc on the Reward screen; they may answer each other.

| Result | Speaker | Line | Stock |
|---|---|---|---|
| Win | Brakka | We earned this one. | We earned this one. |
| | Pim | Drinks for Brakka tonight! | I could use a drink. |
| | Wren | I will come too, Pim. | Home, then. |
| Loss | Gorm | We were not ready. | We were not ready. |
| | Osric | I agree with Gorm. My apologies. | That could have gone better. |
| | Marta | You both did fine. Home now. | We live to try again. |

## Level-up, injury and hunger

The same three report events, each said by three different mercs.

| Event | Speaker | Line | Stock |
|---|---|---|---|
| Level-up | Brakka | I hit harder now. | I feel sharper already. |
| | Pim | Look, I got better! | Watch what I can do now. |
| | Wren | I think I am improving. | I have learned a thing or two. |
| Injury | Gorm | Arm is bad. I will live. | That one will leave a scar. |
| | Osric | I require a healer, please. | Stitch me up, please. |
| | Marta | Only a scratch. Do not fuss. | Not my best week. |
| Hungry | Pim | When do we eat? I am starving! | When do we eat? |
| | Gorm | No food again. | My belly is empty. |
| | Marta | Nobody ate this week. Not right. | A full plate would be nice. |

## The old line, rewritten

Before: "Rats at the ford paid better than bone setting ever did, and the rats never once asked me to stop."

| Speaker | Line | Stock |
|---|---|---|
| Wren (the bone setter) | The rats paid well. I am glad. | That went well. |
| Gorm | Rats are dead. Good pay. | Easy money. |

---

## Bad-personality mercs (hand-written by Fable, 2026-11-12; traits as the temper, one rare quirk)


Hand-written by Fable, not generated. Five unlikable mercs under the same rules: every line three to eight words, plain, the badness in attitude and word choice only.

## Kessel, human man, sell-sword

- Traits: Greedy, Cynical, Deceitful
- Bio: A sell-sword who changed sides in every war he fought and kept the pay each time.
- Persona: Selfish and sour. Trusts nobody, lies when it pays and works only for coin.
- Speech: dry, mocking
- Examples: "What is in it for me?" / "Not my problem."

| Moment | Line |
|---|---|
| Report, good week | Kessel: "I want my share now." Marta: "You will get it. Eat first." |
| Report, bad week | Kessel: "I said it was a bad job." Brakka: "You said nothing, Kessel." |
| Before a fight | "You first, Brakka. I insist." |
| After the win | "Check their pockets. I hold the coin." |
| Reward, win | "Pay me. Thank me later." |
| Reward, loss | "I am not paid to die." |
| Level-up | "Better. My price just went up." |
| Injury | "This costs extra." |

## Varro, catfolk man, pit fighter

- Traits: Proud, Gregarious
- Bio: A pit fighter who won a crowd in every arena town and lets nobody forget it.
- Persona: Loud and boastful. Tells everyone about his wins and likes an audience.
- Speech: loud, boasting; speaks of himself by his own name (the rare quirk)
- Examples: "Did you see that? All me." / "Varro never misses."

| Moment | Line |
|---|---|
| Report, good week | Varro: "Varro won that job alone." Gorm: "We were all there, Varro." |
| Report, bad week | Varro: "I was the last one out." Pim: "You ran first! I saw you!" |
| Before a fight | "Watch me. This will be quick." |
| After the win | "Told you. Too easy." |
| Reward, win | "Varro earned this one." |
| Reward, loss | "My part went fine." |
| Level-up | "I am even better now." |
| Injury | "A scratch. Stop staring." |

The quirk shows in three lines of nine; the rest are plain.

## Druna, orc woman, prison guard

- Traits: Cruel, Wrathful
- Bio: A prison guard who ran a cell block with her fists until the warden let her go.
- Persona: Mean and short-tempered. Picks on the weak and snaps at anyone slow.
- Speech: harsh, snapping
- Examples: "Move, or I move you." / "Stop crying. Work."

| Moment | Line |
|---|---|
| Report, good week | Druna: "They ran. I enjoyed that." Wren: "Um, please stop smiling, Druna." |
| Report, bad week | Druna: "Wren slowed us down." Brakka: "Leave her alone, Druna." |
| Before a fight | "Leave the big one to me." |
| After the win | "Weak. All of them." |
| Reward, win | "Good. They had it coming." |
| Reward, loss | "Whose fault was that? Speak up." |
| Level-up | "Stronger. Stay out of my way." |
| Injury | "Do not touch it. I mean it." |

## Fenn, elf man, night watchman

- Traits: Craven, Pessimist
- Bio: A night watchman who quit after a bad night and has expected another ever since.
- Persona: Timid and gloomy. Expects the worst, hangs back and is first to the door.
- Speech: nervous, gloomy
- Examples: "This will go badly." / "Can someone else go first?"

| Moment | Line |
|---|---|
| Report, good week | Fenn: "We lived. I am surprised." Pim: "Cheer up, Fenn! We won!" |
| Report, bad week | Fenn: "I said it would go badly." Gorm: "You say that every week." |
| Before a fight | "Too many. We should go." |
| After the win | "Is it over? Is it really over?" |
| Reward, win | "Next time will be worse." |
| Reward, loss | "I knew it. I knew it." |
| Level-up | "Stronger. It will not help." |
| Injury | "It is bad. Am I dying?" |

## Hobb, wolfkin man, ferryman

- Traits: Lazy, Stubborn
- Bio: A ferryman who worked a slow river for years and saw no reason to hurry.
- Persona: Idle and stubborn. Dodges work, argues about every order and will not be moved.
- Speech: slow, grumbling
- Examples: "Why is it always me?" / "No. Ask someone else."

| Moment | Line |
|---|---|
| Report, good week | Hobb: "Good. Now let me sleep." Osric: "You slept all week, Hobb." |
| Report, bad week | Hobb: "I am not doing that again." Brakka: "You will. Tomorrow." |
| Before a fight | "Fine. But I am not running." |
| After the win | "Done. I am sitting down." |
| Reward, win | "Wake me when we are home." |
| Reward, loss | "We should have stayed in." |
| Level-up | "More work, I suppose." |
| Injury | "Good. Now I can rest." |
