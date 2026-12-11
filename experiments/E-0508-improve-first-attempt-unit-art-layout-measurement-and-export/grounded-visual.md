# Larger clean sprite review view

The saved Light and Middle receipts from the second pilot used a 1536 × 300 clean board. `game_strip()` reduced each 640 × 512 frame to at most 150 px tall and placed the label over its image. The delivered Idle silhouettes occupied 130 px and 117 px respectively on that board. This made small worn details harder to distinguish. It does not establish that either set actually contained the required restraints.

The prospective `grounded-visual-v1` view replaces Image 1 in the same combined request. It reads the delivered alpha WebPs and retains their full vertical canvases, common ground and scale. A horizontal crop adds 8 px to the scaled source bounds where the canvas permits, then checks the whole resampled alpha mask fits. Adjacent paired poses stay in the same row and labels sit above the art. The 1536 px board packs dynamic rows at the largest common height up to 300 px, in four-pixel steps for exact aspect ratios, within 1,150,000 pixels. At maximum height the scale is 75/128. The existing numbered effects boards, height ruler and optional anatomy view retain their positions and purposes. The generation prompts and original 19 deliverables retain their bytes. Archived versions continue to supply their original Image 1.

The exact lossless `sprite-visual.png` and `sprite-visual-layout.json` record the PNG and decoded RGB hashes, every original sprite hash, the source and rendered alpha extents, the crop, label and canvas position, and the scale and source ground row. The versioned combined receipt binds that view and the manifest. An enlarged review view can improve visibility of the material; the underlying gear, motion, anatomy and restraint checks still apply.

## Offline fixture

`python3 check-grounded-visual.py --output raw/grounded-layout-check-v1` reads the exact second-pilot delivered frames in a copy. It checks all 14 visible role labels, all 14 source and cropped alpha bounds, complete and disjoint art regions, pixel-for-pixel compositing from the decoded WebPs, recoverable common ground at source row 501, and identical sidecar and PNG bytes on rerender. The original strip and delivery checksums still match. The synthetic extreme checks non-square attacks and uniform scale reduction to meet the board pixel cap. Separately, `check-native-layout.py` still holds real side contact, sole contact, ambiguous cyan and a visible splash edge.

| Fixture | Board | Pixels | Frame height | Idle height before → after | Work A before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Light `westerner-man/thrall-cooking-2` | 1536 × 672 | 1,032,192 | 300 | 130 → 254 | 128 → 250 |
| Middle `catkin-woman/thrall-mining-3` | 1536 × 672 | 1,032,192 | 300 | 117 → 227 | 104 → 202 |
| Synthetic nearly full-width frames | 1536 × 692 | 1,062,912 | 196 | 120 → 153 | 120 → 153 |

The exact PNG and manifest digests are in `raw/grounded-layout-check-v1.json`, SHA-256 `7c7b83a151076490865e6034879958e09469cb2010d08cd37f73510eeb0ab731`. The Light PNG is `d430d16cb2d342ac3a987d840f132ccb163806718e0c3113a3d90d42fb375ef9`, the Middle PNG `e02028bc8fafec4dd63a2d161e30755c4ad4359f1db95e632aa04180ab7c390a`. This is a pixel inspection of two saved deliveries and a synthetic extreme. Fresh acceptance still depends on the two authorized first-attempt reads.
