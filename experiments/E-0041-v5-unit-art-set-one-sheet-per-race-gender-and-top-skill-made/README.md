---
id: E-0041
title: v5 unit art set: one sheet per race, gender and top skill, made hot
date: 2026-11-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can a fixed set of hot unit sheets, one per race, gender and top skill (372 at about $0.006), replace per-hire generation for the v5 prototype?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0316 generates a merc's sheet on hire or keep (Luna only), so offline and Claude-stand-in games have no unit art. The designer asked (2026-11-02) what a fixed set costs, one D-0319 sheet per (race, gender, skill), assigned by the merc's highest-star skill ("good enough for prototype"), and for four samples first: "they should be hot. So a wolfkin muscular guy, a human hunky guy, a sexy elf, and one more". If the samples land, the full set replaces per-hire generation (a designer decision).

## Setup

`node gen.mjs <wolfkin|human|elf|catfolk>`: E-0037 run 5's D-0319 prompt (gpt-image-2, low, 2048x1024, splash plus six poses on magenta), with hot subject lines; the sixth pose works a non-battle skill. n=1 each.

## Result

**Run 1 (four samples, $0.024):** wolfkin bara greatsword (mining), human hunk sword and shield (smithing), elf frost sorceress (alchemy), catfolk rogue twin daggers (cooking). $0.0060–0.0062 each, all clean on the first try: one character across seven drawings, the work pose reads. `samples/four-samples.jpg`. 
**Run 2 ($0.025; designer: "pls ensure the splash arts are not all same pose-y ... For catkin, pls make catkins basically just humans but with cat ears, not furries"):** a splash pose per sheet (leap from above, kneel with shield, over-the-shoulder glance, low pounce crouch), catkin as a human woman with cat ears, and a style line Claude rewrote in its own words. The splash poses varied as asked, but the style drifted from the accepted one: the designer: "make sure you use the corerct one. we did MANY experiments". `samples/run2-four-samples.jpg`, discarded.

**Run 3 ($0.025):** D-0319's prompt verbatim (E-0037 `gen2.mjs` GRIDW, generalized in `gen3.mjs`); only the subject, the work line and the per-sheet splash pose change. All four clean on the first try, poses varied, catkin human with cat ears. `samples/run3-four-samples.jpg`. Lesson: the style line is a fixed asset; copy it from the decision's named prompt, never rewrite it. The designer: "run 3 is good".

**Run 4 ($0.026; designer: "also their poses are kinda similar, especially the damaged poses"):** each sheet deals one variant for idle, attack, hurt and celebrate (`POSES` in `gen.mjs`); walk stays fixed and work varies by skill. All four clean. The sheets now differ: hurt reads as a buckling knee behind a forearm (wolfkin), doubled over a gut blow (human), an arm flung up against a blast (elf), spun half round (catkin); celebrate as a flex, a fist pump, a twirl, a jump. The elf's hurt is the weakest (close to a flinch). `samples/run4-four-samples.jpg`.

**Run 5 ($0.026; designer: "make an artifact first then: with the proposed clothes, expressions, poses, any other details ... and body type too ... try for these four first"):** Claude built tables for the whole 372-sheet set (`tables.mjs`: races, six body types per gender, expressions, eyes, details, palettes, an outfit per skill, pose pools, picked by a hash of the combination) and rolled the four from them. The rolls gave distinct builds (a slim wolfkin, a bara human, an amazon elf, a full-figured catkin) but changed the characters the designer liked. The designer: "i asked u to make these four units first not the entire thing ... we want to get these four done first". `samples/run5-four-samples.jpg`; the tables are kept for later.

**Specs for the four (no images):** `units.mjs` holds a hand-written spec per unit (build, face, clothes, gear, details, seven poses), keeping run 3-4's looks and giving each a distinct build (bara, tall V-taper, tall willowy, petite athletic). A run 6 was started and stopped at the designer's word ("dont generate"); nothing was saved, though the four calls may have been billed (about $0.025). The specs are on the page claude.ai/artifact/PWoCKXfyrvPj8LuTww1nWT for the designer to read. Since: color schemes and personality/expression added (designer); "kemono (furry)" in the Use line only for furry units (designer).

