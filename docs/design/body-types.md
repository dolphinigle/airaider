# The body types: what each one looks like

**The core document for bodies: the men's 8 and the women's 8, one definition each. PROPOSED on 2026-12-28 for the designer (E-0710); the women's Toned, Muscular, Plump and Mature are their wish, the definitions and numbers are *Claude's*.** Pages that name a body (unit-art.md, the art tables, the icons, the game's `BODY_LOOK`) follow this one once it is accepted.

A body is what a stranger sees first, before clothes and face. Every merc and thrall has exactly one. It has no effect in a fight; it is a trait on the card, and events may ask for it.

**How to choose one**

- Go by the picture: what is the first thing you notice?
- **Mature goes first.** If the face clearly shows age, the body is Mature, whatever the figure.
- Then a belly: Plump for a woman; Beefy, Burly or Chubby for a man.
- Then clear muscle: a full six-pack or big defined arms are Muscular, only a hint of muscle is Toned. Then what is largest: the bust is Voluptuous, the thighs are Thick.
- Everybody is a grown adult and attractive in every body. No body is a joke.

## Women

| Body | What you see | How to tell it apart | Words for the painter | Mercs | Thralls |
|---|---|---|---|---|---|
| **Curvy** | An hourglass: full bust, clear waist, round hips. The commonest woman. | Everything in balance; nothing is very big. | "a curvy hourglass build: a full bust, a clear waist, round hips" | 669, 36.9% | 480, 37.4% |
| **Slender** | Tall and willowy: long legs, narrow waist, slim arms. | No big curves and no clear muscle. | "a tall, willowy build: long legs, a narrow waist, light muscle" | 492, 27.1% | 345, 26.9% |
| **Voluptuous** | A very full bust first, with wide hips and a soft waist. | The bust is what you notice. In Thick it is the legs. | "a voluptuous build: a very full bust, wide hips, soft strong thighs" | 413, 22.8% | 299, 23.3% |
| **Thick** | Full, strong thighs and wide hips, with a flat stomach. | A little heavier in the legs than Curvy, never huge. No belly. | "a thick build: full strong thighs, wide hips, a clear waist, a flat stomach" | 24, 1.3% | 19, 1.5% |
| **Plump** | Soft and heavy all over: a round belly, full cheeks, soft arms. | She has a belly. It is the women's Chubby. | "a plump, soft build: a round belly, full cheeks, broad hips and soft thighs" | 18, 1.0% | 13, 1.0% |
| **Toned** | Slim, firm and fit: a flat stomach with only a hint of muscle. | Most women with muscle are Toned. | "a toned build: slim, firm and fit, a flat stomach with only a hint of muscle, slim firm arms" | 161, 8.9% | 114, 8.9% |
| **Muscular** | Clean muscle: defined abs, visible muscle on arms and legs. Still sexy. | Never hyper-muscular. A full six-pack is always Muscular; Toned has only hints. | "a muscular build: clean, clearly visible muscle on the arms and legs, defined abs, a sexy, feminine figure" | 18, 1.0% | 13, 1.0% |
| **Mature** | A woman in her late thirties to fifties, seasoned and still beautiful. | Her face shows it: lines at the eyes and mouth, or grey in the hair. Any figure. | "a mature build: a seasoned woman in her forties, fine lines at the eyes and mouth, a full womanly figure" | 20, 1.1% | 0, 0.0% |

**The shares are the designer's** (2026-12-29): "lets keep the merc distribtuion of 37.3, 27.4, 23.0. we just split the athletic one so that 9% is toned, 1% muscular. for plump, we take from thick, so 1% plump, 1.3% thick. for mature, we take from voluptuous 1%." The thralls are split the same way (*Claude's reading*). Then for Mature: "just ADD a few instead of replacing. like add 20 spread across": 20 new mature mercs, and Voluptuous keeps its number. For Thick: "go through it one by one (since only 43) and split it between the thick and plump": all 74 read, `thick-split.json` in E-0710; everybody who stays Thick is drawn again with a flat stomach.

## Men

