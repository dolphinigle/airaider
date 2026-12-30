# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Devils' doorway": "A deep, pointed church doorway of dark stone, rows of little stone saints and devils climbing up its arches. Heavy oak doors with iron hinges, and worn steps.",
"Dark church": ("A huge, dark church with thick stone pillars, long rows of wooden benches and patches of coloured light on the stone. Iron candle stands and carved side altars.", "coloured light through the tall windows"),
"Coloured window wall": ("A church wall made almost wholly of tall coloured windows, with knights, dragons and angels glowing in red and blue. Thin stone pillars and iron candle stands.", "coloured light through the windows"),
"Great church clock": ("A side hall of a church with a golden clock as high as a house, with painted moons and little doors for wooden saints. Carved pillars and velvet ropes.", "rows of church candles"),
"Star chapel": ("A tiny round chapel, painted midnight blue up to its roof with golden stars. Hundreds of small candles on stone shelves, and one carved wooden bench.", "hundreds of small candles"),
"High church gallery": ("A narrow stone gallery high up in a church, with a row of small arches looking down into the darkness. Stone saints and old stacked benches.", "a few candles on iron spikes"),
"Church attic": ("A long, dark attic under giant oak beams, the round backs of a stone church roof rising like hills beneath them. Ropes, cobwebs and broken angels.", "one lantern on an oak beam"),
"Great bell room": ("A square tower room almost filled by one green bronze bell as big as a cottage. Oak beams, thick ropes and birds' nests.", "lanterns on the oak beams"),
"Flying arches": "The outside of a dark cathedral, a row of thin stone arches leaning against its wall like ribs. Coloured windows, little pointed towers and crouching gargoyles.",
"Gargoyle carvers' platform": "A wooden platform high on a dark church tower, with a treadwheel crane and a row of new grey gargoyles that have no faces yet. Ropes, chisels and rough stone blocks.",
"Between the spires": "A flat church roof between two enormous pointed spires of dark stone, with stone monsters on every ledge. Little towers, iron crosses and rain spouts.",
"Black gargoyle altar": ("A golden altar wall as high as a church, a giant black gargoyle spreading its wings above it. Black marble pillars and tall golden candlesticks.", "rows of tall altar candles"),
}
C = {
"Saint with a golden halo": ("A grey stone saint on a stone base, with a big round halo of real gold behind his head.", "The grey stone saint has no halo any more, only a small iron hook sticking up behind his head.", 1.7),
"Hollow prayer book": ("A prayer book as big as a table top on a carved wooden eagle, its golden clasp locked. The corner of a small box sticks out between its pages.", "The great book lies open on the wooden eagle, with a deep, empty square hole cut into its pages.", 1.4),
"Woman in a gargoyle's arms": ("A wolfkin woman in a warrior's armour, held tightly around the waist by a sleeping stone gargoyle. Her feet dangle in the air, and she looks very bored.", "The gargoyle's stone arms stand wide open. The woman sits on its knee, stretching and laughing.", 1.5),
"Gargoyle keeper": ("An orc woman in a grey church robe, lovingly brushing the pointed teeth of a small, growling stone gargoyle with a long brush.", "She sits back to back with the stone gargoyle, a rope wound around them both, her wrists tied and the brush in its mouth.", None),
"Silver organ pipes": ("A tall wooden rack with nine shining silver organ pipes in it, from short to very long.", "The wooden rack is empty except for one small bent pipe.", 2.0),
"Cart of song books": ("A small wooden cart full of costly old song books with golden edges and silver clasps, some of their leather backs torn.", "The wooden cart is empty except for a few loose pages.", 1.0),
"Three holy cups": ("A small stone altar with three cups: one of gold with rubies, one of silver with pearls, and a plain wooden one that glows softly.", "Only the golden and the silver cup are left on the stone altar.", 1.2),
"Lamp of coloured glass": ("A tall church lamp with panes of red, blue and green glass, throwing warm beams in all three colours.", "The tall lamp has gone out, and its coloured glass is dark.", 1.8),
"Gargoyle in the ivy": ("A howling stone gargoyle caught in thick green ivy, which squeezes it so hard that its wings already crack.", "Only a heap of broken stone lies there, the green ivy growing over it.", 1.3),
"Glowing incense burner": ("A silver incense burner as big as a barrel, swinging wildly on chains in an iron frame, red-hot coals flying out of it.", "The silver incense burner hangs in its iron frame cold and dark, without a single spark.", 1.9),
"Screaming crow": ("A black crow as big as a goose on a stone cross, screaming with its beak wide open and its wings spread.", "The big crow sits on the cross in silence, a lump of brown toffee sticking its beak together.", 1.6),
"Waking gargoyle": ("A horned stone gargoyle on a stone base, just waking up with glowing yellow eyes. One arm is already alive and slashes far out with long claws.", "The horned gargoyle crouches on its base, all grey stone again, its eyes dark and its claw stiff.", 1.6, "figure"),
"Angel in the doorway": ("A stone angel kneeling in an open stone archway, her great wings spread across it like a closed gate.", "The stone angel kneels at one post of the archway, her wings folded on her back, and the arch is open.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman in a gargoyle's arms": ("A wolfkin man, strong and broad-shouldered, in a warrior's armour, held tightly around the waist by a sleeping stone gargoyle. His feet dangle in the air, and he looks very bored.", "The gargoyle's stone arms stand wide open. The wolfkin man in armour sits on its knee, stretching and laughing.", 1.5),
 "Gargoyle keeper": ('An orc man with a neat short beard, in a grey church robe, lovingly brushing the pointed teeth of a small, growling stone gargoyle with a long brush.', 'The orc man in the grey church robe sits back to back with the stone gargoyle, a rope wound around them both, his wrists tied and the brush in its mouth.', None),
}
