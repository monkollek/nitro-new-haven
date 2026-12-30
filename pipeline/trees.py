"""Which kind of tree stands where. Writes data/build/trees-*.json for the tiles, and data/trees/*.csv to check in person.

Nobody publishes a list we may use of the Green's trees one by one (the Yale Urban Resources Initiative's is off limits, decision 23).
Written descriptions do say which kinds grow where, so every single tree here is a guess that follows them:
- elms line the edges of both halves, in double rows on the lower Green, and are the most numerous kind
- the inside of the upper Green has scattered old shade trees of several kinds, maple and oak among them
- the upper Green also has recently planted, lower ornamental trees
A 2000s photograph of the upper Green shows a spreading tree with pale, blotched upper limbs, like a sycamore. See decision 267.

On the other streets (decisions 272 and 273), every kind is a guess too:
- 33 pin oaks were planted on Old Campus in 1974 (Yale Alumni Magazine, 5 September 2024), so all the trees of the courtyard are pin oaks
- a few trees show in photographs. They are in data/overrides/trees.json
- the rest go by their size, with kinds the university is known to have planted round 1990: elm, zelkova (the "vase"), maples, oaks and
  sycamore (Yale Alumni Magazine, December 1992). The shares are made up. Trees near each other are mostly of one kind, as if planted together"""
import csv, json
import numpy as np
from shapely import STRtree
from shapely.geometry import Point, Polygon
from common import ROOT, log
from layers import load_osm
from street import CAMPUS, streets, to_wgs84

KINDS = ("other", "elm", "maple", "oak", "sycamore", "small", "pinoak", "vase", "evergreen")      # the numbers in the tiles are places in this list: src/render/trees.ts
EDGE = 17                                                          # metres in from the edge of each half that still count as its rows of elms
SMALL = 9                                                          # an inside tree lower than this is one of the young ornamentals