| Body | What you see | How to tell it apart | Words for the painter | Mercs | Thralls |
|---|---|---|---|---|---|
| **Hunk** | Tall and athletic: hard muscle, abs, narrow waist. | Big, but still slim at the waist. | "an athletic hunk build: hard muscle, sculpted abs, strong shoulders, a narrow waist" | 604, 33.3% | 432, 33.2% |
| **Muscular** (`bara`) | Towering: huge chest, thick arms and thighs, sculpted abs. | Bigger everywhere than a Hunk. Always abs, never a belly. | "a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs" | 567, 31.3% | 403, 31.0% |
| **Beefy** (`musclegut`) | A Muscular man's huge, hard arms, shoulders and chest, but with a big round belly. | Look at the arms: as big and hard as a Muscular man's. A belly with soft arms is Chubby, just fat. | "a musclegut build: huge, hard, clearly defined arms, shoulders and chest, with a big round belly" | 133, 7.3% | 97, 7.5% |
| **Burly** (`bear`) | Huge and heavy: barrel chest, thick arms, soft middle, often hairy. | Broad and soft over strength; less cut than Beefy. | "a huge bear build: a broad barrel chest, thick arms, a heavy soft middle" | 132, 7.3% | 96, 7.4% |
| **Chubby** | Soft and round: a big soft belly, full cheeks. | Hardly any muscle to see. | "a chubby build: a big soft belly, full cheeks, little visible muscle" | 36, 2.0% | 26, 2.0% |
| **Lean** | Slim and wiry: tight muscle, long limbs. | Thin but hard. A Slender man is smoother. | "a lean build: wiry muscle, long limbs" | 132, 7.3% | 96, 7.4% |
| **Slender** | Slim and graceful: long legs, narrow waist, a dancer's light muscle. | Elegant, not wiry. | "a slender build: long legs, a narrow waist, a dancer's light muscle" | 132, 7.3% | 96, 7.4% |
| **Mature** | An older man, forties to fifties, solid and strong. | His face shows it: lines, grey hair or beard. | "a mature build: an older, solid, strong body" | 78, 4.3% | 54, 4.2% |

**Beefy, Burly, Lean and Slender men get equal shares** (the designer, 2026-12-29: "beefy, burly, lean, slender should all just have equal %."): 132 or 133 mercs each (from 236, 142, 87 and 64), 96 or 97 thralls each (from 170, 102, 67 and 46). So 113 mercs and 79 thralls leave Beefy and Burly for Lean and Slender. **Chubby goes up to 2%, taken from Hunk** ("increase chubby to 2%. take it from hunk"): mercs 11 to 36, thralls 10 to 26. Which men change is not chosen yet; they need new splashes and sheets.

Rules that stay in [unit-art.md](unit-art.md): the mix by race, body hair, the bulge, heights, no mature catkin or wolfkin men and very few mature dragonkin men. Women have no such limit.

## The women's mix, old to new

| Body | Mercs before | Mercs after | Thralls before | Thralls after |
|---|---|---|---|---|
| Curvy | 669 (37.3%) | 669 (36.9%) | 480 (37.4%) | 480 (37.4%) |
| Slender | 492 (27.4%) | 492 (27.1%) | 345 (26.9%) | 345 (26.9%) |
| Voluptuous | 413 (23.0%) | 413 (22.8%) | 299 (23.3%) | 299 (23.3%) |
| Thick | 42 (2.3%) | 24 (1.3%) | 32 (2.5%) | 19 (1.5%) |
| Plump | 0 (0.0%) | 18 (1.0%) | 0 (0.0%) | 13 (1.0%) |
| Toned | 0 (0.0%) | 161 (8.9%) | 0 (0.0%) | 114 (8.9%) |
| Muscular | 0 (0.0%) | 18 (1.0%) | 0 (0.0%) | 13 (1.0%) |
| Athletic | 179 (10.0%) | 0 (0.0%) | 127 (9.9%) | 0 (0.0%) |
| Mature | 0 (0.0%) | 20 (1.1%) | 0 (0.0%) | 0 (0.0%) |

Nobody is added. Which women change is not chosen yet; `women-bodies.json` in E-0710 is only a list of candidates. Toned and Muscular are labels only, no picture changes ("for toned/muscular, no need to do anything then."); Muscular starts with the four the designer named: Desert pit brawler, Catkin blasting-powder miner, Orc jewelled-knife maker, Nordic rye-field overseer. Thick as drawn on the Orc fire-burst leaper and the European ore-sledge hauler is "borderline thick which is good enough"; thicker tests were "too thick".

**NIKKE for comparison** ([E-0048](../../experiments/E-0048-archetype-and-body-type-census-of-live-a-hero-and-nikke/README.md), 179 women): curvy 38%, slender 29%, voluptuous 23%, athletic 8% (by their descriptions lean and toned, not muscular), thick 1%. Plump was looked for (as "soft") and found on nobody. Mature and muscular women had no group of their own.
