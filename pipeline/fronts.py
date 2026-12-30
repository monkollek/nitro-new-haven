"""What is known about each building's front: year built and use from the state, floors and shops from OpenStreetMap."""
import hashlib
import json
from collections import Counter

import numpy as np
from shapely import STRtree, prepare
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

from common import BUILD, RAW, ROOT, fetch, local_to_sp, log, sp_to_local
from coverage import anlyan, medical, york
from layers import load_osm

SERVICE = "https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query"
FIELDS = "AYB,State_Use,State_Use_Description"      # never the owners, addresses or prices
CHURCH = {"church", "chapel", "cathedral", "synagogue", "mosque", "temple"}
BUSINESS = {"restaurant", "cafe", "bank", "fast_food", "bar", "pub", "pharmacy", "ice_cream", "cinema", "theatre"}


def plots(state):
    """Plots round the loop. The box comes from the junctions, with room for the buildings facing them."""
    j = np.array([(k["x"], k["z"]) for k in json.loads((BUILD / "street-osm.json").read_text())["junctions"][:6]])
    (x0, z0), (x1, z1) = j.min(0) - 70, j.max(0) + 70
    (e0, e1), (n0, n1) = local_to_sp([x0, x1], [z1, z0])
    f = fetch(SERVICE, "state/plots-0.json", layer="Plots and assessor records 2025", params={
        "where": "1=1", "geometry": json.dumps({"xmin": round(e0), "ymin": round(n0), "xmax": round(e1), "ymax": round(n1), "spatialReference": {"wkid": 6434}}),
        "geometryType": "esriGeometryEnvelope", "inSR": 6434, "outSR": 6434, "spatialRel": "esriSpatialRelIntersects", "outFields": FIELDS, "returnGeometry": "true", "f": "json"})
    parts = [json.loads(p.read_text()) for p in (f, RAW / "state/plots-college.json", RAW / "state/plots-medical.json", RAW / "state/plots-anlyan.json", RAW / "state/plots-york.json")]      # then the later streets, in the order they were built. See the other fetch_*.py files
    assert not any(d.get("exceededTransferLimit") for d in parts), "the service cut the answer short"
    out = []
    for q in (q for d in parts for q in d["features"]):
        if not q.get("geometry"): continue
        g = Polygon()
        for r in q["geometry"]["rings"]: g = g.symmetric_difference(Polygon(np.column_stack(sp_to_local(*np.array(r)[:, :2].T))).buffer(0))
        out.append((g, q["attributes"]))
    return out


def shape(b):
    return unary_union([Polygon(p["rings"][0], p["rings"][1:]).buffer(0) for p in b["parts"]])


STYLES = ("plain", "old shops", "old tall", "modern", "tower", "college", "public", "house")     # the order is shared with src/render/fronts.ts
MATERIALS = ("none", "brick", "stone", "granite")          # so is this one
SHOPS = ("STORE", "MIXED", "RTL", "RET ", "COM CND", "REST/", "BANK")


# Walls nobody has written down for us: how likely each material is for each style, out of 100, and a colour. All of it is our guess
CHANCES = {"old shops": (("brick", 75), ("stone", 10), ("none", 15)), "old tall": (("brick", 65), ("stone", 35)), "college": (("brick", 50), ("stone", 50)),
           "public": (("stone", 70), ("brick", 30)), "modern": (("granite", 60), ("brick", 40)), "tower": (("granite", 70), ("none", 30)), "house": (("none", 75), ("brick", 25))}
COLOURS = {"brick": ("#ab8d81", "#a08176", "#a58a7e", "#b79c8c", "#a98a7c", "#c0a78c"), "stone": ("#cfc7b8", "#c4bbab", "#b9ac9b"),
           "granite": ("#b9b7b2", "#aeaaa6", "#c6c0b5"), "none": ("#d8d3c8", "#cfd0cc", "#d9cdbb", "#c9c2b4")}


def guess_wall(name, key):
    """A material and colour for a building with no record. The same building always gets the same one."""
    h = hashlib.sha256((key + " wall").encode()).digest(); at = h[0] * 100 / 256
    for material, share in CHANCES[name]:
        if at < share: break
        at -= share
    return [material, COLOURS[material][h[1] % len(COLOURS[material])]]


