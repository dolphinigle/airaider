from pathlib import Path
import json
art=Path('../../v5/src/unitart')
cel=json.loads((art/'illustration-style.json').read_text())
cel='\n'.join(cel[k] for k in cel if k!='characters')
prop=json.loads((art/'sprite-prompt.json').read_text())['style']['rendering']
rooms={
 'farm': 'An outdoor vegetable farm in summer. Sky blue and fresh green. Distant pine valley behind a low wattle fence. A small thatched tool shed at far left, a full wheelbarrow and stacked wicker baskets at far right, bright runner beans on a trellis, sunflowers. Leave the foreground a clear level path of ochre soil across the entire width.',
 'messhall': 'A mercenary mess hall in honey pine and warm terracotta brick. A long laden dining table parallel to the back wall, with brass tankards, a roast and crusty loaves. Fireplace to the far right, huge copper pots and herbs to the left. Bright red crossed-swords company standard behind the table. Broad empty plank floor across the foreground.',
 'warroom': 'The war room of a mercenary company. A huge cream parchment mountain campaign map with red pins on the centre of a dark navy blue wall. Two crimson banners with white crossed swords. Angled shafts of daylight, spears in a stand and furled maps in a jar at opposite ends, a low planning desk along the back wall. Empty stone flagstone floor across the foreground.',
 'dormitory': 'Two vertically adjacent dormitory rooms of the same mercenary company, forming a single two-storey bunkhouse. Draw TWO equally tall open-front levels stacked vertically, divided exactly halfway up the picture by a thin straight timber floor. Same ceiling height on each level. Neatly made bunks in alcoves against back walls with rich blue blankets, brass lamps and small chests, a few boots. A continuous design with a blue hanging banner and a narrow shared stair at far right. On BOTH storeys keep an empty level wooden floor across the foreground.'
}
for k,v in rooms.items():
    size='1536 × 1728 portrait' if k=='dormitory' else '1536 × 864 landscape'
    txt=[f'One reusable {size} environment tile for a medieval fantasy side-view management game. Empty, unoccupied scenery only. No people, creatures or silhouettes.',v,
      'Straight-on orthographic side elevation. The open room fills the entire image. No exterior facade, borders, UI, title or roof. All furnishings against the back, clear central standing area. The level floor extends to the bottom edge.',cel,
      'Background: fully opaque painting to every edge.']
    Path('prompts/'+k+'.txt').write_text('\n'.join(txt)+'\n')
for key,subject in [
 ('crops','One long, low row of overlapping green cabbages and carrot tops with a few orange carrots peeking out, viewed straight from the side. Dense leafy silhouette, a few tiny yellow flowers.'),
 ('bench','One long low backless oak dining bench, straight-on front view. A smooth golden worn plank seat supported by two stout pegged trestle legs and a crossbar. A folded red wool blanket over the left end.')]:
    lines=['One isolated 1536 × 512 foreground object sprite for a side-view medieval fantasy game.',subject,'Style: '+prop,
    'Wide horizontal silhouette filling most of the image. Level base, whole object visible with clear margins. No people, floor, shadow, text or scenery.',
    'Background: transparent PNG, alpha 0 outside the object.']
    Path('prompts/'+key+'.txt').write_text('\n'.join(lines)+'\n')
