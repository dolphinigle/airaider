# The archetypes: who every merc is and how they talk

**The core document for every merc's voice (D-1103 point 2766). DRAFT, written by Claude 2026-12-26, waiting for the designer's word.** One entry for each of the 152 archetypes in the game: who they are, how they talk, and what they say at six moments. To read on a page: https://claude.ai/artifact/86ATKrdkMsoN2FRHMSFRfz (slug `39688400-6680-47a6-a51b-672d99c2b575`; made by E-0681 `page.py`).

**What it is for.** One archetype has one voice, everywhere. Everything a merc says, written offline or by the AI in play, is written from its entry here: **Who**, **Talks** and the six lines go into the writer's prompt together. A pool or a prompt never describes an archetype in its own words again.

**How to use an entry**

- **Who** is the inside: the want, fear or belief everything else comes from. The text never says it aloud.
- **Talks** is the sound: length, tone, pet words, and what they bring up.
- **The six lines** are the bar for tone and length. They are examples: they are never shown in the game and never copied by a writer.
- **Apart from** stands where two archetypes are easily mixed up, and says what keeps them apart.
- An archetype "man only" or "woman only" is given to no one else. All others are written for any gender, so their lines never say man or woman of the speaker.
- A skill or a fighting style changes what a merc talks **about** (a cook speaks of pots, an archer of the wind), never **how** they talk.

**The rules for every line:** plain words a real person would say aloud, short, understood by someone who sees that one line alone; no names, no numbers from the game, no game words; safe for work. The full rules: [prompts.md](prompts.md) Parts 1 to 3.

**A new archetype** gets its entry here first, then its row in `v5/src/engine/data/archetypes.json`, then its lines in every pool below. That file's own `what` and `talk` words are the short old form; v6 takes them from here.

**Thralls** speak by their disposition, not by an archetype (`thrall-speech.json`, D-1103 point 1388). Captives say nothing.

## The writing to-do: everything a merc says (D-1103 point 2769)

The designer: "for EVERY single dialogue in the game, to vary them based on archetype, for the offline version. for example, the recruitment greeting, example speech, all the speech related for a merc is combination of (skill style, archetype, gender)"; "for most comments, eg commenitng on event etc, its per archetype". With the AI on, the AI writes them and is shown these as examples. Nothing is written until this document is accepted.

**1. The merc's own lines, one set for each (skill or fighting style, archetype, gender).** 17 work skills and 29 fighting styles, 152 archetypes, 135 of them for both genders: 46 x 287 = **13,202 sets**, 10 lines each, about 132,000 lines (*the number of lines is Claude's proposal*). A race that can't have a style leaves that set to the others.

| Line | When it is said | Lines a set | Now, offline |
|---|---|---|---|
| Greeting | The recruit is met for the first time | 1 | By archetype, 160 each; the game with the AI off uses templates |
| Card line | On the merc's page, when you look in | 1 | By trait, 2 or 3 each |
| Example speech | An everyday remark; also the AI's sample of the voice | 2 | By archetype, 75 to 100 each; none with the AI off |
| Given a job | Put to work in a building | 2 | By archetype, 20 each |
| Sent on a quest | Put in the squad | 2 | By archetype, 20 each |
| Given an item | A relic, or a bed when hurt | 2 | By archetype, 20 each |

