"""E-0791: the paper-and-woodcut banner without its sheet: the woodcuts stand free as paper cut-outs. cut-strip/: the words on a narrow strip; cut-free/: the letters are cut out too.
Each is an edit of raw/pics/wood/<id>; the second picture shows what lies behind. Writes prompts/<way>/<id>.txt"""
import pathlib
M = dict(
 combat=('Combat Start!', '', 'the charging knight with the lance at the left end and the charging skeleton rider with the axe at the right end, riding at each other across the words'),
 boss=('The Bone King', 'Boss', 'the great crowned skull above the middle of the words, a raven at each side, a few bones and thorny vines towards both ends'),
 complete=('Quest Complete', '', 'the cheering mercenaries at the left end, the open treasure chest and the trumpeter at the right end, a laurel branch over each half of the words'),
 failed=('Quest Failed', '', 'the broken cart and the split shield at the left end, the tired mercenaries walking home at the right end, a bare thorny branch over each half of the words'),
 moon=('Blood Moon', None, 'the big red moon with the stern face above the middle of the words, flying bats beside it, a howling wolf at each end'),
 fog=('Dread Fog', None, 'the wailing ghost in curling fog above the middle of the words, a bare tree at the left end, the bent traveller with the lantern at the right end'))
for key, (title, small, wood) in M.items():
    words = f'"{title}"' + (f' and under it, small, "{small}"' if small else '') + (', and under it in one line the same words, icons and numbers about what changes' if small is None else '')
    top = f'''Edit the first attached picture, a quest screen of a finished medieval fantasy mercenary company game. The big sheet of paper in the middle goes: where it lay, the scene shows again, as in the second attached picture, which has the same scene without it.

Its colour woodcuts stay, in the same hand, colours and inks, but now each stands free in front of the scene like a figure cut out of paper with scissors: cut closely along its own outline, with only a thin, even rim of cream paper left round it and a small soft shadow behind. Nothing but the scene is between the figures. They are: {wood}. Larger than before, bold and easy to know at a glance.'''
    strip = f'''The words stand between them on one narrow, level strip of the same cream paper, only a little higher than the letters and little longer than the words, its two ends cut to a swallow tail: {words}, printed in the same heavy old book typeface in dark brown-black ink, as large as before. The figures overlap the ends of the strip a little, but touch no letter.'''
    free = f'''The words stand between them without any strip or sheet: {words}, in the same heavy old book typeface, as large as before. Every letter is itself cut out of paper: dark brown-black ink with the same even rim of cream paper round the whole word and the same small shadow, so that it reads clearly on any scene. The figures touch no letter.'''
    end = '''The whole title is level, clear of every face of the people on the stage. No gradients, no shine, no gold, no glow on it: ink on paper. Everything else stays exactly as it is: the scene, its light, every figure on the stage and the whole interface along the top and the bottom.

1920x1080, 16:9.
'''
    for way, text in (('cut-strip', strip), ('cut-free', free)):
        pathlib.Path('prompts', way).mkdir(exist_ok=True); pathlib.Path('prompts', way, key + '.txt').write_text('\n\n'.join((top, text, end)))
