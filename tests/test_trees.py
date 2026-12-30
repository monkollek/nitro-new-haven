"""The kinds of trees: all guesses, and following what is written about the place or seen in photographs."""
import csv
import json
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
load = lambda name: {k: list(csv.DictReader(open(ROOT / f"data/trees/{name}-{k}.csv"))) for k in ("osm", "state")}
map_trees = lambda k: json.loads((ROOT / f"data/build/street-{k}.json").read_text())["trees"]


class Trees(unittest.TestCase):
    rows, streets = load("green"), load("streets")
    all = [r for v in rows.values() for r in v]
    other = [r for v in streets.values() for r in v]

    def test_every_kind_is_marked_as_a_guess(self):
        self.assertGreater(len(self.all), 140)
        for rows in (self.all, self.other):
            self.assertEqual({r["status"] for r in rows}, {"guessed"})
            self.assertEqual(len({r["id"] for r in rows}), len(rows))

    def test_elms_are_the_most_numerous_and_fill_the_lower_green(self):
        kinds = Counter(r["kind"] for r in self.all)
        self.assertEqual(kinds.most_common(1)[0][0], "elm"); self.assertGreater(kinds["elm"], len(self.all) / 2)
        self.assertEqual({r["kind"] for r in self.all if r["half"] == "lower"}, {"elm"})
        self.assertLessEqual({"maple", "oak", "sycamore", "small"}, set(kinds))

    @unittest.skipUnless((ROOT / "data/build/trees-osm.json").exists(), "run pipeline/trees.py first")
    def test_every_tree_in_the_map_has_one_kind(self):
        for k in self.rows:
            kinds = json.loads((ROOT / f"data/build/trees-{k}.json").read_text()); places = {f"{t['x']},{t['z']}" for t in map_trees(k)}
            self.assertEqual(set(kinds), places); self.assertEqual(len(kinds), len(self.rows[k]) + len(self.streets[k])); self.assertNotIn(0, kinds.values())

    def test_old_campus_has_pin_oaks_and_no_other_kind(self):
        court = [r for r in self.other if r["place"] == "Old Campus"]
        self.assertEqual({r["kind"] for r in court}, {"pinoak"}); self.assertEqual(len(court), 30)      # 33 were planted in 1974

    def test_trees_in_photographs_have_the_kind_that_was_seen(self):
        seen = json.loads((ROOT / "data/overrides/trees.json").read_text())["seen"]
        want = Counter(o["tree"] for o in seen for _ in o["at"]); got = Counter(r["kind"] for r in self.other if "photograph" in r["because"])
        self.assertEqual(got, want); self.assertEqual(sum(r["kind"] == "evergreen" for r in self.other), want["evergreen"])

    def test_the_rest_fits_its_height(self):
        for r in self.other:
            if "height" in r["because"]:
                h = float(r["height_m"]); self.assertIn(r["kind"], ("small", "vase") if h < 9 else ("vase", "maple", "pinoak") if h < 14 else ("pinoak", "maple", "oak", "sycamore", "elm"))


if __name__ == "__main__":
    unittest.main()
