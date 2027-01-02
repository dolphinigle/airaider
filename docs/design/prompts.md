# Prompts: the stories and texts the AI writes (the core prompt document)

**The one document on prompting the STORY and the TEXT the AI writes in this game** (the designer: "core document for prompt is DIFFERENT than from art. here we're talking about the STORY behind them. eg the texts."): the offline writers that write the game's content once (events, pools, bios), and the calls the game makes while it runs (bubbles, reports, flavor lines). Tables of any kind start by [tables.md](tables.md). Read it before writing or changing any text prompt or sample pool. Everything about pictures, image prompts and the picture's scene line included, is the core art document's, [art.md](art.md), not this page's.

The designer, 2026-12-18, verbatim: "i think you should create a core PROMPT document, about how to write good writing promtps for this game, and these events are excellent. This should be the core PROMPT document and there should be no other documents about this -- pls ocnsolidate anything esle to just this. this is useful for eg when we later design how ai writes flavors for events etc." (D-1103 point 1737). Moved in: the Samples SOP (Part 2, from `samples.md`), the merc dialogue tone sheet (Part 3), the event writing rules (from [events.md](events.md)) and the prompt rules of AGENTS.md. Those pages now point here.

## Part 1: Writing that works

### The model: the E-0553 events

The standard is the second round of the E-0553 event samples (2026-12-18), two events of each of 28 categories with their pictures: [the samples page](https://claude.ai/artifact/4Ed7LQyhyaP1NMzNvjHbj7). The designer: "way, way WAY better", "ok i read eveyrthing. EXCELLENT". The prompts that wrote them: `experiments/E-0553-*/BRIEF.md` and `BRIEF-WRITE.md`. Four of them:

- **No Coat for an Orc** (it is winter; an orc): "{A} will not wear a coat in winter, because orcs keep warm by eating. He shovelled snow bare-chested all day and went in for another bowl of stew every hour. The food is going fast."
- **The Cup Was Only Tin** (somebody is Cynical): "The company won a gold cup in a contest, and everyone was proud of it. {A}, who is cynical, scraped it with his knife and showed them it was only painted tin. Nobody is proud of it now."
- **They Sat Down and Stayed** (the thralls' Wellbeing need): "Our thralls were worn out. {A} and three other thralls sat down in the quarry, locked arms and refused to cut another stone. The mercs could not move them, so they made a bargain: all the thralls get proper rest this week."
- **Loaf for Loaf at the Ovens** (two of the company are nemeses): "Neither {A} nor {B} would let the other bake more. They raced loaf for loaf at the ovens through the fog, and kept racing at every job after."

The first round of the same events, written before the rules below, is kept under each card on that page: the nomad counting doves "the way his people count the herd home", bookbinders stitching a thrall into a harness, a balance lesson on a clock pendulum.

### The core tenet: it makes sense

**Everything the AI writes must MAKE SENSE** (the designer, 2026-12-18: "in particular the core tenet is that the thing should MAKE SENSE."). A player reads it once and believes it: these people would do this, here, for this reason, and this is what came of it. Every rule below serves that one; when a rule and sense pull apart, sense wins. Every failure the samples showed was a story that did not make sense: the nomad counting doves like his herd, bookbinders stitching a thrall into a harness, a gift that came for no reason anyone could see.

### What good writing is

1. **Interesting means it comes from who they are, and makes sense** (point 1735; the designer: "when you want to make things interesting you add nonsensical things. interesting should instead means its RELATED to who they are and MAKES SENSE. for example, a proud dragonkin makes sense that he is haughty and use thralls for minor things"). The spark is the people: their trait, their people's ways, their trade, their life as mercenaries in a fort (pay, drink, wounds, drills, boredom, the thralls they own). Never an odd place, an odd prop or a strange twist brought in to be unusual: that is what makes AI stories nonsensical. A plain thing a person like that would really do is the interesting one.
2. **Sensible and easy to read first** (point 1732: "pls prioritize sensibility", "the events should be more obvious / easier to read"). A player reads it once and gets it: what happened, why, and what came of it. A link that needs explaining is wrong, however clever. Never hang a story on a custom, a saying, an omen or an object made up to join two facts (point 1690).
3. **Say the facts in words.** What the game knows about the people (the trigger, the trait, the trade) is named in the text, so the player sees why: "smitten by how handsome {A} is", not "wanted {A} as his model" (point 1732). **A personality is worked into the sentence as the reason** ("{A}, honest to a fault, told him the batch was actually sour", point 1943), never a flat label on its own ("{A} is brave" is "way too on the face"); the ways to say it are in [events.md](events.md), "Phase 1 in detail". AI text is flavor and facts are data: a number, a chance or a rule goes in a chip, never only in the words (D-0467).
4. **Plain words: "who says that?"** (D-0620). Animal Crossing plain: every word literal, short sentences, it ends on a fact, not a clever line. Clever, crafted or quotable lines read as cheesy. No figures of speech an image model or a player would take literally ("a rope that bites", "eyes ablaze"), no game terms, no numbers in figures.
5. **The last sentence says plainly what came of it,** who and what (never "they bring twice as much now" with nobody named).
6. **Never different for its own sake** (point 1733: "dont force variety for variety sake"). Variety comes from what code deals (section "How a prompt is built"), not from the writer straining to be unusual. A plain story that fits beats an odd one.
7. **Nothing forced in.** A thing appears only when the facts put it there: a thrall only in a thrall's story (point 1733: "some art has thralls forced into it", "dont do that"); a trade, a pet, a past or a building only from the trigger (point 1688). The story fits every company that meets its facts. **No callbacks:** an event never leans on another event's story, so each can be read alone and more can be added later (point 4811).
8. **Low stakes are welcome.** Small, everyday slices of life (a dragonkin moving his bunk next to the kitchen fire in winter) are the heart of the 1★ events (points 1723-1725: "the dragonkin in winter one struck me really great", "because its very rpg ey").
9. **The tone is the designer's** (D-0339). Agree two or three short ideal samples first, then tune the prompt toward that level; the designer reads about five at a time. Dark is a look, never a sad story (point 1663).
10. **As long as its sample, and it ends plainly** (points 2589, 2594). A writer fills whatever length it is given, so each voice gets the length of its own agreed sample, never one limit for all. A joke tacked on at the end reads as weird ("and to step on nobody's bones"): the trouble itself may be funny; the text ends on the request, the pay or the plain consequence.
11. **A speaker's personality has several sides, never a habit** (points 3702, 3704). "Worries whether you have eaten" or "slips away from every question" makes a person one-dimensional: the writer brings it back in every line. Give three or four plain traits, how they see the listener, and how they speak. And a person talking is not a paper: a contract's words are for the contract.

### How a prompt is built

**Two kinds of writer.**
- **Offline writers** (Opus at medium effort, through the subscription) write the game's content once: events, pools, bios. Their brief may be long; it is read by a strong model and run a few hundred times.
- **Runtime calls** (cheap models, every week of every game) must be SIMPLE (D-0278; the designer: "in general prompts should be SIMPLE. if you over put things in prompt for CHEAP AI MODELS you are doing it wrong.", "cheap ai models need clear concise instruction. long complex bad"). Short, plain, few fields, few examples. Adding a rule, field, list or example means merging or cutting another first; when output misses, look first for what to remove, or for one short dealt input. Give the word count with every change. **One call writes all that belongs together** (a quest's whole talk, all comments of a week; never one call a speaker), and unrelated text gets its own (points 765, 1889, 4218). One call per artifact: re-rolls, rewrite passes and AI-checks-AI gates measured net-negative at runtime (judges belong offline).

**The parts of a brief, in order.**
1. **What it is for,** in a line: who reads the text and where.
2. **The facts it must use:** what the engine knows (the trigger, the people's traits and trade, the effect), each said once.
3. **The writing rules above,** as positive instructions: say what to do, never a ban list (AGENTS.md). Quote the designer's own words beside a rule: they steer a writer better than a paraphrase.
4. **One model line,** labelled as a model of the shape, plus dealt samples (Part 2) for anything spoken or descriptive. A single fixed example becomes the output.
5. **The output shape:** JSON lines, the fields, their word counts.

**Deal the broad inputs in code; leave the writer free** (point 1730: "let writer has freedom. only deal vague tags like tone, etc. dont deal too detailed tags like what kind of restraints, animals etc"). Code deals what spreads a set without adding to the story: the tone, the cast (genders, peoples, builds), the picture's hour and view. Variety comes from these dealt inputs, never from wording (E-0552, findings). **Every dealt input pulls the story, so deal nothing the story would hang on** (point 1742): a dealt place or kind of story (a bet, a find, an omen) bent the stories even as a "hint" (the writer kept the dealt place in 21 of 29 tellings); the writer decides what happens, then the place where it would really happen. Where a dealt input would still bend the story, the writer trades it and says so (point 1735). Details (which restraint, which animal, which prop) are the writer's.

**One writer writes most of a set** (point 3712: "ahve one writer writes MOST of it instead of one per writer, to make them varied"). A writer that sees its own lines does not repeat them; many writers with a few lines each all find the same first idea. Give one writer a whole voice, or as much of it as one call holds.

**Every writer gets every rule it needs.** A brief cut short to reuse it for another family dropped all the writing rules for the faction, Prestige and opening events (point 1735). When one brief feeds several writers, check that each rendered prompt still holds the rules.

**Fix the class, not the instance** (AGENTS.md). A failed story is a symptom; find the line of the brief (or of a core document) that invited it. Over-specified pictures came from a splash rule ("two or three props that say whose place it is") applied to event pictures (point 1734).

**A big run** goes by the [big-write skill](../../.claude/skills/big-write/SKILL.md): when to cache, bare answers, one writer who writes a lot (D-1103 point 4224).

### Checking it

1. **Render every touched prompt in full and cold-read it:** `npm run -s cli -- prompts` for the game's calls; a zero-context reader explains every input and output field, and what it cannot explain is a bug (D-1214).
2. **Code checks** what code can: lengths, slots, figures, game terms, a building the facts do not name, titles used twice.
3. **A zero-context reader for offline writers** (point 1690; Opus at low effort, text only, a batch at a time): it reads each card as a player who sees only the card and fails it when what happened or why is not plain, when it rests on something from nowhere, when the facts are not plainly why it happened, or when its interest is an odd place, prop or twist rather than the people. A failed one goes back to the writer once, with the reason (`E-0553 reader.py`).
4. **Variety:** the dealt fields' spread and code counts (title and story words, openings, repeated phrasing), plus the reader. Tags read after writing were tried and ditched (points 1729-1732).
5. **A pilot of the real run, then samples to the designer, before any bulk run** (point 1742: "start small pilot"): one or two batches of the real script, read at random for what each dealt field pulled into the stories; a samples page from another script is not the pilot. **Samples:** two of every category, in two different tones, written as they would be final, with their pictures; small loops, about five at a time (E-0553 `samples.py`).
6. **Judges confirm, never lead:** blind judge rounds only confirm a direction the designer already likes (AGENTS.md history; E-0041).
7. **Lab models:** Opus medium writes, Opus low reads, Sonnet writes pools, Haiku stands in for the game's cheap model in tests (never OpenAI).

### Writing events

The event writers' rules, moved from [events.md](events.md) (its Part 2 keeps how events are made; the wording the writers get is in `E-0553 BRIEF.md` and `BRIEF-WRITE.md`):

#### The agreed rules

Worked out with the designer one event at a time (points 1938-1945). They come before the list further down, for every event, one typed in chat for the designer included.

- **The idea comes first** (points 1933, 4069). Think of a moment these people would really have together, one worth seeing; only then its effect, its star and its tone. Where the need and the effect are given, still start from the people and the moment, and let the effect come out of it. Never build a chain of events to reach the effect.
- **It does not have to be a story, especially at 1★** (points 1782, 4069). A slice of life is just as good: a small moment in which nothing happens. The designer: "rimworld style of "a talks with B. ntohing happens" is perfectly fine". {A} and {B} talk about the food at home while they peel turnips. Two friends watch the sun go down from the wall. A dragonkin moves his bunk next to the kitchen fire in winter. No problem, no twist, no lesson; the effect is small and plain ("They were both in a good mood afterwards"). From 3★ up something does happen.
- **It makes sense, and that is the test** (the designer, on a liar who asks an honest friend to vouch for the lame horse he is selling: "champion racer is good because it makes sense"). Everything in the event follows from who these people are and what they want, and every detail in it matters. **Never try to be clever** (point 4229: "opus jokes too often land flat"). A merc who "went for nails" and came home with friends failed: the nails had nothing to do with anyone, and the player looked for a meaning in them. The title says what happened, never a side detail.
- **The title names what happened, and everything in it stands in the text** (point 4321). A fresh reader of 256 versions found this fault most: a title about a fur coat, a bath or a shoe size that the story never mentions. Its next three: a "he" or "she" that could be two people; a thank-you or a pay with no reason told; a trait that causes nothing.
- **The personality is clear, worked into the sentence as the reason for what they do** (the designer: "many are not clear enough. for example, the sour one should say: {A}, honest to a fault, told him the batch was actually sour"). A player who reads it once knows which personality it is and that it caused what happened. Never a flat label on its own ("{A} is brave": "way too on the face"). Vary how it is said: a synonym that fits the story better than the trait's own word (the designer: "allow synonyms too": "the daredevil" for a brave merc on a wild horse, a miser, a hothead, a chatterbox); a phrase beside the name ({A}, honest to a fault, told him); what the moment called for (somebody brave was needed, and {A} volunteered); what everybody knows of them (they let {A} settle it, because he never lies); how others act around them (the thralls go quiet when {A} walks in, because he enjoys hurting them). **A personality is how somebody behaves, never a skill** (the designer, on a quiet merc who led the hunters to two deer: "why would a quiet merc good at hunting? pls avoid thigns liek that"). What comes of the event follows from the behaviour itself: a quiet merc listens, or never complains; he is not a better hunter for it.
- **Rewards and penalties are varied, and come out of the story** (the designer: "the rewards are varied right? not just all morale? some can give specific goods, etc?"). **New events do not give or take goods, if at all possible** (D-1103 point 3983: we have far too many of those already); goods may stand in the story, but something else comes of it. Use the rest of the reward list: gold, a unit's work, a building's output, a need met free or used up faster, XP, a recruit, a captive, a relic, a lootbox, a skill item, a potion, the quest's pay, an extra quest, a faction's favour, the Blood Moon and Dread Fog effects, a land in danger. At 1★ the amounts are small. **Terror is the thralls' Morale: up is good for the player, down is bad** (a frightened thrall obeys); a kindness to a thrall pays another way, as the thrall working harder. Morale, Terror or friendship alone is for a story where a feeling really is all that came of it: at most about one 1★ event in three.
- **Four variants of every event: men only, men × women, women × men, women only** (points 1755, 3345). The first word is the lead, the person the story is about:
  - 1, men only: the lead is a man, and so is everybody else in it.
  - 2, women only: the lead is a woman, and so is everybody else in it.
  - 3, men × women: the lead is a man; the others may be women. For an epithet, a man earns it, and women can be in the story.
  - 4, women × men: the lead is a woman; the others may be men.
  - **A figure everybody knows keeps its sex in all four** (point 4329; the designer: "the lake thing should always be a lady. pls note this, all men and all women can have exceptions like this"): the Lady of the Lake is always a lady, the witch of the gingerbread house always a witch. The card's `who` says so ("men; everybody in it is a man; but the Lady of the Lake is always a lady").
- **Every story says which pose its people's sprites take on the card** (points 2043, 2054, 4080): the field `sprites`, one pose for `{A}` and one for `{B}`, each for what that person does or feels in this story; `all` where the text names nobody but our people are in it; empty where they are not. Two sad friends are both `sad`; a merc who comforts a sad one is `talk` and `sad`. The poses: `idle` (stands, looks on, listens), `talk` (tells, asks, bargains, orders), `walk`, `work` (their own trade), `leisure` (their pleasure after work), `rest` (sits, lies, dozes; also ill, wounded or worn out), `sad`, `celebrate` (cheers, laughs), `attack` (strikes), `angry` (quarrels, threatens, glares), `surprised` (startled, frightened, hit right now).
- **Crying has to make sense** (4309; the designer: "you have way too many "crying"", "crying should make sense"). Somebody cries where anybody would: a real loss, a death, great pain, onions; a baby cries because it is a baby. Everywhere else the feeling shows in what the person does: they grin, shout, go quiet, hold somebody tight, forget what they wanted to say, work twice as hard. Joy, pride and an ordinary goodbye are told without tears. The pose `sad` follows the same test, and so does the picture: wet eyes, tears and trembling lips only where the story itself has them.
- **A personality gets two 1★ events, one good and one bad** (point 1940).
- **A Prestige tier-up event has its own rules:** "Prestige tier-ups" below.

#### Ideas: how they are written

For ideas shown to the designer before any story is written. The designer on the two rounds of RPG classics (point 4324, E-0553 `table/rpg/ideas.txt`, `ideas2.txt`): "psl record this way of writing btw, they are all very good in gneral". 64 of the 107 were picked.

- **The shape: a title, two or three short sentences (20 to 45 words), then the star and the effect.** Nothing else: no trigger, no versions, no numbers. It reads in five seconds.
- **The title is the moment,** in plain words: "The Orc in the Wedding Dress", "The Horse on the Roof", "At Her Own Funeral".
- **First sentence: the situation everybody knows** from games, fairy tales or anime (a monster takes a bride every year; a locked last door; a stranger in the dark corner of the inn). **Then the one thing that is different because it happens to us:** the bride is our biggest orc; the door was never locked. One turn, never two.
- **It is told as a fact, with a straight face.** The situation is funny, not the wording: no pun, no comment, no exclamation. It ends on what the people then do ("He holds up his trousers and asks for a lesson"; "he hides under the table").
- **One or two things you can see** (white lace and a veil over his tusks; forty wheels of cheese), and all of them belong to the situation.
- **It could be one of ours:** our biggest orc, a lazy merc, our healer, our squad. Hot ones come from the situation (lost clothes, a model, a magic mirror), adult and safe for work, and romance is hardly ever what comes of it.
- **The effect is what would really come of it,** and varies through the set. Most are 1★.
- **How a set is made:** research first (quest lists, tabletop tables, anime and romance tropes; one agent with a web search), then every theme is looked up in our own list (`rpg_find.py`), and what we have is dropped. Half hot, half ordinary. The designer ticks them on a page; then they are written as events by the rules below, with a trigger that makes each personal (point 4320), and a fresh reader checks them for sense (point 4321).

Four of those picked:

- **The Orc in the Wedding Dress** (2★ good, a faction's favour): "Every year a monster takes a bride from the village. This year the bride is our biggest orc, in white lace, with a veil over his tusks. The monster lifts the veil, and our orc knocks him out."
- **The Stranger in the Dark Corner** (2★ good, an extra quest): "For three weeks a stranger in a hood has sat in the darkest corner of the inn, waiting for a hero to speak to him. Our merc only wants to borrow the salt, and comes home with a quest."
- **Who Is the Hottest of Them All?** (1★ bad, all mercs work less): "A merc brings home a magic mirror that says who is the hottest in the fort. It changes its mind every day. Everybody combs their hair and asks it again before they start work."
- **He Forgot That He Was Lazy** (1★ good, he works more): "A lazy merc gets a knock on the head and forgets who he is. The others tell him that he is the hardest-working man in the fort. He believes it for a whole week."

#### What the stars mean

The designer agreed this on 2026-12-22 (point 2029), after a plain sale to a proud faction had been dealt five stars. **The rarer the event, the bigger it is.** A star says both at once:

| Star | How often | Worth to the company | The story |
|---|---|---|---|
| 1★ | every two weeks | 3% of its week | **An ordinary day.** Low stakes, in any mood: a sour batch of beer, rats in the cellar, a stubborn door, a chat on the wall |
| 2★ | every four weeks | 6% | **Out of the ordinary.** People talk about it at supper: a good sale to an unusual buyer, a fight in the yard, a day's work ruined, a stranger with a strange request |
| 3★ | every eight weeks | 12% | **A real adventure or a real loss.** People talk about it for weeks: a cart lost in a river, a bidding war at the market, a merc who goes back into a burning house, bandits outwitted |
| 4★ | every four months | 25% | **Rare and huge.** Something most companies never see: two kings make peace in our hall, a phoenix rests on our tower, ghosts whom no armour stops, a queen wears our necklace |
| 5★ | every eight months | 50% | **The biggest thing of the year,** told for the rest of their lives: a dragon, a god, a city saved, a disaster over the whole land |

- **The idea first, then its star.** Think of the event, then ask how big it is, and give it the star of the table. Never think up a big reward to reach a star, and never stretch a small story.
- **The story earns the star, never the reward.** Test: cover the sentence with the reward. What is left is the size of the event. Selling goods to somebody too proud to buy from an enemy is a good sale, 2★, and "we earned a fortune" does not make it 5★.
- **Then the effect is as big as the star,** in the words too: a few coins or a little beer at 1★, a good price at 2★, a great deal at 3★; a fortune belongs to 4★ and 5★ alone.
- **4★ and 5★ need something truly big in the story itself:** a creature of legend, a ruler, a war, a disaster, a wonder.
- **There are no giants in this world** (the designer, 2026-12-23: "giants dont exist in our game"). For something huge and alive use a dragon, a god, a spirit or a great beast. An animal or a plant may still be giant (giant rats).
- **No animal pees, sprays or wets anybody** (D-1103 point 3397: a polecat that sprayed the room was "peeing", and out). Mud shaken off a coat is fine.
- **Every star is as good an answer as any other.** Most of a year is 1★ and 2★, and a small event that is well told is what the game lives on.
- **Sometimes the star is given,** because the game fixes it (a building's step, a job's ordinary and bigger days, the raids). Then find a story of that size.

#### The trigger: when an event may come

The designer (2026-12-23), of "The Gold Flew Away" and "Beaten for the First Time": "they seem to need another trigger right? it feels weird any merc / thrall can trigger those". And: "yes events can have extra triggers, the storyteller can suggest".

- **The trigger is part of the event.** It says what must be true of the company, and the story follows from it: the steward's bad day needs a Guild Hall and its steward, the brothers' fight needs two siblings.
- **An event about {A} or {B} always says which kind of unit it is:** a trait, a past, a people, a mood, a disposition, a job, or what the two are to each other. "Any merc" is never enough. Test: give the story to a merc who is the opposite. If it reads as odd, the trigger is missing.
- **The writer suggests extra triggers** where the story is better or truer for them: a season, a building, the land, a faction's mood. At most three in all, each easy to fit and each something the game knows ([events.md](events.md), "Every trigger"). Never man or woman, never two people in one place.
- **The story needs nothing that the trigger does not name.** Snow needs winter in the trigger; the Shrine's priest needs the Shrine. If it is not worth a trigger, tell the story without it.
- **An event that touches our thralls needs at least one thrall** ("things that have thrall effects require at least one thrall"): Terror up or down, the thralls' work or needs, or our thralls in the story. If no other trigger names a thrall, add "we have at least one thrall"; it does not count towards the three.
- **An event with no trigger** is about nobody in particular, and comes from outside or from chance: a trader at the gate, a find on the road.
- **An event about how somebody settles in with us stays among our own people** (D-1103 point 4115, "dont involve external npc"): the cook, a guard, the captain, another merc or thrall; nobody's old friend, brother or village.
- **All variants of one event share one trigger,** word for word; they differ in the people's sexes and in the story told ("we want all variants of an event to have the same triggers, since theyre split by genders").

#### The agreed events: the bar

The designer on this set: "yup all of those looks good", and with their pictures, "excellent" (point 1947). They show the level; never tell one of them again. All 48 are in `experiments/E-0553-*/table/ideas/pairs.jsonl`.

- **Rats in the Cellar** (Brave merc, good; + beer): "Giant rats had moved into the beer cellar, and somebody brave was needed to clear them out. {A} volunteered at once, went down alone with a club, and saved most of the beer."
- **The Black Stallion** (Brave merc, bad; {A} works less this week): "A trader brought a wild stallion that nobody dared to ride. {A}, the daredevil of the company, climbed straight on. It threw him into the fence, and his back will be sore all week."
- **Nobody Dared Rest** (Cruel merc, good; + stone): "The stone for the new wall was late, so {A} was put in charge of the thralls. They all know how cruel she is, and nobody dared to rest. By sunset there was stone to spare."
- **One Spot on the Saddle** (Cruel merc, bad; medicine is used up faster this week): "The thrall {B} polished {A}'s saddle and missed one small spot. She is cruel, and glad of any reason to use her whip. The healer has to treat his back all week, and our medicine is running down fast." The cruelty is hinted at, never shown (rule 7 below).
- **Asked for the Truth** (Honest merc, good; Morale up for both): "Two mercs both claimed the same dagger. They let {A} settle it, because everyone knows he never lies. He told them whose it was, and they shook hands."
- **A Little Sour** (Honest merc, bad; - gold): "An innkeeper came to buy our beer and asked if it was any good. {A}, honest to a fault, told him the batch had turned sour. He paid only half the price."
- **The Basket on a Rope** (Lazy merc, good; {A} works more this week): "{A} was told to carry firewood up to the top floor, and was too lazy to climb the stairs twice. He pulled it all up in a basket on a rope instead, and was done before noon."
- **Asleep in the Hay** (Lazy merc, bad; {A} works less this week): "{A}, the idler of the company, was sent to the stable for one bale of hay and lay down on it for a moment. They found him at supper, still asleep, with none of his work done."
- **Not Enough Yet** (Greedy merc, good; + gold): "A trader offered a fair price for our spare hides. {A}, too greedy to settle for fair, argued with him until supper, and he paid a good deal more."
- **First to the Kitchen** (Greedy merc, bad; - bread): "The cook had baked bread for the whole company. {A}, greedy as always, got there first and hid a whole armful under her bed. The cook had to bake again."
- **The Stuck Door** (Wrathful merc, bad; - planks): "The storeroom door was stuck, and {A} pulled at it twice. Then the hothead lost his temper and kicked it to pieces. We had to use good planks to build a new one."
- **Somebody to Listen** (Quiet merc, good; that merc's Morale up): "One of the mercs was homesick and wanted to talk about it. She went to {A}, who never says much himself. He sat and listened to her all evening, and she felt a lot better in the morning."
- **The Swollen Cheek** (Quiet thrall, bad; {A} works less this week): "{A}, a thrall of ours, had a bad toothache for days. She is so quiet that she never complained, and nobody knew. We only found out when her cheek swelled up, and now she has to stay in bed."
- **Half the Reward** (Humble merc, bad; - gold): "{A} found a farmer's lost cows, and the farmer came to the fort with a purse of silver. Modest as ever, {A} said that anyone could have done it. The farmer agreed, and paid him only half."

#### Prestige tier-ups

One event each time the company reaches a new Prestige tier (points 1604, 1965-1970). The tier's name says how famous we are now, and the event is what comes of it. Agreed with the designer step by step:

- **It happens because we are now that famous** (the designer: "say you reach run 5 which is named "famous". then should create an event that results from us being famous"). **The test: take the fame away, and the event could not happen.** A stall selling dolls of our mercs passes. A crowd chasing a pickpocket who robbed us fails ("it has nothing to do with us gaining a new fame tier"): a crowd chases any thief. So does a warchief who pays early because we keep our word.
- **It belongs to that step of the climb:** too big for a company less known, too small for one better known. Think what would really happen to a company that is noticed, trusted, loved, famous: it is talked about, copied, asked to judge, used by impostors, mobbed by admirers, feared by robbers, put into songs, books and stone.
- **The size grows with the tier.** The bottom is small and plain; Legendary is awe, a thing people tell for generations (pilgrims visiting us was "too shallow for legendary"; the oldest dragon coming down to see us is right).
- **How famous we are is plain in the words,** as the reason, worded differently each time ("We are so popular that...", "Our name is so good now that..."). **Never the word prestige** ("instead of specifying prestige, you shouldnt. prestige is baically fame right"), never a party or a ceremony for reaching the tier ("celebration is wrong").
- **The gift comes out of the story,** never a present for no reason: the impostor we caught, our share of the dolls, the loot the robbers dropped.
- **Two a land a tier** ("have two per region sounds fun. one from the faction, one not about the faction"): one from the faction that rules the land, its people, leader and ways, named once; one that happens in the same land and has nothing to do with the faction. **The faction's comes only at a standing of 0 or better** ("the faction one requires your relationship to be at least non negative"); below it, the other one comes.
- **The story is the whole company's, "we"**: no {A}, no quoted speech. A relic is called a relic (its kind is not known yet); a recruit or a prisoner is not described by race, sex or skill.
- **No two share a moment, a kind of giver or a wording,** across the lands and up the climb.

What each tier's name means, and its gift (point 1607; the names are the scenario's). The stories of tiers 7 and 8 changed places on 2 January 2027 (pt 4420): those of 7 speak of our good name, those of 8 of everyone knowing us.

| Tier | Name | How well we are known | Gift |
|---|---|---|---|
| 1 | Unknown | the second week: word of a small new company just gets around | two recruits of the land's main people, named in the story (the only tier that names them; either of a land's two may come) |
| 2 | Obscure | people know somebody lives in the fort, nobody knows who | 10 wood, 10 water, 10 vegetables; the story only says "materials" (pt 4420) |
| 3 | Noticed | people have noticed there is a new company | a recruit |
| 4 | Mentioned | our name comes up now and then | a relic |
| 5 | Familiar | the people around here know our faces | a recruit |
| 6 | Recognized | our name and our mark are recognized on sight | a relic |
| 7 | Well-Known | everyone in this land knows who we are | a captive |
| 8 | Reputable | we have a good name: people trust it, and use it | a relic |
| 9 | Respected | people step aside for us and ask what we think | a relic |
| 10 | Popular | ordinary people love us | a captive |
| 11 | Admired | people want to be like us | a relic |
| 12 | Prominent | we count among the important and powerful | a relic |
| 13 | Renowned | we are known abroad, for what we have done | a captive |
| 14 | Famous | strangers everywhere know our name and our faces | a relic |
| 15 | Celebrated | songs, plays and feasts are made about us | a captive |
| 16 | Acclaimed | the masters themselves call us the best | a relic |
| 17 | Illustrious | we are spoken of with the great heroes of history | a relic |
| 18 | World-Famous | we are known in every land there is | a captive |
| 19 | Fabled | people far away think we were made up | a relic |
| 20 | Legendary | a living legend, the highest a company can climb | a relic |

The agreed ones, the level to match and never told again ("yes those are good", "dolls of our merc is good", "those are great"):

- **Talk of the New Company** (tier 3, Noticed, the faction's; a recruit): "The elves of the Elven Woods have noticed that there is a new company in the old fort, and they are all talking about it. Somebody looking for work heard them, and came to our gate to ask for a place."
- **Two Clans, One Prisoner** (tier 8, Reputable, the faction's; a captive): "Two clans of the Orc Horde claimed the same prisoner and were ready to fight over it. Our company has a name for being fair now, so they came to us to decide. We kept the prisoner ourselves, and both clans accepted it."
- **Somebody Using Our Name** (tier 8, Reputable, not the faction's; a captive): "Our name is so good now that people pay for it. Somebody on the plains was going from village to village, claiming to be one of us and taking money for jobs. We found the impostor, who is now our prisoner."
- **They Brought the Thief to Us** (tier 10, Popular, the faction's; a captive): "We are more popular in the Western Kingdom than the King's own guards. When a village caught a thief this week, nobody called the guards. They tied the thief up and brought the prisoner to us instead."
- **Over the Wall for a Shirt** (tier 10, Popular, not the faction's; a captive): "We are so popular that people wait at our gate all day just to see us. Last night one of them climbed over the wall to steal a merc's shirt as a keepsake. The guards caught the thief, who is now our prisoner."
- **Dolls of Our Mercs** (tier 14, Famous, the faction's; a relic): "We are so famous that a stall at the Catfolk Bazaar has started selling little dolls of our mercs. They were sold out by noon. The stallholder has never earned so much, and gave us a relic as our share."
- **The Robbers Ran Away** (tier 14, Famous, not the faction's; a relic): "Robbers stopped our cart in the desert, far from home. But we are so famous that they knew our faces at once, and they ran. They left all their loot behind, and there was a relic in it."
- **Carved Beside the Legends** (tier 20, Legendary, the faction's; a relic): "The Dragon Throne carves its greatest legends into the walls of its great hall. This week the carvers finished a new one, and it is about us. The ruler invited us to see it, and gave us a relic to take home."
- **The Old Dragon Came Down** (tier 20, Legendary, not the faction's; a relic): "The oldest dragon in the red mountains has not left its cave in a thousand years. It has heard the legends about us, and today it landed at our fort to see us for itself. It bowed its huge head, and left us a relic from its hoard."

#### The rest of the rules

1. **Something a player would tell a friend about, or a quiet moment they would smile at,** that belongs to these people. If it could happen unchanged to anybody anywhere, it is the wrong story.
2. **Four tellings, four events.** Another place, another incident, another mood; if two can be summed up by the same sentence, one is rewritten. No two tellings in a batch share an incident, and the stock accidents (a rope snapping, a dropped lantern) are skipped because they say nothing about who the people are.
3. **The trigger is why it happened, said in words, and the effect follows plainly.** A Clumsy unit's clumsiness causes it; a winter event looks like winter. One effect for all four tellings, one or two reward rows worth the star (3 / 6 / 12 / 25 / 50% of the company's week; "What the stars mean"); a gift has a reason; a bad event takes only what it names.
4. **The text:** a title of two to five words, a plain name for what happened; two or three short sentences, 15 to 40 words: what happened, why, and last what came of it.
5. **The idea first; the tone follows from it** (points 1742, 1933): a tone is never dealt. The atmospheres and their rough shares are a guide in [events.md](events.md) ("The mix"); a funny one is funny, a menacing one dangerous. At most one story in fifty touches death or grief. **Nobody and nothing the player can get attached to dies** (point 2075): not our mercs, thralls or captives, our Zoo's animals, a pet or a favourite horse. They escape, are taken or get hurt instead. Strangers, a village's cattle, enemies and hunted game may die.
6. **Who {A} and {B} can be:** any merc or thrall unless the trigger says otherwise; a part only a free merc could play is marked `free` (point 1636). A captive is never {A} or {B}.
7. **Cruelty** (points 4048 to 4062; for every event, with or without a thrall). If the story you decide to write has cruelty in it:
   - **Prefer a story where the victim deserves it:** a criminal, an enemy, a defiant thrall, a rude captive. The player enjoys it. "A baron brought us a captive who answered every order with an insult. {A}, the handler at our {obedience classroom}, made him say "Yes, my lord" a thousand times. The baron was delighted, and paid us for the lesson."
   - **A Cruel merc is cruel to their enemies only,** not to random people and not to friends; never to another merc of ours. Towards a thrall, hint at it and never show it: "The thrall {B} polished {A}'s saddle and missed one small spot. She is cruel, and glad of any reason to use her whip. The healer has to treat his back all week, and our medicine is running down fast."
   - **Nobody helpless among our own mercs, thralls and captives is made to suffer:** weak, sick, frail, frightened, docile or begging. The test: would a player go "eww"?
   - **A merc who is not Cruel** does very minor harm at most; mild harm only for a good reason, harsh harm never, unless it is the job and the victim can take it. A greedy, cynical, lazy, proud, hot-tempered or pious merc shows the trait in another way.
   - **People do their job:** a torturer, punisher, trainer, handler or jailer at the ordinary work of keeping thralls and captives in line is not cruel. "{B}, a former outlaw, broke a thick stick over his knee in front of the captives. {A}, once a jailer, politely asked if anybody still refused to obey. Nobody did."
   - **Not cruelty at all:** business (a captive is sold: the buyer, his wagon, the papers, never the captive's sorrow), a prank, a lie or a selfish act that does little harm, a masochist who enjoys the pain.
   - **Factions and enemies can be shown as cruel,** slavers for example.
   - **Never excessive, against anybody:** no gore, nothing sexual. Against a woman thrall always mild, also when she is strong. No thrall is branded, inked or tattooed, waits for it or is threatened with it: the irons are only the reason for something else ("The guards lit the fire essence to heat the branding iron, and played cards while they waited. One round became ten."). Minds are controlled by magic (a spell, a magic incense), never broken.
   **Thralls:** a thrall's life is like a servant's life: work, orders and a place to sleep, and friends, free evenings and fun as well. The clothes of their former life or poorer ones (point 3866), a collar on many; chains, cages and guards are allowed, never required, and vary.
   **Who is in it:** two people are best a merc and a merc, a merc and anybody, or anybody and anybody ("anybody" is a merc or a thrall, and the story is true for both). A merc and a thrall, or two thralls, only when the story really needs it. Events that need a thrall are at most 20% of the random ones.
8. **A 1★ event is low stakes,** a slice of life (points 1723-1724), and low stakes is about size, not mood: a cruel merc's ordinary day with a thrall is one too (point 1933); a need item or a toggle is a random day with it, never its arrival (point 1727); a Prestige event is our name spreading and who gives or comes because of it (points 1726, 1733).
9. **The picture:** an event's writer also writes its picture's scene line; how to write it is the art document's ([art.md](art.md), "One read"; the E-0553 `BRIEF.md` rule 7), not this page's.

## Part 2: Samples: every example the game gives its AI, and the offline text

Moved whole from `samples.md` (2026-12-18, point 1737); its section names are kept, so a link to `samples.md#a-section` finds it here at `prompts.md#a-section`.

How the game writes its samples (dealt pools of example lines), how a prompt shows them, how they are checked, and the registry of every AI-written field with its pool. **Read this page before writing or changing any prompt** (AGENTS.md). Draft for the designer's review, 2026-12-09 (D-1103 point 1281; E-0477).

The designer, 2026-12-09, verbatim: "ok i think lets do this properly, fit for v6. pls find ALL of the things in the game where we give examples. anything, dialogue, enemy naems, ANYTHING. read through all prompts we send. then create an artifact that will serve as the key "sample" documents, and propose" / "in particular the "samples" we make will be used for the offline version of the game" / "the goal is to make the SOP for creating samples, so that whenever i ask u to write prompt you will always read that". Earlier the same day, on "Mind the rope, it bites": "make sure they are high quality then, no more of the "bites" thing and other weird ass stuffs". The rule behind it (D-1103 point 1213): "create like 100-200 lines PER ARCHETYPE then engine can randomly give some it to the ai as inspiration" / "in general pls record that this is the preferred way of making ai texts better."

## 1. Why: what one fixed example does

Measured on the designer's own log (`v5/saves/ai-calls.jsonl` in the play folder, 9,974 calls, 2026-11 to 2026-12-08; `experiments/E-0477-*/before.py` and the audit in its README):

| A fixed or small-pool example | What the AI did with it |
|---|---|
| recruit Remark, 8 fixed lines, one "That grey mule bit me." | 12% of cards carried their Remark's motif, 65 near word for word; the mule became "Mind the rope, it bites", "That mule's got a mean bite", and spread into 59 later run and moment prompts as the unit's voice |
| recruit reply lines, one example "Fine. I'll get started." | copied on 135 cards; "I'll put it to good use." on 171, "I'll see it through." on 139: most of the company answers alike |
| run challenge, one example ending "Someone has to cross first." | "someone has to" in 103 of 105 run answers |
| abilities weapon, one per class ("worn yew bow", "old oak charm") | copied whole 8-12 times each; "notched" and "scarred" open the rest |
| report sample "We earned this one." | "A small name, eh?" 28 times, "I hit harder now." 22 |
| bio example "A border guide who…" | few copies, but 200 bios open "A former", 177 "A scarred" |

A label example ("as "Stoic himbo"", "as "blunt, few words"") was copied under 1%, and a pool dealt per archetype (E-0474's greetings, 23,794 lines) brought self-introductions from 35 of 36 to 9 with no line copied. **A single example becomes the output; a pool dealt per key gives the shape without the words.**

## 2. The rules

1. **One pool, two uses.** Every piece of text the AI writes for the player has a written pool. With the AI on, the engine deals a few lines from it into the call as examples; with the AI off (the offline game, v6 FT-086/FT-087), the engine shows a line from the same pool directly. So every pool line must stand on its own: general (no names, places or numbers), or with the engine's slots (`{n}` a unit's name, `{place}`, `{foe}`, `{c}` a curio) that the engine fills.
2. **No single fixed example for spoken or descriptive text.** A fixed example is allowed only for a short label or a format (a persona label, tone words, a JSON shape), and only while its copy rate stays under 2%.
3. **Key the pool by what changes the text.** The speaker's archetype for anything a unit says (152 archetypes, `archetypes.json`); the situation (the quest's start, a fight won, a check failed, the week's note kind); the subject (a location, a foe type, a relic subtype, a fighting style). A line must fit every unit or thing under its key. **Anything a unit comments on has lines for every archetype and thrall disposition, never one set for everybody (point 2781).**
4. **100 lines per key, written in one call** (the designer, 2026-12-09: "just do 100 for each instead of by how often, just make sure all 100 fits in the ai context size so no clear duplicates"), so the writer sees the whole set and repeats nothing. **Short items (a word or a short phrase: a trade like "squire" for the soldier background, a foe name, a weapon, an epithet, a relic name): 1000 per key**, also in one call ("for the short items make them 1000 instead for ultimate variety"; first "like 500"). Epithets and move names keep the first 300 of about 1,100 written: past a few hundred their lists pad out with synonyms (E-0478); a re-merge keeps more. **Longer examples (a bio, a challenge) stay examples the AI can play with**: varied in shape and opening, each a different take, so the AI writes its own rather than filling one frame ("rmb for some like bio, to make sure ai can still play with it, again these are examples").
5. **Deal by hash, never by `s.rng`.** The key is the seed, the unit or quest and the field (`hashPick(\`${key}:<field>:<archetype>\`, pool)`), so a reload deals the same and no two units of a kind share a line by design.
6. **Deal for the voice that speaks.** When the AI picks the voice (the recruit call), deal one line beside each choice, labelled, so the example for the picked voice is there; when the engine knows the speaker, deal from that speaker's key only.
7. **Carried lines are samples too.** A unit's saved `speechExamples` and greeting ride every later run, moment and report call as its voice. A bad line on a card repeats for the whole game, so the pools that make cards get the strictest review.
8. **Pools live in data.** `v5/src/engine/data/pools/<pool>.json`, keyed (`{ "<key>": ["line", …] }`; a tagged pool keys `<key>/<tag>`, as `Attack/proud`); the spec in `tools/pools/specs.mts`, the raw answers in E-0478's `raw/` (E-0474's greetings, E-0475's remarks and E-0477's small talk sit in `data/` from before); the registry (section 6) names every pool. v6 reads the same files.

## 3. Writing a pool

**The bar is v6** (the designer, 2026-12-09: "remember we want this to be v6 quality" / "it will be used in v6"): every pool ships in the Steam game as its offline text and its AI examples. Write and read it as finished game writing, never as prototype scaffolding.

**The tool is `tools/pools.mts`** (E-0478), one spec a pool in `tools/pools/specs.mts`. Run from `v5`:

| Command | What it does |
|---|---|
| `npx tsx ../tools/pools.mts list` | every pool: kind, keys, size, how many written |
| `npx tsx ../tools/pools.mts write <pool\|all> [keyRegex] [--first] [--tag p1] [--nothink]` | one Sonnet call a key through the local claude CLI (the subscription), plain text out, four at once; a written key is skipped (`--force` rewrites); `--first` only the first key (the pilot) |
| `npx tsx ../tools/pools.mts show <pool> [n] [keyRegex] [--tag p1]` | n kept items a key, spread through the list: what to read |
| `npx tsx ../tools/pools.mts merge <pool\|all>` | the code checks, then the first `size` kept a key into the pool's file in `v5/src/engine/data/pools/`; keys with no answer keep what the file holds |
| `npx tsx ../tools/pools.mts cost [--tag p1]` | tokens a pool and the API-price dollars, and the estimate for all its keys |

1. **A spec** gives the pool's keys from the game's own data (so a new archetype, background or foe type is a new key with no edit to the spec), the writer's system prompt, the user message for one key, the size kept a key and the code checks (word and character limits, lower or Title Case, slots, JSON fields).
2. **The writer prompt** is built from the shared parts in `specs.mts`: `SHIP` (it ships in a finished game: natural, clear, specific, nothing odd, forced, cheesy or embarrassing), `SET` (every item different in words and idea, cover the whole range, one item a line and nothing else), `SPEAK` for spoken lines (what a real person says out loud, Animal Crossing plain, every word literal, "you" or no address, no names), `ART_RULES` for art pools (section 3b). Then the field's own job, its length, the subjects or tasks to spread over, a register example, and what the key is. Ask 10-20% more than kept. **For names that need a story** (nicknames, move names), have the writer put a short reason after each (`explained: true`: "Two-Pots | carried two cook pots into a fight"); the code keeps only the name, and every name then means something (E-0478).
3. **No AI review pass** (the designer, 2026-12-09: "just dont have reviews etc"; it dropped 6% of E-0477's lines once the writer prompt was fixed). The faults a review caught live in code instead: the spoken-line filters (`FIGURATIVE`: a rope that "bites", walls that listen; `ADDRESS`: "my lord", "captain"), a gender or a pronoun where the line must fit anyone, digits, markup, an unfilled slot, a duplicate.
4. **Thinking off** (`--nothink`, `MAX_THINKING_TOKENS=0`): a list of a thousand short items spent 20-55 output tokens an item thinking at low effort; with thinking off, about 9 (E-0478). Use it for every bulk run once the pilot reads well with it.
5. **The pilot: one key of every pool, read in full.** `write all --first --tag p1`, then `show` each pool and read it yourself for quality and cringe (the designer: "for the pilot, do check quality, cringe-ness, etc."): the nonsense pair ("Wrong Flag" as a nickname), the random noun ("Barley Cut" as a move), the figure an image model would draw literally ("eyes ablaze"), the wrong reading of the brief ("the Smithy makes less" read as money). Fix the prompt for the class of fault, never the one item (AGENTS.md), and pilot again under a new tag until it reads as finished writing. Then the bulk: `write all --nothink`, `merge all`.
6. **Show the designer** about 20 items of each pool before wiring it (the tone is the designer's, AGENTS.md).
7. **Record:** the experiment's Setup, Result (sizes, costs, samples), a findings line; the registry row (section 6) in the same commit.

### 3b. Art pools

Pools that feed pictures (thrall looks, expressions, work poses) are the art document's: [art.md](art.md#pools-that-feed-pictures) (point 1737).

## 4. Showing samples in a prompt

- **Say what the example is for, and that the words are new:** "an everyday remark shaped like the Remark shown for the voice you took, in new words" (E-0477); "in a tone like: …" (E-0475). Never "like the X below" alone.
- **One example per field per call** (two or three for a field whose variety matters, as E-0475's three remark lines), from the speaker's key.
- **The instruction itself sets no fixed words.** "what someone has to do" put "Someone has to" in 98% of challenges; describe the content ("what is in the way, and what it takes"), and let the dealt example carry the shape.
- **Examples from other keys show register only**, labelled so ("from another company, to show the style only"), and never the unit's own voice.
- **Prompts stay short (AGENTS.md):** a dealt line replaces a rule, never sits beside it; give the word count with every change.
- **Render and cold-read** every touched prompt (`npm run -s cli -- prompts`; a zero-context reader explains every field).

## 4b. Adding a key later

A new archetype, background, foe type, fighting style, good, relic kind, location type, temperament or trade gets its own lines in every pool keyed by that kind, before it ships. Add it to its data file (`archetypes.json`, `content.ts`, `foes.json`, `locations.json`, `ledger.json`); the specs read their keys from there. Then, from `v5`, for each pool the registry keys by that kind: `npx tsx ../tools/pools.mts write <pool> '^<key>$' --nothink`, read it with `show <pool> 20 '^<key>$'`, and `merge <pool>`. `list` shows every pool with a key unwritten. A key with no lines deals nothing and shows nothing offline.

**A new background or archetype needs its background stories for every combination it makes** (archetype, background, gender, merc or captive) before it ships (D-1103 point 3959; writer: E-0761 `story.py`). A new way for a captive to come only has to say whether the captured line shows (v6-modules Finds.md, `From`).

## 4c. Seeding a story (E-0543, D-1103 point 1628)

For a text that tells what happened to someone, deal **who they are** (the facts the engine rolled) and **a loose theme of three vague parts** (what happened; who or what it involved; how it turned out), each from its own list of 500, and ask for a one-line summary before the text in the same call. Loose keywords alone came back as a list, fixed story beats as a stitched drama, and whole ready-made situations did not fit the person; a fourth part, or a part that is a whole sentence, is quoted back. "As a game wiki would write it" gives plain words.

## 4d. Background stories for the game without AI: how they are made (accepted, D-1103 points 3962, 3972; all written, point 3999)

The unit's page ends with a story read after one sentence that is already there, the picture's own line ("Jasper is an eager Slavic apprentice ranger who ..."), which is used unchanged.

1. **A story belongs to who the person is:** archetype (never the disposition), background, gender, and merc or captive. Two for each combination: 47,880 (points 3953 to 3960).
2. **First the table of jobs, then the stories.** One table answers one question ([tables.md](tables.md)): which two old jobs. One writer call plans one whole background, 1,260 jobs side by side; code only counts.
3. **A job is what somebody answers when asked what they do:** "city guard", "innkeeper", "ship's cook". Not too particular: a museum's, a wedding's and a cheese cellar's guard are all a guard ("wedding guard for example is just wtf"). It is another job only when the life is another one. The story adds the particular place.
4. **The jobs come from the people of the unit table first** (E-0710, their titles without the person, weapon or animal); a new one only for clearly another kind of story. Nothing odd, nothing modern, no school, no orphanage.
5. **As often as it is common in such a world:** the classics up to about 30 times in a background, a less common one about 10, an unusual one 3 to 5. Never spread evenly: a poorhouse cook is not as common as an innkeeper. Never the same job twice for one archetype in a background.
6. **It suits the archetype,** as the job they were made for or as the last one they should have.
7. **The story: the goal is RimWorld's backstories** (accepted, point 3972: "rimworld backstory is the goal", "yes good now"). One or two short, matter-of-fact sentences, 15 to 25 words: what the work was, and how this person was at it because they are that kind of person (shown, never named), what they were known for, or what the life was like. **What was usually so, not the one funny day:** a record of a life, never a story told for effect. No twist, no joke, no irony, nothing that needs explaining ("we awim for believability"). When a line is clever, write the plain thing. **The standard is E-0761 `hand20.txt`, twenty by hand; every writer gets them.** Three of them: "He had a flute shop on a busy market street, and spent more time talking with his customers than selling to them. The shop closed, and he misses the company." / "She trained at a sword temple for six years, and always felt that the others had better swords and better teachers. She left when another disciple was made head of the school." / "He was a carpenter on trading ships, and chose each ship by how good the cook was. His last one was taken by pirates."
   Never a formula ("She used to be a cook who ..." every time). **Rejected on the way, do not go back to them:** incidents of 60 words with a punchline ("too long, not interesting"), one-line portraits ("all are 'she used to be x who y'???"), well-told stories that end on a twist ("thats bad isnt it"), the right kind at 49 words ("too long").
8. **The end:** one more short sentence, 5 to 12 words, an ordinary thing of such a world. A merc's says why they left or what they want now (work that ended, a war, a quarrel, a better offer, a wish to see more); they have not met the company yet. A captive's says how they were caught or sold, and is a line of its own, shown only when somebody else caught them: Captive Market, faction, Prestige, request; not for a quest or an event (point 3959).
9. **The job becomes the background as the card shows it:** "Soldier: city guard" (point 3956).
10. **Check a table against the unit table** (E-0761 `compare.py`): which of its jobs are there, which are new, and how common each is in both.

11. **One writer for a whole archetype** ("so they know how to roleplay it properly", point 3969): it reads the archetype's whole entry in [archetypes.md](archetypes.md), never a short summary or the name alone, and writes all backgrounds of that person in one conversation. **The same for a story typed by hand:** read the entry first.

Writers: E-0761 `jobs.py` and `mend.py` (the table), `actor.py` (the stories; `stories.py` is the old way).

## 5. Measuring

- **Lab** (per change): the live call on Haiku (never OpenAI), 36 cases, single-shot; per field: a copy (70% or more of its words in the dealt line), a motif carried (a content word shared with the dealt line), a figurative word (bite, sting, howl, whisper…), first-word spread. Targets: copies under 5%, motifs under 10%.
- **Log audit** (per playtest): the same measures over the designer's `ai-calls.jsonl`, and per field the share of the ten most common answers (E-0477 `before.py`, the sameness audit in its README). A field whose top ten answers are over 15% of all is a pool to write or grow.

## 6. The registry

**A merc's voice comes from [archetypes.md](archetypes.md)** (D-1103 point 2766; accepted, point 2777): who, talks and the six lines of its entry go into the brief of every pool keyed by archetype. What is still to be written by archetype: its "writing to-do" (point 2769).

Every AI-written field the player sees, by call. **E-0478 wrote the pools proposed below for the short, everyday and long fields** (`v5/src/engine/data/pools/`, 17 files, 218,816 items); each is wired when the designer has read it (only epithets so far). **Pool**: what is dealt to the AI now. **Offline**: what shows with the AI off now. Status: ✅ a keyed pool; 🟡 a small or fixed set; ❌ one fixed example or none.

### recruit (a recruit's card; `ai/prompts/recruit.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| greeting | `greetings.json`, 152 archetypes × ~160 (E-0474) | OPENER × HOOK template (8 × 42) | ✅ / 🟡 | offline: deal from `greetings.json` by the voice |
| speechExamples[1] remark | `small-talk.json`, 152 archetypes × 75-100, one dealt beside each archetype (E-0477; was 8 fixed) | none | ✅ | offline: deal by the voice |
| speechExamples[0] card line | `gold-samples.json`, 30 personas, one dealt from another persona | CARD pool, 25 traits × 2-3 | 🟡 | a "leader drops by" pool per archetype, ~100, beside the remark |
| lines.job / quest / gift | `merc-replies.json`, 152 archetypes × 3 × 20 (E-0543), one dealt beside each archetype | the same pool, by the voice (`barkOf`) | ✅ | |
| background, trade, gist (hidden), bio (D-1103 point 1628, E-0543) | who the unit is (best skills, traits, the background offered with three trades each from `trades.json`, 38 × 700-1000) around a loose theme (`themes.json`, 500 × 500 × 500), and on three units in four three quirks to choose from (`quirks-small.json`, `quirks.json`: 222 kinds of person or oddity) | the old template: race, background, place, turn | ✅ / ❌ | a pool of whole bios for the offline game (v6); `bios.json` is in the old plain style |
| bio, a captive or thrall (D-1103 points 1399, 1628) | as a merc's, and it tells how they were captured | `captive-bios.json`, 28 backgrounds × 100 (E-0500), by hash; the ten new backgrounds fall back to the template | ✅ / 🟡 | its card writes no voice (speech, examples, greeting, lines, quirk): the thrall call does; write the ten |
| persona, speech | fixed labels | archetype name; none | ✅ labels (copy under 1%) | keep; offline speech from the archetype's talk cue |
| quartersUse | two fixed | none | 🟡 | pool per good (~10 each), offline shown beside the good |

### run (a quest's bubbles and foe names; `ai/prompts/run.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| intro | one fixed line; a merc's match remark from `remarks.json` (150 × 60 × sure/worried, E-0475) | INTRO pools, 16 lines | 🟡 | pool per archetype × situation (quest start), ~50; deal one for each speaker |
| fight before / after | fixed squad and solo lines | AFTER tables, 28 fact kinds × 5 | ❌ / 🟡 | pool per archetype × fact group (win, hurt, down, close, quick…), ~20 each; deal the speaker's |
| check before / after | CHECK_EX, 5 fixed pairs ("Someone has to") | CHECK_BEFORE 5 bands × 6; AFTER 8 per result | 🟡 | pool per check skill × odds band × result, ~20; rewrite the challenge instruction without fixed words |
| reward end (home talk) | one fixed | END_LINES, 21 topics × 5 | 🟡 | pool per archetype × topic group, ~20 |
| foe names | one fixed "Bone Hound" | the foe's look in title case | ❌ | pool per foe type (~20 names, `foes.json` types); offline deals one per foe |
| boss name | a dealt boss word | type + boss word | 🟡 | keep the word; a pool of ~10 boss names per foe type × word group |
| line (room and challenge prose), start, win, retreat, wipe | inputs only (rooms, curio acts from `locations.json`) | location text | 🟡 | `locations.json` already holds the acts; add start/win/wipe lines per location type (~20) |

### report (the week's bubbles, the paper's comments, the epithet; `ai/prompts/report.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| bubbles | two fixed sample lines | REPORT_LINES, 33 note kinds × 5-6 | ❌ / 🟡 | pool per archetype × note group (~20 per group), the speaker's dealt |
| paper comments | same two | `commentLine`, ~16 fixed | ❌ | pool per event effect (~20) |
| story (the week's tiny story, D-1103 point 1461) | no AI since point 1889 | `week/story.ts` STOCK, 6 good + 6 bad, `{name}` `{building}`, the only text | 🟡 | a pool per building × good/bad (~50 each) if the stock lines grow stale |
| event news (the list event's title and line, D-1103 point 1564; its own call `ai/prompts/event.ts` since point 1889, with its headline's comment) | the event's own news line, dealt (the AI tells it again) | `pools/event-news.json`, 3-4 an event (E-0527), dealt by `fire.ts` newsLine | ✅ (E-0527: all 2,157 events, four each) | |
| epithet (its own call `ai/prompts/epithet.ts` since point 1889; **v6: the twenty years' epithet is the unit's core epithet, who they are, never age or years: [epithets.md](epithets.md) "Names", point 3281**) | none | `pools/epithets.json`, by the deed (21 skills and twenty years' service), dealt at the award (D-1103 point 1284) | 🟡 (building, E-0478) | deal one from the deed's pool as the AI's example too |

### moment, abilities, relic, theme

| Call / field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| moment line | a loose theme (`themes.json`) and each one's hidden gist (D-1103 point 1628) | 6 templates | 🟡 | offline: `moments.json` (six keys × 100, written, unwired) |
| abilities weapon | one fixed per class | none (the style alone) | ❌ | pool per fighting style (~30), offline shown as the weapon |
| abilities name | tone rule only | the generic move name | ❌ | pool per move × manner (humble, proud, cruel), ~10 each |
| relic kind, name, line | the line: its past, around a loose theme (D-1103 point 1628) | adjective + subtype; the ticket line | 🟡 | pool per subtype: ~20 names and ~20 lines (`relic-lines.json` written, unwired) |
| theme title, flavor | none (the player's own theme) | the Job name; none | n/a | keep: it rewrites the player's text, no offline pool needed |

### art (the Redraw writer; `unitart/write.ts`)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| look, clothes, gear, appearance, colours | `pools.json`, 18 race × gender tables × 45 rows, 4 dealt (3 for looks) | the shared set's spec | ✅ | keep |
| poses, faces | `poses.json`, 12-15 ideas per slot, 3 dealt; work per trade 3-6 | the shared set | ✅ / 🟡 | grow work ideas to ~10 per trade; the unused `Medicine` list goes |
| thrall look, clothes | none (fall back to merc rows the writer never saw) | the shared set | ❌ | a thrall table per race × gender (rags, job piece, keepsake), ~20 |
| expression | none | `''` | ❌ | ~10 per temperament |

### thrall lines (the thrall call, `ai/prompts/thrall.ts`; D-1103 point 1388)

| Field | Pool now | Offline now | Status | Proposal |
|---|---|---|---|---|
| speech (tone words; D-1103 point 1399) | none (a label field) | `THRALL_TONE`, 30 dispositions (`roster/archetypes.ts`) | ✅ label | the reply also sets the speech examples (its greeting and first job line); offline, a greeting and a job line of the pool |
| greeting, job, quest, thanks | `thrall-speech`, 30 dispositions × 4 moments × 20 (E-0496); two a moment dealt into the call by hash | the same pool, by hash of the unit and week (greeting: seed and unit); the card's bubble for the greeting | ✅ | grow to 100 a moment if the log audit finds copies (E-0498: 5 of 42 near-copies) |
| chat reply (D-1103 point 1446; its bio as "Who you are", point 1464) | none: the unit's own carried lines (`speechExamples`, a thrall's tone) as its voice, and a thrall's ruled manner | none: the talk needs the AI (the input says so) | 🟡 | v6 FT-097: a dealt pool of reply shapes per archetype × mood, if the log audit finds sameness |

Not AI fields, already offline: quest card titles and hooks (`quest-cards.json`, 5,185, E-0470) and side-quest clients (`quest-givers.json`, E-0470).

## 7. Order (the designer, 2026-12-09)

"i think you should try with the short items, everyday, and long eexamples first. if it works well, then you can do the ultra long unit speech one." Then: "make improvements on pilot, once you are satisfied and the cost is good, go ahead and do everything overnight".

1. Finish E-0477 (everyday remarks, per archetype): merge (the review's drops for the 91 it read, the code filters for all), top-up, lab, wire.
2. **E-0478: the pilot**, one key of every pool, read for quality and cringe, prompts fixed for each class of fault (section 3 step 5), then **the bulk**, every key of the 17 pools:
   - **short items, 1000 a key:** foe names (36 foe types), weapons (29 fighting styles), move names (29 moves, about 1000 written, the first 100 a manner kept), epithets (21 skills and twenty years' service), trades (28 backgrounds), quarters uses (56 goods), relic names (34 relic kinds);
   - **everyday, 100 a key:** boss names (36 foe types, on the boss words), check lines (17 skills × sure, unsure, pass, fail), place lines (10 location types × start, win, retreat), paper comments (16 news kinds, with `{building}` and `{region}`), moments (good or bad × around the fort, at a building, on a quest, with `{a}` `{b}` `{at}`), relic lines (34 relic kinds);
   - **long examples, 100 a key:** bios (28 backgrounds), thrall looks (18 race × gender tables), expressions (20 temperaments), work poses (17 trades).
3. Wire each pool into its prompt (one dealt example) and into the AI-off text, measure (section 5), show the designer.
4. **Then, if those work well, the unit speech per archetype × situation** (about 20 situations × 152 archetypes × 100; the reply lines dealt by the engine with no AI). Merge the situations to about 20 first.

**Cost** at API prices (Sonnet 5.5, $2 / $10 per million, through the subscription), measured in E-0478's pilot with thinking off: a short-item key about 13,000-40,000 output tokens (relic names the dearest), an everyday key about 2,000-10,000, a long key about 8,000-30,000. The bulk of step 2 is about $60-75; the unit speech of step 4 about $85 at 20 situations.

## Part 3: Voice: the merc dialogue tone sheet

Moved whole from `merc-dialogue-tone-sheet.md` (2026-12-18, point 1737): hand-written by Fable, 2026-11-12, the target tone for merc dialogue and the persona formula.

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
