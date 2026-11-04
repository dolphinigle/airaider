# Authored target samples — awaiting designer review

These are Codex-authored proposals after the reference study, **not Luna outputs**. Both Luna variants in dialogue-A.json / dialogue-B.json are retained as failed direction checks. No runtime changes. Review the targets before further prompt tuning.

## Profile fixtures

Same names/former trades as E-0074; these new hooks/Bios/guides are authored fixtures, not regenerated game profiles. Bio remains life up to now; Persona adds a behavioral hook. Neither is a claim that a live recruit call can yet generate these exact results reliably.

### Lior

A hill farmer who defended the upland settlements during years of raids.

Plays the good-natured lout and lets people underestimate how much he notices.

Speech: Loud and familiar; turns brief and precise when danger is close.
Example remark: “If he swings that chain at me, you'll have room to get past.”

### Isolde

A silversmith who supplied the town workshops and took commissions from passing merchants.

Takes charge by correcting people, then gets flustered when they thank her.

Speech: none.
Example remark: “More of them?”

### Umber

A whaler who worked the northern coast before a run of poor catches drove him inland.

Openly looks after his own interests and assumes everyone else is doing the same.

Speech: Says plainly what he stands to gain or lose.
Example remark: “Go on, then. I'll watch from here.”

## Dialogue targets

Illustrative quest: reopen the undead-held ford for grain wagons. These are authored voice targets, not an assertion that the current engine has narrated every action or that the bridge/fight has resolved.

### Skeletons rising at the ford

- Lior: Hold up. See those shapes under the water?
- Isolde: More of them?
- Lior: Stay back from the edge.

### Before crossing the rotten bridge

- Umber: Go on, then. I'll watch from here.
- Isolde: Until we're across, or until something goes wrong?
- Umber: Depends what goes wrong.

### Before fighting the armored leader with the chain

- Lior: I'll go in first.
- Isolde: Try thinking first.
- Lior: If he swings that chain at me, you'll have room to get past.

The last exchange is a proposed intention, not a resolved maneuver or a mechanical bonus. The first is deliberately urgent and ordinary; the second shows self-interest through evasion; the third lets apparent bravado reveal some forethought. These are proposed targets for the designer's judgment, not a claim that they are good because they satisfy that analysis.

## Prompt status

Neither tested candidate is recommended for runtime. B's core instruction was:

> At each moment, one merc asks, warns, suggests or complains to a companion; that companion replies. Both are dealing with what to do now. Let personality show in how they handle each other.

The output still used figurative bones and boots/pay jokes. Do not expand it with a ban list or run a broad sweep. Agree on the targets first, then revise the short, example-free instructions and field inputs toward the accepted level. Any profile-generation change also needs its own full render/audit.

## Still open

Optional speech pattern plus example sentence, actual speaker bubbles in GUI and CLI, and quest-related discovery/reveal continuity (D-0357/D-0358). No ticket wording or context schema is approved by this experiment.

## Designer review — target accepted

> yea thats excellent. little banter before the encounters. if solo then just one sentence from the person. put two examples, try agn? very close tho

The authored writing target is accepted. Its generated A/B candidates remain failed evidence. E-0076 tests two approved prompt examples and the solo-one-sentence rule; this does not approve or ship those new generated results in advance.
