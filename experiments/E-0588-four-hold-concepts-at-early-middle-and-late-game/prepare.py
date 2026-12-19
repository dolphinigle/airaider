"""Render the twelve independent text prompts for Hold concept review."""
import json
from pathlib import Path

here = Path(__file__).resolve().parent
shared = here.parents[1] / 'v5/src/unitart'
illustration = '\n'.join(json.loads((shared / 'illustration-style.json').read_text()).values())
sprite = ' '.join(json.loads((shared / 'sprite-prompt.json').read_text())['style'].values())
worlds = {
    'A': ('The Red Stag',
          'A high frontier pass in the late afternoon after a summer shower. Distant blue sawtooth peaks, silver waterfall at left, apricot clouds, dark spruce. A lone red deer antler crest above the central map room. Red cloth, honey pine and slate blue.',
          'A modest alpine hunting lodge. Squared log frames with crossed ends, stitched oxblood canvas shutters, split pine planks on river boulders. A wet red pennant tied to a pole at the door. Firewood sled parked by the gate.',
          'A fortified mountain guildhall with broad pine trusses and blue slate caps. Stacked fieldstone piers cradle the timber rooms, iron cross braces and red canvas sunshades. A copper stag weather vane. Cellars hewn into blue granite with a wheel hoist.',
          'A high mountain royal hunting fortress. Granite buttresses and golden larch galleries, massive red stag banners on both ends, slate parapets, polished copper chimney caps. Below, amber feast vaults cut into blue granite over a deep turquoise ore seam.'),
    'B': ('The Sun Gate',
          'A maritime hill on a clear late afternoon. Far below at left, an ultramarine bay curls around a pale sea stack with a tiny sailboat. Windblown cypresses, tawny grass. A blue and white eight-ray sun above the central map room. Chalk white, cobalt and terracotta.',
          'A tiny sunbleached coastal outpost of reclaimed ship timbers and patched cream sails on a limestone ledge. A single cobalt striped awning shades the map table. Amphorae, ropes, fishing nets drying beside the gate.',
          'A sunlit mercantile stronghold. White lime plaster, repeating round limestone arches and cobalt striped awnings along open galleries. Terra cotta roof edging, potted citrus, blue glazed tile. Subterranean brick cisterns crossed by little stone arches.',
          'A dazzling maritime palace fortress. Great stepped white arcades, gilded sun discs, long lapis blue silks, glazed terracotta parapets, rooftop citrus courts and a beacon on the gate. Underground chambers with vaulted blue tile ceilings, lit by bronze lamps and clear aqueduct channels.'),
    'C': ('The Hollow Oak',
          'An old forest clearing in late afternoon sunshine. A colossal ancient oak stands BEHIND the building at the left end, its great branches arch overhead. Distant mossy standing stones among misty jade woods. A yellow copper oak leaf above the central map room. Deep green, golden yellow and dark chestnut.',
          'A small woodland refuge under a great branch. Rough chestnut frames with reed mats, fern green canvas, twisted willow joints and a single yellow cloth hanging over the door. Bracket fungi, a stack of split logs and an acorn lantern at the gate.',
          'A forest guild stronghold built of dark curved laminated wood, woven railings and mossy fieldstone. Repeated leaf arches enclose square-cut rooms. Green shingle edges and yellow pennants. Great oak roots wrap the outside of the stone cellars.',
          'A monumental woodland court. A crown of interlaced gold-edged chestnut arches, jade scales along the parapet, tiered hanging gardens, glowing amber acorn lamps and long saffron drapes. The oak roots cradle illuminated underground amber vaults in bands of dark earth.'),
    'D': ('The Black Bell',
          'A stark basalt ravine on a late afternoon with a clearing storm. At left, two leaning black crags frame a ribbon of pale sky. A great bronze warning bell on a squared yoke above the central map room. Charcoal, burnished brass and hot furnace orange against misty lavender rock.',
          'A scrappy salvage camp with sturdy dark beams, iron straps, patched grey canvas screens and orange wool blankets on a shelf of volcanic rock. An abandoned cart axle and a battered brazier at the gate.',
          'A foundry keep of black brick and brass, reinforced iron girders, low crenellations and square smokestacks. Rows of bright orange awnings break up dark masonry. Heavy chain hoists and luminous orange ore carts below in cool blue basalt.',
          'A formidable industrial cathedral fortress. Repeating pointed basalt arches, gleaming brass flywheels at the edges, vertical orange standards, monumental bell frame, smoking chimney stacks and hammered metal parapets. Deep down, foundry crucibles and gold-lit vaulted armouries alternate with cool mine galleries.')
}
stages = {
    1: ('Early game', 'Show one small inhabited storey on the surface. Exactly three adjoining open rooms in one horizontal row. Left, a dormitory with two bunk beds. Centre, a war room with a round map table and pinned maps. Right, an open work yard with a saw bench and logs. Three adult mercs, one in each room, rolling a blanket, leaning over the map and sawing a plank. A rudimentary gate stands just beyond the right end. Unbuilt grass to either side, solid soil beneath, no underground rooms yet. Frame close enough that the three interiors fill most of the width.'),
    2: ('Mid game', 'The company has grown. Five equal wide room bays across. Ground floor left to right: outdoor fenced vegetable plot, bunk room, central war room with round map table, saw bench workshop, fenced sheep pasture. Add two inhabited floors above with staggered ends: inn with long tables, infirmary with white beds, shelves of books, training dummies, smithy. Two shorter stepped cellar levels visibly excavated into the earth, with barrel store, kitchen and mine below. A proper gatehouse at far right on the surface. A handful of small adult mercs at work or on the stairs. Pull back for the complete building and its cellar cutaway.'),
    3: ('Late game', 'A dense thriving capital of a mercenary company. Pull way back to fit the entire tall cross section, up to five wide room bays per floor, roughly five inhabited levels above the soil line and four excavated levels under it. Stepped ends and an imposing summit. The ground floor retains the outdoor garden on the left, bunk hall, central round map table, saw yard and sheep pasture leading to a grand right gatehouse. Upper halls include a feast, a library, silk beds, a trophy hall, a chapel and a council chamber. Below ground: rows of casks, kitchens, forge fires, armour racks, treasure and a deep ore mine. Give each room one unmistakable large furnishing and its own pool of light. Small adult workers scattered among the rooms and stairs. Keep the sky and distant land visible at the sides.')
}
for k, (name, landscape, *evolution) in worlds.items():
    for n, (phase, occupancy) in stages.items():
        prompt = [
            'A single finished 1920 × 1080 (16:9) landscape game environment concept for a fantasy mercenary colony. One continuous painting showing the whole base at ONE moment.',
            'View: straight-on side elevation like an open dollhouse. Front walls removed so every inhabited room is open to the viewer. Repeating wide rectangular rooms about 16:9, level horizontal floors, a shallow visible floor surface, sturdy posts between rooms, a continuous walkway along each front edge. Low flat roof segments. No isometric angle.',
            'Landscape: '+landscape,
            'Architecture: '+evolution[n-1],
            phase+': '+occupancy,
            *(['Short steep stairs connect adjacent floors along the front walkways. A distinct horizontal grass line separates the sky from the cross section of earth.'] if n>1 else []),
            illustration,
            'Only the small working figures use this sprite treatment: '+sprite,
            'Composition: the room interiors are the focus. The scenery recedes in soft atmospheric colour. No UI, captions, callouts, frame, split comparisons or inset views.',
            'Background: fully opaque painted landscape, sky and earth to every edge.'
        ]
        out=here/'prompts'/f'{k}{n}.txt'
        out.write_text('\n'.join(prompt)+'\n')
