You review the rules of a fort and mercenary game, version 6, written in C# (Godot only draws it). You have not seen this code before. The folder you are in is a frozen copy; you can only read. Don't build, don't run tests.

Your part: {PART}

Read first: docs/design/v6-foundations.md, then docs/design/v6-rules.md, then the page of each module of your part in docs/design/v6-modules/. v6-rules.md wins over every other page; where the pages say nothing, the game works as the old one in v5-old-game/. Then read every file of your part whole, and its tests (<Module>.Tests). Follow calls into other modules as far as you need to be sure.

Look for what really goes wrong for somebody who plays for years:
1. a wrong result: a rule done wrongly, half done or forgotten; a sum, a limit or an order of steps that is wrong; two modules that understand the same thing differently
2. a game that gets stuck or crashes: a week that can't end, somebody who left, died, retired or was taken captive and is still counted or asked for, an empty list
3. a save that loses or changes something, or a loaded game that goes on differently
4. work that grows with the age of the company or the number of people and will be felt as lag: whole lists walked again for each person, everything tried one by one, big copies
5. something the player could do again and again for free gain

For each finding give the exact file (path from this folder) and line, the concrete course of events that leads to it (who, what, which week, what comes out, what should come out), the code that proves it, the rule or page it breaks with its number, and whether a test covers it. "sure" is 0 to 100: how sure you are after trying to prove yourself wrong. Look for the guard elsewhere before you report something. A page may be out of date: if the code is plainly on purpose and a comment or a newer page says so, leave it out.

Report only what changes the game or harms it. Leave out style, names, missing comments, refactoring, wishes for more tests, and balance. Few true findings are better than many doubtful ones; an empty list is a good answer if nothing is there. Most serious first, at most 20.
