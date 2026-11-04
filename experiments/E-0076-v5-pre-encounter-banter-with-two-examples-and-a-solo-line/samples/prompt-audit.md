# Zero-context audit before generation

An independent reader inspected only the two complete rendered prompts (party.json, solo.json). Every input/output field was explained with no blocker: prompt name, shared system, quest, participating merc IDs/names/Persona/optional speech, ordered encounter IDs/scenes, and output events/attributed lines. Exactly two examples from another quest demonstrate the desired writing level. Party requests two/three bubbles with a different merc replying; solo requests exactly one bubble with one sentence. Both stay before the encounter and within 24 words per bubble.

Schema enforces shapes, allowed IDs and bubble counts. Event uniqueness/order, distinct replying speakers, word limit and solo sentence count remain prose constraints. lab.mts checks those offline; sentence counting is punctuation-based with a manual read for meaning. The reader saw no generated outputs and did not judge writing quality.
