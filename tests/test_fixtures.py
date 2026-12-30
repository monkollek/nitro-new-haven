"""Checks on where the street fixtures stand. Needs data/build (run pipeline/fixtures.py)."""
import collections
import json
import unittest
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

BUILD = Path(__file__).resolve().parents[1] / "data" / "build"
READY = all((BUILD / f"{n}.json").exists() for n in ("street-state", "street-osm", "fixtures-city", "fixtures-osm"))


@unittest.skipUnless(READY, "run pipeline/fixtures.py first")
class Fixtures(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.s, cls.o, cls.city, cls.osm = (json.loads((BUILD / f"{n}.json").read_text()) for n in ("street-state", "street-osm", "fixtures-city", "fixtures-osm"))
        cls.road = unary_union([Polygon(g["rings"][0], g["rings"][1:]) for g in cls.s["ground"] if g["kind"] == "asphalt"])
        cls.solid = cls.city["solid"] + cls.osm["solid"]; cls.poles = cls.city["poles"] + cls.osm["poles"]

    def test_all_stand_beside_the_road(self):
        for f in self.solid + self.poles:
            d = self.road.distance(Point(f["x"], f["z"]))
            self.assertTrue(.4 < d < 1.7, (f, d))

    def test_none_on_a_ramp_and_always_room_behind(self):
        ramps = unary_union([Polygon(g["rings"][0]) for g in self.o["ground"] if g["kind"] == "ramp"])
        walls = unary_union([LineString([w[:2], w[2:4]]) for w in self.s["walls"] + self.o["walls"] if w[5] != "edge"])   # the edge of the ride is not a real wall
        for f in self.solid + self.poles:
            p = Point(f["x"], f["z"])
            self.assertGreater(ramps.distance(p), .3, f)
            self.assertGreater(walls.distance(p) - f.get("r", 0), .8, f)          # the chair is 0.65 m wide

    def test_sources_stay_apart(self):
        self.assertEqual({f["source"] for f in self.city["solid"] + self.city["poles"]}, {"City of New Haven"})
        self.assertEqual({f["source"] for f in self.osm["solid"] + self.osm["poles"]}, {"OpenStreetMap"})
        self.assertEqual({f["status"] for f in self.solid}, {"mapped"})
        self.assertEqual({f["status"] for f in self.poles}, {"guessed"})

    def test_one_way_arrows(self):
        """Elm, George and South Frontage run towards Church Street, Cedar from Congress to York and from Congress the other way, Crown and the boulevard the other way, Church and York run north, Temple, College and Gilbert run south."""
        u = np.array(self.s["axis"]); n = np.array([-u[1], u[0]]); cedar = -.784 * u - .62 * n; ways = collections.Counter()
        for s in self.osm["signs"]:
            if not s["face"].startswith("one way"): continue
            faces = np.array([np.sin(s["turn"]), -np.cos(s["turn"])]); arrow = np.array([faces[1], -faces[0]])      # to the right of someone reading it
            if s["face"].endswith("left"): arrow = -arrow
            ways["east" if arrow @ u > .9 else "west" if arrow @ u < -.9 else "south" if arrow @ n > .9 else "north" if arrow @ n < -.9 else "cedar" if abs(arrow @ cedar) > .99 else "wrong"] += 1
        self.assertEqual(dict(ways), {"east": 36, "west": 20, "south": 32, "north": 28, "cedar": 12})


if __name__ == "__main__":
    unittest.main()
