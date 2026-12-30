"""The parked cars and lanes in public/traffic/streets.json."""
import json
import math
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))


class Traffic(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.streets = json.loads((ROOT / "public/traffic/streets.json").read_text()); cls.ways = cls.streets["ways"]

    @unittest.skipUnless((ROOT / "data/raw/osm/new-haven.osm").exists(), "fetch the map files first")
    def test_reserved_spaces_and_loading_zones_stay_empty(self):
        from coverage import CHAPEL, crossing_point
        from fixtures import records
        from layers import load_osm
        from markings import ALONE, BLOCK, KERBS
        from street import Frame, streets
        osm = load_osm(); fr = Frame([crossing_point(osm, "Chapel Street", s) for s in CHAPEL]); rules = {a["objectid"]: a for a, _ in next(iter(records(fr)))}
        import numpy as np
        lines = streets(osm); way = {k: (w, side, box) for k, w, side, box in KERBS + ALONE}; kept = 0
        for s in json.loads((ROOT / "data/build/markings-city.json").read_text())["spaces"]:
            rule = rules.get(s["meter"], {})
            if not ((rule.get("meterspec") or "").startswith("HC") or rule.get("lz") == "Y"): continue
            spots = [lines[BLOCK.get(s["kerb"], "")].local([p[0], p[1]]) for p in self.streets["parked"]]
            w, side, (a0, a1, v0, v1) = way[s["kerb"]]; along = 0 if w[1] == "a" else 1; kept += 1
            across = (v0, v1) if along == 0 else (a0, a1)
            inside = [p for p in spots if s["from"] < p[along] < s["to"] and (across[0] - .5 < p[1 - along] < across[0] + 9 if side[0] == '+' else across[1] - 9 < p[1 - along] < across[1] + .5)]
            self.assertEqual(inside, [], s)
        self.assertGreater(kept, 8)

    def test_every_lane_leads_somewhere_and_joins_up(self):
        for w in self.ways:
            for n, weight in w["next"]:
                there = self.ways[n]; self.assertGreater(weight, 0); self.assertLess(math.dist(w["path"][-2:], there["path"][:2]), .05, w["name"])
        self.assertTrue(all(w["next"] or "out" in w["name"] or "far" in w["name"] for w in self.ways))
        self.assertEqual({w["name"] for w in self.ways if "speed" not in w and w["next"] and "stop" not in w}, {"college-5a", "college-5b", "congress-in-n", "congress-in-s", "front-w-1", "cedar-s", "gilbert", "howard-in-s", "howard-n", "howard-s"})      # no lights at Congress Avenue and College Street, or on Gilbert Street

    def test_no_sharp_bends_and_crossings_are_mutual(self):
        for i, w in enumerate(self.ways):
            p = [w["path"][k:k + 2] for k in range(0, len(w["path"]), 2)]
            for a, b, c in zip(p, p[1:], p[2:]):
                t = math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]); self.assertLess(abs(math.atan2(math.sin(t), math.cos(t))), .5, w["name"])
            for n in w.get("cross", []): self.assertIn(i, self.ways[n]["cross"])


if __name__ == "__main__":
    unittest.main()
