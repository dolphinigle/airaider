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

Check lines answer each other without names: the lines are written before the game knows which merc makes the attempt. (D-0599: the lines after a node are now written from the foreseen facts, so they know who tried and may name them; docs/design/ui-ai.md "Reacting to what happened".)

## Reward comments

One comment per merc on the Reward screen; they may answer each other. (D-0599: the end line is written for how the quest really ended; the stock lines are keyed win, costly win, fail, and a pull-back at the hard stop; D-0730 dropped the retreat line with Retreat.)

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

---

## Personas: the core, not its corollaries (Fable, 2026-11-12; designer: "lies when it pays and works only for coin level of persona is bad ... thats a corollary of his persona")


Read-only; nothing run. The designer is right: "lies when it pays and works only for coin" lists what follows from a persona. The persona is the belief, want or fear those behaviours come from.

## 1. Research

Limits: the Fandom wikis refused automated fetches, so Pillars of Eternity and Battle Brothers text was not retrieved, and the Dragon Age writer notes are paraphrased from a search summary of a fan extraction, not read first-hand.

| Character | The line | What it states |
|---|---|---|
| Bishop, NWN2 | "If you aren't willing to kill for it, how important can it be?" and "I doubt you'll survive, but I will -- and I'm never on the losing side." ([GameBanshee](https://www.gamebanshee.com/neverwinternights2/companions/bishop.php)). A fan wiki has an NPC say he knows only himself and loves no one ([NamuWiki](https://en.namu.wiki/w/%EB%B9%84%EC%88%8D(%EB%84%A4%EB%B2%84%EC%9C%88%ED%84%B0%EB%82%98%EC%9D%B4%EC%B8%A02))). | A creed: survive, owe nothing. |
| Astarion, BG3 | "Driven by fear, Astarion believes the world is divided into a predator-or-prey binary" ([bg3.wiki](https://bg3.wiki/wiki/Astarion)) | A fear, then the belief it produces. |
| Lae'zel, BG3 | "A ferocious warrior zealously devoted to the Lich Queen Vlaakith", out to "prove herself to her queen" ([bg3.wiki](https://bg3.wiki/wiki/Lae%27zel)) | A devotion and a want. |
| Morrigan, Sten, DA:O | Writer notes, paraphrased: survival is Morrigan's first concern; Sten is soft-hearted and hates anyone noticing ([fan extraction](https://planesofduality.tumblr.com/post/630482612139474944/dragon-age-origins-companion-descriptions-and-dev)) | A priority; a hidden side against the surface. |
| Leper, Darkest Dungeon | "This man understands that adversity and existence are one and the same." ([wiki.gg](https://darkestdungeon.wiki.gg/wiki/Heroes_(Darkest_Dungeon))) | A worldview in one sentence. |
| Dwarf Fortress, low trust | "sees others as selfish and conniving" ([DF wiki](https://dwarffortresswiki.org/index.php/Personality_trait)) | A belief about people, generated from a number. |
| Electrochemistry, Disco Elysium | "Go to party planet. Love and be loved by drugs." ([wiki.gg](https://discoelysium.wiki.gg/wiki/Electrochemistry)) | A want, in its own voice. |
| Wildermyth, Loner | "I'd rather to do it myself." ([wiki](https://wildermyth.com/wiki/Personality)) | A stance, in first person. |
| RimWorld, Abrasive (the counter-example) | "NAME always says exactly what's on their mind... That tends to rub people the wrong way." ([wiki](https://rimworldwiki.com/wiki/Traits)) | A behaviour and its effect. Right for a trait chip, thin as a persona. |

**The pattern.** The loved ones state one belief about the world or one want or fear, plainly and specifically, and often one thing that pulls against it. Behaviour is left to follow, so the player recognises it in play. None lists habits.

**What makes a bad one.** Piled adjectives plus a list of behaviours. It repeats the trait chips, gives no reason, and every merc with the same traits reads the same.

This is also the shape of the designer's own first sample (D-0339): "Acts like a himbo, but is actually very smart underneath".

## 2. The formula

One or two short sentences, at most 140 characters.

- **State:** the belief, want or fear the merc's lead trait comes from; then one thing that pulls against it, from a second trait or their old trade.
- **Leave out:** what they do. "Lies when it pays" belongs in the bubbles, where the player sees it happen.

**`v5/src/ai/prompts/recruit.ts`**, replacing the earlier addendum's persona line and samples:

- `'persona: who they are underneath: the belief, want or fear their listed traits come from, then one thing that pulls against it. One or two plain sentences. An unpleasant belief stays unpleasant.'`
- `'Persona (Greedy, Deceitful): Wants enough coin never to need anyone again. Trusts a deal only while she is winning it.'`
- `'Persona (Proud, Gregarious): Needs to be the best in the room and to be seen at it. Fears being forgotten.'`
- `'Persona (Calm, Diligent): Thinks good work speaks for itself. Wants a quiet life more than praise.'`

Nothing else changes. The run prompt reads persona only as attitude, the report prompt never receives it, and the 140-character check stays.

## 3. The eleven personas, rewritten

Traits and speech are unchanged.

| Merc | Traits | New persona |
|---|---|---|
| Brakka | Honest, Calm | Believes plain truth keeps a company alive. Would rather be right than liked. |
| Pim | Gregarious, Kind | Wants everyone to like him and cannot stand a silence. Afraid of being left behind. |
| Osric | Diligent, Humble | Believes rules are what keep people fed. Still not sure he belongs among fighters. |
| Wren | Quiet, Kind | Cannot bear to see anyone hurt. Sure she is the weakest one here. |
| Gorm | Cynical, Diligent | Expects every plan to fail and works hard so it will not be his fault. |
| Marta | Kind, Patient | Treats the company as her family. Fears the day one of them does not come home. |
| Kessel | Greedy, Cynical, Deceitful | Believes nobody helps for free, so neither does he. Hates owing anyone. |
| Varro | Proud, Gregarious | Believes a man is worth what the crowd says. Afraid of the day they stop cheering. |
| Druna | Cruel, Wrathful | Believes the strong take and the weak put up with it. Cannot stand to be laughed at. |
| Fenn | Craven, Pessimist | Sure the worst is coming and that he will face it alone. Wants only to grow old. |
| Hobb | Lazy, Stubborn | Sees no reason to rush toward work or death. Once he has decided, nothing moves him. |

**Speech examples and bubbles: no changes.** They were written from the traits, and they now read as what follows from the persona: Kessel's "What is in it for me?" and "I am not paid to die", Fenn's "Next time will be worse".

## 4. Bio

Keep its current style: the "A/An ..." line is the life so far, in facts; the persona is the inside.

## Sources

- [GameBanshee: Bishop](https://www.gamebanshee.com/neverwinternights2/companions/bishop.php)
- [NamuWiki: Bishop](https://en.namu.wiki/w/%EB%B9%84%EC%88%8D(%EB%84%A4%EB%B2%84%EC%9C%88%ED%84%B0%EB%82%98%EC%9D%B4%EC%B8%A02))
- [LP Archive: NWN2, Bishop](https://lparchive.org/Neverwinter-Nights-2/Update%2031/)
- [bg3.wiki: Astarion](https://bg3.wiki/wiki/Astarion), [Lae'zel](https://bg3.wiki/wiki/Lae%27zel)
- [Dragon Age: Origins companion descriptions, fan extraction](https://planesofduality.tumblr.com/post/630482612139474944/dragon-age-origins-companion-descriptions-and-dev)
- [Wikipedia: Characters of Dragon Age: Origins](https://en.wikipedia.org/wiki/Characters_of_Dragon_Age:_Origins)
- [Darkest Dungeon wiki: Heroes](https://darkestdungeon.wiki.gg/wiki/Heroes_(Darkest_Dungeon))
- [Dwarf Fortress wiki: Personality trait](https://dwarffortresswiki.org/index.php/Personality_trait)
- [Disco Elysium wiki: Electrochemistry](https://discoelysium.wiki.gg/wiki/Electrochemistry)
- [Wildermyth wiki: Personality](https://wildermyth.com/wiki/Personality)
- [RimWorld wiki: Traits](https://rimworldwiki.com/wiki/Traits)
