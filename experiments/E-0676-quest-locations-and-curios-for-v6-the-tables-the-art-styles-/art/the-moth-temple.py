# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Moth temple front": "The front of a tall temple of grey stone, two huge stone moths spreading their wings on both sides of its doorway. Broad steps, slender pillars and unlit brass lamps.",
"Hall of hanging lamps": ("A very high, dark stone hall with bright brass lamps hanging down on long chains, one above another. Narrow stone balconies, iron hooks and carved moths.", "the bright hanging lamps"),
"Hall of eaten tapestries": ("A broad stone hall with tall old tapestries along its walls, eaten away into long hanging threads. Dark wooden panels, brass rails and carved benches.", "brass lamps on tall stands"),
"Night flower garden": "A walled temple garden of tall white flowers and pale bushes around a round pond like a full moon. Grey stone walls, white lilies, a stone bench and small moth statues.",
"Silk spinning room": ("A bright whitewashed room full of wooden spinning wheels, baskets of white cocoons and hanks of shining silk on poles. Reels of thread and steaming copper kettles.", "many white paper lamps"),
"Lamp workshop": ("A crowded workshop full of unfinished brass lamps, sheets of coloured glass, coils of chain and tall oil jugs. Heavy workbenches, hammers and a small brick forge.", "the forge fire and lit coloured lamps"),
"Corridor of silver dust": ("A long, almost black stone corridor with silver moth dust glittering thick on its walls. One single bright lamp burns at its far end. Pointed arches and empty niches.", "one single bright lamp far away"),
"Cocoon gallery": ("A long gallery of grey stone with brown cocoons as big as barrels standing in arched niches, two rows high. Dusty cobwebs, loose silk threads and little stone steps.", "small oil lamps between the niches"),
"Hall of painted wings": ("A round hall whose walls are painted with giant moth wings, blue and gold, a great eye on each. Slender gilded pillars and a painted dome.", "a ring of golden lamps under the dome"),
"Wool loft": "A wide loft under a temple's timber roof, stacked with bales of white wool, its big skylights standing open. Wooden beams, a hoist with a rope and big wicker baskets.",
"Great lamp dome": ("A vast dark dome of grey stone with one brass lamp as big as a house shining in its middle, rings of dusty stone benches below it. Heavy chains, narrow stairs and a rim of carved moths.", "the giant brass lamp"),
"Moth goddess hall": ("A high hall of silver-grey marble with a golden statue of a woman with four moth wings, who holds up a shining white moon. Marble pillars, silver bowls and white flowers.", "the statue's shining white moon"),
}
C = {
"Keeper of the last candle": ("A tired elf man in a dark blue guard's cloak, kneeling with both hands around one last tiny candle flame.", "He stands stretching his back and smiling, the candle burning tall and bright in front of him.", None),
"Priest with a silk spool": ("A handsome man in priest's robes with false moth feelers and a big fur collar, winding white silk onto a wooden spool as high as his waist.", "He stands beside the empty wooden spool with bound hands, wrapped in white silk from his ankles to his chin, looking sour.", None),
"Gold under moths": ("A wide stone bowl on a thick foot, heaped with gold coins, which are almost hidden under hundreds of sleeping white moths.", "The stone bowl is empty, one last white moth sitting on its edge.", 1.0),
"Box in a cocoon": ("A fat cocoon of white silk on a low stone stand, torn open at the front, a small locked box shining inside it.", "Only a heap of loose white silk is left on the stone stand.", 1.2),
"Golden moth feelers": ("A tall stone vase holding two feelers of a giant moth, which look like golden feathers as long as a person.", "The tall stone vase is empty.", 1.7),
"Bales of wool": ("Three big bales of soft white wool, tied with cord and stacked on a low wooden sledge, with a few moth holes in them.", "The wooden sledge is empty, with a few white tufts of wool on it.", 1.2),
"Altar of candles": ("A big moth of solid silver with sparkling rubies for eyes, standing among burning candles on a small stone altar.", "The candles still burn on the stone altar, around an empty place in their middle.", 1.3),
"Pot of moonflowers": ("A big stone pot of white moonflowers, open like cups and filled to the brim with softly shining nectar.", "Only cut green stems are left in the big stone pot.", 1.1),
"Moths around a lamp": ("A great glowing brass lamp on a stand, with three giant brown moths whirling around it and banging their heads on its glass.", "The brass lamp shines quietly. The three giant moths lie dizzy on their backs around its foot.", 1.8),
"Falling oil lamps": ("A long wooden frame hung with a row of burning oil lamps. One after another they drop from it and burst into flames on the ground.", "The last oil lamps hang still in the long wooden frame, each tied tight with white thread.", 2.0),
"Woman with moth wings": ("A pale woman with big white moth wings on her back, kneeling with raised arms. Three moths as big as dogs are already flying down to her.", "She kneels there quietly, her white wings folded around her like a coat. The big moths are gone.", 1.8),
"Bloodsucking moth": ("A dark red moth as tall as a person, stabbing its long, pointed trunk forward like a spear.", "The dark red moth sits there sleepily with folded wings, its trunk rolled up like a snail shell.", 1.1),
"Door with four torches": ("A round stone door in a stone frame, with four unlit torches on it. Below each torch is carved a different moon, from a thin sickle to a full disc.", "All four torches burn, and the round door has rolled aside from the open frame.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Keeper of the last candle": ("A tired elf woman with long silver-blonde hair, in a dark blue guard's cloak, kneeling with both hands around one last tiny candle flame.", "An elf woman with long silver-blonde hair, in a dark blue guard's cloak, stands stretching her back and smiling, the candle burning tall and bright in front of her.", None),
 "Priest with a silk spool": ("A beautiful woman with short dark hair, in priestess's robes with false moth feelers and a big fur collar, winding white silk onto a wooden spool as high as her waist.", 'A woman with short dark hair and false moth feelers stands beside the empty wooden spool with bound hands, wrapped in white silk from her ankles to her chin, looking sour.', None),
}
