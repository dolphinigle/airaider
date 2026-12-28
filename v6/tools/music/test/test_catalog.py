"""Shared quest recordings keep one master/credit and consistent provenance."""
import copy
import hashlib
import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("prepare", Path(__file__).resolve().parents[1] / "prepare.py")
prepare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prepare)


class SharedRecordings(unittest.TestCase):
    def setUp(self):
        self.library = prepare.load_catalog()
        self.pair = copy.deepcopy(self.library["quest"][0])
        self.pair["id"] = "second-site-score"
        self.library["quest"].append(self.pair)

    def test_shared_pair_uses_one_master_and_credit(self):
        tracks = list(prepare.all_tracks(self.library))
        self.assertEqual(sum(t["id"] == self.pair["battle"]["id"] for t in tracks), 1)
        credit = f"Music: {self.pair['battle']['title']} by {self.pair['battle']['artist']}"
        self.assertEqual(prepare.release_credits(self.library).count(credit + "\n"), 1)

    def test_shared_id_cannot_hide_different_source_or_entry(self):
        for field, value in (("source_sha256", "0" * 64), ("entry_seconds", 999)):
            with self.subTest(field=field):
                modified = copy.deepcopy(self.library)
                modified["quest"][-1]["battle"][field] = value
                with self.assertRaisesRegex(ValueError, "Conflicting recording metadata"):
                    list(prepare.all_tracks(modified))

    def test_same_work_under_another_id_is_still_rejected(self):
        self.pair["battle"]["id"] += "-copy"
        with self.assertRaisesRegex(ValueError, "Duplicate recording"):
            prepare.validate_catalog(self.library)

    def test_playlist_duplicates_are_rejected(self):
        self.library["hold"].append(copy.deepcopy(self.library["hold"][0]))
        with self.assertRaisesRegex(ValueError, "Duplicate recording within playlist"):
            prepare.validate_catalog(self.library)

    def test_exploration_and_battle_stay_distinct(self):
        self.library["quest"].pop()
        self.library["quest"][0]["battle"] = copy.deepcopy(self.library["quest"][0]["exploration"])
        with self.assertRaisesRegex(ValueError, "Exploration and battle must differ"):
            prepare.validate_catalog(self.library)

    def test_count_in_trim_is_finite_and_nonnegative(self):
        for value in (-1, float("nan"), float("inf")):
            with self.subTest(value=value):
                modified = copy.deepcopy(self.library)
                modified["hold"][0]["source_start_seconds"] = value
                with self.assertRaisesRegex(ValueError, "Invalid source trim"):
                    prepare.validate_catalog(modified)


class SeasonalCoverage(unittest.TestCase):
    def seasonal_subset(self, count):
        library = prepare.load_catalog()
        library["hold"] = [track for season in prepare.SEASONS
                           for track in [t for t in library["hold"] if t["seasons"] == [season]][:count]]
        return library

    def test_eighty_eight_recordings_per_season_are_accepted(self):
        library = self.seasonal_subset(88)
        self.assertEqual(len(library["hold"]), 352)
        prepare.validate_catalog(library)

    def test_nonempty_seasons_have_no_replacement_count_floor(self):
        library = self.seasonal_subset(1)
        self.assertEqual(len(library["hold"]), 4)
        prepare.validate_catalog(library)

    def test_an_empty_season_is_rejected(self):
        for season in prepare.SEASONS:
            with self.subTest(season=season):
                library = self.seasonal_subset(1)
                library["hold"] = [t for t in library["hold"] if t["seasons"] != [season]]
                with self.assertRaisesRegex(ValueError, "Seasonal coverage"):
                    prepare.validate_catalog(library)


