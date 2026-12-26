# Brief: why would I touch it?

The designer, of a young pine that is tied down and full of icicles (it hurts everyone if the rope snaps): "why do i want to smash it?", and: **"it should be visible why it must be done"** (points 2785, 2786). You mend the curios of your enemies' places that fail this. `BRIEF.md` holds all the other rules and they still hold; `python3 show.py enemy X` prints an enemy's ten places; `../../docs/design/enemy-types.md` says who the enemy is.

**The game:** the squad walks through a room from left to right. ONE thing stands there. The player sees its picture for two seconds. **From the picture alone the player must see what the squad gains, or what happens to them if they do nothing and walk on.** Not from the name, not from the sentence, not by working it out.

| It holds | The picture must show |
|---|---|
| gold, valuable item, loot box, goods, material | the prize itself, open to see, plainly worth taking. A material looks rare: it glows, glitters, or is of a stuff that everybody knows is precious |
| heals the squad | food, drink, a warm bed, a bath or a healer, ready and waiting for tired people |
| next fight easier | something everybody knows is good AGAINST THIS ENEMY or in any fight: best, the enemy itself made weaker before our eyes (a golem asleep with its chest open and its glowing heart in reach), or a cannon that points at their gate, holy water for vampires, a blessing angel. Not a rack of tools or arms: "very unclear what it does". Never a clever plan that has to be explained (the golems' order board on which one draws a sleeping golem) |
| recruit | somebody friendly in trouble, who looks at the squad for help |
| captive | somebody plainly caught at something wicked, or plainly one of the enemy at their work: stealing, poisoning, spying, giving orders |
| danger: everyone is hurt | it is hurting the path RIGHT NOW: it sprays, burns, falls, explodes, throws things on whoever goes by. Not something that might go off if it is touched |
| danger: one injury | it strikes at whoever walks by, right now: it snaps, swings, lunges or kicks out over the path. Not something that is only dangerous to those who go too near, and no hidden trap: we must see it strike |
| danger: next fight harder | it is about to call, wake, arm or strengthen the enemy, and we see how: the horn at the lips, the hand on the bell rope, the dead man half out of his grave |
| both dangers above | **It lies across the road:** whoever walks from left to right must go through it. What holds it stands behind the road (a tree, a mirror, a statue, one of two poles), and what hurts (icicles, fire, lightning, blades) fills the road from the back to the front. An animal or person stands on the road itself, facing the squad |
| danger: the quest ends | it fills the whole way from side to side and closes it. (It is drawn slantwise across the path.) It is a gate, wall, heap, beast or guard, one thick thing without a gap |

**The bent pine, mended:** *Icicles over the path*: "A snowy pine leaning over the path from its far side, its huge icicles crashing down in a line right across the way." After: "The pine leans there without a single icicle, and harmless splinters of ice lie under it." Others mended so: one banner full of lightning became *two* iron banners, one on each side of the path, with lightning jumping between them; a mirror with a volcano in it now shoots a stream of fire right across the way.

## What you do

`python3 blind.py list X` prints the curios of enemy X that a player did not understand: Haiku was given only the concepts, chose a reason (letters in `blind.py`), and said what happens to a squad that walks on. It is a hint, not a judge: it knows less than a player who sees the picture, and it also passes rows it should not. So:

1. Read **every** curio of your places, not only the listed ones, and ask: what do I gain, or what happens to me if I walk on? Would the picture tell me that in two seconds?
2. **Mend each that fails, by the smallest change that cures it:** first show the reason (what is already in the thing, now happening or open to see); only if the idea itself needs explaining, a new and plainer idea that belongs to this place. Its name, skills, after, rooms and pose follow. Keep what it holds, unless swapping two curios' keys in the same place is the plain cure.
3. Keep the rows that are fine word for word. Keep a `classic:` classic, or give the same classic a plainer form. No twins: `python3 across.py pairs 100` shows near ones. Do not cure ten dangers with the same ten sprays and fires: they stay ten different ones.
4. A concept stays one sentence of at most 25 words, and says what is SEEN, as one still picture. No explaining half-sentences ("for ghosts hate salt") if the picture can show it instead.
5. `python3 final.py final/<file>.yaml` until `WRONG []` for each changed file, then `python3 blind.py final/<file>.yaml` for each: it prints ok or BAD for each row. Mend again where it is right; leave a row that you are sure a player would understand, and say so in your report.

Leave `final/the-spider-caves.yaml` and `final/the-festival-village.yaml` alone (accepted and drawn), and any lines `picture`, `words`, `light` too; if you change a curio that has a `picture`, tell me. No git, no other files. Others work in other places at the same time: open a file, replace the exact old text, save at once.

**Report** in at most 25 lines: how many rows you read, how many you changed, then the ten most telling changes (place, was, is), and every row that `blind.py` still calls BAD and you leave.
