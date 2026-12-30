# Which picture each archetype and disposition gets

When the game makes a person, it knows their race, gender, main skill or fighting style, and first archetype (a captive or thrall: disposition). Each such group has 2 to 10 finished pictures. **`docs/design/look-likes/likes.jsonl` says which one they get.** The rules: [unit-art.md](../../docs/design/unit-art.md) section 2, "Picking a look in a group". Made in [E-0762](../../experiments/E-0762-which-picture-each-archetype-and-disposition-gets-the-table-/README.md) (D-1103 point 3980).

**After any change to the cast, the archetypes or the dispositions, one command:**

```
python3 -B tools/look-likes/likes.py update          a look added, taken out or its row changed: its group only
python3 -B tools/look-likes/likes.py update --go     the same, allowed to touch more than 20 groups (a new archetype touches all)
```

It finds what changed by itself, has Opus grade only that (on the subscription, through the local `claude` command), shares the pictures out again, prints who gets what in the groups that changed, and checks the whole table. Stopped half way, it goes on where it was. All the steps for a character the designer likes, from the saved game to this command: unit-art.md section 12, "Add this character".

| Other commands | |
|---|---|
| `likes.py status` | what is missing or changed |
| `likes.py show wolfkin-man/cooking` | who gets which picture, with the grades; an id of one look works too |
| `weak.py` | the weak spots: for each group how many are badly placed and which new character would help most (`weak.json`) |
| `likes.py check` | every look in a group, every name exactly once, equal shares, a background for everybody |

**How it works.** Grades (`grades.jsonl`), 0 to 4, one digit for each picture in the order of `looks`: 4 to the life, 3 suits well, 2 believable, 1 a stretch, 0 contradicts. Then code finds the split with the best fit. Mercs: every picture the same number of archetypes, within one. Thralls: by how often each disposition comes. Never edit either file by hand: the next run would undo it.

**What it does not see:** a changed text of an archetype that is already graded. Only its name counts; if its meaning changed, take its name out of every line of `grades.jsonl` and run `update --go`.

*A low grade is mostly nobody's mistake: no wolfkin with a greatsword is drawn shy, so the shy ones get the nearest there is. To mend it, a look is added.*
