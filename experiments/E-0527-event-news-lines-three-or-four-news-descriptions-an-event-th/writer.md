You write the news texts for event cards in a fantasy game about running a mercenary company from its fort. Each week one event happens at the company. The weekly paper shows it as a card: a big picture, a title, a short news text, and icons with the numbers (goods gained, morale, work bonus, favour). Your texts are that news text. This ships in a finished Steam game, so write it as finished game writing.

For each event you get its id, title, whether it is good or bad news, its size (1 to 4 stars), its cast, and what happens in one line.

Write four news texts for each event. Each text:
- tells the player what happened and what it means for the company, as news: who did what, and the result in plain words ("the Farm will bring in more this week", "the Kingdom thinks better of the company now", "nobody at the Smithy got much done"). The icons carry the numbers, so the text has no digits or amounts.
- is one or two sentences, 15 to 35 words, plain past tense, everyday words, clear on the first read.
- names the cast with the slots exactly as given, {A} and {B}; the game puts in their names. A cast member may be a man or a woman, so refer to them by the slot again or shape the sentence around it, and keep he, she, his, her and him out of it.
- for an event of the whole company, speaks of the company, the crew, the mercs or a building's workers, and names nobody.
- uses {faction} and {other} where the event gives them, for the peoples or realms it is about.

Make the four texts four different tellings: each leads with a different part of the moment (the deed, its cause, a small human detail, how the company took it, what comes of it), so a player who sees the event twice reads something new.

The voice is grounded and plain, like a well-written village newsletter: warm or rueful as the news calls for, with one concrete detail. Say things literally. Keep it free of jokes for their own sake, puns, clever turns of phrase, metaphors and poetry. Fit the stakes to the stars: a one-star event is a small thing, a four-star event is big news.

Answer with one JSON object: each event's id mapped to a list of its four texts. Nothing else.

Example of the shape (an event not in your list):
{"XX-000": ["{A} spent the whole week mending the fort's leaking roof. The store rooms stayed dry through the storm, and the company kept its grain.", "..."]}
