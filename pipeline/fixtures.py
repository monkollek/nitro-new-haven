"""Step 7: street fixtures. Writes data/build/fixtures-city.json, fixtures-osm.json and the barrier lists beside them.

Recorded places: parking meters and bus stops (City of New Haven), hydrants (OpenStreetMap). These stop the chair.
Guessed places: traffic lights, street name signs, one-way signs and parking signs. What they say comes from a
record. Where they stand is our guess, so they never stop the chair: a guessed pole must not narrow a real sidewalk.
Every fixture goes to the nearest free spot along the kerb, clear of ramps, walls, fences and trees.
"""
import csv
import json
import urllib.parse

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import nearest_points, unary_union

from common import BUILD, RAW, ROOT, fetch, local_to_sp, log, sp_to_local
from coverage import ANLYAN, CHAPEL, MEDICAL, SOUTH, YORK, anlyan, area_built, crossing_point, medical, to_wgs84, york
from layers import load_osm
from street import Frame, streets

CITY = "https://gis.newhavenct.gov/server/rest/services/Hosted/"
ASK = (("meters", "City parking meter records 2025", "Metered_Parking_Spaces_view", "objectid,meternum,meterspec,zone_,post_num,lz,lz_info"),
       ("bus-stops", "City bus stop records 2025", "New_Haven_Bus_Stops_(View)", "objectid,stop_id,stop_name"))
PLATE = {"Reverend Dr Martin Luther King Jr Boulevard": "ML King Jr Blvd", "South Frontage Road": "S Frontage Rd", "Congress Avenue": "Congress Ave", "Howard Avenue": "Howard Ave"}      # how a long name goes on a sign. Our guess
AREA = 30                                # how far past the four streets to ask for, metres
ROOM = 1.0                               # always leave this much between a fixture and a wall or fence. The records are not exact enough to say a gap is blocked
METER, HYDRANT, BUS = .05, .15, .04      # radius of what the chair can bump into, metres. Guessed
RED = {"HC/$1.50": "RESERVED PARKING", "1-Hour/$1.50": "1 HOUR PARKING", "2-Hour/$1.50": "2 HOUR PARKING", "15-Min/$2": "15 MIN PARKING", "30-Min/$2": "30 MIN PARKING", "NTL/$1.50": "METERED PARKING"}
r3 = lambda v: round(float(v), 3)
unit = lambda v: np.asarray(v, float) / np.hypot(*v)
right = lambda d: np.array([-d[1], d[0]])     # x is east and z is south
heading = lambda d: r3(np.arctan2(d[0], -d[1]))   # 0 is north, as for the chair


def records(fr):
    """The two city layers, in state feet: the same coordinates as the state data, so they need no shift."""
    ring = [[float(v) for v in local_to_sp(*p)] for p in fr.world(np.array([-AREA, -AREA, fr.length + AREA, fr.length + AREA, -AREA]), np.array([AREA, -278 - AREA, -278 - AREA, AREA, AREA]))]
    for name, layer, service, fields in ASK:
        f = fetch(CITY + urllib.parse.quote(service) + "/FeatureServer/0/query", f"city/{name}.json", layer=layer, params={
            "where": "1=1", "geometry": json.dumps({"rings": [ring], "spatialReference": {"wkid": 6434}}), "geometryType": "esriGeometryPolygon", "inSR": 6434,
            "spatialRel": "esriSpatialRelIntersects", "outFields": fields, "outSR": 6434, "f": "json"})
        d = json.loads(f.read_text()); assert not d.get("exceededTransferLimit"), "the city sent only part of the list"
        have = {x["attributes"]["objectid"] for x in d["features"]}      # then College Street, south of Chapel: see fetch_college.py
        found = d["features"]
        for part in ("college", "medical", "anlyan", "york"):      # each later area after the ones before it, so that nothing already built moves
            more = [x for x in json.loads((RAW / f"city/{name}-{part}.json").read_text())["features"] if x["attributes"]["objectid"] not in have]
            have |= {x["attributes"]["objectid"] for x in more}; found = found + sorted(more, key=lambda x: x["attributes"]["objectid"])
        yield [(x["attributes"], np.array(sp_to_local(x["geometry"]["x"], x["geometry"]["y"]), float)) for x in found]


