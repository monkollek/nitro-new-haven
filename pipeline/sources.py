"""Step 12: keep the list of every download, data/downloads.json, and write data/SOURCES.md from it.

New downloads are found by the notes saved beside them in data/raw/. A file that has been removed stays on the list, so
pipeline/download.py can fetch it again.
"""
import collections
import hashlib
import html
import json
import re

from common import RAW, ROOT, study_area
from download import full_url, mb

ODBL = "Open Database License 1.0 (ODbL). Credit \"© OpenStreetMap contributors\". Databases derived from it must stay under ODbL."
OPEN = "No restrictions on access or use, per the state metadata. Credit requested."
INFO = {
    "OpenStreetMap extract": ("OpenStreetMap contributors", ODBL, "https://www.openstreetmap.org/copyright"),
    "2D building footprints 2023": ("Connecticut GIS Office / Dewberry", "CC0", "https://www.arcgis.com/home/item.html?id=9b1f400d896845b482463be3b4530f10"),
    "Impervious surface 2023": ("Connecticut GIS Office / Ecopia AI", "CC0", "https://www.arcgis.com/home/item.html?id=47852599266047c69a0a017dd42462cc"),
    "Bare-earth DEM 2023": ("Connecticut GIS Office / Dewberry, served by CT ECO", OPEN, "https://cteco.uconn.edu/download/metadata/CT_DEM_2023_metadata.htm"),
    "Maximum surface height 2023": ("Connecticut GIS Office / Dewberry, served by CT ECO", OPEN + " Taken from the same lidar project's metadata; this raster has no page of its own.", "https://maps.cteco.uconn.edu/data/flight2023/"),
    "Aerial photos 2023": ("Connecticut GIS Office / Dewberry, served by CT ECO", OPEN, "https://cteco.uconn.edu/download/metadata/CT_ortho_2023_metadata.htm"),
    "Plots and assessor records 2025": ("Connecticut GIS Office and the City of New Haven's assessor", "CC0. Only the outline, year built and use were requested. No names, addresses or prices.", "https://catalog.data.gov/dataset/connecticut-cama-and-parcel-layer-2025"),
    "City parking meter records 2025": ("City of New Haven, Transportation, Traffic and Parking; kept by its IT GIS office", "Approved by the city \"to be used for public consumption\", with no special restrictions. For planning only, not a survey. The city accepts no liability.", "https://gis.newhavenct.gov/server/rest/services/Hosted/Metered_Parking_Spaces_view/FeatureServer"),
    "City bus stop records 2025": ("City of New Haven, Transportation, Traffic and Parking; kept by its IT GIS office", "Same terms as the parking meter records. No CTtransit name or logo is used.", "https://gis.newhavenct.gov/server/rest/services/Hosted/New_Haven_Bus_Stops_(View)/FeatureServer"),
    "3D buildings": ("Connecticut GIS Office / Dewberry", OPEN, "https://cteco.uconn.edu/download/metadata/CT_Statewide_3DBuildings_2023.xml"),
    "Surface photos": ("Lennart Demes, ambientCG", "CC0. Credit is optional, and given on the credits screen.", "https://docs.ambientcg.com/license/"),
    "Stone photo": ("Rob Tuytel, Poly Haven", "CC0. Credit is optional, and given on the credits screen.", "https://polyhaven.com/license"),
    "Historic building record": ("National Park Service, National Register of Historic Places (Chapel Street Historic District, nomination form, listed 1984)", "Public record. The file states no terms of reuse. Only facts about walls, floors and bays were used, never its text, drawings or photographs. The other records and pages about walls were read online, and are listed at the end of `docs/building-styles.md`.", "https://npgallery.nps.gov/AssetDetail/NRIS/84001123"),
    "Landmark drawings and photographs": ("Historic American Buildings Survey, National Park Service, kept by the Library of Congress", "No known restrictions on images made by the U.S. Government. Images copied from other sources may be restricted. Only sizes were read from them: no drawing or photograph is in the game.", "https://www.loc.gov/rr/print/res/114_habs.html"),
    "Trinity Church photos": ("Sean Dudley and Z3lvs, on Wikimedia Commons, taken in July and October 2023", "Public domain and CC0. Credit is optional, and given on the credits screen. Only sizes, shapes and colours were read from them: no photograph is in the game.", "https://commons.wikimedia.org/wiki/Category:Trinity_Church_on_the_Green"),
    "Phelps Hall photos": ("Detroit Photographic Company and Detroit Publishing Company, about 1900 and 1901, on Wikimedia Commons", "Public domain. Credit is optional, and given on the credits screen. Only sizes, shapes and colours were read from them: no photograph is in the game.", "https://commons.wikimedia.org/wiki/Category:Phelps_Hall"),
    "Sky photo": ("Greg Zaal and Jarod Guest, Poly Haven", "CC0. Credit is optional, and given on the credits screen.", "https://polyhaven.com/license"),
    "Connecticut Hall drawings and photographs": ("Historic American Buildings Survey, 1934, from copies on Wikimedia Commons", "Public domain, as US government work. Used only to read sizes; not in the game.", "https://commons.wikimedia.org/wiki/Category:Connecticut_Hall_(Yale_University)"),
    "Old Campus hall photos": ("Gunnar Klack, Francisco Anzola, Nick Allen, GK tramrunner229, Roman Eugeniusz, Jdbrandt, Kenneth C. Zirkel, Pascal Walschots, m10229, Z3lvs, Gill Engineering Company, Yale University Manuscripts & Archives, the Rijksmuseum, and the architect's drawing of Farnam Hall, all on Wikimedia Commons, and the Detroit Publishing Company, kept by the Library of Congress", "CC BY-SA 4.0 (Klack, Zirkel), CC BY-SA 3.0 (Allen, GK tramrunner229, Roman Eugeniusz, one by Jdbrandt), CC BY 2.5 (one by GK tramrunner229), CC BY 2.0 (Anzola, Walschots, m10229), CC0 or public domain (the rest). Credit is given on the credits screen. The distant street view was copied from the Lost New England site; the Library's own record of it could not be checked. Only sizes, shapes and colours were read from them: no drawing or photograph is in the game.", "https://creativecommons.org/licenses/by-sa/4.0/"),
    "College Street building photos": ("ajay_suresh (2024), Kenneth C. Zirkel (2025) and Wobbanight (2025), on Wikimedia Commons, and a photograph of 1926 shared by CharmaineZoe's Marvelous Melange on Flickr", "CC BY 2.0 (ajay_suresh, CharmaineZoe's Marvelous Melange), CC BY-SA 4.0 (Zirkel): credit required, and given on the credits screen. CC0 (Wobbanight). Only sizes, shapes and colours were read from them: no photograph is in the game.", "https://commons.wikimedia.org/wiki/Category:College_Street_(New_Haven,_Connecticut)"),
    "York Street building photos": ("ajay_suresh (2024), Kenneth C. Zirkel (2025), Z3lvs (2023), Carol M. Highsmith (2011) and Ragesoss (2006), on Wikimedia Commons", "CC BY 2.0 (ajay_suresh) and CC BY-SA 4.0 (Kenneth C. Zirkel): credit required, and given on the credits screen. CC0 (Z3lvs). Public domain (Carol M. Highsmith, Ragesoss). Only sizes, shapes and colours were read from them: no photograph is in the game.", "https://commons.wikimedia.org/wiki/File:Yale_School_of_Architecture_(54105136637).jpg"),
    "Medical school building photos": ("Raf2016 (2007 and 2012), YNHHEditor (2010), Emilie Foyer (2011), ajay_suresh (2024) and Wobbanight (2025), and a book of the school from 1922, on Wikimedia Commons", "CC BY-SA 4.0 (Raf2016), CC BY-SA 3.0 (YNHHEditor, Emilie Foyer), CC BY 2.0 (ajay_suresh): credit required, and given on the credits screen. CC0 (Wobbanight). No known copyright restrictions (the 1922 book). Only sizes, shapes and colours were read from them: no photograph is in the game.", "https://commons.wikimedia.org/wiki/File:YMS1012_0037_SHM-Edit.jpg"),
    "Car models": ("Comrade1280, on Sketchfab", "CC BY 4.0. Credit required, and given on the credits screen. The shapes were thinned, recoloured, and their lettering left out.", "https://creativecommons.org/licenses/by/4.0/"),
    "Public library drawings and photos": ("The architect's front and section drawings of 1908 and photographs of about 1987, from the Historic American Buildings Survey, and a photograph of 2024 by ajay_suresh, all on Wikimedia Commons", "Public domain, except the 2024 photograph: CC BY 2.0, credit required, and given on the credits screen. Only sizes, shapes and colours were read from them: no drawing or photograph is in the game.", "https://creativecommons.org/licenses/by/2.0/"),
    "County courthouse photos": ("A photograph of 2024 by ajay_suresh and an old postcard, on Wikimedia Commons", "The 2024 photograph is CC BY 2.0, credit required, and given on the credits screen. The postcard is in the public domain. Only sizes, shapes and colours were read from them: neither is in the game.", "https://creativecommons.org/licenses/by/2.0/"),
    "Battell Chapel photos": ("Z3lvs, 2023, and the Rijksmuseum, about 1890, on Wikimedia Commons", "CC0. Credit is optional, and given on the credits screen. Only sizes, shapes and colours were read from them: no photograph is in the game.", "https://creativecommons.org/publicdomain/zero/1.0/"),
    "Passing car sounds": ("Soundholder, on Freesound", "CC BY 3.0. Credit required, and given on the credits screen. Cut to short loops.", "https://creativecommons.org/licenses/by/3.0/"),
    "Waiting bus sound": ("Rylius, on Freesound", "CC BY 4.0. Credit required, and given on the credits screen. Cut to a short loop.", "https://creativecommons.org/licenses/by/4.0/"),
    "Distant traffic sound": ("jjjeahh, on Freesound", "CC0. Credit is optional, and given on the credits screen. Cut to a short loop.", "https://creativecommons.org/publicdomain/zero/1.0/"),
    "Trailer font": ("The Barlow Project Authors, from Google Fonts", "SIL Open Font License 1.1. Free to use and share; the licence travels with the font in src/trailer/font/. Not in the finished game.", "https://openfontlicense.org/"),
    "National Geodetic Survey marks": ("NOAA National Geodetic Survey", "US government work, public domain. Used only to check positions.", "https://geodesy.noaa.gov/datasheets/"),
}