**Style research (designer: "the style has some weird instructions like the "strong rim light" thing. why? pls check online"):** OpenAI's image prompting guide asks for a concrete medium, a lighting mood ("soft diffuse, golden hour, high-contrast") and quality words only when needed; it never mentions rim light, which was Claude's E-0035 pick to mimic gacha splashes. Community guides say vague "anime style" gives average output and a specific era and medium works better.

**Run 7 ($0.026; designer: "ok try that style next ... the characters should face right, if they have a choice"; "some poses face middle so thats ok"):** the four hand specs with `STYLE=2` ("polished 2D character art from a 2020s Japanese mobile gacha RPG: clean anime cel shading, crisp lineart, bright saturated colors, bright even lighting") and "All six sprites face right, toward the enemy side". All clean. The color schemes land (crimson/gold wolfkin, royal-blue human with the star shield, midnight/silver elf, black/orange catkin with the bell choker); expressions follow the personalities (the catkin winks, the wolfkin roars); builds differ. The look is softer and more polished than D-0319's line; the catkin's sprites drift chibi (big head, small body), matching "petite". `samples/run7-four-samples.jpg`.

**Review round (designer, no images: "DONT generate until i say so. i want to fix the artifact one until its right first"):** D-0319's style line restored ("the previous style instruction is better, revert to it"); the template (`prompt.mjs`) gains "Draw every sprite at the same quality, detail and finish as the splash ... never a simplified or downgraded version", torn clothes on every hurt pose (tasteful, SFW), and a work slot that needn't be mid-task. Specs per the designer's notes: a husky-toned wolfkin who shouts a lot (pants with a visible bulge, as a test; hurt blocks with the greatsword, pants torn to show his legs, cape torn), the human redone as a stoic knight in full plate, a mysterious, tired elf (casting attack, covering a torn gown, a whimsical look-away twirl, sleepy work facing forward), a short, lithe catkin with all poses redone. The review page (claude.ai/artifact/PWoCKXfyrvPj8LuTww1nWT) is built from `units.mjs` and `prompt.mjs` by `page.mjs`.

**Run 8 ($0.028; designer: "generate the images again"):** all four clean on the first try. The model drew the wolfkin's bulge (no refusal) and his torn pants and cape on the hurt sprite. The knight's plate, lion tabard and shield read well, with a stoic face, a salute, and the blade held up at the anvil. The elf's drowsy half-lidded look and casting attack land; tears show on her gown in several sprites, not just hurt. The catkin's new poses all read (leap, fingertip dagger, spin, knocked back, peace sign, ladle taste). The sprites are closer to the splash's finish than run 4's. `samples/run8-four-samples.jpg`.

**Run 9 ($0.154; designer: "try medium too"):** run 8's prompts at `quality: medium` (`QUALITY=medium node gen.mjs <id>`): 1180 output tokens a sheet vs 132 at low, $0.0384–0.0387 each (about 5.5x low). Finer detail and cleaner faces and hands in the sprites; the elf's hurt (hugging herself to cover the torn gown) and her look-away twirl (back turned) read better than at low. The torn-clothes line bleeds further at medium: the wolfkin's pants are torn and the elf's gown frayed in every sprite, not only hurt, so the template needs "only in the hurt pose; whole in every other". `samples/run9-medium-four-samples.jpg`, `samples/run9-closeup-elf-sprites-low-vs-medium.jpg` (low left, medium right).