FLOOR = {"public": 4.6, "college": 4.2}      # metres a floor, 3.7 for the rest. The few mapped floor counts fit these


def style(year, use, high):
    """A general style from age, use and height. Returns the style and the reason, in words for the list."""
    use = " ".join((use or "").split("  ")[0].split())
    if "CHURCH" in use: return "plain", "church use"
    if any(k in use for k in ("PARK", "LAND")): return "plain", "parking or land"
    old = not year or year < 1600 or year < 1945; dated = "before 1945" if year and year >= 1600 else "no age on record"
    if any(k in use for k in ("PVT UNIV", "PVT COLL", "PVT SCHOOL")):
        return ("house", "small old university building") if year and 1600 < year < 1900 and high <= 13 else ("college", "university or school use")
    if any(k in use for k in ("CITY", "STATE ADM", "US GOVT")): return "public", "public use"
    if old:
        if "FRATNL" in use or "RELIG" in use: return ("house", "small old building") if high < 13 else ("college", "club or society")
        if not use and high <= 10: return "house", f"{dated}, {high:.0f} m high"
        return ("old shops", f"{dated}, {high:.0f} m high") if high <= 20 else ("old tall", f"{dated}, {high:.0f} m high")
    return ("modern", f"1945 or later, {high:.0f} m high") if high <= 27 else ("tower", f"1945 or later, {high:.0f} m high")


def faces(b, near, paving):
    """The building's walls, grouped into flat faces. Each: points, and whether it is blank, open or on the street."""
    g = orient(shape({"parts": [b["parts"][-1]]}), -1); out = []
    assert g.geom_type == "Polygon", b["id"]
    for ring in (g.exterior, *g.interiors):
        p = np.array(ring.coords)[:-1]; n = len(p); d = np.roll(p, -1, 0) - p; way = np.degrees(np.arctan2(d[:, 1], d[:, 0]))
        bend = lambda i, k: abs((way[i % n] - way[k % n] + 180) % 360 - 180) > 15
        start = next((i for i in range(n) if bend(i, i - 1)), 0); k = start
        while k < start + n:
            e = k + 1
            while e < start + n and not bend(e, k): e += 1
            out.append([p[i % n].tolist() for i in range(k, e + 1)]); k = e
    walls = []
    for pts in out:
        line = LineString(pts); n = max(2, int(line.length / 2)); clear = street = 0
        for k in range(n):
            a, c = line.interpolate((k + 0.4) / n, normalized=True), line.interpolate((k + 0.6) / n, normalized=True)
            l = a.distance(c) or 1; ox, oz = (c.y - a.y) / l, (a.x - c.x) / l           # which way is out is settled below
            m = line.interpolate((k + 0.5) / n, normalized=True)
            if g.contains(Point(m.x + ox * 0.05, m.y + oz * 0.05)): ox, oz = -ox, -oz
            clear += not near.intersects(Point(m.x + ox * 1.2, m.y + oz * 1.2))
            street += paving.intersects(Point(m.x + ox * 2.5, m.y + oz * 2.5))
        kind = "blank" if clear < 0.6 * n or line.length < 1.4 else "street" if street > 0.5 * n else "open"
        walls.append({"kind": kind, "points": [[round(x, 3), round(z, 3)] for x, z in pts]})
    return walls


def records():
    """What a public record says about single buildings: for each of our shapes, the building and whether it stands at the back."""
    d = json.loads((ROOT / "data/overrides/building-records.json").read_text())
    return {i: (b, back, d["sources"][b["source"]]) for b in d["buildings"] for back, ids in ((False, b["pieces"]), (True, b["behind"])) for i in ids}


def apply_record(v, record, u, g):
    """Recorded walls, floors and bays, on top of the general style. The windows themselves stay our guess."""
    b, back, source = record; mine = lambda k: {"material": b[k][0], "colour": b[k][1]}
    ahead = {"Church Street": (-u[0], -u[1]), "Elm Street": (-u[1], u[0])}.get(b.get("faces"))      # for a front set back from the sidewalk
    for part in v.get("faces", []):
        for w in part:
            (ax, az), (bx, bz) = w["points"][0], w["points"][-1]; chapel = abs((bx - ax) * u[0] + (bz - az) * u[1]) > 0.7 * np.hypot(bx - ax, bz - az)
            front = w["kind"] == "street"
            if ahead:
                l = np.hypot(bx - ax, bz - az) or 1; out = np.array(((bz - az) / l, (ax - bx) / l)); m = np.array(((ax + bx) / 2, (az + bz) / 2))
                if g.contains(Point(*(m + out * 0.05))): out = -out
                front = out @ ahead > 0.7
            w.update(mine("front" if front and not back else "sides"))
            n = b["bays"] if chapel else b["bays_deep"]
            if n and not back and w["kind"] == "street": w["bays"] = n
    v["record"] = {"address": b["address"], "walls": b["walls"], "date": source["recorded"], "kind": source["kind"]}