class GameOnlyLicenses(unittest.TestCase):
    def setUp(self):
        self.library = prepare.load_catalog()

    def add_recording(self, artist="MusMus"):
        if artist == "MusMus":
            source, download = "https://musmus.main.jp/bgm_11.html", "https://musmus.main.jp/music/test.ogg"
            license_name, terms = "MusMus free BGM terms", "https://musmus.main.jp/info.html"
            publisher = {"label": "フリーBGM・音楽素材MusMus", "url": "https://musmus.main.jp/"}
        else:
            source, download = "https://youfulca.com/2022/08/13/village/", "https://youfulca.com/music/test.mp3"
            license_name, terms = "YouFulca free game-music terms", "https://youfulca.com/kiyaku_jp/"
            publisher = {"label": "音楽：ユーフルカ / YouFulca", "url": "https://youfulca.com/"}
        track = {"id": "test-game-only", "title": "Test game-only recording", "artist": artist,
                 "source": source, "download": download, "source_sha256": "f" * 64,
                 "license": license_name, "license_url": terms, "distribution": "game-only", "seasons": ["spring"]}
        self.library["hold"].append(track)
        self.library["credits"][artist] = publisher
        return track

    def test_custom_grants_validate_and_keep_their_actual_credit_links(self):
        for artist in ("MusMus", "YouFulca"):
            with self.subTest(artist=artist):
                self.library = prepare.load_catalog()
                track = self.add_recording(artist)
                prepare.validate_catalog(self.library)
                credits = prepare.release_credits(self.library)
                self.assertIn(f"Licensed under {track['license']} — {track['license_url']}", credits)
                self.assertNotIn("creativecommons.org/licenses/by/terms/", credits)

    def test_exact_terms_and_game_only_distribution_are_required(self):
        track = self.add_recording()
        for field, value in (("license_url", "https://example.com/terms"), ("distribution", "public")):
            with self.subTest(field=field):
                changed = copy.deepcopy(self.library)
                changed["hold"][-1][field] = value
                with self.assertRaisesRegex(ValueError, "Exact license_url and game-only"):
                    prepare.validate_catalog(changed)

    def test_custom_license_is_bound_to_the_original_publisher(self):
        self.add_recording()
        for field, value in (("source", "https://mirror.example/work"), ("download", "https://mirror.example/track.ogg")):
            with self.subTest(field=field):
                changed = copy.deepcopy(self.library)
                changed["hold"][-1][field] = value
                with self.assertRaisesRegex(ValueError, "publisher/source mismatch"):
                    prepare.validate_catalog(changed)
        self.library["credits"]["MusMus"]["url"] = "https://another-publisher.example/"
        with self.assertRaisesRegex(ValueError, "publisher/source mismatch"):
            prepare.validate_catalog(self.library)

    def test_custom_publisher_cannot_be_relabelled_as_cc(self):
        track = self.add_recording()
        track["license"] = "CC BY 4.0"
        track["license_url"] = prepare.CC_LICENSES[track["license"]]
        with self.assertRaisesRegex(ValueError, "publisher's game-only terms"):
            prepare.validate_catalog(self.library)

    def test_newer_peritune_works_need_their_own_terms_and_an_encrypted_game(self):
        url = "https://peritune.com/blog/{}/test/"
        track = {"id": "test-peritune", "title": "Test newer work", "artist": "PeriTune", "source": url.format("2026/08/10"),
                 "download": "https://peritune.com/music/test.zip", "source_sha256": "e" * 64, "license": "PeriTune terms of use",
                 "license_url": "https://peritune.com/about/", "distribution": "encrypted-game-only", "seasons": ["spring"]}
        self.library["hold"].append(track)
        prepare.validate_catalog(self.library)
        for change, error in (({"distribution": "game-only"}, "encrypted-game-only distribution required"),
                              ({"source": url.format("2026/02/10")}, "publisher/source mismatch"),
                              ({"license": "CC BY 4.0", "license_url": prepare.CC_LICENSES["CC BY 4.0"]}, "game-only terms")):
            with self.subTest(change=change):
                changed = copy.deepcopy(self.library)
                changed["hold"][-1].update(change)
                with self.assertRaisesRegex(ValueError, error):
                    prepare.validate_catalog(changed)

    def test_default_game_only_master_fails_before_any_source_download(self):
        track = self.add_recording()
        with patch.object(prepare, "get_source", side_effect=AssertionError("Unexpected source access")):
            with self.assertRaisesRegex(ValueError, "explicit private --output"):
                prepare.master(track, Path("unused-cache"))

    def test_explicit_private_output_is_allowed_but_code_checkout_is_not(self):
        track = self.add_recording()
        # The publishing workflow verifies this repository's private visibility.
        media = Path.home() / "airaider/assets/v6/apps/game/music/audio"
        self.assertEqual(prepare.master_directory(track, media), media)
        with tempfile.TemporaryDirectory() as directory:
            private = Path(directory) / "masters"
            self.assertEqual(prepare.master_directory(track, private), private)
            alias = Path(directory) / "code-alias"
            alias.symlink_to(prepare.ROOT, target_is_directory=True)
            for destination in (prepare.ROOT / "music", alias / "music"):
                with self.subTest(destination=destination):
                    with self.assertRaisesRegex(ValueError, "outside the code checkout"):
                        prepare.master_directory(track, destination)

    def test_existing_cc_output_and_credit_bytes_are_unchanged(self):
        track = self.library["hold"][0]
        self.assertEqual(prepare.master_directory(track), prepare.AUDIO)
        self.assertEqual(prepare.release_credits(self.library), (prepare.MUSIC / "CREDITS.txt").read_text())

    def test_explicit_cc_link_cannot_disagree_with_its_grant(self):
        for value in ("https://example.com/incorrect-license", None):
            with self.subTest(value=value):
                self.library["hold"][0]["license_url"] = value
                with self.assertRaisesRegex(ValueError, "CC license_url mismatch"):
                    prepare.validate_catalog(self.library)

    def test_source_cache_preserves_original_ogg_extensions(self):
        with tempfile.TemporaryDirectory() as directory:
            cache = Path(directory)
            content = b"source-cache-test"
            for suffix in (".ogg", ".oga"):
                track = {"id": "test-cache" + suffix.replace(".", "-"),
                         "download": "https://musmus.main.jp/music/test" + suffix,
                         "source_sha256": hashlib.sha256(content).hexdigest()}
                source = cache / (track["id"] + suffix)
                source.write_bytes(content)
                self.assertEqual(prepare.get_source(track, cache), source)


if __name__ == "__main__":
    unittest.main()
