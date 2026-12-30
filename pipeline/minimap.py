"""The small round map in the corner: street lines, names and crossings, all from OpenStreetMap."""
import json
from collections import defaultdict

import numpy as np
from shapely.geometry import LineString, Polygon
from shapely.ops import linemerge, unary_union

from common import BUILD, log
from layers import load_osm
from coverage import CHAPEL, crossing_point
from street import CAMPUS, Frame

BEYOND = 260  # metres of map past the part you can ride
STREETS = {"trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "living_street"}
WALKS = {"footway", "path", "pedestrian"}


def lines(g):
    return [q for q in getattr(g, "geoms", [g]) if q.geom_type == "LineString" and q.length > 1]


def flat(g):
    return [round(float(v), 1) for p in g.simplify(.3).coords for v in p[:2]]


def old_campus(osm):
    """The courtyard you can ride into: its outline, and the rough middle of its paths."""
    fr = Frame([crossing_point(osm, "Chapel Street", s) for s in CHAPEL]); return Polygon(fr.world(*np.array(CAMPUS, float).T)).union(fr.rect(-45, -259.6, -14, -22)).difference(fr.rect(-400, -22, 400, 200)).buffer(0)


def main():
    osm = load_osm()
    ride = Polygon(json.load(open(BUILD / "street-state.json"))["ride"])
    near = ride.buffer(BEYOND)
    green = unary_union([p for _, t, p in osm.areas(lambda t: t.get("name") == "New Haven Green")])
    campus = old_campus(osm)
    names, walks, at = defaultdict(list), [], defaultdict(set)
    for i, t in osm.way_tags.items():
        kind = t.get("highway")
        if kind not in STREETS | WALKS:
            continue
        g = osm.line(i)
        if g is None or not g.intersects(near):
            continue
        if kind in STREETS and t.get("name"):
            names[t["name"]].append(LineString(g))
            for n in osm.ways[i]:
                at[n].add(t["name"])
        elif kind in WALKS and (g.intersects(green) or g.intersects(campus)):
            walks += lines(g.intersection(green)) + lines(g.intersection(campus))
    streets = []
    for name, parts in sorted(names.items()):
        whole = unary_union(parts).intersection(near)
        whole = linemerge(whole) if whole.geom_type == "MultiLineString" else whole
        # Streets you can ride are drawn brighter than the ones past the edge of the game
        for inside, g in ((1, whole.intersection(ride)), (0, whole.difference(ride))):
            for q in lines(linemerge(g) if g.geom_type == "MultiLineString" else g):
                streets.append({"name": name, "ride": inside, "line": flat(q)})
    crossings = []
    for n, who in at.items():
        if len(who) > 1:
            x, z = (float(v) for v in osm.nodes[n][:2])
            if near.covers(LineString([(x, z), (x + .01, z)])):
                crossings.append({"names": sorted(who), "x": round(x, 1), "z": round(z, 1)})
    crossings.sort(key=lambda c: (c["names"], c["x"]))
    parks = [flat(LineString(p.exterior.coords)) for p in getattr(green, "geoms", [green])]
    json.dump({"streets": streets, "walks": [flat(w) for w in linemerged(walks)], "green": parks, "campus": [flat(LineString(campus.exterior.coords))], "crossings": crossings},
              open(BUILD / "minimap-osm.json", "w"))
    log(f"{len(streets)} street lines, {len(names)} names, {len(crossings)} crossings, {len(parks)} pieces of the Green")
    log(sorted(names))
    log([c for c in crossings if "Chapel Street" in c["names"]])


def linemerged(parts):
    g = unary_union(parts)
    return lines(linemerge(g) if g.geom_type == "MultiLineString" else g)


if __name__ == "__main__":
    main()
