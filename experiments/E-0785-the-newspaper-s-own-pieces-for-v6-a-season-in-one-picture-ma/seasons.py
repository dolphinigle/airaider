"""The prompts of the four seasons: each picture holds the newspaper's masthead mural and the calendar's band of four weeks."""
from pathlib import Path

SEASONS = {
    'spring': ('cherry trees in full pink blossom', 'a clear blue stream between round stones, green meadows with white daisies, blue hills far behind, a mild morning sky',
               'a great blossoming cherry tree over daisies and mossy stones', ['open meadow with a small white chapel far off', 'blossoming trees along a brook', 'a path between flowering hedges', 'two lambs on a flowery slope']),
    'summer': ('broad green oaks', 'golden fields of ripe wheat in waves, green hedges, soft hills, a deep blue sky with white clouds',
               'a great green oak at the edge of a wheat field', ['ripe wheat to the horizon', 'a lone round tree in the field', 'sheaves standing in rows', 'an old windmill on a low hill']),
    'autumn': ('old maples with red and orange leaves', 'a low wood in rust, gold and orange, a forest floor deep in fallen leaves, violet mountains in evening light',
               'a great red maple with its roots in fallen leaves and grey stones', ['maples in thin morning mist', 'a clearing with a mossy boulder', 'golden low woods before violet mountains', 'a forest path covered in leaves']),
    'winter': ('fir trees heavy with snow', 'smooth snowfields with blue shadows, a frozen river, white mountains, a pale blue sky with a few flakes',
               'a great snow-laden fir with drifts at its foot', ['small firs on a white slope', 'a frozen river bend', 'icicles on a rock wall', 'a snowy peak behind dark firs']),
}
PROMPT = '''Two long landscape strips, one above the other, for a medieval storybook game: the same {season} in both. 3:1, 2172 x 724 pixels.

UPPER STRIP. The mural behind the title of a newspaper: extremely long and low, about eleven times as wide as high, over the whole width of the picture. At its left end and at its right end stand {trees}, their crowns reaching to the strip's upper edge. Between them, over most of its length, a calm low landscape: {land}. The middle stays light and quiet.

LOWER STRIP. The same {season} on a calendar: about seven times as wide as high, over the whole width. It runs through five places without any line or gap between them, one wide country under one sky. From left to right: first, a little narrower than the others, {tree}; then four equally wide places: {one}; {two}; {three}; {four}.

A plain white band, about as high as a tenth of the picture, separates the two strips. Both strips have straight edges, no frame.

STYLE. As in the two attached pictures, from which you take only the hand and the finish of their landscapes: bold dark ink outlines, sharp controlled linework, clean digital colouring, layered hard-edged shadows, rich colour. Two new landscapes, not copies.

No people, no buildings but those named, no signs, no words, no letters, no numbers.'''

here = Path(__file__).parent
for season, (trees, land, tree, places) in SEASONS.items():
    one, two, three, four = places
    (here / 'prompts' / f'season-{season}.txt').write_text(PROMPT.format(season=season, trees=trees, land=land, tree=tree, one=one, two=two, three=three, four=four))
