# Thrall concept and pose tables

> v5 prototype. Shared art for the existing captive, work and combat views.

The [concepts and poses](../../v6/tools/thrall-looks/looks.json) cover **1,890 looks across 378 groups**. The [mapping](../../v6/tools/thrall-looks/mapping.json) covers **11,340 primary assignments** and uses all five looks in every group. The 17 work skills and four combat classes each have one pool per race and gender. The 30 canonical dispositions include Violent, with Dangerous accepted on read.

The 1,513 new concepts select from the 1,800 existing prior-trade and rags ideas, then couple a person and a keepsake to a real work task. The 377 shared stock looks point to the shipped set, its archived spec and the retained native pair. Catkin man's Artistry stock has a human-skinned face. It stays in the game's stock library and the shared group has five furry new looks. All 378 native stock pairs remain present. [Source inventory](catalog-audit.json)

## Pose and identity checks

- All 1,513 fresh looks retain the selected E-0359 skin, fur or scale clause exactly. Bodies, coiffures or head shapes, faces, outlines, former trades and job kits distinguish the new people. Across fresh looks in each group, no build or garment cut appears more than twice. The whole catalog has 1,513 distinct fresh face briefs.
- Each work skill has five actions with explicit tool, material and support at both endpoints. Every new row carries 14 full frame intents. Within a group the fresh looks use distinct work, idle, rest, walk and attack motion families even after removing the equipment names. Ranged poses throw a small piece from the work kit. Magic and Spirit get separately authored channels through their job pieces and body posture. Guards keep the tools held; supporting feet, knees and props stay on their ground planes.
- The 302 heavy looks are 16.0% of the catalog, with 189 men and 113 women. In the 242 fresh heavy rows, seven signature shapes recur with shoulder loops the most common. Ninety-seven have fetters and 25 have the ball. The covered lower-garment instruction is on 155 of 515 heavy-built men, 30.1%, plus 41 hunks. The written counts reflect valid opaque cuts and poses that leave the lower garment visible.
- The 378 groups produce 344 different disposition partitions. Written fit checks find 94 higher-distance assignments, using a conservative 25-point threshold, and zero defined oppositions of visual expression. Menacing and Violent share a look in 242 groups. The signed table targets are approximate across groups. [Full fit and restraint counts](catalog-audit.json)

| Disposition | Target none/light/middle/heavy | Assigned none/light/middle/heavy |
| --- | --- | --- |
| Fearful | 76 / 189 / 113 / 0 | 78 / 189 / 111 / 0 |
| Masochistic | 0 / 76 / 151 / 151 | 0 / 128 / 153 / 97 |
| Menacing | 0 / 0 / 113 / 265 | 0 / 0 / 142 / 236 |
| Violent | 0 / 0 / 113 / 265 | 0 / 0 / 141 / 237 |

The highest distances are Fearful on a guarded look and the overlap between Menacing and Violent. The table favors compatible expressions when enforcing the restraint shares would assign visible rage to pride in hard work. These are paper checks. The rendered faces and body language remain subject to review.

## Pilot read

| Group | Shared stock comparison | Four new people and motions |
| --- | --- | --- |
| Wolfkin man · Cooking | Broad, warm camp cook with a light collar, large ladle and stock pot | Cheerful oven hand with a bread peel and shifting heel, cold pastry stamper pressing onto a raised thigh, deliberate griddle cook with a cross-chain and supported skillet, volatile former ship cook cutting dough and wearing shoulder loops |
| Dragonkin woman · Magic | Calm threat, flame-witch with collar and wrist chain | Homesick filter keeper casting with a free palm while cradling the frame, shy cataloguer presenting a ceramic seal from a guarded stance, volatile reed piper drawing the pipes down in a grounded casting stroke, cheerful trail mapper raising a folded map in a two-handed sign |

The authoring script builds the two tables and the machine-readable audit from tracked inputs. `node v6/tools/thrall-looks/build-table.mjs --check` verifies a deterministic rebuild. The stock source inventory also records whether the existing retained native pairs are visible to this checkout.