class Kerbside:
    """Finds free spots beside the road."""

    def __init__(self, state, osm):
        shape = lambda r: Polygon(r[0], r[1:])
        self.road = unary_union([shape(g["rings"]) for g in state["ground"] if g["kind"] == "asphalt"]).buffer(.01)
        blocks = [shape(p["rings"]).buffer(ROOM) for b in state["buildings"] for p in b["parts"] if not p.get("below")]
        blocks += [Polygon(c["body"]).buffer(ROOM) for c in state["churches"]] + [Polygon(s["outline"]).buffer(ROOM) for s in osm["stairs"]]
        blocks += [shape(g["rings"]).buffer(.35) for g in osm["ground"] if g["kind"] == "ramp"]
        blocks += [LineString([w[:2], w[2:4]]).buffer(ROOM) for w in osm["walls"]] + [Point(t["x"], t["z"]).buffer(.7) for t in osm["trees"] + state["trees"]]
        self.free = Polygon(state["ride"]).buffer(-.5).difference(unary_union(blocks))
        self.spots = {}; self.walls = unary_union([LineString([w[:2], w[2:4]]) for w in state["walls"] + osm["walls"] if w[5] != "edge"]).buffer(.9)

    def put(self, at, near=.45, far=.6, apart=.7, reach=6):
        """The free spot nearest to a point, between `near` and `far` metres behind the kerb. None if it is too far away."""
        k = (near, far)
        if k not in self.spots: self.spots[k] = self.free.intersection(self.road.buffer(far).difference(self.road.buffer(near)))
        spot, _ = nearest_points(self.spots[k], Point(at)); moved = spot.distance(Point(at))
        if moved > reach: return None, moved
        self.free = self.free.difference(spot.buffer(apart)); self.spots = {k: v.difference(spot.buffer(apart)) for k, v in self.spots.items()}
        return np.array(spot.coords[0]), moved

    def out(self, p):
        """The direction from a spot straight to the road."""
        d = np.array(nearest_points(self.road.boundary, Point(p))[0].coords[0]) - p
        return unit(-d if self.road.contains(Point(p)) else d)


def legs(osm, names, at):
    """The streets that meet at a point: (name, direction away from it, can arrive this way, can leave this way)."""
    out = []
    for i, t in osm.way_tags.items():
        if "highway" not in t or t.get("name") not in names: continue
        c = np.array([osm.nodes[n] for n in osm.ways[i] if n in osm.nodes])
        if len(c) < 2: continue
        k = int(np.hypot(*(c - at).T).argmin())
        if np.hypot(*(c[k] - at)) > 3: continue
        way = {"yes": 1, "-1": -1}.get(t.get("oneway"), 0)
        for step in (-1, 1):
            m = k
            while 0 <= m + step < len(c) and np.hypot(*(c[m] - at)) < 15: m += step
            if m == k or np.hypot(*(c[m] - at)) < 4: continue
            d = unit(c[m] - at)
            if not any(n == t["name"] and o @ d > .8 for n, o, *_ in out): out.append((t["name"], d, way in (0, -step), way in (0, step)))
    return out


