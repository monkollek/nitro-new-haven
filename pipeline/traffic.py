"""Step 10: traffic, all of it made up. Writes public/traffic/streets.json: lanes for moving cars, and the parked cars.

Lanes come from data/overrides/traffic-lanes.json. Parked cars stand in about two thirds of the painted parking spaces,
picked at random but the same every time. Loading zones and spaces reserved for disabled drivers stay empty.
"""
import json
import math
import random

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

from common import BUILD, ROOT, log
from coverage import CHAPEL, crossing_point
from fixtures import records
from layers import load_osm
from markings import ALONE, FIRST, BLOCK, GO, KERBS, SECOND, SOUTHERN, THIRD
from street import Frame, polys, streets

FULL, GAP = .68, .28                       # share of spaces taken, and metres from the kerb to the side of a parked car
WIDE = 1.95                                # a car. Buses are 2.7 m without mirrors
# Common colours are common here too. Screen colours, our own.
COLOURS = ["#e9eaea", "#e9eaea", "#e9eaea", "#17181a", "#17181a", "#17181a", "#6d7277", "#6d7277", "#a9adb0", "#a9adb0", "#a9adb0", "#22385c", "#3c5f8f", "#8c1f1f", "#7a2420", "#2f4a3c", "#8a7d66"]
KINDS = {"sedan": 6, "suv": 3, "hatchback": 5, "compact": 3, "wagon": 3, "minivan": 3, "pickup": 3, "coupe": 2}
r2, r3 = lambda v: round(float(v), 2), lambda v: round(float(v), 3)


def curve(a, b):
    """From the end of lane a to the start of lane b, leaving and arriving in the lanes' own directions. One point a metre or so."""
    (p0, p1), (q0, q1) = np.array(a[-2:], float), np.array(b[:2], float); d, e = p1 - p0, q1 - q0; d, e = d / np.hypot(*d), e / np.hypot(*e); far = q0 - p1; cross = d[0] * e[1] - d[1] * e[0]
    if abs(cross) > .3:                    # a turn: towards the point where the two lanes would meet
        k, m = abs((far[0] * e[1] - far[1] * e[0]) / cross), abs((far[0] * d[1] - far[1] * d[0]) / cross); c1, c2 = p1 + d * k * .62, q0 - e * m * .62
    else: k = np.hypot(*far); c1, c2 = p1 + d * k * .4, q0 - e * k * .4
    n = max(4, int(np.hypot(*far) / 1.2)) if abs(cross) > .3 or abs(far[0] * d[1] - far[1] * d[0]) > .4 else 1; t = np.linspace(0, 1, n + 1)[:, None]
    return (1 - t) ** 3 * p1 + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t * t * c2 + t ** 3 * q0