LIST = ROOT / "data" / "downloads.json"
MAP, ART, REF = "rebuilding the map", "remaking one asset", "reference only"
# For each source: a short name for the layer, what needs it, and what it is used for
USE = {
    "OpenStreetMap extract": ("osm", MAP, "Streets, crossings, trees, stairs, benches, names and one-way directions"),
    "2D building footprints 2023": ("footprints", MAP, "Outlines of the buildings"),
    "Impervious surface 2023": ("paved", MAP, "Roads, sidewalks and driveways"),
    "Bare-earth DEM 2023": ("ground-height", MAP, "Height of the ground"),
    "Maximum surface height 2023": ("surface-height", MAP, "Heights of buildings and trees"),
    "Aerial photos 2023": ("aerial", REF, "Tracing road lines and trees, and checking positions. What was traced is in data/overrides/"),
    "Plots and assessor records 2025": ("plots", MAP, "Age and use of buildings, for the style of their windows"),
    "City parking meter records 2025": ("meters", MAP, "Where the parking meters stand, and the parking spaces beside them"),
    "City bus stop records 2025": ("bus-stops", MAP, "Where the bus stops stand"),
    "3D buildings": ("buildings3d", MAP, "Shape and height of buildings where the other heights are unclear"),
    "Surface photos": ("textures", ART, "The road, sidewalk, grass, bark, brick and fallen leaf pictures in public/looks/"),
    "Stone photo": ("textures", ART, "The stone picture in public/looks/"),
    "Sky photo": ("textures", ART, "The sky picture in public/looks/"),
    "Historic building record": ("records", REF, "Wall materials of buildings, noted in data/overrides/building-records.json"),
    "Car models": ("cars", ART, "The cars and buses in public/traffic/cars.bin"),
    "Passing car sounds": ("sounds", ART, "Sounds in public/traffic/"), "Waiting bus sound": ("sounds", ART, "Sounds in public/traffic/"),
    "Distant traffic sound": ("sounds", ART, "Sounds in public/traffic/"),
    "Trailer font": ("fonts", ART, "The words in the trailer. A copy is in src/trailer/font/"),
    "National Geodetic Survey marks": ("survey-marks", REF, "Checking our positions against surveyed points, once"),
}
PHOTOS = ("photos", REF, "Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json")
CAMPUS = "bingham welch lawrance farnam vanderbilt connecticut mcclellan linsly-chittenden dwight lanman-wright durfee street phelps".split()
AREAS = {
    "nine-squares": "The first download: the Nine Squares and 100 m round them",
    "college-street": "The extra strip for College Street, from Chapel Street to Congress Avenue",
    "medical": "The extra strips for the medical school block: South Frontage Road, York Street, Cedar Street and Congress Avenue",
    "anlyan": "The extra strip for the block of the Anlyan Center: Cedar Street, Gilbert Street, Howard Avenue and Congress Avenue",
    "york": "The extra strips for York Street, from the parking garage to Elm Street, and for Elm Street back to College Street",
    "green": "Pictures of the landmark buildings round the Green",
    "old-campus": "Pictures of Old Campus and its halls",
    "everywhere": "Cars, sounds, surface pictures and the trailer's font. Not tied to a place",
}


