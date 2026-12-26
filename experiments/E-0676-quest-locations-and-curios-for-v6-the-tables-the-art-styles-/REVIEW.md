# Brief: the fresh reader (after the writers)

You have not written these tables. Read them as the player who sees only the picture and a name, and as the designer who will ask "why is this here?". `BRIEF.md` holds the rules the writers had; `final/the-spider-caves.yaml` and `final/the-festival-village.yaml` are accepted and the measure. `python3 show.py enemy X` prints an enemy's ten places in short (long: write it to a file and read it in parts); `../../docs/design/enemy-types.md` says who the enemy is.

Go through **every row**, one by one, and ask:

**Curio**
1. Do I know what it is from the picture? Is the danger or the prize visible in it?
2. Would this really be here, at this enemy's, in these rooms? Would it stand out there, or drown among the same things?
3. Can it stand alone on flat ground, as one still picture without wall, roof or room? No bigger than two people high? Nobody rides, no weapon aimed at somebody.
4. Would I believe each skill: this trade, this thing, this result? Does the pose fit it? Is a person treated decently (nobody heals a wound by a sword blow)?
5. Does EVERY skill really end in the one `after`? Is the prize gone, the danger plainly over, the way plainly open? Is the thing the same thing, in the same place?
6. A recruit: a reason to be here and to join? A captive: did they earn it, are the hands bound and one more thing, plainly a prisoner and nothing sexual?
7. A thing that heals, helps, hurts or bars the way: does it do just that, and not something else?

**Room**
1. Do I see it? Is it a spot where a fight could happen, with open flat ground in front, and everything else behind?
2. Is it empty of people, animals and monsters? (Statues and living scenery of the place are fine.)
3. Are the twelve of one place twelve different pictures? Does each fit the place's own sentence and enemy? Are the two boss rooms the grandest?

**Both:** plain names of one to four words, that say what it is without the sentence; plain English a reader takes in at once; at most 25 words; no children, no animals' young, not even as a hint; no mention of the hour or weather outdoors unless the place always has it.

**Mend what fails, yourself, in the YAML,** by the smallest change that cures it; replace a row only if its idea is wrong. Keep what is good: do not polish, do not make it longer, do not change a row because you would have had another idea. Keep the `classic:` line true: if a row says it is a classic, it must really be that classic. Beware: a room's name also stands in the curios' `rooms`. A text with a comma, colon or apostrophe inside `[ ]` is in double quotes.
Then run `python3 final.py final/<file>.yaml` for every file you changed until it says `WRONG []`. No git, touch no other files; keep files of your own in the folder you are given.

**Report** in at most 25 lines: how many rows you read and changed, each change in one short line (place, row, what was wrong, what it is now), and any doubt that is not yours to settle.

# The last reader: only the rows that are new

The look-alike readers changed about 860 rows after the first fresh reading; nobody has read those yet. `raw/play/changed/<your number>.txt` holds them, place by place, with the names of the place's rooms. Read every one with the questions above, and one more: **is it a sensible, plain thing of this place, or was it only made to be different?** A row that is odd for the sake of being different gets a plainer idea that belongs there. Then mend as above, one row at a time (open the file, replace the exact old text, save at once: others are working in other places), and `final.py` until `WRONG []`.
