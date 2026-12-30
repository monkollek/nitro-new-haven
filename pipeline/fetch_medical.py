"""Step 1c: the extra strip of map for the medical school block (Congress Avenue, Cedar, York and South Frontage). About 20 MB.

The earlier downloads stop about 80 m past York and Cedar Streets, and the view needs 265 m. Only the missing strips are
fetched, so nothing that was downloaded before is replaced, and the streets built from it cannot change.
"""
import json
import math

from common import FT, log, fetch, local_to_sp
from fetch import ARCGIS, RASTER
from fetch_college import CITY, buildings_in, envelope, raster

WEST, SOUTH = (948180, 669752, 948936, 672888), (948936, 669752, 951164, 669944)      # State Plane feet: left of and below what we hold
NEAR = (948700, 670500, 950400, 672300)                                               # the block itself, for plots, meters and bus stops
OSM_BOXES = {"west": "-72.9393,41.2981,-72.9360,41.3080", "south": "-72.9360,41.2981,-72.9270,41.2992"}
CORNERS = [(-457, 488), (-547, 647), (-632, 679), (-746, 446), (-693, 344)]           # College, Congress, Cedar, York, South Frontage: only for placing the photos


def photos():
    """Aerial photos along the four new streets, each about 100 m square."""
    k = 0
    for (ax, az), (bx, bz) in zip(CORNERS[1:], CORNERS[2:] + CORNERS[:1]):
        n = max(1, round(math.hypot(bx - ax, bz - az) / 95))
        for i in range(n):
            k += 1; x, z = ax + (bx - ax) * (i + .5) / n, az + (bz - az) * (i + .5) / n
            (e0, n0), (e1, n1) = local_to_sp(x - 52, z + 52), local_to_sp(x + 52, z - 52)
            raster("images/Ortho_2023_CTspNAD83_2011", f"state/medical-photo-{k}.tif", .5, [math.floor(e0 / 4) * 4, math.floor(n0 / 4) * 4, math.ceil(e1 / 4) * 4, math.ceil(n1 / 4) * 4], "Aerial photos 2023, medical school block", bands="0,1,2")


def main():
    for k, b in OSM_BOXES.items():
        log(f"OpenStreetMap, {k} strip"); fetch(f"https://api.openstreetmap.org/api/0.6/map?bbox={b}", f"osm/medical-{k}.osm", layer="OpenStreetMap extract, medical school block")
    for i, k, b in ((3, "west", WEST), (4, "south", SOUTH)):
        log(f"State layers, {k} strip")
        for service, name, layer in (("2D_Building_Footprints/FeatureServer/0", "footprints", "2D building footprints 2023"), ("Impervious_Surface_Land_Connecticut_2023/FeatureServer/1", "impervious", "Impervious surface 2023")):
            p = fetch(f"{ARCGIS}/{service}/query", f"state/{name}-medical-{k}.json", params=envelope(b, outFields="*", orderByFields="OBJECTID"), layer=layer)
            assert not json.loads(p.read_text()).get("exceededTransferLimit"), "more records than one reply holds"
        raster("elevation/Statewide2023_CTspNAD83_2011", f"state/dem-{i}-0.tif", 2, b, "Bare-earth DEM 2023")
        raster("elevation/MaxSurfaceHeight_2023", f"state/surface-{i}-0.tif", 4, b, "Maximum surface height 2023")
    log("Plots"); fetch(f"{ARCGIS}/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query", "state/plots-medical.json", params=envelope(NEAR, outFields="AYB,State_Use,State_Use_Description"), layer="Plots and assessor records 2025")
    log("City records")
    fetch(f"{CITY}/Metered_Parking_Spaces_view/FeatureServer/0/query", "city/meters-medical.json", params=envelope(NEAR, outFields="objectid,meternum,meterspec,zone_,post_num,lz,lz_info"), layer="City parking meter records 2025")
    fetch(f"{CITY}/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query", "city/bus-stops-medical.json", params=envelope(NEAR, outFields="objectid,stop_id,stop_name"), layer="City bus stop records 2025")
    log("Aerial photos"); photos()
    log("3D buildings"); buildings_in((WEST, SOUTH), "leaves-medical")


if __name__ == "__main__":
    main()