def about(layer): return next(k for k in INFO if layer.startswith(k))
def plain(t): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<div.*?</div>|<[^>]+>", "", t or ""))).strip()


def area_of(path, day):
    p = path.split("/")[2:]
    if p[0] in ("cars", "sounds", "looks", "fonts"): return "everywhere"
    if p[0] == "landmarks":
        if p[1] in ("shubert-theater", "palace-theater", "100-college", "101-college"): return "college-street"
        if p[1] in ("sterling-hall", "anlyan-center", "hospital-front", "public-health", "brady-laboratory"): return "medical"
        if p[1] in ("rudolph-hall", "repertory-theatre", "art-gallery", "harkness-tower"): return "york"
        return "old-campus" if p[1] == "old-campus" or p[1].removesuffix("-hall") in CAMPUS else "green"
    if "york" in p[-1] or re.match(r"(dem|surface)-6-0", p[-1]): return "york"
    if "anlyan" in p[-1] or re.match(r"(dem|surface)-5-0", p[-1]) or (p[1] == "buildings3d" and re.search(r"(?<!\d)(19621|19606|19604)(?!\d)", p[-1])): return "anlyan"
    if "medical" in p[-1] or re.match(r"(dem|surface)-[34]-0", p[-1]) or (p[1] == "buildings3d" and re.search(r"(?<!\d)(19601|19602|19620)(?!\d)", p[-1])): return "medical"
    south = "college" in p[-1] or re.match(r"(dem|surface)-[12]-0", p[-1]) or (p[1] == "buildings3d" and day >= "2026-12-27")
    return "college-street" if south else "nine-squares"