def main():
    state = json.loads((BUILD / "street-state.json").read_text()); osm = load_osm()
    junction = {j["name"]: np.array((j["x"], j["z"])) for j in json.loads((BUILD / "street-osm.json").read_text())["junctions"]}
    corner = junction["College Street"]; east = junction["Church Street"] - corner; long = np.linalg.norm(east); u = east / long; n = np.array((-u[1], u[0]))
    where = lambda p: (np.dot(np.array(p) - corner, u), np.dot(np.array(p) - corner, n))     # metres along Chapel Street, and south of it
    deep = min(where((s["x"], s["z"]))[1] for s in state["starts"])                          # Elm Street
    ring = LineString([corner + a * u + v * n for a, v in ((0, 0), (long, 0), (long, deep), (0, deep), (0, 0))])
    college = LineString([corner + a * u + v * n for a, v in ((-2, 30), (-3, 653))])          # College Street, down to Congress Avenue
    block = medical(osm)[1] + anlyan(osm)[1] + york(osm)[1]
    fix = json.loads((ROOT / "data/overrides/building-styles.json").read_text())["buildings"]
    all_plots = plots(state); tree = STRtree([g for g, _ in all_plots])
    areas = [(t, g) for _, t, g in osm.areas(lambda t: "building" in t)]; osm_tree = STRtree([g for _, g in areas])
    places = [Point(osm.nodes[i]) for i, t in osm.node_tags.items() if "shop" in t or t.get("amenity") in BUSINESS]; shop_tree = STRtree(places)
    from_state, from_osm, rows = {}, {}, []; recorded = records()
    shapes = [shape(b) for b in state["buildings"]]; shape_tree = STRtree(shapes); tops = [b["parts"][-1]["y1"] for b in state["buildings"]]
    whose, tagged = [], []
    for g in shapes:
        r = g.representative_point(); found = tree.query(r, "within"); o = osm_tree.query(r, "within")
        whose.append((max(found, key=lambda i: (all_plots[i][1]["AYB"] or 0) > 1600) if len(found) else None, o[0] if len(o) else None)); tagged.append([areas[i][0] for i in o])
    same = lambda a, b: any(p is not None and p == q for p, q in zip(whose[a], whose[b]))      # one plot, or one building on the map
    paving = unary_union([Polygon(g["rings"][0], g["rings"][1:]).buffer(0) for g in state["ground"] if g["kind"] == "concrete"]); prepare(paving)
    for i_b, b in enumerate(state["buildings"]):
        g, tags = shapes[i_b], tagged[i_b]; r = g.representative_point()
        level = next((int(float(t["building:levels"])) for t in tags if t.get("building:levels", "").replace(".", "").isdigit()), None)
        if level and not 2.5 <= b["height"] / level <= 6.5: level = None      # the tag is for the whole building, and this piece is lower or higher
        shops = len(shop_tree.query(g, "dwithin", 6)); church = any(t["building"] in CHURCH or t.get("amenity") == "place_of_worship" for t in tags)
        if level or shops or church: from_osm[b["id"]] = {k: v for k, v in (("floors", level), ("shops", shops), ("church", church)) if v}
        a = all_plots[whose[i_b][0]][1] if whose[i_b][0] is not None else {"AYB": None, "State_Use_Description": None}
        year, use = a["AYB"], a["State_Use_Description"]; name, why = style(year, use, b["height"]); o = fix.get(b["id"], {})
        if "style" in o: name, why = o["style"], "corrected: " + o["why"]
        rec = recorded.get(b["id"])
        if rec and "style" not in o: name, why = (rec[0]["style"], f"{rec[2]['kind']}, {rec[2]['recorded']}") if not rec[1] else (name if name != "plain" else "old shops", why)
        floors = o.get("floors") or (rec and not rec[1] and rec[0]["floors"])
        assert name in STYLES, name
        v = from_state[b["id"]] = {"style": name, "floors": floors or max(1, round(b["height"] / FLOOR.get(name, 3.7))), "shops": any(k in (use or "") for k in SHOPS), "year": year or None, "use": use, "why": why,
                                   "status": "confirmed" if o.get("status") == "confirmed" else "guessed"}
        if name != "plain" or rec:       # a wall against someone else's building is blank, and stays blank unless it rises 12 m above it
            others = unary_union([shapes[i] for i in shape_tree.query(g, "dwithin", 3) if i != i_b and not same(i, i_b) and tops[i] > tops[i_b] - 12])
            v["faces"] = [faces({"id": b["id"], "parts": [p]}, others, paving) for p in b["parts"]]
            if rec: apply_record(v, rec, u, g)
        if g.distance(ring) < 40: rows.append((*side(*where((r.x, r.y)), long, deep), b, next((t["name"] for t in tags if "name" in t), ""), from_osm.get(b["id"], {}), v))
        elif g.distance(college) < 40: a, v_ = where((r.x, r.y)); rows.append((f"College Street south of Chapel, {'west' if a < -2 else 'east'} side", "Metres south of Chapel Street", v_, b, next((t["name"] for t in tags if "name" in t), ""), from_osm.get(b["id"], {}), v))
        elif min(g.distance(l) for l in block) < 40:
            close = min(range(len(block)), key=lambda k: g.distance(block[k])); rows.append((*BLOCK[close], block[close].project(r), b, next((t["name"] for t in tags if "name" in t), ""), from_osm.get(b["id"], {}), v))
    groups = {}                   # the pieces of one real building: one outline on the map, or else one plot
    for i, b in enumerate(state["buildings"]):
        plot, mapped = whose[i]; groups.setdefault(("map", mapped) if mapped is not None else ("plot", plot) if plot is not None else ("own", i), []).append(b)
    for pieces in groups.values():
        left = [b for b in pieces if from_state[b["id"]]["style"] != "plain" and "record" not in from_state[b["id"]]]
        if not left: continue
        tallest = max(left, key=lambda b: (b["height"], b["id"])); wall = guess_wall(from_state[tallest["id"]]["style"], min(b["id"] for b in left))
        wall = next((fix[b["id"]]["wall"] for b in left if "wall" in fix.get(b["id"], {})), wall)      # corrected by hand for one piece: the whole building follows
        for b in left: from_state[b["id"]]["wall"] = wall
        seen = next((fix[b["id"]]["seen"] for b in left if "seen" in fix.get(b["id"], {})), None)
        for b in left if seen else (): from_state[b["id"]]["seen"] = seen
    churches = json.loads((ROOT / "data/overrides/building-records.json").read_text())["churches"]
    (BUILD / "fronts-state.json").write_text(json.dumps({"licence": "State of Connecticut GIS Office, assessor records 2025 (CC0)", "styles": STYLES, "materials": MATERIALS, "churches": {k: c["front"] for k, c in churches.items()}, "buildings": from_state}))
    (BUILD / "fronts-osm.json").write_text(json.dumps({"licence": "ODbL, (c) OpenStreetMap contributors", "buildings": from_osm}))
    log("guessed walls:", dict(Counter(v["wall"][0] for v in from_state.values() if "wall" in v)))
    log("with recorded walls:", sum("record" in v for v in from_state.values()))
    log("styles:", dict(Counter(v["style"] for v in from_state.values())), "| no record:", sum(1 for v in from_state.values() if not v["use"]), "| on the loop:", len(rows))
    write_list(rows)


