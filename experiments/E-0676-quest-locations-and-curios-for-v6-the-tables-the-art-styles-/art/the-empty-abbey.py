# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Frosted abbey gate": "A low grey stone gatehouse with a pointed arch and a small bronze bell, every stone of it furry with white frost. An oak door and a frosted stone wall.",
"Frozen fish pond": "A square stone fish pond, frozen white, with a small wooden boat stuck in the ice. Bare apple trees white with frost, a low wall and frozen reeds.",
"Frost cloister": "A square walk of pointed stone arches around a snowy court. Icicles hang between the pillars like a curtain. Carved stone benches and a snow-covered well.",
"Frozen wash hall": ("A bare vaulted stone hall with a long stone trough under twenty brass taps, the water frozen in the air below every one. Wooden buckets and stiff frozen towels.", "candles in iron holders"),
"Cold warming room": ("A low vaulted stone room with a dead fireplace as big as a door, wooden benches pushed close around it. White frost on the ashes, woollen blankets and an empty log basket.", "a few candles on the benches"),
"White library": ("A round library with books all the way up to its roof, every one of them white with frost. Tall wooden ladders hung with icicles, and frosted reading desks.", "candles on the reading desks"),
"Abbots' crypt": ("A low crypt of grey stone with stone abbots lying on their tombs, each with a burning candle in his folded hands. Thick round pillars and dripped wax.", "the candles in the stone hands"),
"Frosted choir balcony": ("A high oak balcony with two rows of carved singers' seats, an open song book frozen stiff on every one. Thick frost on the carvings and the railing.", "candles beside the singers' seats"),
"Abbot's study": ("A small dark room with carved oak walls and a heavy desk. A green glass lamp, a high-backed chair, rolled parchments and frost flowers on its one window.", "the green lamp"),
"Golden robe room": ("A narrow stone room with a row of golden robes frozen so stiff that they stand up by themselves, like monks without heads. Oak chests, silver candlesticks and white frost.", "candles in silver candlesticks"),
"Roofless snow church": "A great stone church without a roof, snow lying deep on its benches and altar below one empty round window. Broken pillars and tall bare arches.",
"Candle chapel": ("A high dark stone chapel full of thousands of burning candles, on the altar, the benches, the steps and every ledge. Long beards of dripped wax and frost on the vaults.", "thousands of candles"),
}
C = {
"Money box monk": ("A fat wooden monk as tall as a person, a big money box, holding out his hands for gifts. Heaps of gold coins show through a little glass window in his belly.", "The wooden monk still holds out his hands. His belly is empty behind its little window.", 1.0),
"Box in an organ pipe": ("A small church organ with silver pipes on a wooden base. A little locked wooden box is stuck in the top of its biggest pipe.", "The organ stands there with its biggest pipe open at the top. The box is gone.", 1.7),
"Lady with snow knight": ("A lonely orc woman in silver armour, kneeling with tears in her eyes beside a knight built out of snow, with twigs for arms.", "She stands beside the snow knight, a travel bag on her back, and shakes his twig hand goodbye with a smile.", 1.1),
"Priest with a fake ghost": ("A sly, thin man in a hooded priest's robe, grinning. He holds up a stick with a white bed sheet on it, two scary eyes painted on the cloth.", "He stands with hanging shoulders, his hands roped, his hood tied down over his face. The bed sheet lies at his feet.", None),
"Flame in the ice": ("A clear block of ice on a stone foot. A magic flame glitters inside it like a jewel, blue, violet and gold.", "The block of ice is split in two on its stone foot, with a dark, empty hollow in it.", 1.1),
"Frozen wool blankets": ("A wooden bench stacked high with thick wool blankets, frozen as stiff as boards, with icicles on their edges.", "The wooden bench is bare and wet.", .9),
"Golden hand": ("A closed hand of pure gold on a white marble stand, a ring with a big ruby on its finger.", "The white marble stand is bare.", 1.2),
"Kind ghost nurse": ("A see-through ghost nun with a gentle smile, trailing off into mist. She holds out a tray of white bandages and steaming cups.", "She smiles contentedly, and her tray is empty.", None),
"Sack of holy salt": ("An open sack with a silver cross on it, shining white salt pouring out. An armed ghost monk, a see-through man, dissolves into smoke where the salt touches him.", "The sack lies flat and empty. Only the ghost monk's hood is left beside it.", 1.0),
"Storm of window glass": ("A round stone window frame on a wooden stand. Hundreds of sharp splinters of coloured glass whirl out of it in a wide storm.", "The round window is whole again on its stand, an angel in bright coloured glass. No splinter flies.", 1.6),
"Monk with a ghost inside": ("A living monk on a wooden stool, his eyes glowing white, his mouth wide open. Two see-through ghosts with scythes stream out of it like smoke.", "He sits on the stool with tired brown eyes and rubs his head. The ghosts are gone.", 1.5),
"Ghost monk on skates": ("A fat, see-through ghost monk on ice skates, racing along out of control with wildly waving arms and a startled face.", "He stands firmly on his skates, holding on to the back of a wooden chair, and beams.", None),
"Singing gate": ("A closed golden gate between two stone pillars, covered with little golden angel faces, all singing with wide open mouths.", "The golden gate stands wide open between its pillars. All the angel faces have their mouths shut.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Lady with snow knight": ('A lonely orc man, handsome and broad-shouldered, with a black topknot and silver armour, kneeling with tears in his eyes beside a knight built out of snow, with twigs for arms.', 'A handsome, broad-shouldered orc man with a black topknot, in silver armour, stands beside a knight built out of snow, a travel bag on his back, and shakes its twig hand goodbye with a smile.', 1.1),
 "Priest with a fake ghost": ("A sly, pretty human woman with red curls in a hooded priestess's robe, grinning. She holds up a stick with a white bed sheet on it, two scary eyes painted on the cloth.", "A human woman in a hooded priestess's robe stands with hanging shoulders, her hands roped, her hood tied down over her face, a few red curls showing below it. A white bed sheet with two scary painted eyes lies at her feet.", None),
}
