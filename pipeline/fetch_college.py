"""Step 1b: the extra strip of map for College Street, from Chapel Street to Congress Avenue. About 15 MB.

The first download stopped 65 m past Congress Avenue, and the view needs 265 m. Only the missing strips are fetched, so
nothing that was downloaded before is replaced, and the streets built from it cannot change.
"""
import json
import math

from common import FT, RAW, STATE_PLANE, fetch, log, sp_to_lonlat
from fetch import ARCGIS, RASTER, SCENE

SOUTH, WEST = (948936, 669944, 951688, 670656), (948936, 670656, 949280, 673404)   # State Plane feet: below and left of the first download
NEAR = (949500, 670500, 951300, 672900)                                           # the street itself, for plots, meters and bus stops
CITY = "https://gis.newhavenct.gov/server/rest/services/Hosted"
OSM_BOX = "-72.9365,41.2992,-72.9245,41.3002"


def envelope(b, **more):
    return {"where": "1=1", "geometry": ",".join(map(str, b)), "geometryType": "esriGeometryEnvelope", "inSR": STATE_PLANE,
            "outSR": STATE_PLANE, "spatialRel": "esriSpatialRelIntersects", "returnGeometry": "true", "f": "json", **more}


def raster(service, dest, cell, b, layer, bands=None):
    p = {"bbox": ",".join(map(str, b)), "bboxSR": STATE_PLANE, "imageSR": STATE_PLANE, "size": f"{round((b[2] - b[0]) / cell)},{round((b[3] - b[1]) / cell)}",
         "format": "tiff", "interpolation": "RSP_BilinearInterpolation" if bands else "RSP_NearestNeighbor", "compression": "LZ77", "f": "image", "pixelType": "U8" if bands else "F32"}
    if bands: p["bandIds"] = bands
    return fetch(f"{RASTER}/{service}/ImageServer/exportImage", dest, params=p, layer=layer)


def photos():
    """Seven aerial photos down the street, each about 100 m square."""
    from street import CHAPEL, Frame, crossing_point
    from layers import load_osm
    from common import local_to_sp
    import numpy as np
    osm = load_osm(); fr = Frame([crossing_point(osm, "Chapel Street", s) for s in CHAPEL])
    for k in range(1, 8):
        x0, z0, x1, z1 = fr.rect(-30, -20 + k * 95, 30, 75 + k * 95).bounds
        (e0, n0), (e1, n1) = local_to_sp(x0, z1), local_to_sp(x1, z0)
        raster("images/Ortho_2023_CTspNAD83_2011", f"state/college-photo-{k}.tif", .5, [math.floor(e0 / 4) * 4, math.floor(n0 / 4) * 4, math.ceil(e1 / 4) * 4, math.ceil(n1 / 4) * 4], "Aerial photos 2023, College Street", bands="0,1,2")


def buildings_in(strips, name):
    """The 3D pieces that touch these strips and that no earlier download holds."""
    from pyproj import Transformer
    merc = Transformer.from_crs(4269, 3857, always_xy=True); boxes = []
    for b in strips:
        q = [merc.transform(*sp_to_lonlat(e, n)) for e in (b[0], b[2]) for n in (b[1], b[3])]
        boxes.append((min(p[0] for p in q), min(p[1] for p in q), max(p[0] for p in q), max(p[1] for p in q)))
    have = {l["index"] for f in (RAW / "state/buildings3d").glob("leaves*.json") if f.stem != name for l in json.loads(f.read_text())}; pages = {}

    def node(i):
        p = i // 64
        if p not in pages: pages[p] = json.loads(fetch(f"{SCENE}/nodepages/{p}", f"state/buildings3d/page-{p}.json", layer="3D buildings index").read_text())["nodes"]
        return pages[p][i % 64]

    todo, new = [0], []
    while todo:
        nd = node(todo.pop()); c = nd["obb"]["center"]; r = math.sqrt(sum(v * v for v in nd["obb"]["halfSize"]))
        if not any(c[0] + r >= b[0] and c[0] - r <= b[2] and c[1] + r >= b[1] and c[1] - r <= b[3] for b in boxes): continue
        if nd.get("children"): todo += nd["children"]
        elif nd.get("mesh") and nd["index"] not in have:
            fetch(f"{SCENE}/nodes/{nd['mesh']['geometry']['resource']}/geometries/0", f"state/buildings3d/node-{nd['index']}.bin", layer="3D buildings mesh")
            new.append({"index": nd["index"], "center": c, "mesh": nd["mesh"]})
    (RAW / f"state/buildings3d/{name}.json").write_text(json.dumps(new)); log(f"  3D buildings: {len(new)} more pieces")


def main():
    log("OpenStreetMap strip"); fetch(f"https://api.openstreetmap.org/api/0.6/map?bbox={OSM_BOX}", "osm/college-south.osm", layer="OpenStreetMap extract, College Street")
    for k, b in (("south", SOUTH), ("west", WEST)):
        log(f"State layers, {k} strip"); i = {"south": 1, "west": 2}[k]
        for service, name, layer in (("2D_Building_Footprints/FeatureServer/0", "footprints", "2D building footprints 2023"), ("Impervious_Surface_Land_Connecticut_2023/FeatureServer/1", "impervious", "Impervious surface 2023")):
            p = fetch(f"{ARCGIS}/{service}/query", f"state/{name}-college-{k}.json", params=envelope(b, outFields="*", orderByFields="OBJECTID"), layer=layer)
            assert not json.loads(p.read_text()).get("exceededTransferLimit"), "more records than one reply holds"
        raster("elevation/Statewide2023_CTspNAD83_2011", f"state/dem-{i}-0.tif", 2, b, "Bare-earth DEM 2023")
        raster("elevation/MaxSurfaceHeight_2023", f"state/surface-{i}-0.tif", 4, b, "Maximum surface height 2023")
    log("Plots"); fetch(f"{ARCGIS}/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query", "state/plots-college.json", params=envelope(NEAR, outFields="AYB,State_Use,State_Use_Description"), layer="Plots and assessor records 2025")
    log("City records")
    fetch(f"{CITY}/Metered_Parking_Spaces_view/FeatureServer/0/query", "city/meters-college.json", params=envelope(NEAR, outFields="objectid,meternum,meterspec,zone_,post_num,lz,lz_info"), layer="City parking meter records 2025")
    fetch(f"{CITY}/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query", "city/bus-stops-college.json", params=envelope(NEAR, outFields="objectid,stop_id,stop_name"), layer="City bus stop records 2025")
    log("Aerial photos"); photos()
    log("3D buildings"); buildings_in((SOUTH, WEST), "leaves-college")


if __name__ == "__main__":
    main()
