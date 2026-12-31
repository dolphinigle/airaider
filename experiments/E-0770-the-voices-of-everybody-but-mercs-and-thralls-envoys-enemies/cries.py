"""Point 4116's demo: wordless cries, 8 clips, in voices still at Google -> raw/cries/<who>-<n>.wav"""
import sys, pathlib
H = pathlib.Path(__file__).resolve().parent; sys.argv = ['record.py', 'none']; ns = {'__file__': str(H/'record.py'), '__name__': 'x'}; exec((H/'record.py').read_text().split("if sys.argv[1] ==")[0], ns)
D = {'orc': ('voice_odjad042jx3j', 'Raaaaah!', 'GRAAAH!'), 'goblin': ('voice_a94mbhaac9y2', 'Yaaaah!', 'Nyaaargh!'), 'demon': ('voice_1uc7uea1la6h', 'Rraaaagh!', 'Hraaah!'), 'soldier': ('v6-disciplinarian-him', 'Hyaaah!', 'Raaah!')}
ns['clips']({f'cries/{w}-{i}': (v[0], x, 'a wild battle cry') for w, v in D.items() for i, x in enumerate(v[1:], 1)})
