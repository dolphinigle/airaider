"""The local removal and the WebP step, on made-up files with a stand-in Drive: python3 -m unittest tools/art-archive/test_cold.py"""
import json, os, subprocess, sys, tempfile, unittest
from argparse import Namespace
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import cold, drive  # noqa: E402


class Free(unittest.TestCase):
    def setUp(self):
        self.t = tempfile.TemporaryDirectory(); self.root = Path(self.t.name, 'data'); self.pics = self.root / 'experiments/E-0001-x/raw'; self.pics.mkdir(parents=True)
        cold.STATE = Path(self.t.name, 'state'); files = []
        for i in range(4):
            f = self.pics / f'{i}.png'; Image.effect_noise((64, 64), 60).convert('RGB').save(f); files.append([str(f.relative_to(self.root)), cold.digest(f), f.stat().st_size])
        (self.pics / 'note.txt').write_text('stays'); (self.pics / 'new.png').write_bytes(b'not in the set')
        cold.save(cold.STATE / 'sets/s.json', {'name': 's', 'on': 'drive', 'from': str(self.root), 'files': files})
        drive.listing = lambda name: {p: (sha, z) for p, sha, z in files if not p.endswith('2.png')}
        (self.pics / '1.png').write_bytes(b'changed')

    def tearDown(self): self.t.cleanup()
    def left(self): return sorted(p.name for p in self.pics.iterdir())
    def free(self, **k): cold.cmd_free(Namespace(**{'name': 's', 'under': None, 'if_webp': False, 'go': True, **k}))

    def test_counts_only_without_go(self):
        before = self.left(); self.free(go=False); self.assertEqual(self.left(), before)

    def test_removes_only_what_is_safely_stored(self):
        self.free(); self.assertEqual(self.left(), ['1.png', '2.png', 'new.png', 'note.txt'])
        self.assertIn('--only experiments/E-0001-x/', (self.root / 'experiments/E-0001-x/ARCHIVED.md').read_text())

    def test_if_webp_needs_the_webp_of_this_png(self):
        subprocess.run([sys.executable, HERE / 'to_webp.py', 'convert', self.pics], capture_output=True)
        (self.pics / '3.webp').write_bytes(b'other'); self.free(if_webp=True)
        self.assertNotIn('0.png', self.left()); self.assertIn('0.webp', self.left()); self.assertIn('3.png', self.left())

    def test_left_out_folder(self):
        for d in ('a', 'a/keep', 'a/keep/old'): (self.root / d).mkdir(); (self.root / d / 'x.png').write_bytes(b'x')
        l = Path(self.t.name, 'l'); l.write_text('a\n-a/keep\na/keep/old\n')
        self.assertEqual([str(p.relative_to(self.root)) for p in cold.media(self.root, l)], ['a/x.png', 'a/keep/old/x.png'])


class WebP(unittest.TestCase):
    def test_convert(self):
        with tempfile.TemporaryDirectory() as t:
            t = Path(t); im = Image.effect_noise((200, 100), 80).convert('RGBA'); im.putalpha(Image.linear_gradient('L').resize((200, 100))); im.save(t / 'a.png')
            s = Image.effect_noise((99, 99), 80).convert('RGB'); s.paste((255, 0, 255), (0, 0, 99, 20)); s.paste((255, 0, 255), (0, 80, 99, 99)); s.save(t / 'sheet.png')
            (t / 'b.webp').write_bytes(b'mine'); im.save(t / 'b.png')
            r = subprocess.run([sys.executable, HERE / 'to_webp.py', 'convert', t], capture_output=True, text=True); self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            self.assertEqual(sorted(p.name for p in t.iterdir()), ['a.png', 'a.webp', 'b.png', 'b.webp', 'sheet.png']); self.assertEqual((t / 'b.webp').read_bytes(), b'mine')
            im.rotate(180).save(t / 'a.png'); old = (t / 'a.webp').read_bytes(); self.assertFalse(cold.has_webp(t / 'a.png'))
            run = lambda *k: subprocess.run([sys.executable, HERE / 'to_webp.py', 'convert', t, *k], capture_output=True, text=True).stdout
            self.assertIn('OLD WebP', run()); self.assertEqual((t / 'a.webp').read_bytes(), old)
            run('--again'); self.assertNotEqual((t / 'a.webp').read_bytes(), old); self.assertTrue(cold.has_webp(t / 'a.png')); im = im.rotate(180)
            back = Image.open(t / 'a.webp'); self.assertEqual(back.size, (200, 100)); self.assertEqual(back.getchannel('A').tobytes(), im.getchannel('A').tobytes())


if __name__ == '__main__': unittest.main()
