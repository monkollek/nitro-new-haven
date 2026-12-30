"""Checks on the shapes of the real street, before they become tiles. Needs data/build (run pipeline/street.py)."""
import json
import sys
import unittest
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pipeline"))
from street import polys  # noqa: E402

BUILD = Path(__file__).resolve().parents[1] / "data" / "build"
READY = (BUILD / "street-state.json").exists() and (BUILD / "street-osm.json").exists()


def shape(g):
    return Polygon(g["rings"][0], g["rings"][1:]).buffer(0)


@unittest.skipUnless(READY, "run pipeline/street.py first")
class Street(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.s = json.loads((BUILD / "street-state.json").read_text())
        cls.o = json.loads((BUILD / "street-osm.json").read_text())
        cls.road = unary_union([shape(g) for g in cls.s["ground"] if g["kind"] == "asphalt"])

    def height(self, x, z):
        """The drawn ground: 4 m cells, each split from its first corner to its last."""
        x0, z0, cell, cols, rows = self.s["grid"]
        t = np.array(self.s["terrain"]).reshape(rows, cols) / 1000
        c, r = (np.asarray(x) - x0) / cell, (np.asarray(z) - z0) / cell
        i, j = np.clip(c.astype(int), 0, cols - 2), np.clip(r.astype(int), 0, rows - 2)
        f, g = c - i, r - j
        a, b, d, e = t[j, i], t[j, i + 1], t[j + 1, i], t[j + 1, i + 1]
        return np.where(f >= g, a + (b - a) * f + (e - b) * g, a + (e - d) * f + (d - a) * g)

    def test_no_building_stands_on_a_road(self):
        parts = [(b["id"], shape(p)) for b in self.s["buildings"] for p in b["parts"] if not p.get("below")]
        self.assertGreater(len(parts), 400)
        self.assertGreater(self.road.area, 10000)
        self.assertEqual([i for i, p in parts if p.intersection(self.road).area > 0.1], [])

    def test_no_building_floats_except_the_overhang(self):
        hanging = []
        for b in self.s["buildings"]:
            for p in b["parts"]:
                edge = shapely.get_coordinates(shapely.segmentize(shape(p).exterior, 0.5))
                if p["y0"] > self.height(edge[:, 0], edge[:, 1]).min():
                    hanging.append((b["id"], bool(p.get("below"))))
        self.assertEqual(len(hanging), 19)         # over Chapel Street's sidewalk and the boulevard, and 17 pieces of the bridges, walkways and garage round the medical school
        self.assertTrue(all(below for _, below in hanging))

    def test_ground_has_no_holes_beside_the_street(self):
        ground = unary_union([shape(g).buffer(0.01) for s in (self.s, self.o) for g in s["ground"] if g["kind"] != "paint"])
        solid = unary_union([shape(p) for b in self.s["buildings"] for p in b["parts"]] + [Polygon(c["body"]) for c in self.s["churches"]] + [Polygon(m["outline"]) for m in self.s["landmarks"] if m["outline"]])
        college = np.array([-223.489, 79.538])  # the junction, then 278 m along the street to Church Street
        street = shapely.LineString([college, college + 278.1 * np.array(self.s["axis"])]).buffer(80)
        u = np.array(self.s["axis"]); n = np.array([-u[1], u[0]])
        loop = Polygon([college, college + 278 * u, college + 278 * u - 278 * n, college - 278 * n]).buffer(44)  # the Green and its four streets
        at = lambda a, v: college + a * u + v * n
        south = shapely.LineString([at(-3, 0), at(-3, 655)]).buffer(40)                        # College Street down to Congress Avenue
        street = street.union(loop).union(south)
        self.assertLess(street.difference(ground).difference(solid).area, 0.5)

    def test_nested_shapes_are_not_lost(self):
        """Where outlines only touch, polygons come back nested in a mixed collection. They once fell out of the ground."""
        a, b = shapely.box(0, 0, 2, 2), shapely.box(5, 0, 6, 1)
        mixed = shapely.GeometryCollection([shapely.MultiPolygon([a, b]), shapely.LineString([(8, 0), (9, 0)])])
        self.assertAlmostEqual(sum(p.area for p in polys(mixed)), 5)

    def test_guesses_are_marked(self):
        for r in self.o["ramps"]:
            self.assertEqual(r.get("status", "guessed"), "guessed")
        self.assertEqual(sum(i.startswith("ramp-") for r in self.o["ramps"] for i in r["ids"]), 176)
        for s in self.o["stairs"]:
            self.assertEqual(s["status"], "mapped")


if __name__ == "__main__":
    unittest.main()
