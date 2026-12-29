# The body types: what each one looks like

**The core document for bodies: the men's 8 and the women's 8, one definition each (E-0710, D-1103 points 3575 to 3584 and after). How many of each: the locked target table, [body-shares.md](body-shares.md).** Pages that name a body (unit-art.md, the art tables, the icons, the game's `BODY_LOOK`) follow this one.

**The words are final (the designer, 29 December 2026). For any picture of a person, any session: copy the last column whole, word for word,** after the face and before the clothes. The name alone is not enough ("a plump build" came out curvy or muscular, "a bear build" lean). Then keep the rest of the prompt from pulling the other way: no "big belly" in the clothes, the pose or a sprite sheet's line about the person ("a sash round his big belly" draws one as surely as the body words do). `body_prompt.py` in E-0710 reads this table.

A body is what a stranger sees first, before clothes and face. Every merc and thrall has exactly one. It has no effect in a fight; it is a trait on the card, and events may ask for it.

**How to choose one**

- Go by the picture: what is the first thing you notice?
- **Mature goes first.** If the face clearly shows age, the body is Mature, whatever the figure.
- Then softness: a woman who is chubby all over is Plump; a man with a belly is Beefy, Burly or Chubby.
- Then clear muscle: for a woman, defined abs and visible muscle on arms and legs are Muscular, only a hint of muscle is Toned. Then what is largest: the bust is Voluptuous, the thighs are Thick.
- Everybody is a grown adult and attractive in every body. No body is a joke.

## Women

| Body | What you see | How to tell it apart | Words for the painter |
|---|---|---|---|
| **Curvy** | An hourglass: full bust, clear waist, round hips. The commonest woman. | Everything in balance; nothing is very big. | "a curvy build, the hourglass archetype: a full bust, a clear waist, round hips" |
| **Slender** | Tall and willowy: long legs, narrow waist, slim arms. | No big curves and no clear muscle. | "a tall, willowy build, the slender model archetype: long legs, a narrow waist, light muscle" |
| **Voluptuous** | A very full bust first, with wide hips and a soft waist. | The bust is what you notice. In Thick it is the legs. | "a voluptuous build, the bombshell archetype: a very full bust, wide hips, soft strong thighs" |
| **Thick** | Full, strong thighs and wide hips, with a flat stomach. | A little heavier in the legs than Curvy, never huge. No belly. | "a thick build, the thick-thighs archetype: full strong thighs, wide hips, a clear waist, a flat stomach" |
| **Plump** | The women's Chubby, a chubby innkeeper: soft and rounded all over, with full cheeks, plump arms, a thick soft waist and wide hips. | Chubby, and only moderately: the softness is spread evenly from bust to hips. If the belly stands out by itself like a ball, she looks pregnant, and it is wrong. | "a chubby build, the chubby innkeeper archetype: full round cheeks, soft plump arms, a full bust, a thick soft waist, wide hips, full thighs, little visible muscle" |
| **Toned** | Slim, firm and fit: a flat stomach with only a hint of muscle. | Most women with muscle are Toned. | "a toned build, the sporty girl archetype: slim, firm and fit, a flat stomach with only a hint of muscle, slim firm arms" |
| **Muscular** | Clean muscle: defined abs, visible muscle on arms and legs. Still sexy. | Never hyper-muscular. A full six-pack is always Muscular; Toned has only hints. | "a muscular build, the amazon archetype: clean, clearly visible muscle on the arms and legs, defined abs, a sexy, feminine figure" |
| **Mature** | A woman in her late thirties to fifties, seasoned and still beautiful. | Her face shows it: lines at the eyes and mouth, or grey in the hair. Any figure. | "a mature woman of fifty, the mature lady archetype, whose face shows it: lines at the eyes, lines beside the mouth; then her own figure" |

**Athletic is gone:** its women are Toned, a few Muscular. **The old Thick was described with a round belly:** those women are Plump now, and the round belly is gone from the words (the designer, 29 December 2026: "they should be CHUBBY not 'pregnant'", "think of chubby innkeeper women", "so not TOO plump"). Thick is full thighs and wide hips with a flat stomach, as drawn on the Orc fire-burst leaper and the European ore-sledge hauler ("borderline thick which is good enough"; thicker tests were "too thick").

## Men

| Body | What you see | How to tell it apart | Words for the painter |
|---|---|---|---|
| **Hunk** | Tall and athletic: hard muscle, abs, narrow waist. | Big, but still slim at the waist. | "an athletic build, the hunk archetype: hard muscle, sculpted abs, strong shoulders, a narrow waist" |
| **Muscular** (`bara`) | Towering: huge chest, thick arms and thighs, sculpted abs. | Bigger everywhere than a Hunk. Always abs, never a belly. | "a towering build, the bara archetype: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs" |
| **Beefy** (`musclegut`) | A Muscular man's huge arms, shoulders and chest, with a round belly. | Muscle first: his arms are as big and hard as a Muscular man's. The belly is fat but never huge; without a belly he is Muscular. A belly with soft arms is Chubby. | "a heavy musclegut build: big muscles with a round belly, heavy shoulders, thick forearms" |
| **Burly** (`bear`) | The bear archetype, huge and heavy: a barrel chest, massive arms and legs, a wide, firm middle, often hairy. | Bulk and strength everywhere; less cut than Beefy, and his middle is solid, never slack. | "a huge, burly build, the bear archetype: a broad barrel chest, massive thick arms, thighs like tree trunks, a wide, firm, solid middle" |
| **Chubby** | Soft and rounded all over, and only moderately: full cheeks, soft thick arms, a thick soft waist, a gently rounded belly. The men's Plump. | Hardly any muscle to see. | "a chubby build, the chubby guy archetype: full round cheeks, soft thick arms, a plump chest, a thick soft waist, a soft, gently rounded belly, soft full thighs, no visible muscle" |
| **Lean** | Slim and wiry: tight muscle, long limbs. | Thin but hard. A Slender man is smoother. | "a thin, wiry build, the lean rogue archetype: narrow shoulders, thin sinewy arms, a flat chest, long limbs" |
| **Slender** | The bishounen: a beautiful, graceful man, slim and long-legged, with a narrow waist and a fine face. | Princely and smooth, never wiry. Mostly elves and humans. | "a slender build, the bishounen archetype: narrow shoulders, slim arms, a smooth flat chest and stomach, a narrow waist, long legs" |
| **Mature** | An older man, forties to fifties, solid and strong. | His face shows it: lines, grey hair or beard. | "a mature build, the handsome older man archetype: an older, solid, strong body" |

**The men's bellies toned down (the designer, 29 December 2026):** "the beefy ones look kinda fat. just tone down their belly. burly needs more "tone" on their bellies a bit more. and bigger arms/legs. chubby do the same treatment with plump, make them slightly less but overall theyre good." The clothes and the action follow: no line says "over his big belly".

**The painter's words name the archetype first** (the designer, 29 December 2026: "i think for most you want to say its archetype name to help the image ai"; for Burly: "do say its bear archetype"), then the parts of the body. The names are Claude's except bear, bishounen, bara and musclegut. They count for new pictures. The finished Beefy, Burly and Chubby men are redrawn with them (D-1103 point 3669); no other body is.

Rules that stay in [unit-art.md](unit-art.md): the mix by race, body hair, the bulge, heights, no mature catkin or wolfkin men and very few mature dragonkin men. Women have no such limit.