def entry(f, d):
    """One line of the list, from a file and its note."""
    path, b, name = str(f.relative_to(ROOT)), f.read_bytes(), about(d["layer"])
    layer, needed, use = USE.get(name, PHOTOS); page, url = d.get("page"), d["url"]
    if name == "Landmark drawings and photographs": page = url
    direct = [u for u in (d.get("file"), url) if u and u.startswith("https://") and "/wiki/" not in u and "/photos/" not in u and "/3d-models/" not in u and "freesound" not in u and "loc.gov/item" not in u]
    if not page and direct and direct[0] != url: page = url
    if layer == "photos": url = direct[0].split("?utm")[0] if direct else url
    e = {"path": path, "layer": layer, "area": d.get("area") or area_of(path, d["retrieved"][:10]), "source": name, "url": url, "params": d.get("params") or {}}
    if "geodesy" in url: e["agent"] = "Python-urllib/3"          # it answers 404 to unknown names
    if page: e["page"] = page
    for k, v in (("title", d.get("title")), ("author", plain(d.get("author") or d.get("by") if layer == "photos" else "")), ("licence", d.get("licence")), ("taken", plain(d.get("date") or d.get("taken")))):
        if v: e[k] = v
    e.update(retrieved=d["retrieved"], bytes=len(b), sha256=hashlib.sha256(b).hexdigest(), needed=needed, used_for=use, how="fetch")
    if layer in ("cars", "sounds"): e.update(how="by hand", why="the site needs your own sign-in")
    elif not direct: e.update(how="by hand", why="its own address was not written down. Look on this page")
    if (ROOT / f"data/kept/{f.name}.xz").exists(): e.update(how="kept", kept=f"data/kept/{f.name}.xz")          # live services change
    return {"layer": e.pop("layer"), **e} | {"layer": layer, "note_layer": d["layer"]}