BLOCK = (("South Frontage Road, York Street to College Street", "Metres east of York Street"), ("York Street, South Frontage Road to Cedar Street", "Metres south of South Frontage Road"),
         ("Cedar Street, Congress Avenue to York Street", "Metres north-west of Congress Avenue"), ("Congress Avenue, College Street to Cedar Street", "Metres south-west of College Street"),
         ("Cedar Street, Congress Avenue to Gilbert Street", "Metres south-east of Congress Avenue"), ("Gilbert Street, Cedar Street to Howard Avenue", "Metres south-west of Cedar Street"),
         ("Howard Avenue, Gilbert Street to Congress Avenue", "Metres north-west of Gilbert Street"), ("Congress Avenue, Cedar Street to Howard Avenue", "Metres south-west of Cedar Street"),
         ("York Street, South Frontage Road to Elm Street", "Metres north of South Frontage Road"), ("Elm Street, York Street to College Street", "Metres east of York Street"))


def side(a, v, long, deep):
    """Which street a building faces, and how far along it is."""
    if a < 0 and deep <= v <= 0: return "College Street, west side", "Metres north of Chapel Street", -v
    if a > long and deep <= v <= 0: return "Church Street, east side", "Metres north of Chapel Street", -v
    return ("Chapel Street, south side" if v > 0 else "Elm Street, north side"), "Metres east of College Street", a


