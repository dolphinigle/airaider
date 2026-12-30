# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
S = "a sky full of white clouds"
R = {
"Airship gatehouse": ("A small green island floating in a sky full of white clouds, with half a crashed wooden airship nailed onto it as a gatehouse. Lit round windows, torn balloon cloth and mooring ropes.", "soft, even daylight", S),
"Cloud docks": ("Long wooden docks floating on white clouds, with patched airships tied up under round striped balloons. Rope railings, sandbags and mooring posts.", "soft, even daylight", S),
"Balloon yard": ("A wide yard of huge half-filled cloth balloons in red, yellow and blue, swelling up like hills. Coils of rope, wicker baskets and big bellows.", "soft, even daylight", S),
"Balloon houses": ("A lane of small crooked wooden houses, each hanging in the air under its own balloon and tied down with ropes. Rope ladders and flower boxes.", "soft, even daylight", S),
"Propeller yard": ("A wooden platform above the clouds, crowded with stacks of carved wooden airship propellers, some of them as high as towers. Sawhorses and iron bolts.", "soft, even daylight", S),
"Cloud tavern": ("A round wooden tavern with big windows full of clouds, a bar made from a ship's wing and propellers turning on the ceiling. Round tables, tin mugs and a brass telescope.", "brass lamps along the bar"),
"Sail loft": ("A high loft of pale wood where enormous coloured sails hang from the beams. Long sewing tables, baskets of thread and rolls of canvas.", "bright lamps hanging from the beams"),
"Cargo cranes": ("Three tall wooden cranes at the edge of a dock, with nets full of crates hanging over the open clouds. Iron winches, chains and rolls of canvas.", "soft, even daylight", S),
"Engine room": ("A hot narrow iron engine room with round brass boilers, turning gears and copper pipes everywhere. Coal heaps, valves and hissing steam.", "the glowing fire doors of the boilers"),
"Airship deck": ("The open wooden deck of an airship below its giant patched balloon, with ropes on both sides. A carved railing and small cannons.", "soft, even daylight", S),
"Skull rock": ("A giant floating grey rock shaped like a skull, with airships flying out of its eyes and lamps between its teeth. Black flags and hanging chains.", "soft, even daylight", S),
"Sky captain's bridge": ("The steering hall of a great airship under a dome of glass, with a huge golden wheel. Star maps, brass levers and carved dark wood.", "golden lamps around the wheel"),
}
C = {
"Gold under a balloon": ("A small red balloon tied by a long rope to an iron post, a basket heaped with gold coins floating high under it.", "The red balloon lies burst and flat at the foot of the iron post, beside the empty basket.", 2.3),
"Box on a parachute": ("A tall iron post with a hook, a striped cloth parachute caught on it. A small iron box hangs from the parachute's cords.", "Only a torn strip of striped cloth hangs from the hook of the tall iron post.", 2.3),
"Crashed pilot": ("A catfolk man in goggles and a leather jacket, sitting sadly beside his small wooden flying machine. Its propeller is badly bent.", "He stands beside his flying machine with its straight propeller, both thumbs up and a big grin on his face.", 1.1),
"Mutineer": ("A vain sky pirate with a curled moustache and a cutlass in his belt, posing at the foot of a short mast. He tries on a captain's hat that is far too big.", "He stands tied to the mast with rope from his shoulders to his knees, the big hat down over one angry eye.", None),
"Star in a net": ("A small shining star caught in a fishing net, which hangs smoking and scorched on a wooden frame.", "The net hangs dark on its wooden frame, with a big burnt hole in it.", 1.5),
"Rack of flying fish": ("A wooden drying rack with rows of silver fish hung up by their tails, their long wings spread out.", "The wooden rack is bare except for one small silver wing.", 1.3),
"Golden parachute": ("A parachute woven of real gold thread, hung in heavy, glittering folds on a wooden stand that bends under its weight.", "The wooden stand is bare.", 1.5),
"Sailors' hammocks": ("Three canvas hammocks one above the other in a wooden frame, one of them torn, with soft pillows and striped blankets.", "The three hammocks hang empty and crumpled in their frame, the pillows and blankets on the ground.", 1.7),
"Pirates' cannon": ("A big bronze cannon on wheels, its mouth pointing at a red balloon with a skull on it, which is tied down right before it.", "The bronze cannon smokes. The red balloon lies before it as a limp rag with a hole in it.", 1.6),
"Caged thundercloud": ("A small black thundercloud in a tall iron cage, thick lightning shooting far out between the bars.", "The cloud in the iron cage is small, white and fluffy, without any lightning.", 1.9),
"Balloon full of pirates": ("An elf woman in a blue coat pulling a small balloon down on a rope. Two pirates with cutlasses are already climbing out of its basket.", "She stands alone and waves up at the sky, a bit of rope at her feet. The balloon and its pirates are gone.", 2.4),
"Gremlin in an engine": ("A skinny, wrinkled old imp with goggles and huge round ears, sitting in an open brass engine and hurling big screws in all directions.", "The lid of the brass engine is shut, and the imp looks out sulkily through its little round window.", 1.2),
"Raised gangway": ("A long wooden gangway pulled up on end between two posts, held by two tight ropes and a rusted iron winch.", "The gangway lies flat on the ground between its two posts, like a low bridge.", 2.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Crashed pilot": ('A catfolk woman in goggles, a short leather jacket and a long yellow scarf, sitting sadly beside her small wooden flying machine. Its propeller is badly bent. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'She stands beside her small wooden flying machine with its straight propeller, in goggles, a short leather jacket and a long yellow scarf, both thumbs up and a big grin on her face. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', 1.1),
 "Mutineer": ("A vain, beautiful sky pirate woman with long black curls and a cutlass in her belt, posing at the foot of a short mast. She tries on a captain's hat that is far too big.", "She stands tied to the mast with rope from her shoulders to her knees, the big captain's hat down over one angry eye, her black curls sticking out below it.", None),
}
