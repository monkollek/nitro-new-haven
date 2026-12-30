"""Step 1d: the extra strip of map for the block round the Anlyan Center (Cedar, Gilbert, Howard and Congress). About 13 MB.

The earlier downloads stop about 140 m south of Gilbert Street, and the view needs 265 m. Only the missing strip is fetched,
so nothing that was downloaded before is replaced, and the streets built from it cannot change.
"""
import json
import math

from common import log, fetch, local_to_sp
from fetch import ARCGIS, RASTER
from fetch_college import CITY, buildings_in, envelope, raster

SOUTH = (948180, 669328, 950516, 669752)                                              # State Plane feet: below what we hold
NEAR = (948700, 670050, 949900, 671200)                                               # the block itself, for plots, meters and bus stops
OSM_BOX = "-72.9393,41.2978,-72.9300,41.2981"
CORNERS = [(-632, 679), (-613, 729), (-752, 852), (-779, 736)]                        # Congress at Cedar, Cedar at Gilbert, Gilbert at Howard, Howard at Congress: only for placing the photos


def photos():
    """Aerial photos along the four new streets, each about 100 m square."""
    k = 0
    for (ax, az), (bx, bz) in zip(CORNERS, CORNERS[1:] + CORNERS[:1]):
        n = max(1, round(math.hypot(bx - ax, bz - az) / 95))
        for i in range(n):
            k += 1; x, z = ax + (bx - ax) * (i + .5) / n, az + (bz - az) * (i + .5) / n
            (e0, n0), (e1, n1) = local_to_sp(x - 52, z + 52), local_to_sp(x + 52, z - 52)
            raster("images/Ortho_2023_CTspNAD83_2011", f"state/anlyan-photo-{k}.tif", .5, [math.floor(e0 / 4) * 4, math.floor(n0 / 4) * 4, math.ceil(e1 / 4) * 4, math.ceil(n1 / 4) * 4], "Aerial photos 2023, Anlyan Center block", bands="0,1,2")


def main():
    log("OpenStreetMap, south strip"); fetch(f"https://api.openstreetmap.org/api/0.6/map?bbox={OSM_BOX}", "osm/anlyan-south.osm", layer="OpenStreetMap extract, Anlyan Center block")
    log("State layers, south strip")
    for service, name, layer in (("2D_Building_Footprints/FeatureServer/0", "footprints", "2D building footprints 2023"), ("Impervious_Surface_Land_Connecticut_2023/FeatureServer/1", "impervious", "Impervious surface 2023")):
        p = fetch(f"{ARCGIS}/{service}/query", f"state/{name}-anlyan-south.json", params=envelope(SOUTH, outFields="*", orderByFields="OBJECTID"), layer=layer)
        assert not json.loads(p.read_text()).get("exceededTransferLimit"), "more records than one reply holds"
    raster("elevation/Statewide2023_CTspNAD83_2011", "state/dem-5-0.tif", 2, SOUTH, "Bare-earth DEM 2023")
    raster("elevation/MaxSurfaceHeight_2023", "state/surface-5-0.tif", 4, SOUTH, "Maximum surface height 2023")
    log("Plots"); fetch(f"{ARCGIS}/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query", "state/plots-anlyan.json", params=envelope(NEAR, outFields="AYB,State_Use,State_Use_Description"), layer="Plots and assessor records 2025")
    log("City records")
    fetch(f"{CITY}/Metered_Parking_Spaces_view/FeatureServer/0/query", "city/meters-anlyan.json", params=envelope(NEAR, outFields="objectid,meternum,meterspec,zone_,post_num,lz,lz_info"), layer="City parking meter records 2025")
    fetch(f"{CITY}/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query", "city/bus-stops-anlyan.json", params=envelope(NEAR, outFields="objectid,stop_id,stop_name"), layer="City bus stop records 2025")
    log("Aerial photos"); photos()
    log("3D buildings"); buildings_in((SOUTH,), "leaves-anlyan")


if __name__ == "__main__":
    main()