def aerial_requests():
    """The 12 aerial photos of the Nine Squares were downloaded on another computer. Their requests can be worked out; their fingerprints cannot."""
    import fetch
    asked = []; keep = fetch.fetch; fetch.fetch = lambda url, dest, params, layer: asked.append((url, dest, params, layer))
    try: fetch.fetch_raster("images/Ortho_2023_CTspNAD83_2011", "state/ortho", 0.5, "Aerial photos 2023", bands="0,1,2")
    finally: fetch.fetch = keep
    layer, needed, use = USE["Aerial photos 2023"]
    return [{"layer": layer, "path": f"data/raw/{dest}", "area": "nine-squares", "source": name, "url": url, "params": params, "retrieved": "2026-12-25", "bytes": None, "sha256": None,
             "needed": needed, "used_for": use, "how": "fetch", "note_layer": name} for url, dest, params, name in asked]


def update():
    """The list as it was, plus or corrected by every file that is here now."""
    old = json.loads(LIST.read_text())["files"] if LIST.exists() else []
    files = {e["path"]: e for e in old} or {e["path"]: e for e in aerial_requests()}
    for n in sorted(RAW.rglob("*.source.json")):
        d = json.loads(n.read_text()); stem = n.name[:-12]
        if "restored" in d: continue                              # download.py wrote it from this list
        if stem == "landmark": here = [f for f in n.parent.iterdir() if f.suffix != ".json"]          # one note for a whole survey
        else: here = [f for f in n.parent.iterdir() if f.is_file() and not f.name.endswith((".json.source.json", ".source.json", ".changed")) and (f.name == stem or (f.suffix != ".json" and f.stem == stem))]
        if not here and str((n.parent / stem).relative_to(ROOT)) not in files and stem != "landmark" and "looks" in n.parts:   # removed before the list was made
            layer, needed, use = USE[about(d["layer"])]; p = str((n.parent / stem).relative_to(ROOT))
            files[p] = {"layer": layer, "path": p, "area": "everywhere", "source": about(d["layer"]), "url": d["url"], "params": d["params"], "retrieved": d["retrieved"], "bytes": d["bytes"], "sha256": d["sha256"], "needed": needed, "used_for": use, "how": "fetch", "note_layer": d["layer"]}
        for f in here:
            e = entry(f, d); was = files.get(e["path"])
            if not was or was["sha256"] != e["sha256"] or (e["how"] == "kept" != was["how"]): files[e["path"]] = e
    for name, area in (("leaves", "nine-squares"), ("leaves-college", "college-street"), ("leaves-medical", "medical"), ("leaves-anlyan", "anlyan")):
        f = RAW / f"state/buildings3d/{name}.json"
        if f.exists():
            b = f.read_bytes(); p = str(f.relative_to(ROOT)); layer, needed, use = USE["3D buildings"]
            files[p] = {"layer": layer, "path": p, "area": area, "source": "3D buildings", "url": "", "params": {}, "retrieved": "2026-12-25" if area == "nine-squares" else "2026-12-27", "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(),
                        "needed": needed, "used_for": "Our own list of the pieces that touch the area, made from the index pages", "how": "rebuilt", "leaves": [l["index"] for l in json.loads(b)], "note_layer": "3D buildings list"}
    files = sorted(files.values(), key=lambda e: e["path"])
    LIST.write_text(json.dumps({"about": "Every file we downloaded for the map, the models and the sounds. Kept by pipeline/sources.py, read by pipeline/download.py. Sizes in bytes; bytes and sha256 are null where we never had the file here.",
                                "limit_mb": 1024, "areas": AREAS, "download_box_state_plane_ft": {"nine-squares": study_area()["download_bbox_state_plane_ft"]}, "files": files}, indent=1, ensure_ascii=False) + "\n")
    return files