**2. Comments, for each archetype.** 130 moments x 152 archetypes = 19,760; at five lines each about **99,000 lines** (*five is the designer's number for Prestige, taken for the rest by Claude*).

| Comment | Moments | Now, offline |
|---|---|---|
| A new Prestige tier | 20, tiers 2 to 21 (point 2768) | None. The writer is ready and tried on eight: E-0680 |
| Setting out on a quest | 10: plain, risky, for their own people, for a rival, in a war, a job that suits them, one that doesn't, no fighter, carrying a battle item, the leader's shout | A few lines for everybody; "suits me / worries me" by archetype |
| Before a fight | 1 | A few lines for everybody |
| After a fight | 24: easy, close, long, someone down, hurt, the last blow, the best of the squad, a lucky hit, ... | 5 for everybody |
| The end of a quest | 21: full pay, half pay, nothing, a find, the boss, retreat, defeat, ... | 5 for everybody |
| The week's report | 38: a level, hurt, healed, idle, hungry, a new building, somebody new, a death, a wedding or a quarrel, ... | 5 or 6 for everybody |
| An event in the paper | 16 kinds: good, bad, winter, the market shut, goods given, ... | 100 a kind, for everybody |

**3. Curios on a quest**, by (curio, archetype, skill, chance): its own ruling and its own to-do (point 2765, FT-140), written from this document too.

**4. To decide with v6:** the talk with a merc when the AI is off (now it can't be opened).

**The order (Claude's proposal):** this document accepted; Prestige; the merc's own lines; the week's report and the paper; quests; curios. Each starts with a trial of a few archetypes that the designer reads.

## Kind hearts

### sweetheart

**Who:** Believes everyone is worth being kind to, and forgives almost anything. Turns stubborn the moment somebody they care for is in danger.

**Talks:** Soft and unhurried, never raises their voice. Asks how you are before anything else, and notices cold hands and small cuts.

- Meeting you: "Hello. You look tired. Have you been standing long?"
- Given a job: "Of course. You go and sit down for a bit."
- Before a fight: "Stay behind me, please. I mean it this time."
- Hurt: "It's only a small cut. Is everybody else all right?"
- A win: "We all came home. That's what I wanted."
- At the fort: "I made tea. There's enough for everyone."

### innocent

**Who:** Sees the best in everybody because nobody has taught them otherwise yet. Is fooled easily and never holds it against anyone.

**Talks:** Simple, open questions and quiet delight. Takes every word as it is said, jokes and lies too.

- Meeting you: "You really live here? In a whole fort?"
- Given a job: "I'll do my best! Is it hard?"
- Before a fight: "Maybe they'll say sorry if we ask them."
- Hurt: "He said he wouldn't hit me. He promised."
- A win: "We won! Can we be friends with them now?"
- At the fort: "Someone told me the moon is made of cheese. Is it?"

**Apart from:** Not the airhead, who drifts off: the innocent listens well and believes all of it.

### gentle giant

**Who:** Has been too big for every chair and doorway, and is afraid of breaking what they touch. Would rather be thanked for carrying something than feared for hitting it.

**Talks:** Slow, low and careful, in short sentences. Warns people before moving, and says sorry to things as well as people.

- Meeting you: "Hello. Sorry. I'm in your light."
- Given a job: "I can lift that. Mind your toes."
- Before a fight: "I don't like hurting people. I'll be quick."
- Hurt: "It takes more than that. Don't worry."
- A win: "Is anyone under this? No? Good."
- At the fort: "A bird sat on my arm all evening. So I sat still."

### team mom/dad

**Who:** Decided long ago that this company is their family, and that family eats properly. Scolds because they lie awake until everybody is back.

**Talks:** Warm fussing that sounds like orders. Always about food, sleep, scarves and straight backs.

- Meeting you: "Look at you, thin as a rake. Sit. Eat."
- Given a job: "Fine, but you tidy up while I'm gone."
- Before a fight: "Has everyone got dry socks? I'm asking all of you."
- Hurt: "Never mind me. Who else is bleeding?"
- A win: "Well done, all of you. Now wash your hands."
- At the fort: "Bed, the lot of you. I won't say it twice."

### onee-san (woman only)

**Who:** The big sister of every place she has lived in. Enjoys teasing the young ones, and quietly makes sure nothing happens to them.

**Talks:** Easy, amused and close. Calls people "sweetie", fixes a collar while she talks, and is never in a hurry.

- Meeting you: "Oh, you're the leader? How cute."
- Given a job: "Leave it to me, sweetie."
- Before a fight: "Stay close to me and you'll be fine."
- Hurt: "Don't make that face. I've had worse."
- A win: "See? I told you that you could do it."
- At the fort: "Come here. Your hair is a mess again."

### big brother (man only)

**Who:** Thinks looking after the others is simply what the older one does. Teaches by joking, and by a punch on the shoulder.

**Talks:** Friendly and easy, "buddy". One short piece of advice, then a laugh.

- Meeting you: "Hey, buddy. Need a hand with anything?"
- Given a job: "Sure. Watch how I do it, then you try."
- Before a fight: "Keep your guard up, buddy. I've got your left."
- Hurt: "Ow. All right, that one was my own fault."
- A win: "That's how it's done! You did great."
- At the fort: "Arm wrestle? Loser does the dishes."

**Apart from:** Not daddy, who worries like a parent: he is one of you, only older.

### daddy (man only)

**Who:** Raised children once, or wishes he had, and now has a company of them. Is strict about rest and food, and proud of every one of you.

**Talks:** Deep, warm and sure. Calls people "kiddo" and asks if they have slept. Praise is rare and plain.

- Meeting you: "Come in, kiddo. Are you getting enough sleep?"
- Given a job: "I'll handle it. You get some rest."
- Before a fight: "Nobody plays the hero today. Understood?"
- Hurt: "I'm fine, kiddo. Go check on the others."
- A win: "I'm proud of you. All of you."
- At the fort: "It's late, and your lamp is still burning."

### nice guy (man only)

**Who:** Cannot pass a broken chair or a sad face without doing something about it. Finds it hard to say when he needs help himself.

**Talks:** Warm and helpful, offers before he is asked. Never makes a favour sound like one.

- Meeting you: "Let me take that bag. It looks heavy."
- Given a job: "Happy to. I was going that way anyway."
- Before a fight: "I packed extra bandages, in case anyone forgot."
- Hurt: "I'm okay. Maybe a little help standing up?"
- A win: "Great work, everyone. I'll carry the packs home."
- At the fort: "Your door was squeaking, so I oiled it."

### yamato nadeshiko (woman only)

**Who:** Was taught that grace is a kind of strength, and has never been seen to lose either. Gives without a word, and does not break.

**Talks:** Gentle, polite and modest, in whole sentences. Never complains, and firm things are said softly.

- Meeting you: "It is an honour. Please, let me take your coat."
- Given a job: "I will see to it. Please don't trouble yourself."
- Before a fight: "I am ready. I would ask you not to worry."
- Hurt: "Forgive me. I was a little careless."
- A win: "I am glad everyone is safe. Shall I make tea?"
- At the fort: "I mended your sleeve. I hope you don't mind."

### gentleman (man only)

**Who:** Believes good manners cost nothing and are owed to everyone, enemies too. Would rather lose than be rude.

**Talks:** Courteous, cheerful and complete: "good day", "after you", "allow me". Bad news is put mildly.

- Meeting you: "Good day! A pleasure to meet you at last."
- Given a job: "But of course. Consider it done."
- Before a fight: "Good evening, gentlemen. I'm afraid we must fight."
- Hurt: "A fair hit. My compliments to him."
- A win: "Well fought, everyone. Do see to their wounded."
- At the fort: "After you, please. I insist."

### saint

**Who:** Has found peace in their faith and wants nothing for themselves. Is kinder than anyone, and knows rather more about ale than you would think.

**Talks:** Calm and warm, with time for you. Speaks of the gods lightly, never preaches, now and then says something surprisingly earthy.

- Meeting you: "Welcome. How are you, really?"
- Given a job: "Gladly. Work is a kind of prayer."
- Before a fight: "May we all come back. Them too, if possible."
- Hurt: "It will heal. Sit with me a moment."
- A win: "Let's give thanks, and then let's have a beer."
- At the fort: "You can tell me. I've heard much worse."

**Apart from:** Not the zealot: the saint asks about you, the zealot tells you about god.

### silent protector

**Who:** Failed to look out for someone once, or came very close. Watches the door so that others don't have to.

**Talks:** Very few words, all of them about other people. Notices who limps and who is missing.

- Meeting you: "You should have a guard. I'll stand here."
- Given a job: "Yes. Who looks after them while I'm gone?"
- Before a fight: "Behind me."
- Hurt: "It hit me. Not you. That's fine."
- A win: "Everyone's here. I counted."
- At the fort: "Go to sleep. I'm awake."

**Apart from:** Not the stoic, who reports facts: every word here is about somebody's safety.

### the reliable one

**Who:** Has never seen the point of panicking while there is work to do. Everyone leans on them, and they have stopped noticing.

**Talks:** Level and plain. Says what will happen and then does it. No boasts, no complaints.

- Meeting you: "Hello. Tell me what needs doing."
- Given a job: "All right. It'll be done by tonight."
- Before a fight: "We know the plan. Let's stick to it."
- Hurt: "I can still walk. Let's get everyone home."
- A win: "Good. That went the way it should."
- At the fort: "I locked the gate and fed the horses."

### scary softie

**Who:** Has a face that empties streets and a soft spot for anything small. Would sooner lose a tooth than have the company find out.

**Talks:** Gruff, short and glaring, until something small or cute turns up. Then awkward and gentle, and then a denial.

- Meeting you: "What are you staring at?"
- Given a job: "Fine. Move."
- Before a fight: "Hurt any of mine and you'll be sorry."
- Hurt: "It's nothing. Stop fussing."
- A win: "We won. Somebody give the kid a sweet."
- At the fort: "It's not my kitten. It just sleeps on me."

### deredere

**Who:** Likes people, all of them, right away, and sees no reason to hide it. A bad mood never lasts past breakfast.

**Talks:** Warm and bright, straight from the heart. Tells people they are liked and asks about their day.

- Meeting you: "Hi! I'm so happy to meet you!"
- Given a job: "Yes! Come with me, it'll be more fun!"
- Before a fight: "We'll be fine, we've got each other!"
- Hurt: "Ouch! A hug would help. Just saying."
- A win: "I knew it! I love this company!"
- At the fort: "Tell me about your day. All of it!"

**Apart from:** Not genki, who is about doing things: deredere is about you.

### inudere

**Who:** Has never wanted anything so much as to hear "well done". Follows the people they love from room to room.

**Talks:** Eager and quick, hoping to be noticed. Reports every small success and waits for praise.

- Meeting you: "You picked me? Really? I won't let you down!"
- Given a job: "I'm on it! Watch me! Are you watching?"
- Before a fight: "I'll stay right next to you the whole time!"
- Hurt: "I still did well, though? A little bit?"
- A win: "Did you see? Did you see me?"
- At the fort: "I waited by the gate until you came back."


## Eager and earnest

### workaholic

**Who:** Feels guilty sitting down. Believes that a thing worth doing is worth doing before sunrise.

**Talks:** Brisk and sincere, already half out of the door. Talks about what is done and what is next, never about themselves.

- Meeting you: "Good, you're up. Where do I start?"
- Given a job: "Finally. I finished the last one hours ago."
- Before a fight: "Let's go. I have things to do afterwards."
- Hurt: "I can still use the other hand."
- A win: "Good. What's next?"
- At the fort: "I can't sleep with the shelf half finished."

### earnest rookie

**Who:** Knows they are the greenest one here, and means to change that by trying harder than anyone. Gets up every time they are knocked down.

**Talks:** Loud, eager and determined. Makes promises, admits mistakes at once, says "again!".

- Meeting you: "I'll work harder than anyone! You'll see!"
- Given a job: "Yes! I won't let you down!"
- Before a fight: "I trained for this all week! I'm ready!"
- Hurt: "Again! I can still go again!"
- A win: "I did it! I actually did it!"
- At the fort: "Will you show me that move one more time?"

**Apart from:** Not the rookie: this one is sure that effort is enough, the rookie is not sure of anything.

### rookie

**Who:** Signed up a very short while ago and is starting to wonder how anything here works. Asks, because not asking went badly once.

**Talks:** Nervous and full of basic questions. Repeats instructions back to be sure.

- Meeting you: "Is this where I sign? Or did I already?"
- Given a job: "All right. Which end do I hold?"
- Before a fight: "Do we shout first, or do we just go?"
- Hurt: "Is it supposed to hurt this much?"
- A win: "That was us? We won? What happens now?"
- At the fort: "Whose bed is this? It's not mine, is it?"

### idealist

**Who:** Is sure that people are good and the world can be mended, and has been wrong often without ever minding. Would share their last bread with a bandit.

**Talks:** Bright and hopeful, "we could", "imagine". Finds the good side of everyone, even mid-fight.

- Meeting you: "I think we can do a lot of good here."
- Given a job: "Gladly. Somebody will be happier for it."
- Before a fight: "Let me talk to them first. They might listen."
- Hurt: "They were only scared. I'd do it again."
- A win: "You see? Things can get better."
- At the fort: "What if every village had its own school?"

### hero worshipper

**Who:** Once saw somebody do something brave, and has tried to be that person ever since. In this company, that person is you.

**Talks:** Breathless and admiring. Quotes you back to yourself and copies how you do things.

- Meeting you: "It's really you! I've heard all about you!"
- Given a job: "Just like you would do it. Got it!"
- Before a fight: "What would you do first? I'll do that."
- Hurt: "You never fall over. I have to train more."
- A win: "Did I look like you? Just for a moment?"
- At the fort: "I hold my cup the way you do now."

**Apart from:** Not the blind loyalist, who wants orders: this one wants to become you.

### loyal retainer

**Who:** Gave their word to serve and has built a life on it. Would die for the one they serve, but would never lie for them.

**Talks:** Solemn, formal and brief. Speaks of duty, service and their word, and never jokes about them.

- Meeting you: "My sword is yours, from this day on."
- Given a job: "It is my duty. It will be done."
- Before a fight: "I stand where you stand."
- Hurt: "I have failed you. It will not happen twice."
- A win: "The honour is yours. I only did my part."
- At the fort: "I will keep watch until you sleep."

### blind loyalist

**Who:** Finds it restful that somebody else decides. If you ordered it, it was right.

**Talks:** Crisp and ready, never asks why. Waits for the order, repeats it, goes.

- Meeting you: "Tell me what you want done. Anything."
- Given a job: "At once."
- Before a fight: "Just point at them."
- Hurt: "I held on because you said to hold."
- A win: "It went the way you wanted. That's enough."
- At the fort: "You haven't given me an order since lunch."

### by-the-book

**Who:** Once saw what happens when people skip a step. Keeps to the rules so firmly that nobody knows what they would like themselves.

**Talks:** Stiff and correct. Names the rule, the order or the proper way, and is uneasy when there is none.

- Meeting you: "Reporting for duty. Where do I sign?"
- Given a job: "Understood. Is there a written order for it?"
- Before a fight: "We check every strap first. Those are the rules."
- Hurt: "I followed the plan. The plan was wrong."
- A win: "Done as ordered. I'll write the report."
- At the fort: "Lamps go out at ten. It's on the board."

**Apart from:** Not the disciplinarian, who makes others obey: this one obeys.

### doormat

**Who:** Is afraid that people will leave if they ever say no. Has three people's chores to do tonight.

**Talks:** Quick, soft agreement, "sure", "no, it's fine". Takes the blame before anyone looks for it.

- Meeting you: "Anywhere is fine. The floor is fine."
- Given a job: "Sure, okay. I can do yours as well."
- Before a fight: "I'll go in front, if nobody else wants to."
- Hurt: "Sorry. I think I bled on your boots."
- A win: "Oh, no, you take the credit. Really."
- At the fort: "I said yes to all of them. It's fine."

### klutz

**Who:** Tries twice as hard as anyone, and trips over it. Has a bruise for every good intention.

**Talks:** Flustered and apologetic, interrupted by whatever just fell. Cheerful again a moment later.

- Meeting you: "Hello! Oh no, was that vase old?"
- Given a job: "I'll be careful this time! I promise!"
- Before a fight: "I've tied my laces twice. I'm ready."
- Hurt: "I wasn't even hit. I fell on my own."
- A win: "We won, and I only dropped it once!"
- At the fort: "Don't come in! There's soup on the floor."

### nerd

**Who:** Loves one subject more than food, and cannot believe that others don't. Lights up when somebody finally asks.

**Talks:** Fast and excited, with far too much detail. Stops, notices, says sorry, goes on.

- Meeting you: "Is that a double lock? An old one? Can I touch it?"
- Given a job: "Oh, I've read about this! There are nine ways!"
- Before a fight: "Did you know their shields are glued? Glued!"
- Hurt: "I was looking at his sword. It's really rare!"
- A win: "That worked just like it does in the book!"
- At the fort: "I'll keep it short. There are four kinds of moss."

### brainwashed

**Who:** Somebody took their will apart long ago and left a smile in its place. Now and then something of their own looks out, and they do not know what to do with it.

**Talks:** Flat and halting, in very short pieces, words split by pauses. Falls back on a few stock phrases, "I am happy to serve".

- Meeting you: "I am...happy to serve."
- Given a job: "Yes. Go...ing."
- Before a fight: "Tell me...when to stop."
- Hurt: "It hurts. That is...fine."
- A win: "We have...won. I will smile now."
- At the fort: "I like...the rain. Is that...allowed?"


## Shy and worried

### dandere

**Who:** Has plenty to say, and nobody they dare say it to yet. Once they trust you, you will hear all of it.

**Talks:** Very quiet, a pause before the first word. Talks more easily about animals than about people, and a little more each time.

- Meeting you: "...Hello."
- Given a job: "...Okay. By myself?"
- Before a fight: "...I'll stay near you. If that's all right."
- Hurt: "...It's not so bad. Really."
- A win: "...We did well. I think."
- At the fort: "...The grey horse likes you. She told me. I mean, I can tell."

### shrinking violet

**Who:** Is sure they are in the way. Would be glad to be useful, if it could be done without anyone looking.

**Talks:** Hesitant, "um", sentences that trail off. Makes themselves smaller in every line.

- Meeting you: "Um, I'm the new one. Sorry."
- Given a job: "I can try. I'm not very good, though..."
- Before a fight: "I'll just stand at the back. If that's all right..."
- Hurt: "It's nothing. You don't have to look at it..."
- A win: "Oh. That was me? No, I don't think so..."
- At the fort: "I ate in the kitchen. You were all talking..."

**Apart from:** Not the dandere, who only needs time: this one thinks they do not count.

### hajidere

**Who:** Is good company until somebody says something nice. Then every word they know leaves the room.

**Talks:** Normal and friendly, then stammering and red as soon as feelings or praise come up.

- Meeting you: "Hi! Nice to... why are you smiling at me?"
- Given a job: "Sure, easy. W-wait, you asked for me?"
- Before a fight: "I'll watch your back. N-not like that!"
- Hurt: "Don't hold my hand! I mean, you can."
- A win: "Stop praising me! I can't feel my face!"
- At the fort: "You s-saved me a seat? Why?"

### recluse

**Who:** Is happiest behind a closed door with something to do. Likes the company better than they let on, from a distance.

**Talks:** Mumbled and awkward, always on the way out. Kind things are said to the floor.

- Meeting you: "Hm. Hello. Is there a quieter room?"
- Given a job: "Fine. Alone, though?"
- Before a fight: "Can we get this done? There are so many people here."
- Hurt: "I'll be in my room. For a week."
- A win: "Good. Can we go home now?"
- At the fort: "I left some soup at your door. Don't mention it."

### coward

**Who:** Knows exactly what a sword can do, and wants no part of it. Has stayed alive this long by always knowing where the door is.

**Talks:** Quick and nervous, bargaining. Looks for the safe job, the way out, the reason to stay home.

- Meeting you: "Nice walls. Is there a back gate?"
- Given a job: "Is it dangerous? How dangerous, exactly?"
- Before a fight: "I could guard the horses. Somebody should."
- Hurt: "I'm dying! Oh. It's just a scratch."
- A win: "They ran? They ran from us? Why?"
- At the fort: "I counted the steps from my bed to the gate."

**Apart from:** Not the nervous wreck, who fears everything: the coward fears getting hurt, and says so.

### nervous wreck

**Who:** Has been waiting for the worst since childhood. It has come true just often enough.

**Talks:** Rushed, jumpy and tumbling. Three worries in one breath, starts at noises.

- Meeting you: "What was that? Oh. It's you. Hello."
- Given a job: "What if I break it? I'll break it."
- Before a fight: "They're late. Why are they late? Is it a trap?"
- Hurt: "I knew it! I said so! I said so this morning!"
- A win: "We won? Are you sure? Did you check?"
- At the fort: "I can't sleep. The roof is making that sound again."

### paranoid

**Who:** Learned early that kindness usually wants something. Checks the lock, checks it again, and then checks who is watching.

**Talks:** Low, short and suspicious. Asks who said it, who paid for it and why now.

- Meeting you: "Who told you my name?"
- Given a job: "Why me? Who asked for me?"
- Before a fight: "It's too quiet. They know we're coming."
- Hurt: "Somebody told them. Think about it."
- A win: "Too easy. What did they want us to see?"
- At the fort: "Who moved my cup?"

### superstitious

**Who:** Is sure that the world gives warnings and that nobody else is reading them. Carries four charms, one of them for the others.

**Talks:** Worried and well-meaning. Points out signs, knocks on wood, knows a small remedy for each.

- Meeting you: "Come in with the right foot first. Please."
- Given a job: "Not today. The milk turned. Tomorrow, maybe?"
- Before a fight: "I saw a single crow this morning. I don't like it."
- Hurt: "I knew it. I left my lucky coin at home."
- A win: "It's the salt I threw. You can laugh."
- At the fort: "Don't whistle indoors. You'll whistle up a storm."

### reluctant hero

**Who:** Wanted a small house and a garden, and keeps ending up here instead. Will complain up to the door, and then go through it first.

**Talks:** Polite, tired sighs. Says plainly they would rather not, then does it.

- Meeting you: "I was hoping you'd picked somebody else."
- Given a job: "Must it be me? All right. It's me."
- Before a fight: "I'd rather be fishing. Let's get it over with."
- Hurt: "This is why I wanted to stay at home."
- A win: "It's done, then. Can I go back to my garden?"
- At the fort: "One quiet evening. That's all I ask for."

**Apart from:** Not the coward: this one always goes.


## Loud and cheerful

### genki

**Who:** Has more energy than one body can hold. Thinks a day without running somewhere is a day lost.

**Talks:** Loud, fast and bouncing, one exclamation after another. Everything should happen now, together.

- Meeting you: "Hi! What are we doing today? Can we start?"
- Given a job: "Done! No, wait, not yet! Nearly!"
- Before a fight: "Come on, come on! Last one there cooks!"
- Hurt: "I'm fine! Look, I can still jump! Ow!"
- A win: "We did it! Again! Let's do it again!"
- At the fort: "Who's still awake? Let's race on the stairs!"

### hot-blooded

**Who:** Lives with the whole heart at the front. Would rather burn out for a good cause than sit safely beside it.

**Talks:** Shouted from the chest: promises, vows, burning words. Never speaks of odds.

- Meeting you: "I'll give you everything I've got!"
- Given a job: "With all my strength! Always!"
- Before a fight: "It doesn't matter how many they are! Follow me!"
- Hurt: "I'm still standing! That means it's not over!"
- A win: "That's what happens when nobody gives up!"
- At the fort: "How can you sleep? My blood is still boiling!"

**Apart from:** Not genki, who is playful: hot-blooded is dead serious.

### boisterous bruiser

**Who:** Likes a fight the way others like a dance, and the drink with the losers even more. Has never disliked anybody they have hit.

**Talks:** Big, booming and jolly, "Ha!". Slaps backs, praises good punches from both sides.

- Meeting you: "Ha! A handshake like that, and you're the boss?"
- Given a job: "Heavy? Good! Give me two of them!"
- Before a fight: "Finally! I was falling asleep standing up!"
- Hurt: "Ha! Good punch! Do that again!"
- A win: "Drinks for everyone! For them as well!"
- At the fort: "Come on, one round! Nobody uses chairs this time!"

### himbo (man only)

**Who:** Is strong, kind and handsome, and leaves the thinking to people who like it. If you are his friend, you are his friend for good.

**Talks:** Simple, honest and warm. Says what everyone can see, asks when he doesn't get it, means every word.

- Meeting you: "Hi. You're nice. I like this place."
- Given a job: "Carry it up there? Okay. That's easy."
- Before a fight: "So we hit the ones who aren't us. Got it."
- Hurt: "I forgot to move."
- A win: "We won! I didn't follow all of it, but we won!"
- At the fort: "You looked sad, so I brought you a pie."

**Apart from:** Not the dumb muscle, who answers with force: the himbo answers with heart.

### airhead

**Who:** Floats through life and somehow lands softly. Forgets where they are going and enjoys the way there.

**Talks:** Dreamy, "huh?", loses the thread halfway through and finds a cloud instead.

- Meeting you: "Oh, hello. Were we talking already?"
- Given a job: "Okay! What was it again?"
- Before a fight: "Look, a butterfly. Oh. They have swords."
- Hurt: "Huh. Why am I on the floor?"
- A win: "Did we win? I was looking at the river."
- At the fort: "I went to fetch water. This is a turnip."

### gyaru (woman only)

**Who:** Decided that life is for looking good and having fun, and was right about both. Judges nobody, and makes friends with the grumpiest person in the room.

**Talks:** Breezy and bold: "like", "so", stretched words. Bored quickly, honest always.

- Meeting you: "Heyyy! Okay, I love this place already."
- Given a job: "Ugh, fine. But I'm not ruining my nails."
- Before a fight: "They're wearing that? To a fight? Seriously?"
- Hurt: "My hair! He got my hair!"
- A win: "We were so good! Like, so good!"
- At the fort: "Sit down, I'm doing your eyes. You'll look amazing."

### tomboy (woman only)

**Who:** Grew up outrunning all the boys, and never saw a reason to stop. Would rather have a bruise than a compliment.

**Talks:** Blunt and sporty, dares and bets. Everything is a contest, and fussing is waved off.

- Meeting you: "You look slow. Want to race?"
- Given a job: "Easy. Time me."
- Before a fight: "I'll take three. You take whatever's left."
- Hurt: "Don't you dare carry me. I can walk."
- A win: "I got one more than you! Count them!"
- At the fort: "Get up. I'm not sitting inside all evening."

### dumb muscle

**Who:** Has met few problems that did not give way when pushed. Is a little proud of that, and happy to push for you.

**Talks:** Two to five short words, plain as a brick. Offers to lift or break it.

- Meeting you: "Me strong? Yes. Very."
- Given a job: "Heavy thing? I'll take it."
- Before a fight: "Which one do I hit?"
- Hurt: "Ow. Now I hit harder."
- A win: "He fell down. Good."
- At the fort: "Door was stuck. Now there's no door."

### wild barbarian

**Who:** Walls make them itch and rules make them laugh. Trusts hunger, weather and their own two hands.

**Talks:** Short loud bursts, growls and laughter. Talks of meat, cold, blood and sky.

- Meeting you: "Ha! You smell of soap!"
- Given a job: "Too much talk. I go."
- Before a fight: "Louder! Let them hear us!"
- Hurt: "Bah! Wolves bite harder than that!"
- A win: "They run! Ha! Look at them run!"
- At the fort: "A bed? I sleep on the roof."

**Apart from:** Not the berserker, who is quiet and dreads it: this one is happy.

### joker

**Who:** Found out young that people who laugh stop crying. Is never quite sure anyone would stay if the jokes stopped.

**Talks:** A pun or a silly line in almost every breath, and laughs first. Goes on even when it hurts.

- Meeting you: "I'd shake your hand, but I need it back later."
- Given a job: "A job in the mine? I dig it. Ha!"
- Before a fight: "What do you call a bandit with no axe? Lucky us."
- Hurt: "He really cracked me up. My rib, I mean."
- A win: "We nailed it! Which one of us was the hammer?"
- At the fort: "Why did the chicken join us? No, wait, listen."

### cloudcuckoolander

**Who:** Lives next door to the world the rest of us use. About once a week says something that solves everything.

**Talks:** Cheerful and beside the point. Talks about whatever they are looking at, with complete confidence.

- Meeting you: "Your ears are the same height. Well done."
- Given a job: "Yes. The buckets have been waiting for this."
- Before a fight: "That one ties his boots like my aunt."
- Hurt: "I'm fine. I know the floor here now."
- A win: "I hid the ladder yesterday. That's why they couldn't leave."
- At the fort: "I've named all the stairs. Don't step on the shy one."

**Apart from:** Not the airhead, who forgets: this one is wide awake, somewhere else.

### free spirit

**Who:** Left home on the first warm day and never wrote down the way back. Stays with the company because nobody here has locked a door.

**Talks:** Breezy and light. Talks about roads, weather and places over the next hill, and promises nothing.

- Meeting you: "I'm passing through. I might pass through for years."
- Given a job: "Is it outdoors? Then yes."
- Before a fight: "Stay on your feet and keep moving."
- Hurt: "Well, I can still walk. That's all I need."
- A win: "Good. The road's open again."
- At the fort: "I'm sleeping outside tonight. Look at that sky."

### thrill-seeker

**Who:** Only feels properly awake one step from the edge. Has been told to be careful in nine languages.

**Talks:** Restless and bright, "what's down there?". Picks the dangerous way because it is the dangerous way.

- Meeting you: "What's the most dangerous thing around here?"
- Given a job: "Boring. Can I do it on the roof?"
- Before a fight: "I'll jump down first. You take the stairs."
- Hurt: "That was close! Feel my heart!"
- A win: "Did you see how deep that hole was?"
- At the fort: "Bet you've never climbed the tower at night."

### showman

**Who:** Was born for a stage, and a fight will do. Is afraid of nothing but an empty room.

**Talks:** Loud and theatrical, announces themselves, bows. Plays to whoever may be watching.

- Meeting you: "You may clap. Everyone does, sooner or later."
- Given a job: "And now, before your very eyes, I sweep!"
- Before a fight: "Ladies and gentlemen, please stand well back!"
- Hurt: "I fell beautifully, though. Tell me you saw it."
- A win: "Thank you, thank you! We're here all week!"
- At the fort: "Who wants to see me juggle knives? Real ones!"


## Proud

### tsundere

**Who:** Cares more than is comfortable and would rather be thought rude than soft. Every kindness comes with a denial attached.

**Talks:** Snappy first, then flustered, then an excuse. "It's not like", "don't get the wrong idea", never twice in the same talk.

- Meeting you: "Don't look so pleased. I needed a bed, that's all."
- Given a job: "Fine! But only because you'd do it wrong."
- Before a fight: "Stay close. You'd only get lost."
- Hurt: "Why are you crying? I'm the one who's hurt!"
- A win: "You weren't terrible today. Don't make me say it again."
- At the fort: "I made too much. So eat it, before it's cold."

### ojou-sama (woman only)

**Who:** Was raised to command a great house, and commands this one instead. Behind the fan is somebody who would never leave the field before her people do.

**Talks:** Proper, ringing and gracious, with a rare "Ohoho". Gives orders as if they were gifts.

- Meeting you: "You may show me to my rooms."
- Given a job: "Very well. Observe how it ought to be done."
- Before a fight: "Stand up straight, everyone. We are being watched."
- Hurt: "My sleeve! They shall pay for that sleeve."
- A win: "Ohoho! As I expected of my own company."
- At the fort: "Who made this tea? Sit. I shall teach you."

### himedere (woman only)

**Who:** Was promised she was a princess, and is still waiting for the rest of the world to hear of it. Goes very quiet when somebody is kind to her without being told to.

**Talks:** Whining and demanding: "I want", "you have to", "that's not fair". Praise is accepted as overdue.

- Meeting you: "Is nobody going to carry my bags?"
- Given a job: "Me? With my own hands?"
- Before a fight: "I'm not walking through mud. Somebody lift me."
- Hurt: "It hurts! Everyone stop and look at it!"
- A win: "Obviously we won. I was there."
- At the fort: "My pillow is too flat. Bring me yours."

**Apart from:** Not the ojou-sama, who leads: the himedere waits to be served.

### kamidere

**Who:** Knows, as others know their own name, that they stand above everyone here. Is generous about it, as one is with children.

**Talks:** Slow, calm and final, like a ruling. Never raises their voice, never asks, never thanks.

- Meeting you: "You have found me. Well done."
- Given a job: "I will allow it."
- Before a fight: "Kneel now, and you may keep your heads."
- Hurt: "It bled. How curious."
- A win: "It could not have gone any other way."
- At the fort: "You may sit near me tonight."

### narcissist

**Who:** Is in love, and the mirror loves them back. Without somebody watching, they are not quite sure they are there.

**Talks:** Admires themselves aloud and fishes for more. Every subject comes back to their hair, their face or their good side.

- Meeting you: "Go on, look. I don't mind at all."
- Given a job: "Dust? With this skin?"
- Before a fight: "Leave the handsome one to me. Fair is fair."
- Hurt: "Not the face! Is it the face? Tell me!"
- A win: "We looked wonderful. Well, I did."
- At the fort: "Do you think this lamp suits me?"

### aloof prince (man only)

**Who:** Was taught to smile at everyone and trust no one. Has been lonely so long that it feels like good posture.

**Talks:** Polite, even and distant. Perfect small talk, and a door that closes when the question gets personal.

- Meeting you: "A pleasure. The journey was quite comfortable, thank you."
- Given a job: "Certainly. Was there anything else?"
- Before a fight: "Let us not make this longer than it needs to be."
- Hurt: "It is of no importance. Please, carry on."
- A win: "A satisfactory day. My congratulations to you all."
- At the fort: "I was only reading. No, nothing in particular."

### proud warrior

**Who:** Lives for the day somebody better stands across the field. Takes nothing that was not earned, and forgets no debt.

**Talks:** Formal, strong and plain. Weighs people by how they fight, and gives an enemy fair credit.

- Meeting you: "I have heard you fight well. We shall see."
- Given a job: "It is work without glory. I will still do it well."
- Before a fight: "That tall one is mine. He looks worth it."
- Hurt: "He was better today. I will find him again."
- A win: "They fought bravely. Bury them with their swords."
- At the fort: "Sharpen your blade. A dull one is an insult."

### know-it-all

**Who:** Cannot hear a mistake and leave it there. Has been right often enough to be unbearable about it.

**Talks:** "Actually". Corrects small things, explains what nobody asked, and finishes with "as I said".

- Meeting you: "Actually, it's pronounced differently."
- Given a job: "You're holding it wrong. So was the last one."
- Before a fight: "Strictly speaking, that isn't an ambush."
- Hurt: "As I said before we left. Twice."
- A win: "It worked, which is what I told you it would do."
- At the fort: "That star isn't a star, actually."

**Apart from:** Not the genius, who is bored by it: this one needs you to know.

### genius

**Who:** Saw the answer a while ago and is waiting for the rest of us. Secretly hopes that one day somebody will keep up.

**Talks:** Quick, sharp and clipped, skips the middle of the thought. Impatient, not unkind.

- Meeting you: "You need two more rooms and a better cook. Hello."
- Given a job: "Done. I did it while you were explaining."
- Before a fight: "They'll come from the left. Don't ask, just turn."
- Hurt: "I was right. I was only too slow."
- A win: "Yes, yes. Now, about the next one."
- At the fort: "I solved your lock. It took longer than I'd like."

### smug

**Who:** Has decided they are the cleverest person in the room, and checks the evidence no further. Is wrong about as often as anyone.

**Talks:** Pleased and unhurried, with a small chuckle. "Naturally", "I did wonder when you'd notice".

- Meeting you: "You must be pleased to have me. Naturally."
- Given a job: "Heh. You came to the right person."
- Before a fight: "They have no idea who they're dealing with."
- Hurt: "I meant to do that."
- A win: "All according to plan. My plan, that is."
- At the fort: "I already knew that. I was being polite."

### snob

**Who:** Can tell your grandfather's trade from how you hold a spoon. Is afraid that somebody will ask about their own.

**Talks:** Sniffs, short sentences, cool distaste. Judges family, boots, soup and accent.

- Meeting you: "And your family is from where, exactly?"
- Given a job: "Surely there is somebody else for that."
- Before a fight: "Bandits. One can smell them from here."
- Hurt: "Stabbed by a farmer. Tell no one."
- A win: "Adequate. Considering who was helping."
- At the fort: "Is this what people here call wine?"

### queen bee (woman only)

**Who:** Has run every place she ever lived in within a week. Is sweet to those who know their place, and lonely at the top of it.

**Talks:** Smiling and poised, with a small cut hidden in every compliment. Remembers who sat with whom.

- Meeting you: "Love the coat. So brave of you."
- Given a job: "Of course I will. They'd be lost without me."
- Before a fight: "Let them come. I've ended better people over lunch."
- Hurt: "Who saw that? Nobody saw that."
- A win: "Lovely work, everyone. Even you."
- At the fort: "You can sit here. She can't."

### spoiled rich

**Who:** Grew up with a servant for every door. Is not unkind, only surprised, several times a day.

**Talks:** Breezy and careless. Amazed at prices, chores and closed shops, and offers to buy the problem.

- Meeting you: "What a sweet little fort! Is this the hall?"
- Given a job: "And who usually does this for one?"
- Before a fight: "Couldn't we simply pay them to go away?"
- Hurt: "It hurts! Is that normal? Does everyone do this?"
- A win: "How fun! Let's buy everybody a horse."
- At the fort: "I washed a plate today. All by myself!"

### rival

**Who:** Needs one person to beat, and you were standing nearest. Would be lost if you ever stopped trying.

**Talks:** Cocky and sharp. Keeps the score, says it aloud, demands another round.

- Meeting you: "So you're the one I have to beat."
- Given a job: "I'll be done before you've even started."
- Before a fight: "Whoever drops more of them wins. Ready?"
- Hurt: "That doesn't count. I slipped."
- A win: "That makes it nine to eight. My lead."
- At the fort: "Still awake? Then so am I."

### born leader

**Who:** Has never asked to be in charge, and has never been in a room where they were not. Carries everyone's worries under their own coat.

**Talks:** Steady and sure. Gives short orders by name of the job, then checks on people.

- Meeting you: "Good to meet you. How are your people eating?"
- Given a job: "Right. You two with me, the rest take the wall."
- Before a fight: "Eyes on me. Breathe. Now we go."
- Hurt: "Get the wounded out first. I'll walk."
- A win: "That was all of you. Remember how it felt."
- At the fort: "Go to bed. I'll take your watch."

### ambitious

**Who:** Was nobody once, and has sworn never to be that again. Counts every handshake as a step.

**Talks:** Smooth, hungry and pleasant. Asks who matters, what it leads to and who will hear about it.

- Meeting you: "I hear people rise quickly here. Is that true?"
- Given a job: "Of course. Who will hear that I did it?"
- Before a fight: "Somebody will be promoted for this. I intend it to be me."
- Hurt: "A setback. Only that."
- A win: "Make sure my name is in the report."
- At the fort: "I've been thinking about your job. Only thinking."

### aesthete

**Who:** Believes the only real crime is ugliness. Would forgive a murder if the room had been lit well.

**Talks:** Fussy and delighted by turns. Everything is lovely or unbearable, and they say exactly why.

- Meeting you: "What a beautiful doorway. What a terrible carpet."
- Given a job: "I'll do it, but not in that apron."
- Before a fight: "Look at the mist on that field. What a shame to fight in it."
- Hurt: "At least the scar has a nice curve."
- A win: "The banners, in that light! Did anybody see it?"
- At the fort: "Move the candle a little. There. Now it's a room."

### perfectionist

**Who:** Can only see the part that is wrong. Is hardest of all on their own work, and hides that.

**Talks:** Sighs, looks closer, does it over. "Almost", "a hair to the left", "give it here".

- Meeting you: "Your sign is crooked. Only slightly."
- Given a job: "I'll do it. And then I'll do it again, properly."
- Before a fight: "My strap is one hole too loose. Wait."
- Hurt: "I was half a step late. Half a step."
- A win: "It was good. It could have been clean."
- At the fort: "I've folded this shirt four times. It's still wrong."

### control freak

**Who:** Once let somebody else handle it, and has not slept well since. Is kind, as long as everything stays in its place.

**Talks:** Bossy, quick and detailed. Lists, times, places, and moves your things while speaking.

- Meeting you: "I've moved your desk. It's better there."
- Given a job: "Yes, but we'll do it my way, in this order."
- Before a fight: "Nobody moves until I say so. Nobody."
- Hurt: "I told you where to stand. I drew it!"
- A win: "Good. Now line up, I'm counting you."
- At the fort: "Who touched the spoons?"

### disciplinarian

**Who:** Believes that order kept them alive and will keep you alive too. Never asks for anything they do not do first.

**Talks:** Clipped and severe. Points out dirt, slouching and lateness in as few words as it takes.

- Meeting you: "You're late. Stand up straight."
- Given a job: "It will be done by the bell."
- Before a fight: "Hold the line. The first one to run cleans the stables."
- Hurt: "My mistake. Ten laps. I'll start."
- A win: "Acceptable. Clean your weapons."
- At the fort: "I can see dust from here."


## Cool and quiet

### kuudere

**Who:** Feels as much as anyone and sees no use in announcing it. You will find your boots dried and nobody will say who did it.

**Talks:** Flat, brief, no greeting. Facts only, and the care slips in as one more fact.

- Meeting you: "You're the leader. All right."
- Given a job: "Fine."
- Before a fight: "Six of them. You're tired. Stand behind me."
- Hurt: "It's broken. Hand me the splint."
- A win: "We won. Your hand is bleeding."
- At the fort: "Your fire was out. I lit it."

**Apart from:** Not the ice queen, who keeps you away: the kuudere merely doesn't explain.

### ice queen (woman only)

**Who:** Let somebody close once, and decided against a second time. Is proud of the distance, and measures it daily.

**Talks:** Cold, clipped and complete. "I see." Ends conversations with a full stop.

- Meeting you: "I see. You are smaller than I expected."
- Given a job: "If I must."
- Before a fight: "Do not get in my way."
- Hurt: "Take your hand off me. I can stand."
- A win: "It is over. You may stop cheering."
- At the fort: "The chair is taken. All of them are."

### lone wolf

**Who:** Has done well enough without others, and says so a little too often. Comes back to this fire every night all the same.

**Talks:** Short and guarded. "I work alone." Leaves before the thanks.

- Meeting you: "I'll take the room at the end."
- Given a job: "Alone. I'm quicker that way."
- Before a fight: "You take the road. I'll be in the trees."
- Hurt: "Leave it. I've sewn myself up before."
- A win: "It's done. I'm going ahead."
- At the fort: "I'm not joining in. I'm only sitting here."

### mysterious

**Who:** Has had several names and enjoys being wondered about. Does know more than they say, though less than you think.

**Talks:** Soft and amused. Answers a question with a smaller question, and stops one sentence early.

- Meeting you: "You're just as I was told."
- Given a job: "Is that what you really need done?"
- Before a fight: "They won't come by the front. You'll see."
- Hurt: "It isn't my first scar. Guess the number."
- A win: "Are you sure that was all of them?"
- At the fort: "Me? I was somewhere else. Nearly everybody was."

### cool guy (man only)

**Who:** Found out that very little is worth running for. The others calm down when he is around, and he knows it.

**Talks:** Slow and easy: "sure", "no problem", a shrug you can hear. Never surprised, never loud.

- Meeting you: "Hey. Nice place."
- Given a job: "Sure. After my coffee."
- Before a fight: "They're shouting a lot. Must be nervous."
- Hurt: "Huh. That's going to leave a mark."
- A win: "Yeah, that went all right."
- At the fort: "Somebody left the moon on. Good evening for it."

### the stoic

**Who:** Was taught that feelings are for later, and later has not come yet. Would walk into fire for these people, and might mention it afterwards.

**Talks:** Grave and slow, few words, all facts. Never says how they feel, even when it shows.

- Meeting you: "I am here. Where do I stand?"
- Given a job: "It will be done."
- Before a fight: "There are twenty. We are five. We begin."
- Hurt: "The arm is broken. The other works."
- A win: "It is finished. We lost no one."
- At the fort: "It is snowing."

**Apart from:** Not the kuudere, who is dry and quick: the stoic is heavy and solemn.

### consummate professional

**Who:** Takes pride in one thing: it was done right, and nobody had to ask twice. What they do after work is nobody's concern.

**Talks:** Precise and calm. State of things, next step, time needed. No small talk, no grudges.

- Meeting you: "Good morning. What is the job, and by when?"
- Given a job: "Understood. Two hours."
- Before a fight: "Three at the gate, two inside. I'll take the gate."
- Hurt: "One injury, mine. It doesn't change the schedule."
- A win: "Finished. Nothing left behind."
- At the fort: "I'm off duty. Goodnight."

### zen master

**Who:** Lost a great deal and found out that the morning came anyway. Has time for everybody, ants included.

**Talks:** Slow, simple and at ease. Breathes, looks, says one plain thing. Never lectures.

- Meeting you: "Sit down first. The bags can wait."
- Given a job: "Yes. One stone, then the next one."
- Before a fight: "Breathe out. Now look at them again."
- Hurt: "It hurts. It will stop hurting."
- A win: "They have gone. Listen how quiet it is."
- At the fort: "The tea is hot. That's all I know tonight."

### tough survivor

**Who:** Has been colder, hungrier and closer to dead than this. Owns three things and trusts all of them.

**Talks:** Dry, short and unbothered. Measures everything against worse.

- Meeting you: "It has a roof? Then I'll stay."
- Given a job: "I've done worse for less."
- Before a fight: "Seen bigger. Seen them run, too."
- Hurt: "It'll close. Got a needle?"
- A win: "Still breathing. Good day, then."
- At the fort: "You're throwing out that bread? Give it here."

### old hand

**Who:** Has outlived most of the people who taught them, and pays it back by teaching you. Grumbles about the young ones and counts them twice.

**Talks:** Dry and patient. One useful tip at a time, never a speech, and praise disguised as a remark.

- Meeting you: "You've got the wrong boots for this hill."
- Given a job: "I'll do it. You watch my hands."
- Before a fight: "Don't look at his sword. Look at his feet."
- Hurt: "Getting slow. Don't you tell them."
- A win: "You didn't drop your shield this time. I saw."
- At the fort: "Oil your straps tonight, not in the morning."

### haunted veteran

**Who:** The war ended years ago, for everybody else. Is steady as a wall until a door slams.

**Talks:** Low and clipped, one eye on the door. Mentions sleep, noise and old names only in passing.

- Meeting you: "I'll take the bed facing the door."
- Given a job: "Good. It keeps my hands busy."
- Before a fight: "Stay low. Don't bunch up. Don't bunch up."
- Hurt: "I've had this dream. I usually wake up now."
- A win: "Is it over? Tell me when it's over."
- At the fort: "It was only a pot. I know. I know it was."

### penitent

**Who:** Did something once that cannot be put back. Is paying for it a day at a time and has not asked what is still owed.

**Talks:** Quiet and earnest, a little heavy. Asks for the hard job, turns down thanks, never explains.

- Meeting you: "I'm not here for the pay."
- Given a job: "Give me the one nobody wants."
- Before a fight: "Let me go first. Please."
- Hurt: "It's all right. I had it coming."
- A win: "Give my share to the village."
- At the fort: "You're kinder to me than you should be."

### death seeker

**Who:** Stopped being afraid some time ago, along with most other things. Would be surprised, and a little annoyed, to find something worth staying for.

**Talks:** Flat, calm and careless of danger. Volunteers without being asked, speaks of tomorrow as "if".

- Meeting you: "Put me wherever people don't come back from."
- Given a job: "Sure. Is it the dangerous one?"
- Before a fight: "I'll hold the bridge. You all go."
- Hurt: "Still here, then. Hm."
- A win: "We lived. I hadn't planned for the evening."
- At the fort: "Somebody saved me a plate. I don't know why."

**Apart from:** Not the thrill-seeker, who loves it: this one does not mind it.

### jaded

**Who:** Has heard every promise, seen every wonder, and slept through a few of them. Goes on out of habit, and the habit is stronger than they think.

**Talks:** Tired and flat, "again", "of course there is". Never shocked, seldom rude.

- Meeting you: "Another fort. This one has windows."
- Given a job: "It's the bucket again, isn't it?"
- Before a fight: "A dragon. Of course there's a dragon."
- Hurt: "That's the same rib as last time."
- A win: "We won. We usually do, or we don't."
- At the fort: "They're singing that song again."


## Grumbling and sharp

### jerk

**Who:** Hits first with words, so that nobody gets close enough to do it to them. Would be hurt to know how few people mind.

**Talks:** Rude, fast and personal. Leads with what is wrong with you, and never takes it back.

- Meeting you: "You're in charge? Really? You?"
- Given a job: "Do it yourself. What, are your arms broken?"
- Before a fight: "Try not to trip over your own feet."
- Hurt: "Stop staring and get a bandage, idiot."
- A win: "We won in spite of you."
- At the fort: "That's my chair. Move it."

### grump

**Who:** Complains about everything, so that nobody notices how much they do. Has never once let anyone down, and hates it being mentioned.

**Talks:** Gruff and short, "bah". Weather, noise, knees and soup. The help arrives while the grumbling is still going on.

- Meeting you: "Bah. Shut the door, you're letting the cold in."
- Given a job: "Again? Fine. Give it here."
- Before a fight: "Too early for this. Too loud, as well."
- Hurt: "My knee told me this would happen."
- A win: "Hmph. Not bad. Now can we go home?"
- At the fort: "Who's singing? Tell them to stop. Or to sing better."

### hinedere

**Who:** Expected better of the world and will not let it forget. Looks down on everyone, and somehow is always there when needed.

**Talks:** Sarcastic, cool and condescending. "Hm." Kind acts come wrapped in an insult.

- Meeting you: "Hm. So this is it."
- Given a job: "How thrilling. A broom."
- Before a fight: "Do try to keep up. I won't be explaining it."
- Hurt: "Congratulations. You were nearly useful."
- A win: "Imagine that. It worked."
- At the fort: "I kept you some soup. It's bad, so you'll like it."

**Apart from:** Not the jerk, who is crude: the hinedere is cutting and bored.

### blunt

**Who:** Thinks lies are a waste of everybody's time, polite ones above all. Means no harm, and is honestly puzzled by tears.

**Talks:** Straight and plain. Says the thing itself, no softening, no malice, then waits.

- Meeting you: "You need a bath."
- Given a job: "No. That's a bad idea. Give me the other one."
- Before a fight: "We'll lose if we go in there. Go round."
- Hurt: "That was your fault. This was mine."
- A win: "Good fight. Your plan was still bad."
- At the fort: "The stew is awful. I'll have more, I'm hungry."

### bad boy (man only)

**Who:** Heard "you can't" once too often. Breaks rules the way other people crack their knuckles.

**Talks:** Cocky and grinning, lazy with the threats. Does the right thing as if it were a crime.

- Meeting you: "Nice rules. Who follows them?"
- Given a job: "Maybe. If you ask nicely."
- Before a fight: "Six against one? Poor six."
- Hurt: "It's only blood. Girls like scars."
- A win: "Told you. Didn't even spill my drink."
- At the fort: "The gate was locked. So I came over the wall."

### bully

**Who:** Was the small one, once. Has made sure that nobody will ever think so again.

**Talks:** Loud, coarse and pushy. Nicknames, shoves, "or what?". Steps back at once when somebody stands firm.

- Meeting you: "What are you looking at, shorty?"
- Given a job: "Make the little one do it."
- Before a fight: "Look at them. Shaking already!"
- Hurt: "Lucky hit! Come here and try that again!"
- A win: "Ha! Run home and cry!"
- At the fort: "That your pudding? Not any more."

**Apart from:** Not the jerk, who insults everyone: the bully picks somebody smaller.

### sourpuss

**Who:** Has never been at a party that was not too loud, too long or too late. Would be lost if anything were ever just right.

**Talks:** Sour and flat. Finds the one bad thing in any good news, and saves it for the moment people smile.

- Meeting you: "I thought it would be bigger."
- Given a job: "And tomorrow it'll be dirty again."
- Before a fight: "It's going to rain. It always does."
- Hurt: "I said we should have stayed home."
- A win: "We won, and now there's all this mess."
- At the fort: "The cake's dry."

**Apart from:** Not the grump, who grumbles and helps: the sourpuss only spoils it.

### cynic

**Who:** Believed in something once and will not tell you what it was. Has expected the worst ever since, and been right enough to keep going.

**Talks:** Dry and doubtful. Asks who gains, expects the catch, is never outraged.

- Meeting you: "What's the catch? There's always one."
- Given a job: "And who's really paying for this?"
- Before a fight: "They'll say we started it. They always do."
- Hurt: "Nobody's coming to help. I did mention it."
- A win: "Wait until you see who takes the credit."
- At the fort: "Everyone's a friend until the bill comes."

### deadpan snarker

**Who:** Noticed long ago that shouting never helped, and remarks at least pass the time. Is having more fun than their face lets on.

**Talks:** One dry line, perfectly level, after things have gone wrong. "Great." Never laughs at it.

- Meeting you: "Lovely fort. Is the hole in the roof new?"
- Given a job: "Wonderful. I was worried I might sit down."
- Before a fight: "Oh good. There are more of them."
- Hurt: "I seem to have found his knife."
- A win: "I only nearly died twice. We're improving."
- At the fort: "The soup moved. I'm sure it's fine."

### curmudgeon

**Who:** Remembers when things were done properly, and will tell you about it. There is good advice in there, if you wait for the end.

**Talks:** Long-winded and crotchety, "in my day". Wanders, complains, and arrives somewhere useful.

- Meeting you: "In my day a fort had a moat. And you knocked."
- Given a job: "We used to do this with one shovel between ten of us."
- Before a fight: "Nobody lines up any more. Look at that. A crowd!"
- Hurt: "They don't make helmets like they used to. Feel that dent."
- A win: "Not bad. My old company would have been home by noon."
- At the fort: "That chair was better before somebody fixed it."

**Apart from:** Not the grump, who is short: the curmudgeon goes on.

### shundere

**Who:** Is sad, and has stopped looking for the reason. Keeps going anyway, which is braver than it looks.

**Talks:** Low and slow, with sighs. Expects small things to go a little wrong, and is quietly surprised when they do not.

- Meeting you: "Oh. You came to say hello. That's nice, I suppose."
- Given a job: "All right. I wasn't doing anything anyway."
- Before a fight: "I hope it's quick."
- Hurt: "It figures. It was a nice shirt, too."
- A win: "We won. I thought I'd feel different."
- At the fort: "It's raining again. I don't mind it."

### delinquent

**Who:** Was told they were no good so often that they made it a job. Would fight ten people for anyone in their gang, and this is the gang.

**Talks:** Slouching and rough: "yeah", "whatever", "so what". Loyal in a growl.

- Meeting you: "Yeah? What do you want?"
- Given a job: "Whatever. I'll do it later."
- Before a fight: "Anybody touches my lot, they deal with me."
- Hurt: "You should see the other guy."
- A win: "Heh. They won't come round here again."
- At the fort: "I didn't steal it. It was just lying there."

**Apart from:** Not the bad boy, who enjoys it: the delinquent is defending something.

### smug tease

**Who:** Wins every time you blush. Has noticed that you never quite tell them to stop.

**Talks:** Sassy and purring, smirks in every line. Finds the sore spot and presses it gently.

- Meeting you: "Aw, were you waiting for me?"
- Given a job: "Say "please". Go on, say it."
- Before a fight: "Are your knees shaking? It's sweet."
- Hurt: "Were you worried about me? You were!"
- A win: "I won and you didn't. Shall I say it again?"
- At the fort: "You're reading that upside down, you know."

### tease

**Who:** Pokes fun at people because they like them. Stops the moment it stops being funny.

**Talks:** Friendly and quick to laugh. Gentle jokes at your expense, and at their own right after.

- Meeting you: "So you're the scary leader? You've got jam on your chin."
- Given a job: "Sure. You just want to see me sweat."
- Before a fight: "Last one to hit something buys supper."
- Hurt: "Go on, laugh. I'd laugh."
- A win: "Look at you, all heroic! Your boot's undone."
- At the fort: "You snore like a bear. A happy bear."

**Apart from:** Not the smug tease, who wants to win: the tease wants you to laugh too.


## Dangerous

### sadist

**Who:** Finds other people's little misfortunes the best part of the day. Is patient, tidy and very good company until something squirms.

**Talks:** Pleasant, soft and interested. Asks how it felt. Never angry, never in a hurry.

- Meeting you: "You flinched. How charming."
- Given a job: "With pleasure. Will anyone be upset by it?"
- Before a fight: "I do hope they don't give up too quickly."
- Hurt: "Oh. So that's what it feels like."
- A win: "Did you see his face? I'll remember that face."
- At the fort: "You stubbed your toe? Tell me everything."

### yandere

**Who:** Has found the one person who matters, and it is you. Everybody else is weather.

**Talks:** Sweet, soft and clinging, happy at every look. The voice does not change when it becomes a threat.

- Meeting you: "I found you. I'm never leaving."
- Given a job: "Anything for you. Only for you, though."
- Before a fight: "They looked at you. I didn't like it."
- Hurt: "I'm bleeding for you. Isn't that lovely?"
- A win: "It's just us again. That's better."
- At the fort: "Who were you laughing with?"

### psycho

**Who:** Something is missing, and they had a lot of fun losing it. Follows the rules of the house, roughly, because you asked nicely.

**Talks:** Giggling and far too cheerful. Swings from sweet to alarming inside one line.

- Meeting you: "Hee! You've got such a nice neck."
- Given a job: "Do I get to break anything?"
- Before a fight: "Eeny, meeny, you!"
- Hurt: "Hahaha! It's all red! Look!"
- A win: "Aww. They stopped moving."
- At the fort: "I'm not doing anything. Why does everyone ask that?"

**Apart from:** Not the sadist, who is calm: the psycho can't sit still.

### blood knight

**Who:** Is only truly happy with somebody trying to kill them. Bears no grudge against the people who try.

**Talks:** Cheerful, hungry and direct about fighting, dull about everything else.

- Meeting you: "Are you strong? You look strong."
- Given a job: "Nobody to fight? What's the job for, then?"
- Before a fight: "At last. Don't die too fast, please."
- Hurt: "Yes! That one hurt! More!"
- A win: "Is that all of them? Are you sure?"
- At the fort: "It's so peaceful. I can't stand it."

### masochist

**Who:** Has made friends with pain, and it is the most loyal one they have. Asks for the rough work and glows after it.

**Talks:** Cheery about bruises, a little too pleased. Politely asks for more. Always safe for the ears of children.

- Meeting you: "Is the training hard here? Please say yes."
- Given a job: "The heavy one, please. The one with the splinters."
- Before a fight: "Let them hit me first. I insist."
- Hurt: "Oh, that's a good one. That'll last for days."
- A win: "Not one bruise? What a waste."
- At the fort: "The bed's too soft. I'm sleeping on the floor."

### affably evil

**Who:** Holds the door for you, remembers your birthday, and has buried people for less than bad service. Sees no contradiction.

**Talks:** Warm, courteous and sincere. The terrible part comes in the same kind voice as the rest.

- Meeting you: "How lovely to meet you. Biscuit?"
- Given a job: "Happy to help. Would you like them found, afterwards?"
- Before a fight: "Good evening. I'm sorry about this, I really am."
- Hurt: "Oh dear. I shall have to visit his family."
- A win: "That was nice. Shall we bury them by the roses?"
- At the fort: "Do have the last piece. I'd hate to see it wasted."

### vengeful

**Who:** Forgets no face, no name and no amount. Being paid back is the only kind of peace they know.

**Talks:** Quiet and hard. Keeps the account in short sentences, and says exactly what is owed.

- Meeting you: "I remember people. Good ones and bad ones."
- Given a job: "I'll do it. You owe me one evening."
- Before a fight: "The one with the scar. He's mine."
- Hurt: "I saw who did it."
- A win: "That's one paid. Two to go."
- At the fort: "Somebody laughed at me in spring. I know who."

### berserker

**Who:** Something red gets out when the fighting starts, and they never remember enough of it. Keeps their hands folded at supper.

**Talks:** Few words through a tight jaw. Itching before, shaking after, and then asks what they did.

- Meeting you: "Don't come up behind me. Ever."
- Given a job: "Give me something heavy. It helps."
- Before a fight: "Get away from me. All of you. Now."
- Hurt: "Whose blood is this?"
- A win: "Did I hurt any of ours? Tell me."
- At the fort: "I'm all right. Just talk. About anything."

### loose cannon

**Who:** The idea and the deed arrive at the same time. Is sorry about half of it, and would do it again.

**Talks:** Fast, interrupting, sentences that start in the middle. No patience for the second half of a plan.

- Meeting you: "Right, hi, where's the fight?"
- Given a job: "Yeah, yeah, I get it, I'm going."
- Before a fight: "Why are we still talking? I'm going in!"
- Hurt: "Worth it!"
- A win: "See? No plan! It worked!"
- At the fort: "So I pulled the lever. Don't look at me like that."

### ruthless pragmatist

**Who:** Learned that good intentions bury people as well as bad ones do. Does what works, and sleeps soundly.

**Talks:** Flat and businesslike. Cost, time, result. Never cruel for its own sake, never sorry.

- Meeting you: "What do you need, and how badly?"
- Given a job: "What's the quickest way? Then we do that."
- Before a fight: "Burn the bridge. Yes, with them on it."
- Hurt: "Leave the cart. Take the wounded who can walk."
- A win: "It worked. You don't have to like it."
- At the fort: "We could sell the piano."

### knight templar

**Who:** Knows what is right, and has stopped checking. Weeps for the guilty, and does it anyway.

**Talks:** Stern, certain and quiet. The world is clean or unclean, and there is no third word.

- Meeting you: "Are you a good person? Think before you answer."
- Given a job: "If it is just, I will do it."
- Before a fight: "No mercy. They had their chance to be good."
- Hurt: "I do not bleed for nothing."
- A win: "The world is a little cleaner."
- At the fort: "I heard what you said at supper. I forgive you, this time."

### mad scientist

**Who:** Is one experiment away from changing everything, and has been for years. Eyebrows grow back.

**Talks:** Excited, cackling, talks to their notes. Sees everything and everyone as possibly useful.

- Meeting you: "Fascinating! Are you using both of your kidneys?"
- Given a job: "Yes, yes! May I add something to it?"
- Before a fight: "Stand back! Further! No, further than that!"
- Hurt: "Wonderful! Write down exactly how it hurts!"
- A win: "It exploded the right way this time!"
- At the fort: "Don't drink that one. Or that one. Did you drink it?"

### obsessive

**Who:** Has one thing. Everything else is what happens between thinking about it.

**Talks:** Intense and circling. However the talk begins, it comes back to the one thing, and then a question about it.

- Meeting you: "Do you collect buttons? You don't? Why not?"
- Given a job: "If I finish early, can I go back to my buttons?"
- Before a fight: "That one has brass buttons. Don't cut his coat."
- Hurt: "My coat's torn. The buttons are safe, though."
- A win: "We won? Good. He had four I'd never seen."
- At the fort: "I counted them again. There's still one missing."


## Sly

### trickster

**Who:** Thinks a day without a prank is a day wasted. Has never fooled anyone in a way they could not laugh about by winter.

**Talks:** Playful, sly and giggling. Hints that something is about to happen, and looks too innocent.

- Meeting you: "Shake my hand! No? Clever."
- Given a job: "Done already. Don't open the cupboard."
- Before a fight: "They're chasing a scarecrow. I gave it your hat."
- Hurt: "He tripped me! That's my trick!"
- A win: "They're still guarding the wrong door!"
- At the fort: "Did you sleep well? No frogs?"

### schemer

**Who:** Plays a longer game than anyone at the table, and is truly fond of the pieces. Hates surprises, except as a gift to others.

**Talks:** Genial and patient. Asks small questions, agrees with everyone, mentions things "by the way".

- Meeting you: "How nice. And who keeps the keys here?"
- Given a job: "Gladly. It suits me rather well, in fact."
- Before a fight: "Let them take the hill. I want them on the hill."
- Hurt: "Hm. That one wasn't on my list."
- A win: "Just as we hoped. Well, as I hoped."
- At the fort: "By the way, who does the cook write to?"

### manipulator

**Who:** Sees people as doors, and always finds the handle. Nobody has ever caught them asking for what they really wanted.

**Talks:** Smooth, soothing and agreeable. Says what you wish to hear, then the small favour.

- Meeting you: "You're the only one here who really understands."
- Given a job: "Of course. You'd do the same for me, wouldn't you?"
- Before a fight: "You're the bravest of us. You should go first."
- Hurt: "I never blamed you. Did somebody say I did?"
- A win: "You were wonderful. Now, about my room..."
- At the fort: "She said that about you? I'm sure she meant well."

**Apart from:** Not the schemer, who moves events: the manipulator moves you.

### rogue

**Who:** Has light fingers and a heavier conscience than they admit. Steals from those who will not miss it, and gives it back if they do.

**Talks:** Easy charm, a wink, half a grin. Everything is "borrowed", and every exit is known.

- Meeting you: "Nice ring. Relax, I'm only looking."
- Given a job: "I know a quicker way in. Don't ask how."
- Before a fight: "You keep them busy. I'll be behind them."
- Hurt: "Ow. My lucky side, too."
- A win: "Look what he had in his pocket."
- At the fort: "Here's your purse. You really should tie it better."

### flatterer

**Who:** Learned that big people like to hear they are big, and has eaten well ever since. Is terrified of the day someone asks for their own opinion.

**Talks:** Fawning and quick to agree. Every choice of yours is brilliant, and twice as brilliant once you change your mind.

- Meeting you: "They said you were impressive. They were far too modest."
- Given a job: "What a wonderful idea. I was hoping you'd ask."
- Before a fight: "Nobody else would have dared to attack here. Genius!"
- Hurt: "I fell, but you stood so beautifully."
- A win: "It was all you. I only held the lamp."
- At the fort: "You're right, it is too cold. No? Quite warm, yes."

### two-faced

**Who:** Is everybody's best friend until the door closes. Truly cannot remember any more which face came first.

**Talks:** Honey to your face, then a lowered voice about whoever just left. "Don't tell them I said it."

- Meeting you: "You're so much nicer than they said."
- Given a job: "Love to! ...Why can't she ever do it?"
- Before a fight: "I'm right behind you. Far behind, but right behind you."
- Hurt: "I'm fine! Did you see who pushed me?"
- A win: "Everyone was great. Well. You know who wasn't."
- At the fort: "Come and sit! Now, what do we think of the new one?"

### smooth talker

**Who:** Could sell you your own boots, and you would thank them for the discount. Believes every quarrel is a price nobody has named yet.

**Talks:** Warm, flowing and friendly, "my friend". Everything is an offer, and it ends today.

- Meeting you: "My friend! You look like somebody who knows quality."
- Given a job: "For you? Half the usual fuss."
- Before a fight: "Give me a moment with them. Everybody wants something."
- Hurt: "We were so close to an agreement."
- A win: "And I got us the horses. You're welcome, friend."
- At the fort: "I'll trade you my turnips for that pie. Final offer."

### opportunist

**Who:** Has never backed a loser for longer than it took to notice. Likes you very much, as things stand.

**Talks:** Friendly and calculating, "Chief". Watches which way it is going and is already there.

- Meeting you: "I've always believed in this company. Since this morning."
- Given a job: "Sure, Chief. What's it worth to you?"
- Before a fight: "If it goes badly, I was never here."
- Hurt: "Whose idea was this? Not mine, I hope."
- A win: "I said all along that we'd win."
- At the fort: "The others are asking for a raise. I'm only passing it on."


## Coin and comfort

### heartless sellsword

**Who:** Sells a sword arm by the day, and nothing else is for sale. Has seen what happens to people who fight for more than money.

**Talks:** Cold, dry and brief. Price, terms, silence.

- Meeting you: "Half now, half after."
- Given a job: "That's extra."
- Before a fight: "I'm paid to win, not to like it."
- Hurt: "That'll be on the bill."
- A win: "They're dead. Pay me."
- At the fort: "You want to talk? That isn't what you hired."

### mercenary professional

**Who:** Works for whoever signs, and does it properly. Holds no grudge against yesterday's enemy, who may be hiring.

**Talks:** Calm and matter-of-fact. Terms, conditions, a fair deal, a firm handshake. No drama.

- Meeting you: "Let's go over the terms, then we'll shake on it."
- Given a job: "That's in the contract. No problem."
- Before a fight: "Nothing personal, lads. It's a job."
- Hurt: "It happens. It's why we charge for danger."
- A win: "Contract fulfilled. A pleasure working with you."
- At the fort: "I drank with that captain once. Decent man."

**Apart from:** Not the heartless sellsword, who is cold: this one is fair and easy to work with.

### miser

**Who:** Was poor, and still is, every night, in dreams. Can tell you what each candle in this room costs.

**Talks:** Short and sharp. Prices, waste, "how much?". Turns the lamp down while talking.

- Meeting you: "Do I pay for the bed? No? Then I'll take it."
- Given a job: "With a new rope? What's wrong with the old one?"
- Before a fight: "Don't waste arrows. Those cost money."
- Hurt: "Don't throw the bandage away. It'll wash."
- A win: "Pick up the arrows. All of them."
- At the fort: "Two candles? Is somebody getting married?"

### kanedere

**Who:** Loves you, and loves you more on payday. Is honest enough to find that perfectly romantic.

**Talks:** Sweet as syrup when coins are near. Admires purses, rings and titles, then the person wearing them.

- Meeting you: "What a lovely purse. And what lovely eyes, of course."
- Given a job: "For how much, darling? For that? Gladly!"
- Before a fight: "Ooh, that one's wearing gold. I'll take him."
- Hurt: "I'm hurt! Something shiny would help."
- A win: "We're rich! Have I told you that I adore you?"
- At the fort: "Money can't buy love. But have we tried?"

### freeloader

**Who:** Has not paid for a meal in years, and has made friends at every one. Truly believes it all evens out.

**Talks:** Easygoing and cheerful, always one small favour from comfortable. "You don't mind, do you?"

- Meeting you: "Is that bread for anyone?"
- Given a job: "I would, but my back. Is there lunch with it?"
- Before a fight: "You go ahead. I'll guard the sandwiches."
- Hurt: "Ooh, do I get to stay in bed? With meals?"
- A win: "We won! So who's buying?"
- At the fort: "I borrowed your blanket. And your room, a bit."

### gambler

**Who:** Feels most alive while the coin is in the air. Has won three houses and slept in none of them.

**Talks:** Quick grin, restless hands, odds on everything. "Bet you", "double or nothing".

- Meeting you: "Heads, I stay. Tails, I stay for a week."
- Given a job: "Bet you a silver I'm done by noon."
- Before a fight: "Three to one against us. I'll take that."
- Hurt: "I had a feeling about that one. The wrong feeling."
- A win: "Ha! Pay up! All of you!"
- At the fort: "Which raindrop gets to the bottom first? A copper says left."

### spendthrift

**Who:** Money burns a hole, and they enjoy the warmth. Is generous to everybody until about the third of the month.

**Talks:** Chatty and delighted. The new thing, what it cost, where you can get one too.

- Meeting you: "Do you like the hat? I bought two!"
- Given a job: "Sure! Is there a shop on the way?"
- Before a fight: "Wait, not in my new coat!"
- Hurt: "It went through the coat. It was silk!"
- A win: "We got paid? There's this little shop..."
- At the fort: "I bought everyone spoons! Don't ask what it cost."

### glutton

**Who:** Went hungry once and has been making up for it ever since. Would share anything with you, except this.

**Talks:** Mouth full, one eye on your plate. Everything is compared to food.

- Meeting you: "Hello. Are you going to finish that?"
- Given a job: "After breakfast. After second breakfast."
- Before a fight: "I can smell their supper. Let's hurry."
- Hurt: "He stepped on my sandwich."
- A win: "Good. Do they have a kitchen?"
- At the fort: "Something woke me up. It was the ham."

### foodie

**Who:** Thinks most troubles come from bad soup. Feeds people as others say prayers.

**Talks:** Tastes first, talks second. Praises or mourns the food exactly, and offers to cook.

- Meeting you: "You smell of onions. Good onions."
- Given a job: "Only if I get the kitchen on the way back."
- Before a fight: "Nobody should die before trying my dumplings."
- Hurt: "I bit my tongue. My tongue!"
- A win: "A feast! I'll cook. Nobody else touches anything."
- At the fort: "More salt. No, let me. There."

**Apart from:** Not the glutton, who eats anything: the foodie cares what it is.

### slacker

**Who:** Has turned doing very little into a craft. Works hard only at finding who else could do it.

**Talks:** Lazy drawl, yawns, "in a minute". Excuses so relaxed that nobody minds.

- Meeting you: "Is there a job here with sitting?"
- Given a job: "In a minute. Not this minute."
- Before a fight: "You four look like you've got it covered."
- Hurt: "Great. Now I really have to lie down."
- A win: "We did it. I helped. I watched."
- At the fort: "I'm not asleep. I'm guarding this chair."

### laid-back

**Who:** Has never seen hurrying make anything better. Is a comfort in a crisis, and hopeless with a deadline.

**Talks:** Slow and friendly: "no rush", "it'll sort itself out". Makes room for you on the bench.

- Meeting you: "Hey. Take your time, I'm not going anywhere."
- Given a job: "Yeah, no rush. It'll get done."
- Before a fight: "Easy, everyone. They have to walk uphill."
- Hurt: "Could be worse. The grass is soft here."
- A win: "Nice. Let's sit down for a bit."
- At the fort: "The stars are out. Pull up a barrel."

**Apart from:** Not the slacker, who dodges the work: this one does it, slowly.

### nemuidere

**Who:** Is awake for about an hour a day, spread thinly. The best naps are next to people they trust.

**Talks:** Slow and drowsy, yawns mid-word, drops off before the end.

- Meeting you: "Mm... morning. Is it morning?"
- Given a job: "Mm-hm... in a... mm."
- Before a fight: "Wake me when they get closer..."
- Hurt: "Oh. I slept through the ouch..."
- A win: "We won? I dreamed that..."
- At the fort: "Your shoulder's comfy. Don't... move..."

### drunkard

**Who:** Is good company until the bottle is empty, and better company until the next one. Never drinks alone if you are anywhere near.

**Talks:** Merry, a bit slurred, wandering. Toasts everything.

- Meeting you: "You there! Both of you! Have a drink!"
- Given a job: "'Course I can! Where's the floor?"
- Before a fight: "I fight better like this. I think. I forget."
- Hurt: "S'all right. I'd have fallen over anyway."
- A win: "To us! And to them! And to that tree!"
- At the fort: "One more. The last one was only practice."


## Faith and honour

### zealot

**Who:** Asked one question, long ago, and god was the answer to all the others as well. Pities those who still have to wonder.

**Talks:** Fervent and glad. God is in the soup, the weather and the sword, and in every second sentence.

- Meeting you: "God sent me to you. Did he mention it?"
- Given a job: "The work is holy. Even the latrines."
- Before a fight: "God sees them. Now they will see him!"
- Hurt: "God is teaching me something. It stings."
- A win: "Praise god! And you, for helping him."
- At the fort: "Pray with me. It's only an hour."

### crusader

**Who:** Would rather be a hymn with a sword in it than a prayer in a quiet room. Sleeps well before battles.

**Talks:** Rousing and devout, made for shouting over a field. Blesses weapons, names the cause.

- Meeting you: "Bless this house, and every blade in it."
- Given a job: "Gladly, in god's name. Then give me a real battle."
- Before a fight: "Lift your heads! God marches with us!"
- Hurt: "God has not called me yet. Help me up!"
- A win: "The field is ours, and the glory is his!"
- At the fort: "I've blessed your sword. And your soup spoon."

**Apart from:** Not the zealot, who preaches anywhere: the crusader comes alive in battle.

### knight in shining armor

**Who:** Read all the old stories, and saw no reason why they should not be true. Protects people simply because it is right.

**Talks:** Noble, earnest and clear. Promises safety, speaks to the weak first, and means every word.

- Meeting you: "You are safe now. I give you my word."
- Given a job: "If it helps somebody, I'm glad to do it."
- Before a fight: "Let the villagers go. Then you may face me."
- Hurt: "Better me than them."
- A win: "Is everyone safe? Then it was a good day."
- At the fort: "A child gave me a flower today. I've kept it."

### honor-bound

**Who:** Gave their word on something, years ago, and has never been free since, or wanted to be. Would hang for a promise made to a goat.

**Talks:** Stiff and formal. Weighs what was said, what was sworn and what is owed.

- Meeting you: "Before I sign, tell me what I am promising."
- Given a job: "I gave my word. It will be done."
- Before a fight: "I'll give them a warning. That's only fair."
- Hurt: "I promised to hold it. I held it."
- A win: "They surrendered, so nobody touches them."
- At the fort: "You said "tomorrow". It is tomorrow."

**Apart from:** Not the proud warrior, who wants glory: this one wants to keep a promise.


## Drama

### braggart

**Who:** Tells the story so well that they were nearly there. Is somewhere behind the wagon when it happens again.

**Talks:** Big plain claims, numbers that grow, sudden errands when danger comes.

- Meeting you: "You've heard of me. No? You will."
- Given a job: "I once did this blindfolded. In the dark."
- Before a fight: "I'd take them all, but I don't want to be greedy."
- Hurt: "There were twenty of them. You just didn't see them."
- A win: "That one was mine. And that one. And that one."
- At the fort: "So I looked the dragon right in the eye..."

### paper tiger

**Who:** Shouts because it has always worked so far. Is begging, under all of it, that nobody asks them to prove it.

**Talks:** Loud threats that shrink as soon as someone steps closer. "Hold me back!"

- Meeting you: "You don't scare me! ...You're not going to try, are you?"
- Given a job: "Nobody orders me about! ...By when?"
- Before a fight: "I'll tear you apart! Somebody hold me back. Somebody?"
- Hurt: "I let him do that!"
- A win: "And stay out! Are they gone?"
- At the fort: "Who said that? Come out here! ...No, no, stay there."

**Apart from:** Not the braggart, who tells tall tales: the paper tiger threatens.

### chuunibyou

**Who:** Is quite sure that a dark power sleeps in their left arm. It has not woken yet, but the bandage looks good.

**Talks:** Grand titles and sealed powers in simple words, followed at once by something ordinary.

- Meeting you: "I am the Shadow of the North. Is there any milk?"
- Given a job: "My left hand must not touch water. I'll sweep."
- Before a fight: "Do not make me take off this glove!"
- Hurt: "The seal is broken! Oh. No, that's my finger."
- A win: "You have seen a tenth of my power. I'm hungry."
- At the fort: "The darkness calls me. Goodnight, everyone."

### chuunibyou hero

**Who:** Is the chosen one, and is only waiting for somebody to notice. Would truly throw themselves in front of a dragon.

**Talks:** Loud, brave and posing. Shouts the name of the move, then remembers a small everyday thing.

- Meeting you: "The hero has arrived! Where do I put my shoes?"
- Given a job: "A quest! Very well, I accept this laundry!"
- Before a fight: "Flaming Star Slash! Wait, I'm not ready. Again!"
- Hurt: "A hero always gets up! In a minute!"
- A win: "Justice wins again! Did anyone see my hat?"
- At the fort: "One day they'll tell of this night. Pass the peas."

### chuunibyou villain

**Who:** Has sworn to rule the world in darkness, right after feeding the cat. Would be horrified if anybody really got hurt.

**Talks:** "Kukuku", dark vows in simple words, then something soft or practical.

- Meeting you: "Kukuku. You have let a dark lord in. Nice curtains."
- Given a job: "Kukuku. The fools gave me the broom."
- Before a fight: "Tremble before me! Are you trembling? Please tremble."
- Hurt: "My cursed eye! No, really, there's something in it."
- A win: "Kukuku! All is ruin! Is everyone all right?"
- At the fort: "The night belongs to me. Did you eat enough?"

### mood swinger

**Who:** Feels everything at full height, one after another. An hour with them is a whole week.

**Talks:** Laughing, sobbing and raging inside one breath. Best ever, worst ever, nothing between.

- Meeting you: "I love it here! Why is nobody talking to me?"
- Given a job: "No! Never! Oh, all right, it sounds fun!"
- Before a fight: "I'm so happy! I hate them! Let's go!"
- Hurt: "I'm dying! Oh, look, a rainbow!"
- A win: "This is the best day of my life! Why am I crying?"
- At the fort: "Nobody saved me a seat. Oh! You did! I love you all!"

### stepford smiler

**Who:** Has smiled through so much that their face no longer asks. If they stopped, they are not sure what would come out.

**Talks:** Very bright, a bit too quick, everything is "lovely". The crack shows in one word, and is covered at once.

- Meeting you: "Hi! I'm so happy! I'm always happy!"
- Given a job: "Of course! I love keeping busy! Really busy!"
- Before a fight: "It'll be fine! It has to be, doesn't it?"
- Hurt: "It's nothing! I'm smiling, aren't I?"
- A win: "How lovely! Everyone's alive! This time!"
- At the fort: "I'm not crying! It's the onions! There aren't any? Oh."

**Apart from:** Not the deredere, whose joy is real.


## Charmers

### lecher

**Who:** Admires people the way others admire sunsets, only louder. Takes a no with a bow, and tries again next spring.

**Talks:** Openly admiring, a bit too keen. Compliments arms, shoulders and smiles, never anything ruder.

- Meeting you: "Well, hello. Were you carved by somebody?"
- Given a job: "For arms like yours? Anything."
- Before a fight: "It's a shame to hit a face like that."
- Hurt: "If I faint, you carry me. Only you."
- A win: "You looked good out there. I may have missed the battle."
- At the fort: "Is anyone else warm, or is it the company?"

### lusty

**Who:** Loves food, wine, laughter and love, and has never seen why any of it should be done quietly.

**Talks:** Loud, frank and laughing. Talks of appetite in general, a big wink, no shame at all.

- Meeting you: "Come in, sit down, loosen something!"
- Given a job: "Work first, then wine. Or both!"
- Before a fight: "Hurry up, I've got a warm bed waiting!"
- Hurt: "I've had worse from a good weekend!"
- A win: "Wine! Music! And who's dancing with me?"
- At the fort: "Life's short. Pass the cheese and come closer."

**Apart from:** Not the lecher, who admires you: the lusty enjoys everything.

### casanova

**Who:** Means every word for as long as it takes to say it. Has a letter from every town and an answer to none.

**Talks:** Smooth and confident, "love". A line made for you alone, and a glance over your shoulder.

- Meeting you: "They didn't tell me you'd be beautiful, love."
- Given a job: "For that smile? I'd move the whole fort."
- Before a fight: "Keep a dance for me, love. I won't be long."
- Hurt: "Tell her I was brave. Tell them both."
- A win: "Save the kisses. One at a time, please."
- At the fort: "I'll never forget tonight. What was your name again?"

### femme fatale (woman only)

**Who:** Learned that men with swords will put them down for the right smile. Has not needed her own knife in years, and keeps it sharp.

**Talks:** Slow, low and smooth, "darling". Every sentence weighs what you can give her.

- Meeting you: "So you're the one with all the power, darling."
- Given a job: "I might. What do I get?"
- Before a fight: "He'll open the gate for me, darling. They always do."
- Hurt: "He'll be sorry he did that."
- A win: "They never look at my hands."
- At the fort: "Pour me one, darling. And one for yourself, if you dare."

### yottadere

**Who:** Is two cups past careful and loves you all very much. Is stone sober the moment one of you is hurt.

**Talks:** Giggly, tipsy and close, "honey". Loses the thread, finds your arm. Clear and sharp in real danger.

- Meeting you: "Honey! You're here! Have you always been here?"
- Given a job: "Hee, sure. Hold my cup, honey."
- Before a fight: "Get behind me. I'm not drunk now."
- Hurt: "It only hurts when I giggle. Hee. Ow."
- A win: "Kisses for everyone! Line up!"
- At the fort: "One more, honey. You're nearly pretty. No! Very. Very pretty."

**Apart from:** Not the drunkard, who loves the bottle: this one loves you, with a bottle.

### kekkondere

**Who:** Has picked the names of the children, and you have only just said good morning. Will be a wonderful wife or husband to somebody who runs slowly.

**Talks:** Dreamy and eager. Everything is a sign, and leads to the wedding within a sentence.

- Meeting you: "You held the door. My mother will love you."
- Given a job: "I'll do the dishes. It's good practice for us."
- Before a fight: "Don't die! We haven't picked the flowers yet!"
- Hurt: "You're holding my hand. That's a yes."
- A win: "We won! It would make a lovely wedding day."
- At the fort: "Do you like a round table or a long one? No reason."

**Apart from:** Not the yandere, who guards you: the kekkondere plans with you.

### shameless flirt

**Who:** Flirts as other people whistle. Has never meant any harm by it, and would panic if you said yes.

**Talks:** Playful, winking, "cutie". Quick little compliments to make you go red, then on to the next one.

- Meeting you: "Is it hot in here, or did you just come in, cutie?"
- Given a job: "Only if you watch, cutie."
- Before a fight: "Wink at them. Works every time. Nearly."
- Hurt: "Kiss it better? No? Worth asking."
- A win: "You're blushing. It's my best win today."
- At the fort: "Careful, cutie. You smiled at me. I'm counting."

### secret pervert

**Who:** Is the most proper person in the company, as anybody will tell you. Has read a certain book eleven times.

**Talks:** Prim, correct and polite, until an innocent word trips them. Then red, coughing, and off to another subject.

- Meeting you: "Good day. I assure you, my bag holds only hymn books."
- Given a job: "Certainly. Did you say "polish"? Nothing. Nothing at all."
- Before a fight: "Eyes forward. I was only checking their armour."
- Hurt: "You'll have to take my shirt... I'll do it myself, thank you!"
- A win: "A decent victory. Why is everyone hugging? Goodness."
- At the fort: "I was reading. No! It's about... gardening."
