"""Step 1e: the extra map for York Street, from South Frontage Road to Elm Street, and for Elm Street back to College. About 17 MB.

Nearly everything is inside what we hold. The view from York and Chapel reaches past it in one corner to the west, so only that
corner is fetched. Nothing that was downloaded before is replaced, and the streets built from it cannot change.
"""
import json
import math

from common import log, fetch, local_to_sp
from fetch import ARCGIS, RASTER
from fetch_college import CITY, envelope, raster

WEST = (948716, 672872, 949296, 673840)                                               # State Plane feet: the corner we do not hold
NEAR = (949122, 671678, 951400, 674127)                                               # the two streets, for plots, meters and bus stops
OSM_BOX = "-72.9367,41.3078,-72.9359,41.3104"
LINE = [(-693, 344), (-606, 189), (-549, 85), (-472, -52), (-335, -301), (-88, -164)]  # York at South Frontage, George, Crown, Chapel, Elm, then Elm at College: only for placing the photos


def photos():
    """Aerial photos along the two streets, each about 100 m square."""
    k = 0
    for (ax, az), (bx, bz) in zip(LINE, LINE[1:]):
        n = max(1, round(math.hypot(bx - ax, bz - az) / 95))
        for i in range(n):
            k += 1; x, z = ax + (bx - ax) * (i + .5) / n, az + (bz - az) * (i + .5) / n
            (e0, n0), (e1, n1) = local_to_sp(x - 52, z + 52), local_to_sp(x + 52, z - 52)
            raster("images/Ortho_2023_CTspNAD83_2011", f"state/york-photo-{k}.tif", .5, [math.floor(e0 / 4) * 4, math.floor(n0 / 4) * 4, math.ceil(e1 / 4) * 4, math.ceil(n1 / 4) * 4], "Aerial photos 2023, York and Elm Streets", bands="0,1,2")


def main():
    log("OpenStreetMap, west corner"); fetch(f"https://api.openstreetmap.org/api/0.6/map?bbox={OSM_BOX}", "osm/york-west.osm", layer="OpenStreetMap extract, York Street")
    log("State layers, west corner")
    for service, name, layer in (("2D_Building_Footprints/FeatureServer/0", "footprints", "2D building footprints 2023"), ("Impervious_Surface_Land_Connecticut_2023/FeatureServer/1", "impervious", "Impervious surface 2023")):
        p = fetch(f"{ARCGIS}/{service}/query", f"state/{name}-york-west.json", params=envelope(WEST, outFields="*", orderByFields="OBJECTID"), layer=layer)
        assert not json.loads(p.read_text()).get("exceededTransferLimit"), "more records than one reply holds"
    raster("elevation/Statewide2023_CTspNAD83_2011", "state/dem-6-0.tif", 2, WEST, "Bare-earth DEM 2023")
    raster("elevation/MaxSurfaceHeight_2023", "state/surface-6-0.tif", 4, WEST, "Maximum surface height 2023")
    log("Plots"); fetch(f"{ARCGIS}/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query", "state/plots-york.json", params=envelope(NEAR, outFields="AYB,State_Use,State_Use_Description"), layer="Plots and assessor records 2025")
    log("City records")
    fetch(f"{CITY}/Metered_Parking_Spaces_view/FeatureServer/0/query", "city/meters-york.json", params=envelope(NEAR, outFields="objectid,meternum,meterspec,zone_,post_num,lz,lz_info"), layer="City parking meter records 2025")
    fetch(f"{CITY}/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query", "city/bus-stops-york.json", params=envelope(NEAR, outFields="objectid,stop_id,stop_name"), layer="City bus stop records 2025")
    log("Aerial photos"); photos()      # every 3D building piece that touches the corner is already in an earlier download


if __name__ == "__main__":
    main()