def main():
    osm = load_osm(); state, built = (json.loads((BUILD / f"street-{n}.json").read_text()) for n in ("state", "osm"))
    fr = Frame([crossing_point(osm, "Chapel Street", s) for s in CHAPEL]); side = Kerbside(state, built); ride = Polygon(state["ride"])
    meters, stops = records(fr); ids = {n: {x["attributes"]["objectid"] for x in json.loads((RAW / f"city/meters{n}.json").read_text())["features"]} for n in ("", "-college", "-medical")}; new = anlyan(osm)[0].difference(medical(osm)[0]); last = york(osm)[0].difference(area_built(osm))
    solid, poles, signs, lights, notes = [], [], [], [], []

    def stand(kind, i, p, r, src, note):
        solid.append({"id": i, "kind": kind, "x": r3(p[0]), "z": r3(p[1]), "r": r, "turn": heading(side.out(p)), "source": src, "status": "mapped", "note": note})

    # ---- Recorded places. Hydrants first: their places come from a survey map, and meters can stand anywhere along a bay
    for n, t in sorted(osm.node_tags.items()):
        if t.get("emergency") != "fire_hydrant" or n not in osm.nodes: continue
        p = np.array(osm.nodes[n])
        if t.get("fire_hydrant:type") == "wall" or not ride.contains(Point(p)): continue
        q, moved = side.put(p, .5, 1.2)
        if q is None: log(f"  hydrant {n} left out: {moved:.1f} m from any free kerb"); continue
        stand("hydrant", f"hydrant-n{n}", q, HYDRANT, "OpenStreetMap", f"moved {moved:.1f} m to the kerb")
    bays = []
    first = len(meters) and {id(a) for a, p in meters if fr.local(p)[1] < 30.5}      # the loop first, so nothing on it moves when a street is added
    late = {id(a): 3 if last.contains(Point(p)) else 2 if new.contains(Point(p)) else a["objectid"] not in ids[""] | ids["-college"] for a, p in meters}      # then College Street, the medical school block, the block of the Anlyan Center, and York and Elm Streets
    for a, p in sorted(meters, key=lambda m: (id(m[0]) not in first, late[id(m[0])], m[0]["objectid"])):
        if not ride.contains(Point(p)): continue
        spec = " ".join(a["meterspec"].split()); q = None
        if a["meternum"]:                # no meter number on record: the space counts for signs, but no post is drawn
            q, moved = side.put(p)
            if q is None: log(f"  meter {a['post_num']} left out: {moved:.1f} m from any free kerb"); continue
            stand("meter", f"meter-{a['objectid']}", q, METER, "City of New Haven", f"{a['post_num']}, {spec}; moved {moved:.1f} m to the kerb")
        bays.append((a["zone_"], spec, a["lz_info"] if a["lz"] == "Y" else "", p if q is None else q))
    seen = []
    for a, p in sorted(stops, key=lambda s: s[0]["objectid"]):
        if any(np.hypot(*(p - o)) < 3 for o in seen) or not ride.contains(Point(p)): continue      # one place, listed once for each route
        seen.append(p); q, moved = side.put(p, .6, 1.0, reach=9)
        if q is None: log(f"  bus stop {a['stop_name']} left out: {moved:.1f} m"); continue
        stand("bus stop", f"bus-stop-{a['stop_id']}", q, BUS, "City of New Haven", f"{a['stop_name']}; moved {moved:.1f} m to the kerb")
        along = right(side.out(q))
        for d in (along, -along): signs.append({"face": "bus:BUS STOP", "x": q[0], "z": q[1], "up": 2.35, "turn": heading(d), "src": "city"})

    # ---- Guessed places
    names = {"Chapel Street", "Elm Street", *CHAPEL, *SOUTH, *(n for m in (*MEDICAL, *ANLYAN, *YORK) for n in m)}; lines = streets(osm)
    spots = [(f"{a} at {b}", np.array(crossing_point(osm, a, b))) for a in ("Chapel Street", "Elm Street") for b in CHAPEL]
    south = [(f"{a} at College Street", np.array(crossing_point(osm, a, "College Street"))) for a in SOUTH]
    block = [(f"{a} at {b}", np.array(crossing_point(osm, a, b))) for a, b in (*MEDICAL, *ANLYAN, *YORK)]; axes = {w: lines["congress" if w.startswith("Congress") else "cedar-south" if w.startswith("Cedar Street at G") else "howard"] for w, _ in block if w.startswith(("Congress", "Howard", "Cedar Street at G"))}      # the corners of the two blocks of the medical school, then York and Elm Streets. Many of these streets meet at an angle
    lit = [np.array(osm.nodes[n]) for n, t in osm.node_tags.items() if n in osm.nodes and (t.get("highway") == "traffic_signals")]
    for j, (where, c) in [*enumerate(spots), *enumerate(south + block, len(spots) + 1)]:      # the number between them is the crossing below
        if j == len(spots) + 1 + len(south): side.free, side.spots = side.free.difference(side.walls), {}      # some sidewalks round the medical school are narrow: leave room behind a pole
        ax = axes.get(where, fr); meet = legs(osm, names, c); log(f"  {where}:", [(n.split()[0], tuple(fr.local(c + d * 10).round().astype(int) - fr.local(c).round().astype(int)), "in" if i else "", "out" if o else "") for n, d, i, o in meet])
        lights_here = any(np.hypot(*(c - p)) < 5 for p in lit); assert lights_here or where in ("Congress Avenue at College Street", "Cedar Street at Gilbert Street", "Howard Avenue at Gilbert Street"), f"{where} has no traffic lights on the map"
        corners = {}                     # (along Chapel, across it) -> what hangs on the pole there
        key = lambda d, r: tuple(int(np.sign(v)) for v in ((d + r) @ ax.u, (d + r) @ ax.n))
        for n, d, arrive, leave in meet:
            go = -d                      # the way arriving traffic travels
            if arrive and lights_here: corners.setdefault(key(go, right(go)), []).append(("light", go, 0 if abs(go @ ax.u) > .7 else 1))
            if leave and not arrive:
                for r in (right(d), -right(d)): corners.setdefault(key(d, r), []).append(("one way", d, None))
        for k in ((1, 1), (-1, -1)): corners.setdefault(k, []).append(("names", None, None))
        for k, items in sorted(corners.items()):
            ray = unit(ax.u * k[0] + ax.n * k[1]); edge = LineString([c, c + ray * 40]).intersection(side.road)
            first = edge if edge.geom_type == "LineString" else min(edge.geoms, key=lambda g: g.distance(Point(c)))
            q, moved = side.put(c + ray * (first.length + .8), .5, 1.6, reach=9)
            if q is None: log(f"  corner {where} {k} left out: {moved:.1f} m"); continue
            tall = any(i[0] == "light" for i in items); pole = {"kind": "light pole" if tall else "sign pole", "x": r3(q[0]), "z": r3(q[1]), "high": 5.8 if tall else 3.5, "arms": [], "source": "OpenStreetMap", "status": "guessed"}
            up = 3.55 if tall else 2.4   # plates hang beside the pole, above the lower light
            beside = lambda d, w: {"x": q[0] + d[0] * (w / 2 + .1), "z": q[1] + d[1] * (w / 2 + .1)}
            for what, d, group in items:
                if what == "light":
                    pole["arms"].append([heading(-right(d)), 4.0])
                    for p, h in ((q - d * .22, 2.75), (q - right(d) * 3.8 - d * .1, 5.0)): lights.append({"x": r3(p[0]), "z": r3(p[1]), "up": h, "turn": heading(-d), "group": group, "junction": j})
            for what, d, _ in items:
                if what == "one way":
                    for s in (1, -1):    # both sides of the plate, with the arrow pointing the same way in the world
                        signs.append({"face": f"one way:{'right' if s > 0 else 'left'}", **beside(d, .92), "up": up, "turn": heading(right(d) * s), "src": "osm"})
                    up += .38
                if what == "names":
                    for street, d in ((where.split(" at ")[0], ax.u), (where.split(" at ")[1], ax.n)):
                        for s in (1, -1): signs.append({"face": f"street:{PLATE.get(street, street).replace('Street', 'St')}", **beside(d, .95), "up": up + .1 + (0 if d is ax.u else .27), "turn": heading(right(d) * s), "src": "osm"})
            poles.append(pole)
    # The crossing halfway along Church Street has lights of its own on the map
    for n, t in osm.node_tags.items():
        if n not in osm.nodes or t.get("crossing") != "traffic_signals": continue
        c = np.array(osm.nodes[n])
        if min(np.hypot(*(c - s)) for _, s in spots + south + block) < 40 or not ride.contains(Point(c)): continue
        for street, d, arrive, _ in legs(osm, names, c):
            if not arrive: continue
            go = -d; q, moved = side.put(c + right(go) * 9 + go * 3, .5, 1.6, reach=9)
            log(f"  lights at a crossing on {street}, {fr.local(c).round()}")
            poles.append({"kind": "light pole", "x": r3(q[0]), "z": r3(q[1]), "high": 5.8, "arms": [[heading(-right(go)), 4.0]], "source": "OpenStreetMap", "status": "guessed"})
            for p, h in ((q - go * .22, 2.75), (q - right(go) * 3.8 - go * .1, 5.0)): lights.append({"x": r3(p[0]), "z": r3(p[1]), "up": h, "turn": heading(-go), "group": 1, "junction": len(spots)})
    # Stop signs on the map, beside the lane they are for
    for n, t in osm.node_tags.items():
        if n not in osm.nodes or t.get("highway") != "stop" or not ride.contains(Point(osm.nodes[n])): continue
        c = np.array(osm.nodes[n]); near = min((s for _, s in south + block), key=lambda s: np.hypot(*(s - c))); go = unit(near - c); q, moved = side.put(c + right(go) * 6, .5, 1.6, reach=9)
        if q is None: log(f"  stop sign {n} left out: {moved:.1f} m"); continue
        poles.append({"kind": "sign pole", "x": r3(q[0]), "z": r3(q[1]), "high": 2.6, "arms": [], "source": "OpenStreetMap", "status": "guessed"})
        signs.append({"face": "stop:STOP", "x": q[0], "z": q[1], "up": 2.2, "turn": heading(-go), "src": "osm"}); log(f"  stop sign at {fr.local(q).round(1)}")
    # Parking signs: one for every run of spaces with the same rule, and another every 40 m or so
    runs = []
    for zone, spec, load, p in sorted(bays, key=lambda b: (b[0], *fr.local(b[3]).round(1))):
        text = f"LOADING ZONE {load.upper().replace('-', ' - ')}" if load else RED[spec]
        run = next((r for r in reversed(runs) if r[0] == text and r[1] == zone and np.hypot(*(r[2][-1] - p)) < 14), None)
        if run: run[2].append(p)
        else: runs.append((text, zone, [p]))
    for text, zone, ps in runs:
        for p in ps[1::6] or ps:
            q, moved = side.put(p + right(side.out(p)) * 1.6)
            if q is None: continue
            o = side.out(q); poles.append({"kind": "sign pole", "x": r3(q[0]), "z": r3(q[1]), "high": 2.66 if text.startswith("RESERVED") else 2.28, "arms": [], "source": "City of New Haven", "status": "guessed"})
            signs.append({"face": f"parking:{text}", "x": q[0], "z": q[1], "up": 2.42 if text.startswith("RESERVED") else 2.0, "turn": heading(unit(o + right(o))), "src": "city"})

    for s in signs: s["x"], s["z"] = r3(s["x"]), r3(s["z"])
    # ---- Can the chair still get by? The narrowest gap between a recorded fixture and what stands behind it
    walls = unary_union([LineString([w[:2], w[2:4]]) for w in state["walls"] + built["walls"]])
    tight = sorted((r3(walls.distance(Point(s["x"], s["z"])) - s["r"]), s["id"], tuple(fr.local((s["x"], s["z"])).round(1))) for s in solid)
    log("  narrowest gaps behind a fixture, m:", tight[:8])
    pick = lambda rows, city: [r for r in rows if (r["source"] == "City of New Haven") == city]
    for name, licence, city in (("city", "City of New Haven, approved for public use, not a survey", True), ("osm", "ODbL, OpenStreetMap contributors", False)):
        out = {"licence": licence, "solid": pick(solid, city), "poles": pick(poles, city), "signs": [{k: v for k, v in s.items() if k != "src"} for s in signs if (s["src"] == "city") == city], "lights": [] if city else lights}
        (BUILD / f"fixtures-{name}.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")
        with open(ROOT / f"data/barriers/fixtures-{name}.csv", "w", newline="") as f:
            w = csv.writer(f, lineterminator="\n"); w.writerow("id,lat,lon,type,height_m,source,date,photo,status,note".split(","))
            for s in out["solid"]: w.writerow([s["id"], *to_wgs84(s["x"], s["z"]), s["kind"], "", s["source"], "2025-07" if city else "2026-12-28" if last.contains(Point(s["x"], s["z"])) else "2026-12-27" if fr.local((s["x"], s["z"]))[1] > 30.5 else "2026-12-25", "", s["status"], s["note"]])
    from collections import Counter
    log("  recorded", dict(Counter(s["kind"] for s in solid)), "guessed poles", dict(Counter(p["kind"] for p in poles)), "lights", len(lights), "signs", dict(Counter(s["face"] for s in signs)))


if __name__ == "__main__":
    main()
