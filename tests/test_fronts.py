"""Checks on how a building gets its general style, and which walls get windows."""
import json
import sys
import unittest
from pathlib import Path

from shapely.geometry import box

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))
from fronts import CHANCES, COLOURS, FIELDS, MATERIALS, STYLES, faces, guess_wall, style  # noqa: E402


class Fronts(unittest.TestCase):
    def test_style_follows_age_use_and_height(self):
        for year, use, high, want in ((1900, "STORE/SHOP  MDL-94", 11, "old shops"), (1912, "MIXED USE  MDL-94", 50, "old tall"), (1966, "STORE/SHOP  MDL-94", 5, "modern"),
                                      (1990, "OFFICE BLD  MDL-94", 90, "tower"), (1900, "CHURCH  MDL-94", 10, "plain"), (1930, "PVT UNIV  MDL-94", 18, "college"),
                                      (1908, "CITY LIBR", 15, "public"), (None, "STORE/SHOP", 15, "old shops"), (None, None, 8, "house"), (None, None, 40, "old tall"),
                                      (1767, "PVT UNIV  MDL-94", 8, "house"), (1960, "PARK GAR  MDL-96", 12, "plain")):
            self.assertEqual(style(year, use, high)[0], want, (year, use, high))

    def test_walls_know_the_street_from_a_neighbour(self):
        square = [[0, 0], [10, 0], [10, 10], [0, 10]]
        walls = faces({"id": "test", "parts": [{"rings": [square]}]}, box(10, 0, 20, 10), box(-5, -5, 15, 0))
        kind = {tuple(sorted(map(tuple, w["points"]))): w["kind"] for w in walls}
        self.assertEqual(kind, {((0, 0), (10, 0)): "street", ((10, 0), (10, 10)): "blank", ((0, 10), (10, 10)): "open", ((0, 0), (0, 10)): "open"})

    def test_a_guessed_wall_is_likely_for_its_style_and_never_changes(self):
        self.assertEqual(set(CHANCES), set(STYLES) - {"plain"})
        for name, chances in CHANCES.items():
            self.assertEqual(sum(share for _, share in chances), 100)
            seen = {guess_wall(name, f"b-{i}")[0] for i in range(200)}
            self.assertEqual(seen, {m for m, _ in chances}); self.assertLessEqual(seen, set(MATERIALS))
        material, colour = guess_wall("old tall", "b-1"); self.assertIn(colour, COLOURS[material]); self.assertEqual([material, colour], guess_wall("old tall", "b-1"))

    def test_nothing_personal_was_asked_for(self):
        self.assertEqual(set(FIELDS.split(",")), {"AYB", "State_Use", "State_Use_Description"})
        f = ROOT / "data/raw/state/plots-0.json"
        if f.exists():
            self.assertEqual({k for p in json.loads(f.read_text())["features"] for k in p["attributes"]}, set(FIELDS.split(",")))


if __name__ == "__main__":
    unittest.main()