**Run 10 ($0.030, low; designer: "for splash art pls instruct them to have them all at full body ... best is if you can standardize their heights ... say guy height is around xx pixels"):** the template asks for a full-body splash (head to feet, upright, eye level) and the splash poses were made grounded (wolfkin chest-thump stance, knight on his planted sword, catkin on her toes with daggers spread), with a cm height per race and gender (`HEIGHTS` in `prompt.mjs`) turned into a pixel target. All four splashes are full body and the torn-clothes fix holds (tears on the hurt sprite only). The model ignores the asked heights: every figure fills 88–92% of the panel (asked 70–86%), the 156 cm catkin as tall as the 192 cm wolfkin. So the prompt now just asks the figure to fill the panel, and the game crops each splash to the figure and scales it by `HEIGHTS` onto one baseline, which reads right (`samples/run10-splash-scaled-in-code.jpg`). The elf's over-the-shoulder full-body splash was blocked by moderation twice (`sexual`; a full-body back view in a slit gown); facing the viewer, it passed. `samples/run10-four-samples.jpg`.


**Run 11 ($0.091, low, 12 sheets; designer: "i like the wolfkin style better though, wish it can be put on everyone"):** why the wolfkin looked different: only his prompt named art genres ("bara" in his build, "kemono (furry)" in the Use line), and the model drew him in those communities' rendering (bold inking, hatched muscles, painted shading) on top of D-0319's clean cel line. Three variants on the four (`VARIANT=a|b|c` in `prompt.mjs`): **A** describes that rendering after the style line (`RENDER_A`): everyone gets the look, but "rugged, gritty finish" reads as worn clothes, ragged in every pose. **B** names the genre for every sheet in the Use line ("drawn in the bara and kemono art tradition", stating "human skin and no fur" for the others): the human and elf barely move. **C** is A without "rugged, gritty finish" (`RENDER_C`): everyone gets the inked look, and the clothes stay whole outside the hurt pose. Claude's pick is C; the designer: "yup third one is great". C is now the template default. `samples/run11-splash-compare.jpg` (rows run 10, A, B, C), `samples/run11{a,b,c}-four-samples.jpg`.

**Splash poses back to dynamic (designer: "the first one where you made wolfkin leap forward for the splash art is amazing, dont know why you changed that. my only concern before was the elf not being full body shown"):** run 10 made every splash upright at eye level so heights could be compared; since the game sets heights anyway, the template now asks only for the whole body inside the panel. The wolfkin leap, the knight's low heroic angle and the catkin's mid-leap are restored; the elf, whose full-body over-the-shoulder look was blocked by moderation, floats facing the viewer. Lesson: keep a constraint to what the designer asked for (full body), not to what a side goal (comparable heights) seemed to need.
**The table (no images; designer: a fixed set, one sheet per race x gender x top skill):** a workflow of six Opus writers (one per race) and one for foes filled the key fields (body, color, personality, work, carries) in `table/<race>.json` and `table/foes.json`: 372 unit rows plus 12 foe rows, with the four reviewed units copied word for word. A variety reviewer then fixed sameness across races: the races, written separately, had locked each battle skill to one trade (Holy Magic was Doctor in 12 of 12), repeated about 40 work moments and 12 personalities, and shared weapons and outfit schemes. After the fix every work line and personality is unique and no skill-to-trade pairing is above 6 of 12. `table-page.mjs` builds the review page (filterable by race, gender and skill kind). Lesson: parallel writers drift into the same picks unless a cross-set reviewer runs after them.

**Pose research (designer: "for poses inspiration you can take a look at fire emblem heroes or live a hero"):** two Opus web researchers, one per game, wrote pose principles, ideas per battle skill (splash and sprite), hurt, celebrate and work ideas, and what to avoid, in our own words (`research/poses.json`). They agree on these principles:
- a mildly low camera;
- contrapposto and one clear line of action;
- the weapon on a diagonal, framing the body and never hiding the face;
- a silhouette with gaps between the limbs;
- arms doing different jobs;
- the extreme frame of a motion, never the middle;
- one foreshortened element toward the viewer, in the splash only;
- appeal from posture (an arch, a cocked hip, an opened torso, the gaze);
- the pose set by build: heavy builds plant wide, lean builds twist and leap.

To show the full body without cropping, they suggest putting the body on a diagonal (lunge, crouch, twist), which also shortens the figure so it fits. These principles steer the per-row pose writing; the template stays short.
## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