# By size: up to this many metres high, these kinds, with these shares
SIZES = ((9, (("small", .5), ("vase", .5))), (14, (("vase", .4), ("maple", .32), ("pinoak", .28))), (99, (("pinoak", .34), ("maple", .24), ("oak", .18), ("sycamore", .14), ("elm", .1))))
CLUMP, ODD = 45, .25                                               # trees within a square of this many metres are of one kind, except for about this share of them
dice = lambda x, z: abs(np.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1


def by_size(x, z, h):
    """A kind that fits the height. The same place always gets the same answer."""
    throw = dice(x, z) if dice(z, x) < ODD else dice(np.floor(x / CLUMP) + .37, np.floor(z / CLUMP) + .71)
    for kind, share in next(k for top, k in SIZES if h < top):
        if (throw := throw - share) < 0: return kind
    return kind


def elsewhere(trees, green):
    """The kinds of the trees outside the Green, and where each one is: {(x, z): (kind, place, why)}."""
    osm = load_osm(); frames = streets(osm); out = {}
    court = Polygon(frames[""].world(*np.array(CAMPUS, float).T)).union(frames[""].rect(-50, -259.6, -30, -16)).intersection(frames[""].rect(-150, -259.6, -30, -16))
    named = [(t["name"], osm.line(i)) for i, t in osm.way_tags.items() if t.get("highway") and t.get("name")]; named = [(n, l) for n, l in named if l]; near = STRtree([l for _, l in named])
    rest = [t for t in trees if (t["x"], t["z"]) not in green]; at = np.array([[t["x"], t["z"]] for t in rest])
    for t in rest:
        p = Point(t["x"], t["z"]); i = int(near.nearest(p)); street = named[i][0] if named[i][1].distance(p) < 14 else f"near {named[i][0]}"
        if court.contains(p): out[t["x"], t["z"]] = "pinoak", "Old Campus", "33 pin oaks were planted on Old Campus in 1974"
        else: out[t["x"], t["z"]] = by_size(t["x"], t["z"], t["h"]), street, "nothing known: a kind that fits its height"
    for o in json.loads((ROOT / "data/overrides/trees.json").read_text())["seen"]:
        for a in o["at"]:
            off = np.hypot(*(at - frames[o["street"]].world(*a)).T); i = int(off.argmin()); assert off[i] < 1, f"no tree at {a} on {o['street'] or 'chapel'}"
            q = rest[i]["x"], rest[i]["z"]; out[q] = o["tree"], out[q][1], "seen in a photograph: data/overrides/trees.json"
    return out


def main():
    d = {k: json.loads((ROOT / f"data/build/street-{k}.json").read_text()) for k in ("osm", "state")}
    o, t, e = (np.array([j["x"], j["z"]]) for j in d["osm"]["junctions"][:3]); u = (e - o) / np.hypot(*(e - o)); w = np.array([-u[1], u[0]])
    temple = float((t - o) @ u); ends = float((e - o) @ u)
    (ROOT / "data/trees").mkdir(exist_ok=True); count, files, green = {}, {}, set()
    for k, s in d.items():
        kinds, rows = {}, []
        for q in s["trees"]:
            p = np.array([q["x"], q["z"]]) - o; a, v = float(p @ u), float(p @ w)
            if not (8.5 < a < ends - 8.5 and -267 < v < -8.5) or abs(a - temple) < 7: continue          # not on the Green
            low = a > temple; a0, a1 = (temple + 7, ends - 8.5) if low else (8.5, temple - 7)
            edge = min(a - a0, a1 - a, -8.5 - v, v + 267); throw = dice(q["x"], q["z"])
            if low or edge < EDGE: kind, why = "elm", "elms line the edges of both halves"
            elif q["h"] < SMALL: kind, why = "small", "young ornamental trees on the upper Green"
            else: kind, why = ("maple" if throw < .48 else "oak" if throw < .86 else "sycamore"), "old shade trees of several kinds inside the upper Green"
            kinds[f"{q['x']},{q['z']}"] = KINDS.index(kind); green.add((q["x"], q["z"])); count[kind] = count.get(kind, 0) + 1
            lat, lon = to_wgs84(q["x"], q["z"]); rows.append([f"green-{lat:.6f}-{-lon:.6f}", f"{lat:.6f}", f"{lon:.6f}", "lower" if low else "upper", kind, "guessed", why, round(q["h"], 1), q["from"], ""])
        files[k] = kinds
        with open(ROOT / f"data/trees/green-{k}.csv", "w", newline="") as f:
            c = csv.writer(f); c.writerow(["id", "lat", "lon", "half", "kind", "status", "because", "height_m", "place_from", "seen_in_person"]); c.writerows(sorted(rows))
    log("trees on the Green", count); count = {}
    other = elsewhere([t for s in d.values() for t in s["trees"]], green)
    for k, s in d.items():
        rows = []
        for q in s["trees"]:
            if (q["x"], q["z"]) not in other: continue
            kind, place, why = other[q["x"], q["z"]]; files[k][f"{q['x']},{q['z']}"] = KINDS.index(kind); count[kind] = count.get(kind, 0) + 1
            lat, lon = to_wgs84(q["x"], q["z"]); rows.append([f"street-{lat:.6f}-{-lon:.6f}", f"{lat:.6f}", f"{lon:.6f}", place, kind, "guessed", why, round(q["h"], 1), q["height_status"], q["from"], ""])
        (ROOT / f"data/build/trees-{k}.json").write_text(json.dumps(files[k]))
        with open(ROOT / f"data/trees/streets-{k}.csv", "w", newline="") as f:
            c = csv.writer(f); c.writerow(["id", "lat", "lon", "place", "kind", "status", "because", "height_m", "height_status", "place_from", "seen_in_person"]); c.writerows(sorted(rows, key=lambda r: (r[3], r[0])))
    log("trees on the other streets", count)


if __name__ == "__main__": main()
