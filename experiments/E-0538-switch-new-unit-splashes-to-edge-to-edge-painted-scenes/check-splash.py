#!/usr/bin/env python3
"""Provider-free tests of native splash intake, cutting and verified delivery."""

from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[2]
LIVE = REPO / 'v5/server/unitart'
OFFLINE = REPO / 'v6/tools/merc-looks'
DRAW = next((REPO / 'experiments').glob('E-0450-*/draw-pair.sh'))
PILOT = next((REPO / 'experiments').glob('E-0508-*')) / 'raw/fresh-thrall-pilot-v1'
REAL = PILOT / 'work/thrall/westerner-man/thrall-doctor-4'
V2_LORE = PILOT.with_name('fresh-thrall-production-v2') / 'work/thrall/easterner-man/thrall-lore-3'
V3_MAGIC = PILOT.with_name('fresh-thrall-production-v3') / 'work/thrall/easterner-woman/thrall-magic-3'
POLICY = 'opaque-panel-v1'
FIELD = '_offlineSplashDelivery'
sys.path.insert(0, str(OFFLINE))
import install

panel = install.splash_panel


def synthetic():
    image = np.zeros((448, 440, 4), dtype=np.uint8)
    y, x = np.indices((448, 324))
    scene = image[:, :324]
    scene[..., 0] = 110 + x % 105
    scene[..., 1] = 25 + (y + x) % 66
    scene[..., 2] = 4 + (y * 2 + x) % 91
    scene[..., 3] = 255
    image[28:160, 203:251] = [19, 185, 210, 255]  # painted cyan belongs in the left crop
    image[:, 324] = [103, 150, 190, 255]  # long anti-aliased stripe edge
    image[:, 325:329] = [10, 245, 253, 255]
    image[:, 329] = [32, 158, 172, 110]
    for i in range(4):
        y = 14 + 109 * i
        image[y:y + 77, 351:414] = [183, 85 + 10 * i, 61, 255]
        image[y + 2:y + 8, 363:370] = [177, 92, 71, 220]
    return image