def main():
    osm = load_osm(); state, built = (json.loads((BUILD / f"street-{n}.json").read_text()) for n in ("state", "osm")); cars = {c["name"]: c for c in json.loads((ROOT / "data/car-sizes.json").read_text())}; names = list(cars)
    fr = Frame([crossing_point(osm, "Chapel Street", s) for s in CHAPEL]); road = shapely.transform(unary_union([Polygon(g["rings"][0], g["rings"][1:]) for g in state["ground"] if g["kind"] == "asphalt"]).buffer(.02), fr.local)
    ride = shapely.transform(Polygon(state["ride"]), fr.local); plan = json.loads((ROOT / "data/overrides/traffic-lanes.json").read_text()); fixed = json.loads((BUILD / "fixtures-city.json").read_text())

    # ---- Parked cars
    rnd = random.Random(1784); rules = {a["objectid"]: a for a, _ in next(iter(records(fr)))}; parked, outlines, empty = [], [], {"reserved": 0, "loading": 0, "left empty": 0, "no room": 0}
    where = {k: (way, side, box) for k, way, side, box in KERBS + ALONE}
    spaces = [s for n in ("city", "osm") for s in json.loads((BUILD / f"markings-{n}.json").read_text())["spaces"]] + [{"kerb": "Church west", "from": -119.53, "gone": True}, {"kerb": "Elm north", "from": 19.52, "gone": True}]; spaces.sort(key=lambda s: ((s["kerb"] in SOUTHERN) + 2 * (s["kerb"] in BLOCK) + (s["kerb"] in SECOND) + 20 * (s["kerb"] in THIRD) + 9 * (s["kerb"] in {k[0] for k in ALONE} or s.get("meter") in FIRST - {2877}), s["kerb"], s["from"])); lines_ = streets(osm); roads = {k: shapely.transform(road, lambda q, f=f: f.local(fr.world(q[:, 0], q[:, 1]))) for k, f in lines_.items()}
    for s in spaces:
        here, surface = lines_[BLOCK.get(s["kerb"], "")], roads[BLOCK.get(s["kerb"], "")]; rule = rules.get(s.get("meter"), {}); pick, colour, a, b, c = rnd.random(), rnd.choice(COLOURS), rnd.random(), rnd.random(), rnd.random()      # always the same number of dice, so one change does not move every car
        if s.get("gone"): continue            # two ordinary spaces that made way for reserved ones. They still throw their dice, so every other car stays where it was
        if (rule.get("meterspec") or "").startswith("HC"): empty["reserved"] += 1; continue
        if rule.get("lz") == "Y": empty["loading"] += 1; continue
        if pick > FULL: empty["left empty"] += 1; continue
        way, side, (a0, a1, v0, v1) = where[s["kerb"]]; long = s["to"] - s["from"]; fit = [k for k in KINDS if cars[k]["long"] <= long - .7]
        if not fit: empty["no room"] += 1; continue
        total = sum(KINDS[k] for k in fit); a *= total; kind = next(k for k in fit if (a := a - KINDS[k]) <= 0); car = cars[kind]; k = 0 if way[1] == "a" else 1; out = np.array(GO[side], float); inside = {"+": (a0, v0)[1 - k], "-": (a1, v1)[1 - k]}[side[0]]
        slack = (long - car["long"] - .5) / 2; mid = (s["from"] + s["to"]) / 2 + (b - .5) * slack; far = []
        for d in (-.45, 0, .45):
            p = np.zeros(2); p[k] = mid + d * car["long"]; p[1 - k] = inside; hit = LineString([p, p + out * 9]).intersection(surface); hit = min(getattr(hit, "geoms", [hit]), key=lambda g: g.distance(Point(p))); far.append(hit.length)
        p = np.zeros(2); p[k] = mid; p[1 - k] = inside; at = p + out * (min(far) - GAP - car["wide"] / 2 - c * .08); go = np.array(GO[way], float); right = np.array([-go[1], go[0]])
        shape = Polygon([at + go * x * car["long"] / 2 + right * y * car["wide"] / 2 for x, y in ((1, 1), (1, -1), (-1, -1), (-1, 1))])
        plain = shape if here is fr or s["kerb"] not in BLOCK else shapely.transform(shape, lambda q: fr.local(here.world(q[:, 0], q[:, 1])))
        if any(plain.distance(o) < .4 for o in outlines): empty["no room"] += 1; continue
        assert surface.contains(shape), (s, kind); outlines.append(plain); w = here.world(*[np.array([x]) for x in at]).ravel(); d = here.world(*[np.array([x]) for x in at + go]).ravel() - w
        parked.append([r3(w[0]), r3(w[1]), r3(math.atan2(d[0], -d[1])), names.index(kind), colour])

    # ---- Lanes and the ways between them
    lanes, ids, segs = plan["lanes"], {}, []; world = lambda pts: [r2(v) for p in np.asarray(pts) for v in fr.world(np.array([p[0]]), np.array([p[1]])).ravel()]
    for n, l in lanes.items(): ids[n] = len(segs); segs.append({"name": n, "path": world(l["at"]), "next": [], **{k: l[k] for k in ("stop", "enter", "bus", "pause") if k in l}})
    ways = {}
    for a, b, weight in plan["moves"]:
        c = curve(lanes[a]["at"], lanes[b]["at"]); n = len(segs); ids[f"{a} > {b}"] = n; ways[n] = (a, b, LineString(c)); segs[ids[a]]["next"].append([n, weight]); d, e = c[1] - c[0], c[-1] - c[-2]; bend = d[0] * e[1] - d[1] * e[0]
        turn = 0 if abs(bend) < .3 * np.hypot(*d) * np.hypot(*e) else 1 if bend > 0 else -1; tight = min((np.hypot(*(p - q)) / max(1e-6, abs(math.atan2((q - p)[0] * (r - q)[1] - (q - p)[1] * (r - q)[0], (q - p) @ (r - q)))) for p, q, r in zip(c, c[1:], c[2:])), default=999)
        segs.append({"name": f"{a} > {b}", "path": world(c), "next": [[ids[b], 1]], "turn": turn, "speed": r2(min(11, max(3.2, math.sqrt(2.6 * min(tight, 60)))))})
    for n, (a, b, line) in ways.items(): segs[n]["cross"] = [m for m, (c, d, other) in ways.items() if c != a and line.distance(other) < WIDE + .5]
    bad = False
    for n, s in enumerate(segs):           # is there room for a car, and does it pass the parked ones?
        line = LineString(np.array(lanes[s["name"]]["at"]) if s["name"] in lanes else np.array(ways[n][2].coords)); body = line.buffer(WIDE / 2, cap_style="flat")
        off = body.difference(road).area; near = min((line.distance(o) for o in outlines), default=99) - WIDE / 2
        if off > .3 or near < .25: log(f"  CHECK {s['name']}: {off:.1f} sq m off the road {[round(v) for v in body.difference(road).bounds if v == v]}, {near:.2f} m from a parked car {[round(v, 1) for v in min(outlines, key=line.distance).bounds]}")
        bad = bad or off >= 2 or near <= .15
    assert not bad
    # ---- Bus stops on record, beside a lane that buses use
    lines = [(n, LineString(np.reshape(s["path"], (-1, 2)))) for n, s in enumerate(segs) if s.get("bus")]; stops = 0
    for s in (s for s in fixed["solid"] if s["kind"] == "bus stop"):
        n, line = min(lines, key=lambda l: l[1].distance(Point(s["x"], s["z"]))); gap = line.distance(Point(s["x"], s["z"])); d = line.project(Point(s["x"], s["z"]))
        if gap < 9 and 14 < d < line.length: segs[n].setdefault("halts", []).append(r2(d)); stops += 1
        else: log(f"  no bus for {s['id']} ({s['note']}): {gap:.1f} m from {segs[n]['name']}")
    out = ROOT / "public/traffic/streets.json"; out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"about": "Made-up traffic. Parking spaces: City of New Haven and OpenStreetMap contributors (ODbL)", "parked": parked, "ways": segs}, separators=(",", ":")) + "\n")
    log(f"  {len(parked)} parked cars in {len(spaces) - 2} spaces, {empty}. {len(lanes)} lanes, {len(ways)} ways across junctions, {sum(len(segs[n]['cross']) for n in ways) // 2} pairs cross, {stops} bus stops used. {out.stat().st_size / 1000:.0f} KB")


if __name__ == "__main__":
    main()