def walls_in_words(v):
    if "record" in v: return f"{v['record']['address']}: {v['record']['walls']} ({v['record']['kind']}, {v['record']['date']})"
    return {"none": "painted or plain", "brick": "brick", "stone": "cut stone", "granite": "smooth panels"}[v["wall"][0]] + (f" (photograph, {v['seen']})" if "seen" in v else " (**guessed**)") if "wall" in v else ""


def write_list(rows):
    drawn = {i: m for m in json.loads((ROOT / "data/overrides/landmarks.json").read_text())["landmarks"] for i in m["replaces"]}
    out = ["# Building styles round the loop", "", "Written by `pipeline/fronts.py`. Do not edit by hand. Corrections go in `data/overrides/building-styles.json`, or just tell Claude.", "",
           "Every style is **our guess** from age, use and height. The state's shapes cut some real buildings into several pieces, so one building can have more than one row. A minus means just past the corner.",
           "Walls marked **guessed** are only likely for the age and use. The others come from a source, listed at the end with its year, or from a dated photograph of part of the building, listed in `data/overrides/building-styles.json`. Fronts may have changed since, the match to our shapes is ours, and so is every colour.",
           "\"1900\" is very common in the state's records, so it may only mean \"old\".", ""]
    for street in ("Chapel Street, south side", "Church Street, east side", "Elm Street, north side", "College Street, west side", "College Street south of Chapel, west side", "College Street south of Chapel, east side", *(b[0] for b in BLOCK)):
        here = sorted((r for r in rows if r[0] == street), key=lambda r: r[2])
        out += [f"## {street}", "", f"| {here[0][1]} | Name on the map | Year built | Use in the state's records | Height | Floors | Style | Walls | Shape |", "|---|---|---|---|---|---|---|---|---|"]
        for _, _, along, b, name, o, v in here:
            use = " ".join((v["use"] or "none").split("  ")[0].split()).lower(); shown = "plain (a church on the map)" if o.get("church") else v["style"]
            out.append(f"| {along:.0f} | {name} | {v['year'] or 'unknown'} | {use} | {b['height']:.0f} m | {o.get('floors') or v['floors']}{' (mapped)' if o.get('floors') else ''} | {shown} | {walls_in_words(v) if b['id'] not in drawn else ('modelled from measured drawings (' if 'HABS' in drawn[b['id']]['survey'] else 'modelled from ') + drawn[b['id']]['survey'] + ', ' + str(drawn[b['id']]['drawn']) + (')' if 'HABS' in drawn[b['id']]['survey'] else '')} | `{b['id']}` |")
        out.append("")
    d = json.loads((ROOT / "data/overrides/building-records.json").read_text()); used = {}
    for b in d["buildings"]: used.setdefault(b["source"], []).append(b["address"])
    for k, c in d["churches"].items(): used.setdefault(c["source"], []).append(k.split("-")[1].title() + " Church")
    out += ["## Where the walls come from", "", "Only facts were used, never the text or pictures. An official record is a National Register form. A local page is weaker.", "", "| Kind | Source | Year | For |", "|---|---|---|---|"]
    out += [f"| {s['kind']} | [{s['name']}]({s['url']}){'. Note: ' + s['note'] if 'note' in s else ''} | {s['recorded']} | {', '.join(dict.fromkeys(used[k]))} |" for k, s in d["sources"].items()] + [""]
    (ROOT / "docs/building-styles.md").write_text("\n".join(out)); log("docs/building-styles.md")


if __name__ == "__main__":
    main()
