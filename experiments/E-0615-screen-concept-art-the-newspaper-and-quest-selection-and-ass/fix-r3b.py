# E-0615 round 3b (pt 1998, the designer: "it has a bunch of "---- ----" things right? either remove or replace with actual texts"):
# no placeholder strokes; every line of print is real short text in the prompt, else the space stays empty.
p = 'make-r3.py'; s = open(p).read()
R = [
 ("RULES_P = RULES\n'''", "RULES = RULES.replace('every other line of small print is drawn as soft grey strokes with no letters.', 'there are no placeholder lines, grey strokes or blurred lines of fake print anywhere: a place with no quoted words stays empty.')\nassert 'grey strokes or blurred' in RULES\nRULES_P = RULES\n'''"),
]
OVR_OLD = "RULES_P = RULES\n"
assert s.count(OVR_OLD) == 1
s = s.replace(OVR_OLD, "RULES = RULES.replace('every other line of small print is drawn as soft grey strokes with no letters.', 'there are no placeholder lines, grey strokes or blurred lines of fake print anywhere: a place with no quoted words stays empty.')\nassert 'grey strokes or blurred' in RULES\nRULES_P = RULES\n")
R = [
 ("each a small sprite of an adult merc in its pose beside two lines of soft grey strokes: a stocky bearded dwarf sitting on a barrel with a mug, at leisure; a lean grown elf woman in her thirties standing with one arm in a white sling, in her hurt pose.",
  "each a small sprite of an adult merc in its pose beside one short line of text: a stocky bearded dwarf sitting on a barrel with a mug, at leisure, \"Borin took the week off.\"; a lean grown elf woman in her thirties standing with one arm in a white sling, in her hurt pose, \"Lira hurt her arm in training.\""),
 ("with no compass rose, its place names drawn as soft grey strokes.", "with no compass rose and no place names."),
 ("one line of soft grey strokes;", "the requester's words in a small italic serif: \"Big beast. North woods. Hunt with us.\";"),
 ("a round face portrait, the name as soft grey strokes, a level chip,", "a round face portrait, the merc's first name in bold sans-serif, a level chip,"),
 ("The level chips read \"Lv 9\", \"Lv 8\", \"Lv 8\", \"Lv 7\", \"Lv 8\", \"Lv 6\", \"Lv 7\", \"Lv 9\", \"Lv 5\", \"Lv 7\" from top to bottom.",
  "The rows' names and level chips, top to bottom: \"Sigrid\" \"Lv 9\", \"Rusk\" \"Lv 8\", \"Mira\" \"Lv 8\", \"Torv\" \"Lv 7\", \"Ama\" \"Lv 8\", \"Kell\" \"Lv 6\", \"Bram\" \"Lv 7\", \"Nia\" \"Lv 9\", \"Garrow\" \"Lv 5\", \"Hesk\" \"Lv 7\"."),
]
bad = [a[:60] for a, b in R if s.count(a) != 1]
if bad: print('MISSING', bad); raise SystemExit(1)
for a, b in R: s = s.replace(a, b)
open(p, 'w').write(s); print('applied', len(R) + 1)