class Splash(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.work = Path(scratch.name)
        self.png = self.work / 'splash.png'
        self.out = self.work / 'u-splash.webp'
        self.rgba = synthetic()
        self.write_png()

    def write_png(self):
        Image.fromarray(self.rgba, 'RGBA').save(self.png)

    def spec(self, mode=POLICY, *, live=False):
        spec = {FIELD: mode} if mode else {}
        target = self.work / ('look.json' if live else 'spec.json')
        target.write_text(json.dumps({'look': {'spec': spec}} if live else spec))

    def cut(self, *, script=LIVE / 'cut.py', part='splash'):
        return subprocess.run([sys.executable, '-B', str(script), str(self.work), '174',
                               '--part', part, '--no-ai'], capture_output=True, text=True, timeout=90)

    def intake(self):
        marker = self.work / 'unexpected-provider'
        forbidden = self.work / 'forbidden'
        forbidden.write_text('#!/bin/sh\ntouch "$MY_TEST_PROVIDER_MARKER"\nexit 1\n')
        forbidden.chmod(0o700)
        cmd = ['bash', '-c', DRAW.read_text(), str(DRAW), str(self.work), 'splash']
        env = {**os.environ, 'CODEX_BIN': str(forbidden), 'MY_TEST_PROVIDER_MARKER': str(marker)}
        result = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=20)
        self.assertFalse(marker.exists())
        return result

    def make_exports(self):
        for role in install.SPRITES:
            size = (1280 if role == 'attack' else 640, 512)
            image = Image.new('RGBA', size)
            image.paste((89, 32, 14, 255), (120, 50, 226, 380))
            image.save(self.work / f'u-{role}.webp', 'WEBP', lossless=True, exact=True)

    def test_live_splash_is_exact_opaque_native_panel_and_faces_are_cutouts(self):
        self.spec(live=True)
        source_sha = sha256(self.png.read_bytes()).hexdigest()
        result = self.cut()
        self.assertEqual(result.returncode, 0, result.stderr)
        with Image.open(self.out) as image:
            self.assertEqual(image.size, (324, 448))
            self.assertTrue(np.array_equal(np.asarray(image.convert('RGBA')), self.rgba[:, :324]))
        for role in install.PORTRAITS[1:]:
            with Image.open(self.work / f'u-{role}.webp') as face:
                self.assertEqual(face.getchannel('A').getextrema(), (0, 255))
        report = json.loads((self.work / 'report.json').read_text())
        self.assertTrue(report['checks']['ok'])
        self.assertEqual(report['splash_delivery']['crop'], [0, 0, 324, 448])
        self.assertEqual(report['splash_delivery']['separator_px'], [324, 329])
        self.assertEqual(report['splash_delivery']['native_sha256'], source_sha)
        self.assertNotIn('opacity_normalization', report['splash_delivery'])
        self.assertEqual(report['splash_delivery']['delivery_sha256'], sha256(self.out.read_bytes()).hexdigest())
        self.assertEqual(sha256(self.png.read_bytes()).hexdigest(), source_sha)

    def test_strict_mode_rejects_one_hole_in_the_native_panel(self):
        self.spec()
        self.rgba[0, 19, 3] = 234
        self.write_png()
        result = self.cut()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('entire native left splash panel', result.stderr)
        self.assertFalse(self.out.exists())

    def test_near_opaque_scene_preserves_rgb_and_near_opaque_faces_keep_alpha(self):
        self.spec()
        self.rgba[:, :324, 3] = 252
        self.rgba[34, 110, 3] = 236
        faces = self.rgba[:, 330:, 3]
        faces[faces == 0] = 13
        faces[faces == 255] = 250
        self.write_png()
        result = self.cut()
        self.assertEqual(result.returncode, 0, result.stderr)
        with Image.open(self.out) as image:
            data = np.asarray(image.convert('RGBA'))
        self.assertTrue(np.array_equal(data[..., :3], self.rgba[:, :324, :3]))
        self.assertTrue(np.all(data[..., 3] == 255))
        report = json.loads((self.work / 'report.json').read_text())
        self.assertEqual(report['splash_delivery']['opacity_normalization'],
                         {'policy': 'covered-panel-alpha-v1', 'native_alpha_range': [236, 252],
                          'pixels_changed': 324 * 448})
        for name in install.PORTRAITS[1:]:
            with Image.open(self.work / f'u-{name}.webp') as face:
                self.assertEqual(face.getchannel('A').getextrema(), (0, 255))

    def test_coherent_fade_is_rejected_even_above_per_pixel_floor(self):
        self.rgba[:, :324, 3] = 252
        self.rgba[0, :324, 3] = 236
        with self.assertRaisesRegex(ValueError, 'without a fade or hole'):
            panel.layout(self.rgba)

    def test_minor_panel_alpha_drift_does_not_reject_a_painting(self):
        self.rgba[:, :324, 3] = 252
        self.rgba[0, :27, 3] = 244
        self.assertEqual(panel.layout(self.rgba)['crop'], [0, 0, 324, 448])

    def fringe(self, column=330, width=2, color=(24, 156, 149, 60)):
        # Weak, divider-colored pixels span the three otherwise transparent gaps.
        for i in range(3):
            bottom = 14 + i * 109 + 77
            self.rgba[bottom:bottom + 32, column:column + width] = color

    def test_native_divider_fringe_does_not_hide_a_clipped_portrait(self):
        self.spec()
        self.fringe()
        self.rgba[26:49, 330:332] = [17, 187, 197, 251]  # real, solid contact must stay in the figure
        self.write_png()
        source = panel.sha(self.png)
        result = self.cut()
        self.assertEqual(result.returncode, 0, result.stderr)
        report = json.loads((self.work / 'report.json').read_text())
        geometry = report['splash_delivery']
        self.assertEqual(geometry['separator_px'], [324, 329])
        self.assertEqual(geometry['portrait_divider_fringe'],
            {'policy': 'registered-cyan-fringe-v1', 'columns_px': [330, 331], 'pixels_cleared': 192})
        self.assertEqual(geometry['faces_bands'], [[14, 90], [123, 199], [232, 308], [341, 417]])
        face = report['checks']['splash']['faces']['face']
        self.assertFalse(face['pass'])
        self.assertEqual(face['edges_px']['separator'], 46)
        self.assertEqual(report['checks']['flags'], ['Some faces touch an edge: neutral'])
        self.assertEqual(panel.sha(self.png), source)

    def test_we_do_not_clear_non_guide_pixels_or_pixels_beyond_the_rail(self):
        for column, color in ((330, (174, 40, 17, 60)), (332, (24, 156, 149, 60))):
            with self.subTest(column=column):
                self.rgba = synthetic()
                self.fringe(column, 1, color)
                with self.assertRaisesRegex(ValueError, 'four distinct portraits'):
                    panel.layout(self.rgba)

    def test_saved_v3_portraits_preserve_exact_crop_despite_both_false_rejects(self):
        source = V3_MAGIC / 'splash.candidate.png'
        if not source.is_file():
            self.skipTest('Saved V3 Magic candidate unavailable')
        receipt = json.loads((V3_MAGIC / 'splash-outcome.json').read_text())
        expected = receipt['sha256'][source.name]
        self.assertEqual(panel.sha(source), expected)
        shutil.copyfile(source, self.png)
        shutil.copyfile(V3_MAGIC / 'spec.json', self.work / 'spec.json')
        result = self.cut()
        self.assertEqual(result.returncode, 0, result.stderr)
        proof = panel.proof(self.png, self.out)
        report = json.loads((self.work / 'report.json').read_text())
        self.assertEqual(proof, report['splash_delivery'])
        self.assertEqual(proof['native_sha256'], expected)
        self.assertEqual(proof['crop'], [0, 0, 820, 1312])
        self.assertEqual(proof['portrait_divider_fringe']['columns_px'], [828, 829])
        self.assertEqual(proof['opacity_normalization']['native_alpha_range'], [244, 254])
        self.assertEqual(panel.sha(source), expected)

    def test_opaque_live_alternate_retains_its_magenta_face_path(self):
        self.spec(None, live=True)
        right = self.rgba[:, 330:]
        right[right[..., 3] == 0, :3] = [255, 0, 255]
        self.rgba[..., 3] = 255
        self.write_png()
        result = self.cut()
        self.assertEqual(result.returncode, 0, result.stderr)
        report = json.loads((self.work / 'report.json').read_text())
        self.assertTrue(report['checks']['splash']['splash']['full'])
        self.assertIn('key', report['checks']['splash'])
        self.assertNotIn('splash_delivery', report)

    def test_saved_v2_lore_candidate_uses_exact_admitted_rgb(self):
        source = V2_LORE / 'splash.candidate.png'
        if not source.is_file():
            self.skipTest('Saved V2 Lore candidate unavailable')
        outcome = json.loads((V2_LORE / 'splash-outcome.json').read_text())
        native_sha = outcome['sha256'][source.name]
        self.assertEqual(panel.sha(source), native_sha)
        self.png.unlink()
        shutil.copyfile(source, self.work / source.name)
        for name in ('spec.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png'):
            shutil.copyfile(V2_LORE / name, self.work / name)
        intake = self.intake()
        self.assertEqual(intake.returncode, 0, intake.stderr)
        self.assertEqual(panel.sha(self.png), native_sha)
        result = self.cut()
        self.assertEqual(result.returncode, 0, result.stderr)
        report = json.loads((self.work / 'report.json').read_text())
        proof = report['splash_delivery']
        self.assertEqual(proof['native_sha256'], native_sha)
        self.assertEqual(proof['opacity_normalization']['native_alpha_range'], [236, 253])
        self.assertEqual(proof['opacity_normalization']['pixels_changed'], 1061670)
        with Image.open(self.out) as image:
            output = np.asarray(image.convert('RGBA'))
        self.assertEqual(tuple(output.shape), (1290, 823, 4))
        self.assertTrue(np.array_equal(output[..., :3], panel.raster(source)[:, :823, :3]))
        self.assertTrue(np.all(output[..., 3] == 255))
        for name in install.PORTRAITS[1:]:
            with Image.open(self.work / f'u-{name}.webp') as face:
                self.assertEqual(face.getchannel('A').getextrema(), (0, 255))
        self.assertEqual(panel.sha(source), native_sha)

    def test_an_empty_opaque_fill_is_not_a_painting(self):
        self.rgba[:, :324] = [94, 84, 64, 255]
        with self.assertRaisesRegex(ValueError, 'only a solid colour'):
            panel.layout(self.rgba)

    def test_opaque_faces_and_missing_divider_both_fail(self):
        self.rgba[:, 330:, 3] = 255
        with self.assertRaisesRegex(ValueError, 'faces column.*transparency'):
            panel.layout(self.rgba)
        self.rgba = synthetic()
        self.rgba[:, 320:330] = 0
        with self.assertRaisesRegex(ValueError, 'narrow cyan splash divider'):
            panel.layout(self.rgba)

    def test_subopaque_background_between_faces_fails(self):
        self.rgba[91:123, 330:, 3] = 30
        with self.assertRaisesRegex(ValueError, 'four distinct portraits'):
            panel.layout(self.rgba)

    def test_offline_verification_rejects_repainted_opaque_output_and_changed_proof(self):
        self.spec()
        result = self.cut()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.make_exports()
        self.assertEqual(len(install.validate_images(self.work / 'u')[0]), 19)
        original = self.out.read_bytes()
        with Image.open(self.out) as splash:
            repaint = splash.convert('RGB')
        repaint.putpixel((10, 10), (0, 0, 0))
        repaint.save(self.out, 'WEBP', lossless=True)
        with self.assertRaisesRegex(install.CutoutAlphaError, 'differs from the exact opaque native panel'):
            install.validate_images(self.work / 'u')
        self.out.write_bytes(original)
        self.rgba[100, 433, :3] = [2, 8, 37]  # altered native bytes outside the delivered crop
        self.write_png()
        with self.assertRaisesRegex(install.CutoutAlphaError, 'proof changed'):
            install.validate_images(self.work / 'u')

    def test_offline_native_cutter_preserves_painted_panel(self):
        if not (REAL / 'sheet.png').is_file():
            self.skipTest('Archived native sheet unavailable')
        spec = json.loads((REAL / 'spec.json').read_text())
        (self.work / 'spec.json').write_text(json.dumps({**spec, FIELD: POLICY}))
        shutil.copyfile(REAL / 'sheet.png', self.work / 'sheet.png')
        args = [sys.executable, '-B', str(OFFLINE / 'cut.py'), str(self.work), '--sprite-review']
        outcome = subprocess.run(args, check=False, capture_output=True, text=True, timeout=90)
        self.assertTrue(self.out.is_file(), outcome.stderr)
        self.assertEqual(len(install.validate_images(self.work / 'u')[0]), 19)
        report = json.loads((self.work / 'report.json').read_text())
        self.assertEqual(report['splash_delivery'], panel.proof(self.png, self.out))

    def test_frozen_legacy_thin_alpha_cutout_replay_stays_byte_identical(self):
        frozen = PILOT / 'runtime/v5/server/unitart/cut.py'
        if not frozen.is_file():
            self.skipTest('Frozen pre-change cutter unavailable')
        self.spec(None)
        self.rgba[:, :324] = 0
        self.rgba[39:421, 58:270] = [131, 47, 12, 255]
        self.write_png()
        n = ('u-splash.webp', *[f'u-{role}.webp' for role in install.PORTRAITS[1:]], 'report.json')
        old = self.cut(script=frozen)
        self.assertEqual(old.returncode, 0, old.stderr)
        expected = {name: (self.work / name).read_bytes() for name in n}
        new = self.cut()
        self.assertEqual(new.returncode, 0, new.stderr)
        self.assertEqual(expected, {name: (self.work / name).read_bytes() for name in n})

    def test_draw_intake_validates_native_profile_without_a_provider(self):
        self.spec()
        for file in ('splash-prompt.txt', 'sheet-prompt.txt', 'template.png'):
            (self.work / file).write_bytes(b'prepared')
        good = self.intake()
        self.assertEqual(good.returncode, 0, good.stderr)
        self.rgba[0, 1, 3] = 0
        self.write_png()
        bad = self.intake()
        self.assertEqual(bad.returncode, 65, bad.stderr)
        self.assertIn('entire native left splash panel', bad.stderr)

    def test_painted_shared_reference_has_no_synthetic_alpha_margins(self):
        self.spec(live=True)
        self.assertEqual(self.cut().returncode, 0)
        (self.work / 'u.spec.json').write_text(json.dumps({FIELD: POLICY}))
        reference = self.work / 'reference.png'
        cmd = [sys.executable, '-B', str(LIVE / 'setref.py'), str(self.work / 'u'), str(reference)]
        subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=30)
        self.assertEqual(panel.validate_native(reference)['crop'], [0, 0, 766, 1024])


if __name__ == '__main__':
    unittest.main()
