"""Checks on the road markings. Needs data/build (run pipeline/markings.py)."""
import json
import sys
import unittest
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

BUILD = Path(__file__).resolve().parents[1] / "data" / "build"
sys.path.insert(0, str(BUILD.parents[1] / "pipeline"))
READY = all((BUILD / f"{n}.json").exists() for n in ("street-state", "street-osm", "fixtures-city", "markings-state", "markings-city", "markings-osm"))


@unittest.skipUnless(READY, "run pipeline/markings.py first")
class Markings(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        load = lambda n: json.loads((BUILD / f"{n}.json").read_text())
        cls.m = {n: load(f"markings-{n}") for n in ("state", "city", "osm")}; cls.city = load("fixtures-city"); cls.ground = load("street-osm")["ground"]; cls.ride = Polygon(load("street-state")["ride"], load("street-state")["ride_holes"])
        cls.road = unary_union([Polygon(g["rings"][0], g["rings"][1:]) for g in load("street-state")["ground"] if g["kind"] == "asphalt"])
        cls.shapes = [(p, Polygon(p["rings"][0], p["rings"][1:])) for m in cls.m.values() for p in m["paint"]]

    def test_all_paint_is_on_the_road_and_off_the_crossings(self):
        road = self.road.buffer(.02); stripes = unary_union([Polygon(g["rings"][0]) for g in self.ground if g["kind"] == "paint"])
        for p, g in self.shapes:
            self.assertTrue(road.contains(g), p["what"])
            self.assertLess(stripes.intersection(g).area, .01, p["what"])

    def test_yellow_only_on_the_two_way_streets_and_at_the_left_edge_of_the_boulevard(self):
        self.assertEqual({p["what"] for p, _ in self.shapes if p["kind"] == "yellow"}, {"chapel-west-centre", "chapel-east-centre", "college-centre", "chapel-york-centre-1", "chapel-york-centre-2", "york-crown-yellow", "congress-centre", "congress-centre-2", "mlk-edge",
            *(f"congress-centre-{n}" for n in range(3, 10)), "howard-centre-0", "howard-centre-1", *(f"howard-centre-2-{n}" for n in (1, 2, 3)), "howard-north-centre", "howard-north-centre-2", *(f"york-centre-{n}" for n in (1, 2, 3, 4)), "york-south-centre-1", "york-south-centre-2", *(f"cedar-bike-{n}" for n in ("1-1", "1-2", "2", "3-1", "3-2", "4", "5"))})     # on Cedar Street, yellow parts the bike lane that runs against the traffic

    def test_spaces_do_not_overlap_and_have_a_believable_length(self):
        rows = {}
        for m in self.m.values():
            for s in m["spaces"]: rows.setdefault(s["kerb"], []).append((s["from"], s["to"]))
        for kerb, r in rows.items():
            r.sort()
            for lo, hi in r: self.assertTrue(4.8 < hi - lo < 9.6, (kerb, lo, hi))
            for a, b in zip(r, r[1:]): self.assertLess(a[1] - b[0], .12, (kerb, a, b))

    def test_one_space_for_a_meter_at_most_and_the_meter_stands_at_it(self):
        ids = [s["meter"] for s in self.m["city"]["spaces"]]; self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(s["status"] == "guessed" for s in self.m["city"]["spaces"])); self.assertTrue(all(s["status"] == "mapped" for s in self.m["osm"]["spaces"]))
        posts = {int(s["id"].split("-")[1]): Point(s["x"], s["z"]) for s in self.city["solid"] if s["kind"] == "meter"}
        marks = unary_union([g for p, g in self.shapes if p["what"] == "space"]); near = [marks.distance(posts[i]) < 1.5 for i in ids if i in posts]
        self.assertGreater(sum(near) / len(near), .85)

    def test_every_reserved_space_is_blue_with_a_white_wheelchair_and_nothing_else_is(self):
        rows = [x["attributes"] for f in (BUILD.parent / "raw/city").glob("meters*.json") if "source" not in f.name for x in json.loads(f.read_text())["features"]]
        reserved = {a["objectid"] for a in rows if (a["meterspec"] or "").startswith("HC")}
        blue = [g for p, g in self.shapes if p["kind"] == "blue"]; chairs = unary_union([g for p, g in self.shapes if p["what"] == "wheelchair"])
        self.assertEqual(len(blue), 18); self.assertEqual(len(blue), sum(s["meter"] in reserved for s in self.m["city"]["spaces"]))
        for g in blue: self.assertTrue(.5 < g.intersection(chairs).area < 1.2, g.centroid)
        self.assertLess(chairs.difference(unary_union(blue)).area, .01)
        posts = [p for s in self.city["solid"] if s["kind"] == "meter" and ", HC/" in s["note"] and self.ride.contains(p := Point(s["x"], s["z"]))]; self.assertEqual(len(posts), 15)      # where the chair can go
        for p in posts: self.assertLess(min(g.distance(p) for g in blue), 1.6, p)


if __name__ == "__main__":
    unittest.main()
