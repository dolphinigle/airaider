"""Shared quest recordings keep one master/credit and consistent provenance."""
import copy
import importlib.util
from pathlib import Path
import unittest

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


if __name__ == "__main__":
    unittest.main()
