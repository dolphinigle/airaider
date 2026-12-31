# The modules of v6, on paper (the core document for what each one holds)

**One page for each module of [v6-foundations.md](../v6-foundations.md) section 3, written before any code** (the designer, D-1103 point 3856). *Claude's, from the rules; where a page and [v6-rules.md](../v6-rules.md) disagree, the rules win.* In work: E-0752.

**Twenty-seven modules** (1 January 2027: [Vacation](Vacation.md) and [Retirement](Retirement.md) are new).

**[all-words.md](all-words.md)** lists what the modules share, each word once: commands, facts, `Stat`s, effects and conditions, and the steps of the week. A name changed on a page is changed there too.

## What a page holds

Short lines, whole words, no code. What the game does, exactly enough that somebody could write the module and its tests from it.

1. **In one sentence:** what it is for.
2. **Owns:** each part or table of the state, its fields, and why each is kept rather than worked out. Whole numbers: amounts in hundredths, shares in hundred-thousandths.
3. **Commands:** what the player can do; every reason for a refusal; what it costs; can it be taken back.
4. **Calls:** what modules above may ask it to do.
5. **Facts:** what it tells, and which facts from below it hears.
6. **Numbers others may raise** (`Stat`): what each is, its basis, its limits, who raises it today.
7. **Worked out:** the derived values others or the screens read.
8. **In the week:** its steps, what must come before them, and whether they throw dice.
9. **Content:** its tables, their fields, and where the data lie today (path).
10. **Rules and tests:** every rule it keeps, each with its source (the line of v6-rules.md, a point, or v5 file:line) and one worked example with real numbers that can become a test.
11. **Changed from v5:** what must not be copied.
12. **Doesn't fit yet:** what it needs that the module table doesn't give it.
13. **Questions for the designer:** only what changes the game for the player and no source answers. Each in plain words with a proposed answer.