def main():
    files = update(); groups = collections.defaultdict(list)
    for e in files: groups[e["source"]].append(e)
    here = sum((ROOT / e["path"]).exists() for e in files)
    out = ["# Sources", "", "Written by `pipeline/sources.py` from `data/downloads.json`. Do not edit by hand.", "",
           "**Playing or building the game needs none of these files.** `npm run dev` and `npm run build` use only `public/`, which is in the version history. The files are for three things:", "",
           f"- **{MAP}:** needed to run the map tools in `pipeline/` again.", f"- **{ART}:** needed only to make that car, sound or picture again.", f"- **{REF}:** no program reads them. Sizes and facts were read from them by eye and written down in `data/overrides/`.", "",
           f"To fetch any of them again, see \"Rebuild from nothing\" in `README.md`. When this page was written, {here} of the {len(files)} files were on this computer.", "", "## Areas", ""]
    out += [f"- **{a}:** {t}" + (f" (State Plane feet, west, south, east, north: {', '.join(map(str, study_area()['download_bbox_state_plane_ft']))})" if a == "nine-squares" else "") for a, t in AREAS.items()]
    out += ["", "In each request below, `geometry` or `bbox` is the exact box asked for.", ""]
    for name in INFO:
        g = groups[name]
        if not g: continue
        who, licence, more = INFO[name]; known = sum(e["bytes"] or 0 for e in g); lost = sum(e["bytes"] is None for e in g)
        out += [f"## {name}", "", f"- From: {who}", f"- Licence: {licence}", f"- Licence or metadata page: {more}", f"- Used for: {g[0]['used_for']}", f"- Needed for: {g[0]['needed']}", f"- {len(g)} file{'s' * (len(g) > 1)}, {mb(known)}" + (f", and {lost} of unknown size (190.5 MB together, downloaded on another computer)" if lost else "")]
        hand = [e for e in g if e["how"] == "by hand"]
        if hand: out.append(f"- **The download script cannot fetch {len(hand)} of these:** {hand[0]['why']}")
        if any(e["how"] == "kept" for e in g): out.append("- This is a live service and can change any day, so the files we used are kept, packed, in `data/kept/`" + (f". Taken out of these copies: {g[0]['taken_out']}" if g[0].get("taken_out") else ""))
        out += ["", "| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |", "|---|---|---|---|---|---|---|"]
        for e in g:
            ask = "made by us from the index pages" if e["how"] == "rebuilt" else f"[{'page' if e['how'] == 'by hand' else 'request'}](<{full_url(e)}>)" + (f", [page](<{e['page']}>)" if e.get("page") and e["page"] != e["url"] else "")
            out.append(f"| `{e['path'][9:]}` | {ask} | {e['area']} | {e['retrieved'][:10]} | {e.get('licence') or 'as above'}{', ' + e['author'].replace('|', '/') if e.get('author') else ''} | {e['bytes'] or 'not recorded'} | {'`' + e['sha256'] + '`' if e['sha256'] else 'not recorded'} |")
        out.append("")
    out += ["## Software", "", "| Package | Licence |", "|---|---|"]
    lock = json.loads((ROOT / "package-lock.json").read_text())["packages"]
    for p in ("three", "earcut", "meshoptimizer", "fflate"):
        out.append(f"| {p} {lock['node_modules/' + p]['version']} | {lock['node_modules/' + p].get('license', 'see package')} |")
    out += ["", "## Not used", "", "- Google Maps, Google Earth and Street View: not allowed by the project rules.",
            "- Yale Urban Resources Initiative street tree inventory: waiting for permission.", ""]
    (ROOT / "data/SOURCES.md").write_text("\n".join(out))
    print(f"  data/downloads.json: {len(files)} files\n  data/SOURCES.md")


if __name__ == "__main__":
    main()
