# Sources

Written by `pipeline/sources.py` from `data/downloads.json`. Do not edit by hand.

**Playing or building the game needs none of these files.** `npm run dev` and `npm run build` use only `public/`, which is in the version history. The files are for three things:

- **rebuilding the map:** needed to run the map tools in `pipeline/` again.
- **remaking one asset:** needed only to make that car, sound or picture again.
- **reference only:** no program reads them. Sizes and facts were read from them by eye and written down in `data/overrides/`.

To fetch any of them again, see "Rebuild from nothing" in `README.md`. When this page was written, 0 of the 346 files were on this computer.

## Areas

- **nine-squares:** The first download: the Nine Squares and 100 m round them (State Plane feet, west, south, east, north: 949280, 670656, 953792, 675056)
- **college-street:** The extra strip for College Street, from Chapel Street to Congress Avenue
- **medical:** The extra strips for the medical school block: South Frontage Road, York Street, Cedar Street and Congress Avenue
- **anlyan:** The extra strip for the block of the Anlyan Center: Cedar Street, Gilbert Street, Howard Avenue and Congress Avenue
- **york:** The extra strips for York Street, from the parking garage to Elm Street, and for Elm Street back to College Street
- **green:** Pictures of the landmark buildings round the Green
- **old-campus:** Pictures of Old Campus and its halls
- **everywhere:** Cars, sounds, surface pictures and the trailer's font. Not tied to a place

In each request below, `geometry` or `bbox` is the exact box asked for.

## OpenStreetMap extract

- From: OpenStreetMap contributors
- Licence: Open Database License 1.0 (ODbL). Credit "© OpenStreetMap contributors". Databases derived from it must stay under ODbL.
- Licence or metadata page: https://www.openstreetmap.org/copyright
- Used for: Streets, crossings, trees, stairs, benches, names and one-way directions
- Needed for: rebuilding the map
- 6 files, 16.2 MB
- This is a live service and can change any day, so the files we used are kept, packed, in `data/kept/`. Taken out of these copies: Contributors' usernames and edit numbers, and phone, fax, email and social media details

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `osm/anlyan-south.osm` | [request](<https://api.openstreetmap.org/api/0.6/map?bbox=-72.9393,41.2978,-72.9300,41.2981>) | anlyan | 2026-12-28 | as above | 230596 | `364601b6225ad9dc51f5593ec7d482a3a866c8f58eeb5449136c148330ac28d8` |
| `osm/college-south.osm` | [request](<https://api.openstreetmap.org/api/0.6/map?bbox=-72.9365,41.2992,-72.9245,41.3002>) | college-street | 2026-12-27 | as above | 372725 | `6250f2c0151cdb4aa3cb99ebf33f657a2a3cd72097c12f7e94e742739093865c` |
| `osm/medical-south.osm` | [request](<https://api.openstreetmap.org/api/0.6/map?bbox=-72.9360,41.2981,-72.9270,41.2992>) | medical | 2026-12-27 | as above | 387647 | `25c46714d7ebe641a24e04e2a187832f23a38ae9d791ad3f3526e2668c21093d` |
| `osm/medical-west.osm` | [request](<https://api.openstreetmap.org/api/0.6/map?bbox=-72.9393,41.2981,-72.9360,41.3080>) | medical | 2026-12-27 | as above | 885827 | `6920efff960974c32ce3c90d5eb20243283a94f88cd914c39378719561debf3e` |
| `osm/new-haven.osm` | [request](<https://api.openstreetmap.org/api/0.6/map?bbox=-72.9360,41.3002,-72.9160,41.3158>) | nine-squares | 2026-12-25 | as above | 14217999 | `3c38032fdbb14e77ac9af7fa73cebb3660caf165c7b568bb6beaf0e3999a4f0b` |
| `osm/york-west.osm` | [request](<https://api.openstreetmap.org/api/0.6/map?bbox=-72.9367,41.3078,-72.9359,41.3104>) | york | 2026-12-28 | as above | 128846 | `1197e926dd724627c2d634b57f7805ec99083837157187e0786bbdda7acd719f` |

## 2D building footprints 2023

- From: Connecticut GIS Office / Dewberry
- Licence: CC0
- Licence or metadata page: https://www.arcgis.com/home/item.html?id=9b1f400d896845b482463be3b4530f10
- Used for: Outlines of the buildings
- Needed for: rebuilding the map
- 7 files, 1.1 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `state/footprints-0.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query?where=1%3D1&geometry=949280%2C670656%2C953792%2C675056&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&outFields=%2A&returnGeometry=true&orderByFields=OBJECTID&resultOffset=0&f=json>) | nine-squares | 2026-12-25 | as above | 700706 | `7c952084a4a86998775242cd0b924dbbb2b0426d4ac234037384ad452acfa41d` |
| `state/footprints-anlyan-south.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query?where=1%3D1&geometry=948180%2C669328%2C950516%2C669752&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | anlyan | 2026-12-28 | as above | 63401 | `073427541040f53938926cbd1acff439854b20ccb9a609996722c9aa23a3d4e8` |
| `state/footprints-college-south.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query?where=1%3D1&geometry=948936%2C669944%2C951688%2C670656&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | college-street | 2026-12-27 | as above | 74675 | `4d412bdaf73d92bc8cd063d128febd8148ea5c13146dae25fbcc731b5032e342` |
| `state/footprints-college-west.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query?where=1%3D1&geometry=948936%2C670656%2C949280%2C673404&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | college-street | 2026-12-27 | as above | 64612 | `0af6929657666b20254f5367d403f5fa8f52aeaa8b4e087e0a666b1349263901` |
| `state/footprints-medical-south.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query?where=1%3D1&geometry=948936%2C669752%2C951164%2C669944&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | medical | 2026-12-27 | as above | 21712 | `63d8764ed0bd544586a60053ffb320b1b8cae08898cd01f3d2301a580b1d133b` |
| `state/footprints-medical-west.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query?where=1%3D1&geometry=948180%2C669752%2C948936%2C672888&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | medical | 2026-12-27 | as above | 149411 | `36d7416eae69fb32b0abbaa58db4dff523ca578efe09ff0ac2001b5622faf461` |
| `state/footprints-york-west.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query?where=1%3D1&geometry=948716%2C672872%2C949296%2C673840&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | york | 2026-12-28 | as above | 39492 | `1e5646d8acf585c05c34f5b83abd4841432db11a9edcdc5b63a5864866d0966a` |

## Impervious surface 2023

- From: Connecticut GIS Office / Ecopia AI
- Licence: CC0
- Licence or metadata page: https://www.arcgis.com/home/item.html?id=47852599266047c69a0a017dd42462cc
- Used for: Roads, sidewalks and driveways
- Needed for: rebuilding the map
- 9 files, 17.3 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `state/impervious-0.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=949280%2C670656%2C953792%2C675056&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&outFields=%2A&returnGeometry=true&orderByFields=OBJECTID&resultOffset=0&f=json>) | nine-squares | 2026-12-25 | as above | 7352332 | `b2d2399e4fa67015d5291e6b310ad69b5bf36e41195bfcbeae939ac587524732` |
| `state/impervious-1.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=949280%2C670656%2C953792%2C675056&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&outFields=%2A&returnGeometry=true&orderByFields=OBJECTID&resultOffset=2000&f=json>) | nine-squares | 2026-12-25 | as above | 1383085 | `304187488004f3d6acf78dead4fd5579a09962015de46c3e38d9e772e0bf4f6d` |
| `state/impervious-2.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=949280%2C670656%2C953792%2C675056&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&outFields=%2A&returnGeometry=true&orderByFields=OBJECTID&resultOffset=4000&f=json>) | nine-squares | 2026-12-25 | as above | 444916 | `3a95ed7f8cb7da8b65e3773d21045dce1cc95e16ef95c61c5a5fad722c9e08f4` |
| `state/impervious-anlyan-south.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=948180%2C669328%2C950516%2C669752&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | anlyan | 2026-12-28 | as above | 1301972 | `553237494ecbf90b9d5e417555e988c68da5a8b2e4efcc53a8ddc161faca2596` |
| `state/impervious-college-south.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=948936%2C669944%2C951688%2C670656&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | college-street | 2026-12-27 | as above | 1619683 | `4f5884ef008eeb94f4ca67fb54ba4b1ea7d737dcc5cb5bfe65cf96dae07b0337` |
| `state/impervious-college-west.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=948936%2C670656%2C949280%2C673404&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | college-street | 2026-12-27 | as above | 1285727 | `acf9741e58c3e5575d5980671dd8abd24d97f123fc737350e1050b8bf85c5db4` |
| `state/impervious-medical-south.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=948936%2C669752%2C951164%2C669944&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | medical | 2026-12-27 | as above | 1081524 | `ee6f75ef9aaf0bba7fb7200cd34cd4ddb6dd352c46311516706a78ba887deae1` |
| `state/impervious-medical-west.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=948180%2C669752%2C948936%2C672888&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | medical | 2026-12-27 | as above | 1721539 | `a149120bea5814ea6fc6bdb4f318173c7e5a813889d7ed5cd73e1694cb7ec488` |
| `state/impervious-york-west.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query?where=1%3D1&geometry=948716%2C672872%2C949296%2C673840&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=%2A&orderByFields=OBJECTID>) | york | 2026-12-28 | as above | 1150231 | `ae67f4378b0a57b5ead53f54b8c0286d6d5f66e97386ec85f69eb4917f25d557` |

## Bare-earth DEM 2023

- From: Connecticut GIS Office / Dewberry, served by CT ECO
- Licence: No restrictions on access or use, per the state metadata. Credit requested.
- Licence or metadata page: https://cteco.uconn.edu/download/metadata/CT_DEM_2023_metadata.htm
- Used for: Height of the ground
- Needed for: rebuilding the map
- 7 files, 26.6 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `state/dem-0-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949280%2C670656%2C953792%2C675056&bboxSR=6434&imageSR=6434&size=2256%2C2200&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | nine-squares | 2026-12-25 | as above | 19553579 | `37599ca70077208b8496ac6fb4a20a8fb758a1c3583a69b6033ac34b836607bd` |
| `state/dem-1-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023_CTspNAD83_2011/ImageServer/exportImage?bbox=948936%2C669944%2C951688%2C670656&bboxSR=6434&imageSR=6434&size=1376%2C356&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | college-street | 2026-12-27 | as above | 1973042 | `478b3c180a21c1528de0f4ca199336806d79276079da3468516a644585679426` |
| `state/dem-2-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023_CTspNAD83_2011/ImageServer/exportImage?bbox=948936%2C670656%2C949280%2C673404&bboxSR=6434&imageSR=6434&size=172%2C1374&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | college-street | 2026-12-27 | as above | 931133 | `864dbc1a40191c5ca6b50a23ffaeba40eed0ae8df50f987aed941a829bcf8fa5` |
| `state/dem-3-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023_CTspNAD83_2011/ImageServer/exportImage?bbox=948180%2C669752%2C948936%2C672888&bboxSR=6434&imageSR=6434&size=378%2C1568&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | medical | 2026-12-27 | as above | 2200677 | `60f422d4d64a24e5e4f84ef6878fb28cae406d1dfd388284b79a8dd22664a428` |
| `state/dem-4-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023_CTspNAD83_2011/ImageServer/exportImage?bbox=948936%2C669752%2C951164%2C669944&bboxSR=6434&imageSR=6434&size=1114%2C96&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | medical | 2026-12-27 | as above | 434990 | `2ac195a5a41c4b9ab3f8632ec93b9caf37695431e257c4e5401181ffeee4e7a3` |
| `state/dem-5-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023_CTspNAD83_2011/ImageServer/exportImage?bbox=948180%2C669328%2C950516%2C669752&bboxSR=6434&imageSR=6434&size=1168%2C212&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | anlyan | 2026-12-28 | as above | 959682 | `004511f39f9d7c6d3af0707f2b5fe07aa32e456abf75c2354215a67744ecf6c5` |
| `state/dem-6-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023_CTspNAD83_2011/ImageServer/exportImage?bbox=948716%2C672872%2C949296%2C673840&bboxSR=6434&imageSR=6434&size=290%2C484&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | york | 2026-12-28 | as above | 534965 | `f162a6976970855a17c380bfd42a6732bcfdfcd1afa204c2235d1073830c2b8f` |

## Maximum surface height 2023

- From: Connecticut GIS Office / Dewberry, served by CT ECO
- Licence: No restrictions on access or use, per the state metadata. Credit requested. Taken from the same lidar project's metadata; this raster has no page of its own.
- Licence or metadata page: https://maps.cteco.uconn.edu/data/flight2023/
- Used for: Heights of buildings and trees
- Needed for: rebuilding the map
- 7 files, 4.4 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `state/surface-0-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer/exportImage?bbox=949280%2C670656%2C953792%2C675056&bboxSR=6434&imageSR=6434&size=1128%2C1100&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | nine-squares | 2026-12-25 | as above | 3231935 | `5d3bc87784de2aa2ad9fe9ea8299aa1cfa175c8bb912d00075ae9d2376dadc9c` |
| `state/surface-1-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer/exportImage?bbox=948936%2C669944%2C951688%2C670656&bboxSR=6434&imageSR=6434&size=688%2C178&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | college-street | 2026-12-27 | as above | 314067 | `a2764b5d915d70eb0eee9509d250f96371e70adddb4770d0b04f734fff99a77d` |
| `state/surface-2-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer/exportImage?bbox=948936%2C670656%2C949280%2C673404&bboxSR=6434&imageSR=6434&size=86%2C687&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | college-street | 2026-12-27 | as above | 158433 | `bbb1ae4c10d1506a65a04b55eb07807dfd074ecbf2564b3b1f548c9e091c40e2` |
| `state/surface-3-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer/exportImage?bbox=948180%2C669752%2C948936%2C672888&bboxSR=6434&imageSR=6434&size=189%2C784&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | medical | 2026-12-27 | as above | 367373 | `63544e4e3d62430253cff86b6a8dfc52d299864b0bb80006dcfe2729da6165f1` |
| `state/surface-4-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer/exportImage?bbox=948936%2C669752%2C951164%2C669944&bboxSR=6434&imageSR=6434&size=557%2C48&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | medical | 2026-12-27 | as above | 69774 | `3a953b28f0063155d991b77678e745be9c30f1e9b4c7f268fe3125759e916c38` |
| `state/surface-5-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer/exportImage?bbox=948180%2C669328%2C950516%2C669752&bboxSR=6434&imageSR=6434&size=584%2C106&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | anlyan | 2026-12-28 | as above | 161971 | `1859233743abf33fd800e36e9fe5131fdeb0e4f2a8699e6ec023f21f52930033` |
| `state/surface-6-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer/exportImage?bbox=948716%2C672872%2C949296%2C673840&bboxSR=6434&imageSR=6434&size=145%2C242&format=tiff&interpolation=RSP_NearestNeighbor&compression=LZ77&f=image&pixelType=F32>) | york | 2026-12-28 | as above | 94065 | `a752bfb3d26e98fc07ff277fa995f7e993a92589a14661c04a4c58ae2e177305` |

## Aerial photos 2023

- From: Connecticut GIS Office / Dewberry, served by CT ECO
- Licence: No restrictions on access or use, per the state metadata. Credit requested.
- Licence or metadata page: https://cteco.uconn.edu/download/metadata/CT_ortho_2023_metadata.htm
- Used for: Tracing road lines and trees, and checking positions. What was traced is in data/overrides/
- Needed for: reference only
- 44 files, 37.4 MB, and 12 of unknown size (190.5 MB together, downloaded on another computer)

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `state/anlyan-photo-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949432%2C670516%2C949776%2C670860&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | anlyan | 2026-12-28 | as above | 1160825 | `e880aa823fd3eeda829e2526efb1c5ad7ba06e8ae2dcdb337addf7184a361573` |
| `state/anlyan-photo-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949348%2C670332%2C949692%2C670680&bboxSR=6434&imageSR=6434&size=688%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | anlyan | 2026-12-28 | as above | 1210883 | `2c3153d1a4a182e9a908b7600e209594da0a170f72f803f739e523cb3c72f0b8` |
| `state/anlyan-photo-3.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949120%2C670132%2C949464%2C670476&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | anlyan | 2026-12-28 | as above | 1173546 | `44925fbbe942d7f34a359168565a2c22cd01a2810f77b828558aeb84766544fd` |
| `state/anlyan-photo-4.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=948960%2C670220%2C949308%2C670568&bboxSR=6434&imageSR=6434&size=696%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | anlyan | 2026-12-28 | as above | 1143727 | `94d31a26d9579cf395095982c948a22ba8676144dcb5ab385c5fb516ddeed0db` |
| `state/anlyan-photo-5.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949036%2C670460%2C949384%2C670804&bboxSR=6434&imageSR=6434&size=696%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | anlyan | 2026-12-28 | as above | 1133988 | `c2bc7646c9e3740960ed459f3d97884f0311bc043233664bc56beecae237ca09` |
| `state/anlyan-photo-6.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949280%2C670552%2C949624%2C670896&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | anlyan | 2026-12-28 | as above | 1111783 | `3481f551ea021e1082ab4bbfdd7e40c94681763c6003073db997cfe5d0e98add` |
| `state/college-photo-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950552%2C672200%2C950880%2C672572&bboxSR=6434&imageSR=6434&size=656%2C744&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | college-street | 2026-12-27 | as above | 1175828 | `a895eb0b10a8737ab0305831d4fe53f2d392b8d538d9dcfda0a5b8bf4d544cba` |
| `state/college-photo-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950396%2C671928%2C950728%2C672304&bboxSR=6434&imageSR=6434&size=664%2C752&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | college-street | 2026-12-27 | as above | 1129205 | `3d20e8a9a9f59050ef2d4557b401fe54d219888b0611b2dca904d74303621ea3` |
| `state/college-photo-3.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950244%2C671660%2C950572%2C672032&bboxSR=6434&imageSR=6434&size=656%2C744&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | college-street | 2026-12-27 | as above | 1141101 | `834cb68fe3fd53fab62f625b45a44b6ebb110c014edfd2488c944b05d3049f0a` |
| `state/college-photo-4.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950092%2C671388%2C950420%2C671760&bboxSR=6434&imageSR=6434&size=656%2C744&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | college-street | 2026-12-27 | as above | 1104802 | `74b8654c76924abcfc896c0d8bbad9f6d61629d4a5025fae2b187ed2c2785ec8` |
| `state/college-photo-5.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949940%2C671116%2C950268%2C671488&bboxSR=6434&imageSR=6434&size=656%2C744&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | college-street | 2026-12-27 | as above | 1221418 | `1710bb8b08c4e261b0dd4712fdd6593edce4ef1658a1845f56e58f5ab4558b99` |
| `state/college-photo-6.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949788%2C670844%2C950116%2C671216&bboxSR=6434&imageSR=6434&size=656%2C744&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | college-street | 2026-12-27 | as above | 1135131 | `2b296bd2b2146fe7331db798366dcef1e85df92ace89c7f0adc9569c71dd0af7` |
| `state/college-photo-7.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949632%2C670572%2C949964%2C670944&bboxSR=6434&imageSR=6434&size=664%2C744&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | college-street | 2026-12-27 | as above | 1208015 | `9af01c181dd615a27208e1dfcae4df0dafa4aae907da9d5456a562c0bd3df9bd` |
| `state/medical-photo-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949540%2C670652%2C949884%2C670996&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1143866 | `4ed6937c123f2c755283e5d838bc271d34c4d913c8ed545beaf08406b11c6433` |
| `state/medical-photo-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949336%2C670728%2C949680%2C671072&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1200443 | `75df9bc1995d1babe23317f38ea608d9cce473c0eb5ebe5d70a8dd197c3f09e2` |
| `state/medical-photo-3.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949212%2C670980%2C949556%2C671328&bboxSR=6434&imageSR=6434&size=688%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1244939 | `9262f8e2126b6879b3e400a0410bc0d6d15a9479370c860abe4b6897c948dbcd` |
| `state/medical-photo-4.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949088%2C671236%2C949432%2C671580&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1169917 | `f67c2f64df86d9610307d7eea4cd00a1e4c8c942c7e41006cd9438952ec68935` |
| `state/medical-photo-5.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949112%2C671532%2C949456%2C671876&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1135678 | `758b3f0d4b13d061f90a6031f0ed0d8bd21c7f2507537b6851296e88e4e71eca` |
| `state/medical-photo-6.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949328%2C671620%2C949672%2C671964&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1148181 | `c8772beef158ef4e8b1da20b4bb6a410fe7527b643e5477b030eed9d88e4c9f6` |
| `state/medical-photo-7.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949584%2C671460%2C949932%2C671808&bboxSR=6434&imageSR=6434&size=696%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1208369 | `95d84afb4cfb872e046d8d56679e12ac9d939d67d2ca7e63bf4f803fc277388e` |
| `state/medical-photo-8.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949844%2C671304%2C950188%2C671648&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | medical | 2026-12-27 | as above | 1204093 | `fe39875ac7d46425055d003ec335d4c41d153b942653af5b21c51e9508ab6870` |
| `state/ortho-0-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949280%2C670656%2C950780.0%2C672156.0&bboxSR=6434&imageSR=6434&size=3000%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-0-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949280%2C672156.0%2C950780.0%2C673656.0&bboxSR=6434&imageSR=6434&size=3000%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-0-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949280%2C673656.0%2C950780.0%2C675056&bboxSR=6434&imageSR=6434&size=3000%2C2800&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-1-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950780.0%2C670656%2C952280.0%2C672156.0&bboxSR=6434&imageSR=6434&size=3000%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-1-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950780.0%2C672156.0%2C952280.0%2C673656.0&bboxSR=6434&imageSR=6434&size=3000%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-1-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950780.0%2C673656.0%2C952280.0%2C675056&bboxSR=6434&imageSR=6434&size=3000%2C2800&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-2-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=952280.0%2C670656%2C953780.0%2C672156.0&bboxSR=6434&imageSR=6434&size=3000%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-2-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=952280.0%2C672156.0%2C953780.0%2C673656.0&bboxSR=6434&imageSR=6434&size=3000%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-2-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=952280.0%2C673656.0%2C953780.0%2C675056&bboxSR=6434&imageSR=6434&size=3000%2C2800&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-3-0.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=953780.0%2C670656%2C953792%2C672156.0&bboxSR=6434&imageSR=6434&size=24%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-3-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=953780.0%2C672156.0%2C953792%2C673656.0&bboxSR=6434&imageSR=6434&size=24%2C3000&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/ortho-3-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=953780.0%2C673656.0%2C953792%2C675056&bboxSR=6434&imageSR=6434&size=24%2C2800&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | nine-squares | 2026-12-25 | as above | not recorded | not recorded |
| `state/york-photo-1.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949272%2C671824%2C949616%2C672172&bboxSR=6434&imageSR=6434&size=688%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1179970 | `3fbc03ed1c9004b74f81ffa114c8adaa29cdeaf885d14a5f4165067237311917` |
| `state/york-photo-10.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950780%2C673588%2C951124%2C673936&bboxSR=6434&imageSR=6434&size=688%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1204406 | `b84a01f9e6dabe6a892fd710db7ef3b01c979725dd61d43b0f7af7798eecacbd` |
| `state/york-photo-11.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=951048%2C673440%2C951392%2C673784&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1156663 | `956911c7da6fbe0b5e67225b25120e94b82fb346a142c656de2f712e6f6d7e4d` |
| `state/york-photo-2.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949412%2C672080%2C949760%2C672424&bboxSR=6434&imageSR=6434&size=696%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1033625 | `eeba573b0aab61798bf01d2d40f4a7bd5a0036bfe8374fc4da6d050027f22268` |
| `state/york-photo-3.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949576%2C672376%2C949924%2C672724&bboxSR=6434&imageSR=6434&size=696%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1212640 | `4873b0eeba7913ca9fcab1b60e0cb589372da4166d0ef5cf94b54d3bc2da6825` |
| `state/york-photo-4.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949736%2C672660%2C950080%2C673004&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1133001 | `3d11292209658a3344249dc364689f227a1161d12874b651cff6577bf632021f` |
| `state/york-photo-5.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=949860%2C672884%2C950204%2C673228&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1172144 | `3818a671e9e6cc4733fbfa2a54675782ce0c61443f4b42ab9514f3aed05d8465` |
| `state/york-photo-6.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950000%2C673132%2C950344%2C673480&bboxSR=6434&imageSR=6434&size=688%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1164833 | `ac76a5100e58803e25ffd15d8fb9a7416cbdfcb605cca3f3ed3cbf7de630ec82` |
| `state/york-photo-7.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950148%2C673404%2C950492%2C673752&bboxSR=6434&imageSR=6434&size=688%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1212708 | `752e0c57b09eb25531cefe5832d61485fbe78a6c2b814a1c6b88de66f2a6d38c` |
| `state/york-photo-8.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950300%2C673676%2C950644%2C674024&bboxSR=6434&imageSR=6434&size=688%2C696&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1216675 | `75098e18d93f6c81cec3deca99a73d777dd38dce72c59b0a13347bfca4d9c791` |
| `state/york-photo-9.tif` | [request](<https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer/exportImage?bbox=950508%2C673740%2C950852%2C674084&bboxSR=6434&imageSR=6434&size=688%2C688&format=tiff&interpolation=RSP_BilinearInterpolation&compression=LZ77&f=image&pixelType=U8&bandIds=0%2C1%2C2>) | york | 2026-12-28 | as above | 1189757 | `216c26d00d35a8033c878118e3de507d8a04d43b5bb687f49ff161634835670f` |

## Plots and assessor records 2025

- From: Connecticut GIS Office and the City of New Haven's assessor
- Licence: CC0. Only the outline, year built and use were requested. No names, addresses or prices.
- Licence or metadata page: https://catalog.data.gov/dataset/connecticut-cama-and-parcel-layer-2025
- Used for: Age and use of buildings, for the style of their windows
- Needed for: rebuilding the map
- 5 files, 0.4 MB
- This is a live service and can change any day, so the files we used are kept, packed, in `data/kept/`

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `state/plots-0.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query?where=1%3D1&geometry=%7B%22xmin%22%3A+950682%2C+%22ymin%22%3A+672061%2C+%22xmax%22%3A+952382%2C+%22ymax%22%3A+673766%2C+%22spatialReference%22%3A+%7B%22wkid%22%3A+6434%7D%7D&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&outFields=AYB%2CState_Use%2CState_Use_Description&returnGeometry=true&f=json>) | nine-squares | 2026-12-25 | as above | 89264 | `77b209709a3f1d2384005cb0cc33ba2f5a1433fb7ac127608ca38f267e4b5db4` |
| `state/plots-anlyan.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query?where=1%3D1&geometry=948700%2C670050%2C949900%2C671200&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=AYB%2CState_Use%2CState_Use_Description>) | anlyan | 2026-12-28 | as above | 20562 | `886c6bdb7d51b71f3890fe9e01dc86b643b3bcd8e7c9f083e28d0b92899b2c25` |
| `state/plots-college.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query?where=1%3D1&geometry=949500%2C670500%2C951300%2C672900&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=AYB%2CState_Use%2CState_Use_Description>) | college-street | 2026-12-27 | as above | 131632 | `45c993658f1d5ac1c23452cbd1d89cbbf7ecf84a0444ecb5e5eb2b099aacb56c` |
| `state/plots-medical.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query?where=1%3D1&geometry=948700%2C670500%2C950400%2C672300&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=AYB%2CState_Use%2CState_Use_Description>) | medical | 2026-12-27 | as above | 37795 | `f1caa764cd47d5f272be5182502cc32a4b41b5b1922f06e2a8e3613baa86758e` |
| `state/plots-york.json` | [request](<https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query?where=1%3D1&geometry=949122%2C671678%2C951400%2C674127&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=AYB%2CState_Use%2CState_Use_Description>) | york | 2026-12-28 | as above | 147663 | `fcf5b10f343b4b08f269bbbc44032a7698f71769d5775fb225072b2a22e60d53` |

## City parking meter records 2025

- From: City of New Haven, Transportation, Traffic and Parking; kept by its IT GIS office
- Licence: Approved by the city "to be used for public consumption", with no special restrictions. For planning only, not a survey. The city accepts no liability.
- Licence or metadata page: https://gis.newhavenct.gov/server/rest/services/Hosted/Metered_Parking_Spaces_view/FeatureServer
- Used for: Where the parking meters stand, and the parking spaces beside them
- Needed for: rebuilding the map
- 5 files, 0.3 MB
- This is a live service and can change any day, so the files we used are kept, packed, in `data/kept/`

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `city/meters-anlyan.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/Metered_Parking_Spaces_view/FeatureServer/0/query?where=1%3D1&geometry=948700%2C670050%2C949900%2C671200&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cmeternum%2Cmeterspec%2Czone_%2Cpost_num%2Clz%2Clz_info>) | anlyan | 2026-12-28 | as above | 33400 | `1dbb38decb3953e8a7e165deac877df6543df2890de09b3932ba859213b0f805` |
| `city/meters-college.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/Metered_Parking_Spaces_view/FeatureServer/0/query?where=1%3D1&geometry=949500%2C670500%2C951300%2C672900&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cmeternum%2Cmeterspec%2Czone_%2Cpost_num%2Clz%2Clz_info>) | college-street | 2026-12-27 | as above | 78484 | `62476baa2dac9163c5345e247bdb57b318150b3e4ee405c9caf3e3f7a2c36739` |
| `city/meters-medical.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/Metered_Parking_Spaces_view/FeatureServer/0/query?where=1%3D1&geometry=948700%2C670500%2C950400%2C672300&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cmeternum%2Cmeterspec%2Czone_%2Cpost_num%2Clz%2Clz_info>) | medical | 2026-12-27 | as above | 42560 | `a41791f1b992370b8a7ca43cb33f6f8d7899ccec6c8bafe55ea50f1f2777400e` |
| `city/meters-york.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/Metered_Parking_Spaces_view/FeatureServer/0/query?where=1%3D1&geometry=949122%2C671678%2C951400%2C674127&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cmeternum%2Cmeterspec%2Czone_%2Cpost_num%2Clz%2Clz_info>) | york | 2026-12-28 | as above | 145531 | `cc5c1d1007895c0826f3294dfc7409130736aec300e8c3654265bb7a702c0816` |
| `city/meters.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/Metered_Parking_Spaces_view/FeatureServer/0/query?where=1%3D1&geometry=%7B%22rings%22%3A+%5B%5B%5B950777.7349967124%2C+672700.5019610864%5D%2C+%5B951321.2871127904%2C+673667.0723723395%5D%2C+%5B952288.0609423311%2C+673123.4058637255%5D%2C+%5B951744.5088262531%2C+672156.8354524724%5D%2C+%5B950777.7349967124%2C+672700.5019610864%5D%5D%5D%2C+%22spatialReference%22%3A+%7B%22wkid%22%3A+6434%7D%7D&geometryType=esriGeometryPolygon&inSR=6434&spatialRel=esriSpatialRelIntersects&outFields=objectid%2Cmeternum%2Cmeterspec%2Czone_%2Cpost_num%2Clz%2Clz_info&outSR=6434&f=json>) | nine-squares | 2026-12-25 | as above | 44409 | `3ae00741b37a591b0df7cad602a8363c524ae6dbf63268c31c79d38c88598d18` |

## City bus stop records 2025

- From: City of New Haven, Transportation, Traffic and Parking; kept by its IT GIS office
- Licence: Same terms as the parking meter records. No CTtransit name or logo is used.
- Licence or metadata page: https://gis.newhavenct.gov/server/rest/services/Hosted/New_Haven_Bus_Stops_(View)/FeatureServer
- Used for: Where the bus stops stand
- Needed for: rebuilding the map
- 5 files, 0.0 MB
- This is a live service and can change any day, so the files we used are kept, packed, in `data/kept/`

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `city/bus-stops-anlyan.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query?where=1%3D1&geometry=948700%2C670050%2C949900%2C671200&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cstop_id%2Cstop_name>) | anlyan | 2026-12-28 | as above | 1192 | `fd9b290f5ea4fcdb26d9c08eeb4da0467a6fdd349da9a5c5d3c00275a048a1c4` |
| `city/bus-stops-college.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query?where=1%3D1&geometry=949500%2C670500%2C951300%2C672900&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cstop_id%2Cstop_name>) | college-street | 2026-12-27 | as above | 3337 | `b3ccd9577aa616cb2032c462f9ecf3de5d148780423fa9dd21d395a228f1d4fd` |
| `city/bus-stops-medical.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query?where=1%3D1&geometry=948700%2C670500%2C950400%2C672300&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cstop_id%2Cstop_name>) | medical | 2026-12-27 | as above | 2624 | `c32b56aa8ec552ad660848a975a21b603137768d8d0152bcca0c35086e1c9bf7` |
| `city/bus-stops-york.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query?where=1%3D1&geometry=949122%2C671678%2C951400%2C674127&geometryType=esriGeometryEnvelope&inSR=6434&outSR=6434&spatialRel=esriSpatialRelIntersects&returnGeometry=true&f=json&outFields=objectid%2Cstop_id%2Cstop_name>) | york | 2026-12-28 | as above | 3430 | `f9e301fe011c7a3e7a1f442b1e52e7980e2648ba0ce0b2204960dba770b321e0` |
| `city/bus-stops.json` | [request](<https://gis.newhavenct.gov/server/rest/services/Hosted/New_Haven_Bus_Stops_%28View%29/FeatureServer/0/query?where=1%3D1&geometry=%7B%22rings%22%3A+%5B%5B%5B950777.7349967124%2C+672700.5019610864%5D%2C+%5B951321.2871127904%2C+673667.0723723395%5D%2C+%5B952288.0609423311%2C+673123.4058637255%5D%2C+%5B951744.5088262531%2C+672156.8354524724%5D%2C+%5B950777.7349967124%2C+672700.5019610864%5D%5D%5D%2C+%22spatialReference%22%3A+%7B%22wkid%22%3A+6434%7D%7D&geometryType=esriGeometryPolygon&inSR=6434&spatialRel=esriSpatialRelIntersects&outFields=objectid%2Cstop_id%2Cstop_name&outSR=6434&f=json>) | nine-squares | 2026-12-25 | as above | 2588 | `3b0127e42ff1f6eb4b6d6566d61b4651f635f05000626f860cdc4644328909eb` |

## 3D buildings

- From: Connecticut GIS Office / Dewberry
- Licence: No restrictions on access or use, per the state metadata. Credit requested.
- Licence or metadata page: https://cteco.uconn.edu/download/metadata/CT_Statewide_3DBuildings_2023.xml
- Used for: Shape and height of buildings where the other heights are unclear
- Needed for: rebuilding the map
- 84 files, 59.8 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `state/buildings3d/layer.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0>) | nine-squares | 2026-12-25 | as above | 26619 | `c43e2e9fde5e34af3e17fb81ca7986dab4f8681a06789496364742bd426f7a48` |
| `state/buildings3d/leaves-anlyan.json` | made by us from the index pages | anlyan | 2026-12-27 | as above | 768 | `f4c92136a330912e610ae99ebd5acf7c5d66e110aaa66cd7d5fe62b83ed88c95` |
| `state/buildings3d/leaves-college.json` | made by us from the index pages | college-street | 2026-12-27 | as above | 1529 | `308e3cd219e7b26b461e3f35635521ac9b4aee06b3526129285592699505c693` |
| `state/buildings3d/leaves-medical.json` | made by us from the index pages | medical | 2026-12-27 | as above | 768 | `6422b6f209172aa6428ae2a9bb98dd4c82b713f4c0638ca4906215fd7b83f7c6` |
| `state/buildings3d/leaves.json` | made by us from the index pages | nine-squares | 2026-12-25 | as above | 10929 | `c9c73162e3880b1c10de03806ad70de44065a7551f7e8a48d757fe540781fb2e` |
| `state/buildings3d/node-14795.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1072/geometries/0>) | college-street | 2026-12-27 | as above | 1212680 | `d86625ffe18303c3d70d09c2ca545a2bdb1820414890eab86d3b5535c5351842` |
| `state/buildings3d/node-14844.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1186/geometries/0>) | nine-squares | 2026-12-25 | as above | 1366428 | `2265b47f4e01e60ea7f19f462fd48c17ddaf7bd099f5088c390d276f0073fa50` |
| `state/buildings3d/node-14845.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1188/geometries/0>) | nine-squares | 2026-12-25 | as above | 1396288 | `9936cb62b619a4fd65d1cc705e88b1593cf04d94bc66c668da465242ebb79391` |
| `state/buildings3d/node-14853.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1160/geometries/0>) | nine-squares | 2026-12-25 | as above | 2151712 | `427b9e6c4991d71705cc70d91e02bd8bcebccfa28be7554d14eaf3399536e52e` |
| `state/buildings3d/node-14854.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1164/geometries/0>) | nine-squares | 2026-12-25 | as above | 1230356 | `2d8a246adc30c4c55efe27b31c106abef5ebe036086a1b8c767cd650a4ce0de1` |
| `state/buildings3d/node-14857.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1176/geometries/0>) | nine-squares | 2026-12-25 | as above | 2064740 | `e138399249ebb840e592634822386f9d26655b6d4bc9c4e047aead240d5d4dcd` |
| `state/buildings3d/node-14859.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1198/geometries/0>) | nine-squares | 2026-12-25 | as above | 515484 | `49193f02aa2f5998ec766d9633104313a6d7a4051badf7972384e44d110d52d6` |
| `state/buildings3d/node-14861.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1199/geometries/0>) | nine-squares | 2026-12-25 | as above | 1851948 | `d0a4acf22f2a62805ef49029555343dd9c0abc3620ab63a3fe89c336d85ce5e0` |
| `state/buildings3d/node-14862.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1201/geometries/0>) | nine-squares | 2026-12-25 | as above | 2017976 | `c28997aa25ab1295303a0aa4d63e42a01b32b4dd396b1c527db376d5b0374547` |
| `state/buildings3d/node-19601.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16266/geometries/0>) | medical | 2026-12-27 | as above | 876020 | `fce4818bc5be4a6d01ef643f5da9d05b38afabfbb1872f75e92f864e87b95005` |
| `state/buildings3d/node-19602.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16268/geometries/0>) | medical | 2026-12-27 | as above | 262512 | `fafc28ea41adb91457041850a71d1a9e18f343365345a8168f0b961d399bb863` |
| `state/buildings3d/node-19604.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16253/geometries/0>) | anlyan | 2026-12-28 | as above | 703388 | `97242e8d5223ed50f9cfbcc99a9acaed9aa85989346d44f92feadf64bc697b2e` |
| `state/buildings3d/node-19606.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16255/geometries/0>) | anlyan | 2026-12-28 | as above | 1136164 | `bc5003b521b4dace03c83a09fa0b84e77df6cd81db513c1e5b2bdea935269c93` |
| `state/buildings3d/node-19607.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16229/geometries/0>) | nine-squares | 2026-12-25 | as above | 1340420 | `33f8bd3e6bbe96ab403f52f4b19ce48e43576fe9682e01c2d53a8019403d080e` |
| `state/buildings3d/node-19608.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16228/geometries/0>) | nine-squares | 2026-12-25 | as above | 1542668 | `08b8880a691924794c2dbd9a073d1c4e50a347ebc323bbee187b2aad24e7c1f5` |
| `state/buildings3d/node-19609.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16230/geometries/0>) | nine-squares | 2026-12-25 | as above | 1640732 | `d1a7f6c621379a34e74c316be32926cb939caf54a1bad76ef6ffe99119fc8569` |
| `state/buildings3d/node-19611.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16214/geometries/0>) | college-street | 2026-12-27 | as above | 636668 | `b0bfeb8d85b0fb0b68bcf08088bb5be78555a2ffc49526e1d07985e8d8d8929b` |
| `state/buildings3d/node-19612.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16222/geometries/0>) | nine-squares | 2026-12-25 | as above | 1643420 | `0bdca570f46495f2f41ab8e20ae0a48c201788130afe17c2d7707a04b34acf51` |
| `state/buildings3d/node-19615.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16241/geometries/0>) | nine-squares | 2026-12-25 | as above | 1866436 | `31031533ad3e2056f60222f1eca656fddf725581cf7af2ac62421303d08511d8` |
| `state/buildings3d/node-19616.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16251/geometries/0>) | nine-squares | 2026-12-25 | as above | 1210132 | `6cd7b424217176aa14aeae0c24be359ffd677f3972ca8fbcafb95d74309043e6` |
| `state/buildings3d/node-19620.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16273/geometries/0>) | medical | 2026-12-27 | as above | 558144 | `1ed74670e40012ab0f91700f7e7a8e277020f2e0583e6992757974a2b1a44a52` |
| `state/buildings3d/node-19621.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16271/geometries/0>) | anlyan | 2026-12-28 | as above | 1550880 | `cade390dda514ecede57f34e2a091df0f993c49b6b20fcb3e94e7c375fe098f5` |
| `state/buildings3d/node-19624.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16277/geometries/0>) | college-street | 2026-12-27 | as above | 1153976 | `1edf3ef42af6a701956a07111a69c2021cacf72b406bb46d7c5c7c38dabcbdb3` |
| `state/buildings3d/node-20899.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1165/geometries/0>) | nine-squares | 2026-12-25 | as above | 29508 | `be7d2dbaba53a5018d1bd084942db7bc502636e63e5a05edfc234ef9e20a128f` |
| `state/buildings3d/node-20900.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1167/geometries/0>) | nine-squares | 2026-12-25 | as above | 144052 | `8a87b997024a3d1b0ffdbaf7a3f54a728d8a2945186e094171695103ca07792c` |
| `state/buildings3d/node-20901.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1166/geometries/0>) | nine-squares | 2026-12-25 | as above | 1197772 | `7fc99bf5c82f9713aaec89ff4c416a165fbd73a4d00355f7f7ae98d432118975` |
| `state/buildings3d/node-20902.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1168/geometries/0>) | nine-squares | 2026-12-25 | as above | 1105552 | `a80535a1a11a852105989266bae7a9e49e4dc0ceac28763e477b33e1bb4c736f` |
| `state/buildings3d/node-20903.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1173/geometries/0>) | nine-squares | 2026-12-25 | as above | 447952 | `038b520d49a8c893c67361345ba659cccb58a4073d474220cf9173a700650ab5` |
| `state/buildings3d/node-20904.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1170/geometries/0>) | nine-squares | 2026-12-25 | as above | 1393156 | `da6fba9088d6698d03b1a9a2566f3d1ff96ed06059b7842ca95f47388976a87c` |
| `state/buildings3d/node-20905.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1172/geometries/0>) | nine-squares | 2026-12-25 | as above | 1505288 | `3cae7b250d3c19c132602c40973fe5833d99eed09636cff578c7ea7a47ab4a57` |
| `state/buildings3d/node-20906.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1171/geometries/0>) | nine-squares | 2026-12-25 | as above | 1477220 | `eddec732d585efbf42fd471541d305d5ab9ed59de2c3dd57061c761e8e7edebd` |
| `state/buildings3d/node-21048.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16232/geometries/0>) | nine-squares | 2026-12-25 | as above | 707844 | `95fceddb8b1aecc32f5de246d1a0577d8649f24177528f0daad2674fec4a4a83` |
| `state/buildings3d/node-21049.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16231/geometries/0>) | nine-squares | 2026-12-25 | as above | 1027484 | `3995efc20c5ab67cc2965a10d6b748f075005c0c931a5f4a1cd6a0d93eb1c651` |
| `state/buildings3d/node-21050.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16233/geometries/0>) | nine-squares | 2026-12-25 | as above | 1872876 | `912861d57085181de6fac297edb7abf00fa89685944272e8c8e4f4c49afe7811` |
| `state/buildings3d/node-21051.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16224/geometries/0>) | college-street | 2026-12-27 | as above | 411896 | `6feef642e037bf2ae7f2e87cfc7d5d6b9b3d6ad78fbc2b95497f229f762db5e8` |
| `state/buildings3d/node-21052.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16225/geometries/0>) | college-street | 2026-12-27 | as above | 415288 | `8f840a7a565de03497b17b26f96ddc8b9443ffc569d2648d034ff4f9cdfe8142` |
| `state/buildings3d/node-21053.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16223/geometries/0>) | nine-squares | 2026-12-25 | as above | 1338152 | `986b47350d8da851ae15daa7095ce410bfff85db833ae6efa999048cdc995c8d` |
| `state/buildings3d/node-21054.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16215/geometries/0>) | nine-squares | 2026-12-25 | as above | 489800 | `ee7a24c4a7d176bb8d26b314dece3e861cdd12a6faec4f080077ad65ee52c898` |
| `state/buildings3d/node-21055.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16220/geometries/0>) | college-street | 2026-12-27 | as above | 125492 | `5d9fe3f7251e4499be3e9df98215f32d9add52ba29aa55352a11a4f92b9eeca2` |
| `state/buildings3d/node-21056.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16219/geometries/0>) | nine-squares | 2026-12-25 | as above | 1141868 | `21656440025300b8d34bdded9d5b33a9e71d8a4669c499014e61247173fb9168` |
| `state/buildings3d/node-21058.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16237/geometries/0>) | nine-squares | 2026-12-25 | as above | 59316 | `4ad37ea6f64b2fc3eb0f71477fa25bfb1ac7dd58e9da2061ba0d1811998a0803` |
| `state/buildings3d/node-21059.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16236/geometries/0>) | nine-squares | 2026-12-25 | as above | 480544 | `c7406764e24686f1c852a1a5b43b8515d3ce9cbb136163e472ea8a69919bc211` |
| `state/buildings3d/node-21060.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16238/geometries/0>) | nine-squares | 2026-12-25 | as above | 601340 | `669c692b26ba86f959b145d46cf6eb83df6ebaefcd86231a7619c379095daf6a` |
| `state/buildings3d/node-21061.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16239/geometries/0>) | nine-squares | 2026-12-25 | as above | 1525596 | `b4dd65758e220dbb46b278edd27c09e05b7ebee0e9b97b528850bab0ed1be901` |
| `state/buildings3d/node-21062.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16249/geometries/0>) | nine-squares | 2026-12-25 | as above | 41944 | `cb56fad46eebf9eb1f6d236b4e6d724ef21936beb43004fed8ed1fa0b0d91940` |
| `state/buildings3d/node-21063.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16248/geometries/0>) | nine-squares | 2026-12-25 | as above | 920532 | `4176d80ce4b36f366b165c4f42d1b63d749ce7d9bc0f8c724bc3e9d3fac456de` |
| `state/buildings3d/node-21064.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16242/geometries/0>) | nine-squares | 2026-12-25 | as above | 1896576 | `e4e70d77e12008a96cdfdbd522345a3084b3e2570ce55dd3babbf6319fe019c1` |
| `state/buildings3d/node-21142.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16217/geometries/0>) | nine-squares | 2026-12-25 | as above | 246204 | `1ff1c403e2216ba7e5db2f431ebda35809c041e2c6e00c1804731041438cd293` |
| `state/buildings3d/node-21143.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16216/geometries/0>) | nine-squares | 2026-12-25 | as above | 2922152 | `585c960c02b5f678128235f8a60de59dd9a33a1874c0a1d4f24775fdecdee939` |
| `state/buildings3d/node-21144.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16243/geometries/0>) | nine-squares | 2026-12-25 | as above | 93336 | `6052666447c21217c874c803bf10bfd091ca67fd773ad7d806a4c449e16d5d17` |
| `state/buildings3d/node-21145.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16244/geometries/0>) | nine-squares | 2026-12-25 | as above | 507612 | `9f7c4720438c4cf711e2c23bc3c553a9dcfceede6fe8836d627ad5250ab3c4bc` |
| `state/buildings3d/node-21146.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16245/geometries/0>) | nine-squares | 2026-12-25 | as above | 557880 | `14b87a55d9fe947efbe405ee0793c56276cc02504f7b58621fefe8c7dd6522bc` |
| `state/buildings3d/node-21147.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/16246/geometries/0>) | nine-squares | 2026-12-25 | as above | 1026660 | `dde700a202b76a9b0f90e241a619fd6a750384112ab9c782fd167836b3300169` |
| `state/buildings3d/node-5616.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1190/geometries/0>) | nine-squares | 2026-12-25 | as above | 2027012 | `e9ed3bc82167f383a08f0bc258ff8157267948f05c7d2cf63a88a925e422eb0f` |
| `state/buildings3d/node-5620.bin` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodes/1183/geometries/0>) | nine-squares | 2026-12-25 | as above | 1271768 | `eb7a7c7702e730d7f3a797d117b08871c6040e32908250e427e788bcd3ddfeec` |
| `state/buildings3d/page-0.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/0>) | nine-squares | 2026-12-25 | as above | 33913 | `4e497cb52bd4fb2e495cc197e03a8d3b793f1f5c53b59971f7d793a15a926743` |
| `state/buildings3d/page-1.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/1>) | nine-squares | 2026-12-25 | as above | 33069 | `62d211fc88cbf7147421ad5fb57a8dc31b9c8c3b0b48b0dcb221d2a037e7ca1c` |
| `state/buildings3d/page-12.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/12>) | nine-squares | 2026-12-25 | as above | 33452 | `4a5062aa25f1a126aac0556574b60ce3de102e9539b867b2edd85c7da325f299` |
| `state/buildings3d/page-16.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/16>) | nine-squares | 2026-12-25 | as above | 33607 | `1d49159713b9e9bc3a9b70876259d20995decb2acb42873a7e551b4f2b14297d` |
| `state/buildings3d/page-189.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/189>) | nine-squares | 2026-12-25 | as above | 32801 | `6899d45bcff822269b077b92173096f53a05dcfe9c4863bea2c28b148a654a95` |
| `state/buildings3d/page-2.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/2>) | nine-squares | 2026-12-25 | as above | 33009 | `ff0830e74838494be9e89e64989629b4f63361e971e302e8e449501d73117d3c` |
| `state/buildings3d/page-22.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/22>) | nine-squares | 2026-12-25 | as above | 33777 | `a85c54559e58ec257efcfb2590873e97f15515fa4dddb63d2a80ee9851a2d774` |
| `state/buildings3d/page-230.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/230>) | nine-squares | 2026-12-25 | as above | 31584 | `7c2b2c7d32b5819e9c25e351a7e586fbd035460b8ab35b8bab813ad391705189` |
| `state/buildings3d/page-231.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/231>) | nine-squares | 2026-12-25 | as above | 31586 | `6c75f985d3f98547a7c00c48b029df1de7ea40f8d6f4798192c26ecd9027daf3` |
| `state/buildings3d/page-232.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/232>) | nine-squares | 2026-12-25 | as above | 31706 | `0754ec661dae84a0ee443fe488ff5335e7b00b959a5ffc660c81aa7fcb2b71d8` |
| `state/buildings3d/page-29.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/29>) | nine-squares | 2026-12-25 | as above | 33399 | `f22e03e9ada31aa57ed954f1759aec95e39e8b6034978feb538ce991d8b87278` |
| `state/buildings3d/page-3.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/3>) | nine-squares | 2026-12-25 | as above | 33224 | `d9b11be8afc3e2d4bdfefe652079b1c2145234d526d15d4967b3c242715df0ec` |
| `state/buildings3d/page-306.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/306>) | nine-squares | 2026-12-25 | as above | 31927 | `d3b4215357ab3d8ceb2344a3c6f5ff86b508c03e95eff46ce7eb99c26011762e` |
| `state/buildings3d/page-326.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/326>) | nine-squares | 2026-12-25 | as above | 31488 | `1aebc564fe87cc3d4be29ae44846f6b3cfeec35962c908362177d6928ca19d85` |
| `state/buildings3d/page-328.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/328>) | nine-squares | 2026-12-25 | as above | 31555 | `4d9afee52514a078c61022b0b05653db281dd7deda04d59018e4740f8baa1a0a` |
| `state/buildings3d/page-329.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/329>) | nine-squares | 2026-12-25 | as above | 31569 | `c3427221437d2719787109b02a9a461bb34e0495c00d3494296aadedcc4cd8be` |
| `state/buildings3d/page-330.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/330>) | nine-squares | 2026-12-25 | as above | 17463 | `cd23cfbbfae142be015a05ab595bc0500a3eafa827fd167355714b155af4b518` |
| `state/buildings3d/page-37.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/37>) | nine-squares | 2026-12-25 | as above | 33278 | `051bbd7a206f8b7375be440d13631fc9b3cac60e946db906dc5754d0028da6f2` |
| `state/buildings3d/page-5.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/5>) | nine-squares | 2026-12-25 | as above | 33491 | `d3b299545233b4cf54b158f9f681e9ce4bbaef8e586027dc09b03b8069532cdc` |
| `state/buildings3d/page-67.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/67>) | nine-squares | 2026-12-25 | as above | 33735 | `9bee6035ebc476009c618e45c972e524faa4cedccc66f896ee0092f0b819abb8` |
| `state/buildings3d/page-7.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/7>) | nine-squares | 2026-12-25 | as above | 33467 | `916d77e36970f94d696823703c2bdf5afef61fcd9885890fa9856849410b7780` |
| `state/buildings3d/page-8.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/8>) | nine-squares | 2026-12-25 | as above | 33646 | `3532c6e1f4374f5ef7751e0e4665559b5f904842535517338bf4ef251a63bd9f` |
| `state/buildings3d/page-87.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/87>) | nine-squares | 2026-12-25 | as above | 32932 | `14b6dc201f43aa92a6a48aff4c86365db5994fc64167585db07d444adb45fa57` |
| `state/buildings3d/page-9.json` | [request](<https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0/nodepages/9>) | nine-squares | 2026-12-25 | as above | 33355 | `261e3a64fd62b4b4e7007324095e28040767345c3bd084d2aa3f49b9a7e22f13` |

## Surface photos

- From: Lennart Demes, ambientCG
- Licence: CC0. Credit is optional, and given on the credits screen.
- Licence or metadata page: https://docs.ambientcg.com/license/
- Used for: The road, sidewalk, grass, bark, brick and fallen leaf pictures in public/looks/
- Needed for: remaking one asset
- 9 files, 60.8 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `looks/Asphalt015/Asphalt015_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=Asphalt015_1K-JPG.zip>) | everywhere | 2026-12-28 | as above | 8574862 | `ca1c9bd5d6b228385f3dbfc060e14fe869dedb6c062ed4ab9bfe9e40102c0c62` |
| `looks/Asphalt031/Asphalt031_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=Asphalt031_1K-JPG.zip>) | everywhere | 2026-12-25 | as above | 8699189 | `f98114b8fb083fc65925c3b4568b131e37c9a23357d432a16e59676dbc69f964` |
| `looks/Bark001/Bark001_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=Bark001_1K-JPG.zip>) | everywhere | 2026-12-25 | as above | 5744336 | `a1dbd08cb545b27f42e7208caca06488460de42e27fe34860619d32556e10f60` |
| `looks/Bricks059/Bricks059_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=Bricks059_1K-JPG.zip>) | everywhere | 2026-12-25 | as above | 8271312 | `847dd2e4932563bbb67fdc2bad3cc08db72d74b3e81d242f31b663d8a3ea744b` |
| `looks/Concrete016/Concrete016_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=Concrete016_1K-JPG.zip>) | everywhere | 2026-12-28 | as above | 7177049 | `ec312de0cfa5ce8d97f5319a58551a8240dab1d9c3f045de54579796664aadc3` |
| `looks/Concrete034/Concrete034_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=Concrete034_1K-JPG.zip>) | everywhere | 2026-12-25 | as above | 3657575 | `5839d284d94ffb8d2a56df742ec522b13dd311c52dbd42b8fd33f0409ceedb81` |
| `looks/Grass004/Grass004_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=Grass004_1K-JPG.zip>) | everywhere | 2026-12-25 | as above | 11003149 | `4b63495f459db8481f4d5144e4e9069345c81cf898cc71f2216f5dd3bb344469` |
| `looks/LeafSet008/LeafSet008_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=LeafSet008_1K-JPG.zip>) | everywhere | 2026-12-28 | as above | 4893069 | `6c90329003335c4c697a642edd0337596d3b9e8a5841f3c1710b124cb340b9ea` |
| `looks/LeafSet021/LeafSet021_1K-JPG.zip` | [request](<https://ambientcg.com/get?file=LeafSet021_1K-JPG.zip>) | everywhere | 2026-12-28 | as above | 2765137 | `2ef0246ecedafaf072b32adf66966e21e60f48f247abf60c6906ab544b4ebd1e` |

## Stone photo

- From: Rob Tuytel, Poly Haven
- Licence: CC0. Credit is optional, and given on the credits screen.
- Licence or metadata page: https://polyhaven.com/license
- Used for: The stone picture in public/looks/
- Needed for: remaking one asset
- 2 files, 0.4 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `looks/sandstone_blocks_08/sandstone_blocks_08_diff_1k.jpg` | [request](<https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/sandstone_blocks_08/sandstone_blocks_08_diff_1k.jpg>) | everywhere | 2026-12-25 | as above | 242776 | `0cac65461ba33003b8a27b03c2b87f3393a824a9a98036c4c8de6182a1449369` |
| `looks/sandstone_blocks_08/sandstone_blocks_08_nor_gl_1k.jpg` | [request](<https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/sandstone_blocks_08/sandstone_blocks_08_nor_gl_1k.jpg>) | everywhere | 2026-12-25 | as above | 167040 | `1203d5300dfc717db67220531fcdad75214d48b98d21114a155b3f01d54ab012` |

## Historic building record

- From: National Park Service, National Register of Historic Places (Chapel Street Historic District, nomination form, listed 1984)
- Licence: Public record. The file states no terms of reuse. Only facts about walls, floors and bays were used, never its text, drawings or photographs. The other records and pages about walls were read online, and are listed at the end of `docs/building-styles.md`.
- Licence or metadata page: https://npgallery.nps.gov/AssetDetail/NRIS/84001123
- Used for: Wall materials of buildings, noted in data/overrides/building-records.json
- Needed for: reference only
- 1 file, 1.2 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `records/nrhp-84001123.pdf` | [request](<https://npgallery.nps.gov/NRHP/GetAsset/NRHP/84001123_text>) | nine-squares | 2026-12-25 | as above | 1168822 | `3440c03c553bdc3ca401430f3067a29aaaf4e44cdb106a88987af94c070dd75b` |

## Landmark drawings and photographs

- From: Historic American Buildings Survey, National Park Service, kept by the Library of Congress
- Licence: No known restrictions on images made by the U.S. Government. Images copied from other sources may be restricted. Only sizes were read from them: no drawing or photograph is in the game.
- Licence or metadata page: https://www.loc.gov/rr/print/res/114_habs.html
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 52 files, 22.5 MB
- **The download script cannot fetch 18 of these:** its own address was not written down. Look on this page

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/center-church/data-01.pdf` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0400/ct0423/data/ct0423data.pdf>), [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 404456 | `ea6f93c317cb6edd312406523f75b2cb962a98da1abac65ce4bb81f6f0bc4eb0` |
| `landmarks/center-church/drawings-01.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0400/ct0423/sheet/00001a.tif>), [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 292006 | `a6de62f2ac327164a37c85f27a2ee06dcf6bfedc9be0f44ce64c3c652c328a7d` |
| `landmarks/center-church/drawings-02.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0400/ct0423/sheet/00002a.tif>), [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 386698 | `dd9ed36c31849285ef44e361b11b8222bbcbf40e56d233a516bf279b8b12273b` |
| `landmarks/center-church/drawings-03.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0400/ct0423/sheet/00003a.tif>), [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 382418 | `69fca747bb36eb18353bd3132d1e361c3ec287108654bed485d020f98e241344` |
| `landmarks/center-church/drawings-04.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0400/ct0423/sheet/00004a.tif>), [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 432290 | `4d6feafd28a3b031e8e8be476539c1d602d81c2680c8a5105a5b8f95bc951171` |
| `landmarks/center-church/drawings-05.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0400/ct0423/sheet/00005a.tif>), [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 701376 | `8c555db3be8af566c8789f86e4a73e6de9c82751d4b625f07d85edd1e1b364fc` |
| `landmarks/center-church/photos-01.jpg` | [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 129933 | `adb24f6cc87673042ca9f39930755464747ee9718cc99564810e3c7fc56a6675` |
| `landmarks/center-church/photos-02.jpg` | [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 124017 | `f88ba0aa39c931e76f24c999930a880ef7c72ebe4f4cadd3a6347db5357f29e9` |
| `landmarks/center-church/photos-03.jpg` | [page](<https://www.loc.gov/item/ct0423/>) | green | 2026-12-25 | as above | 259042 | `8b5008683dda3ce22e651121be494c0287f2676b79fd43b3f953c99662bfc7bf` |
| `landmarks/city-hall/data-01.pdf` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/data/ct0067data.pdf>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 187458 | `a998a9e61c8bb7e731a94f2ff1c40b96ee71e6527639584ab54a25c86028fea7` |
| `landmarks/city-hall/drawings-01.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00001a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 668226 | `a8874b1620a8ee2408f1fe3044dfa8f1dda794b6c33268974814d6554db962d6` |
| `landmarks/city-hall/drawings-02.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00002a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 703034 | `014e7df4485d92000ac8f4fdf5abb71b13fbe8ddbebce1d5e0c983d0d6c0ea5b` |
| `landmarks/city-hall/drawings-03.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00003a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 631258 | `de7cf5eb4b036554891470647e4996346100ada0afff1d08e9c2f9e96e1a538d` |
| `landmarks/city-hall/drawings-04.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00004a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 607920 | `b53c59a6091d56068f71139526a5dd1a7312a6c6c54509f8721e3df126d63e62` |
| `landmarks/city-hall/drawings-05.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00005a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 582442 | `ba1a8dd41414fab62e04a2580bed67c749c057c05b171f6d4f12db6d1af25d0b` |
| `landmarks/city-hall/drawings-06.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00006a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 603176 | `6109395bd829318ab1213800f33fd284d6e7bcab4c99124a7696c12a243921fc` |
| `landmarks/city-hall/drawings-07.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00007a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 623164 | `e5d3c8a46cae3aa21e255bd9d3e07e68f2df6cfb910efdc369bfbf6ce78116b2` |
| `landmarks/city-hall/drawings-08.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00008a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 735414 | `b6628917e5f57622b839868c796942abad4dc7671e99a1cb334ebcac6cf74454` |
| `landmarks/city-hall/drawings-09.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00009a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 574062 | `997f9b24b6984cace5c5d06a1af0522f3a562b69557ce5077fccf78aa8ed9372` |
| `landmarks/city-hall/drawings-10.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00010a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 810790 | `9d81b829856de3f7ebae1d9453abce24b112e5190b496487c59e1f1b3fa5283d` |
| `landmarks/city-hall/drawings-11.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00011a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 1357226 | `77ac677d7fad1d3ff4cd455e2f9f56f3c93810253ebc005da9952b1e9f7077fe` |
| `landmarks/city-hall/drawings-12.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0000/ct0067/sheet/00012a.tif>), [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 463814 | `f3519ccffcfb51d21882a4bfcb876bc8b26ef056d3e40a9c209d0ff8dd069257` |
| `landmarks/city-hall/photos-01.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 230201 | `a16e64ba69fe8d4f457dda7da8c18e9a6ff50f37c9e9c25389764bf8403610fd` |
| `landmarks/city-hall/photos-02.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 140998 | `944618e02a96d6d1a0e8d7379f3947b6d2c3d5610b9a1c6e3ae17f9bf848973e` |
| `landmarks/city-hall/photos-03.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 205995 | `26a32f8df4b92c6a7791a24ed81b635bbfb68ddf3ecdd211bef36107cca263fc` |
| `landmarks/city-hall/photos-04.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 185024 | `97cb7df263e115d473d4653e2b9e9fcbd9f4b284b906029007c5b7f252278166` |
| `landmarks/city-hall/photos-05.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 181150 | `3505449aef6e3e403070a228bdc4020a54bbcfe706204d70adf04e7c9fd585b4` |
| `landmarks/city-hall/photos-06.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 136119 | `afea29c6bbe2110be5adc019aef706c0bd86e4cb54e814cfb3c65bda116838a6` |
| `landmarks/city-hall/photos-07.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 174817 | `5d2633f505019e5b1ceefca88b142504b6b0a5e4dc04894dd93896a455cc0cf5` |
| `landmarks/city-hall/photos-08.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 117577 | `1d0acf4ffbed2d0b479e3cddc57fc4838fafa1d314b38dd20576571e69fc0185` |
| `landmarks/city-hall/photos-09.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 156707 | `c1d68cadc0695cf61c0a691c7e2650f1074520f9551f7ae32610b90b3ab4eefd` |
| `landmarks/city-hall/photos-10.jpg` | [page](<https://www.loc.gov/item/ct0067/>) | green | 2026-12-25 | as above | 130289 | `0176f30e4e709d632489ae7f718f9ff47218b4fdc47a9fb5c9d3cefbbeb56ad5` |
| `landmarks/united-church/data-01.pdf` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/data/ct0208data.pdf>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 185324 | `d3aa95c05eabad929c388e9030581cf5b018831e1ce5145ec47ec4b771ac95cb` |
| `landmarks/united-church/drawings-01.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00000a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 249206 | `afeb8b6efde8df53f154f231fa0d654df08feefc30acdcb1365b9e79bb91459c` |
| `landmarks/united-church/drawings-02.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00001a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 541260 | `21a208d7ae83ff6096a3784668185a85e7d70ab9e619672322a9fdca524af65f` |
| `landmarks/united-church/drawings-03.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00002a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 576990 | `9d8ffc070fa54679bc9a389a119cd43d09626b853792c3c72557c9ae1b47f7eb` |
| `landmarks/united-church/drawings-04.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00003a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 484196 | `0ad32882cf182ae9c2a5d0fd471eddee325db6bd0859dc6dcf789cb6c19ee6e5` |
| `landmarks/united-church/drawings-05.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00004a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 789788 | `3ad8d01b29537d93e7efda295bcf84a7d471f3b97a83c7a640ea23be3be09f94` |
| `landmarks/united-church/drawings-06.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00005a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 711550 | `7d1034ea4118da8e27157b20a6be54fb6ef95acd29fa8b64167f272eb5af951a` |
| `landmarks/united-church/drawings-07.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00006a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 660952 | `7c44c9d6afc6e6ea6cb8b2cacb00b304be2040d63ba0616bfcbd362cd7df0843` |
| `landmarks/united-church/drawings-08.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00007a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 798478 | `cd0c72b7b30ed4e626c9fb80aef42c7083925cedac49719279a3f7df6c8a5c8a` |
| `landmarks/united-church/drawings-09.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00008a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 662382 | `2d949df5717502d14844b6e061cd8ecf4011732c0eb337558ec3b260c07f5a80` |
| `landmarks/united-church/drawings-10.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00009a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 568894 | `9d31ffbf2b9cc40c304fd2d63c23e280eeb6fe1258d37be1c130a5745a174844` |
| `landmarks/united-church/drawings-11.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00010a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 566022 | `f2810f046b48370ca87a7cd46894e68ff60cdc9b428605545fd98c0fefb07267` |
| `landmarks/united-church/drawings-12.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00011a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 714644 | `6033c9d639cf2efe3b875fc9c63f16d3dea5860b5667200cc6be85c757f9e429` |
| `landmarks/united-church/drawings-13.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00012a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 594526 | `9b7fb3cc5fc9591d4b1fdc2ac8a93a640f534e149ebdd66205c1046e792aa047` |
| `landmarks/united-church/drawings-14.tif` | [request](<https://tile.loc.gov/storage-services/master/pnp/habshaer/ct/ct0200/ct0208/sheet/00013a.tif>), [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 472078 | `262dd3cc3d96a261d6afa8abc1403ec615176fbb705d5dc2a3c75ac422145880` |
| `landmarks/united-church/photos-01.jpg` | [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 133749 | `3672c633e99ab043155426023bbc51da8a7306c79bea0e845ec02290a36707b0` |
| `landmarks/united-church/photos-02.jpg` | [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 123552 | `e0b9e7fa25ab0200a36d68e1bf40e8307e9fc3683edbce5ba314f6a18a8c6676` |
| `landmarks/united-church/photos-03.jpg` | [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 81491 | `cad78fe2c0352368ad0b2079fb49d04e36c9516b68a1d75b7d7633a2e21a2a3d` |
| `landmarks/united-church/photos-04.jpg` | [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 119043 | `2dc9353c40d7a0abc28ccd8b491542a0d533246fbe581cdb63c37a864948af0c` |
| `landmarks/united-church/photos-05.jpg` | [page](<https://www.loc.gov/item/ct0208/>) | green | 2026-12-25 | as above | 110621 | `48213a358245af246e14f9f63e87d5d03eaa06191a09dea96e8171b41b714524` |

## Trinity Church photos

- From: Sean Dudley and Z3lvs, on Wikimedia Commons, taken in July and October 2023
- Licence: Public domain and CC0. Credit is optional, and given on the credits screen. Only sizes, shapes and colours were read from them: no photograph is in the game.
- Licence or metadata page: https://commons.wikimedia.org/wiki/Category:Trinity_Church_on_the_Green
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 4 files, 35.0 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/trinity-church/back-lawn.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/ba/Trinity_Church_gable_and_lawn%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Trinity_Church_gable_and_lawn,_New_Haven,_Connecticut.jpg>) | green | 2026-12-25 | Public domain, Z3lvs | 6148057 | `e5c48a6277eca72d9ea6ec311b27867f6f349860940ccaa212fc1d5ee9c4a790` |
| `landmarks/trinity-church/back.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/a/af/Trinity_Church_gable_and_window_in_a_wider_facade_view%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Trinity_Church_gable_and_window_in_a_wider_facade_view,_New_Haven,_Connecticut.jpg>) | green | 2026-12-25 | Public domain, Z3lvs | 4121014 | `c6d61b294daa1a5ecf0c93b3d56e03ef4f207f5f781cb0916bf71c94d30999e0` |
| `landmarks/trinity-church/front.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/1/19/Trinity_Church_on_the_Green_-_Oct_23.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Trinity_Church_on_the_Green_-_Oct_23.jpg>) | green | 2026-12-25 | Public domain, Sean Dudley | 17638780 | `38722bd7f1803d82066c6ac27211a5223633fdc2d949432d58dee7821b8cbee8` |
| `landmarks/trinity-church/tower.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/4/49/Trinity_Church_tower_from_New_Haven_Green%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Trinity_Church_tower_from_New_Haven_Green,_New_Haven,_Connecticut.jpg>) | green | 2026-12-25 | CC0, Z3lvs | 7110761 | `b4ed53869322c32ffd26fca3a156b3dc5f1ecb2caf6950c4a17830c344b7f0e8` |

## Phelps Hall photos

- From: Detroit Photographic Company and Detroit Publishing Company, about 1900 and 1901, on Wikimedia Commons
- Licence: Public domain. Credit is optional, and given on the credits screen. Only sizes, shapes and colours were read from them: no photograph is in the game.
- Licence or metadata page: https://commons.wikimedia.org/wiki/Category:Phelps_Hall
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 2 files, 25.9 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/phelps-hall/front.tiff` | [request](<https://upload.wikimedia.org/wikipedia/commons/3/36/Phelps_Hall_and_Gateway%2C_Yale_Coll.%2C_New_Haven%2C_Conn_%28NYPL_b12647398-62441%29.tiff>), [page](<https://commons.wikimedia.org/wiki/File:Phelps_Hall_and_Gateway,_Yale_Coll.,_New_Haven,_Conn_(NYPL_b12647398-62441).tiff>) | old-campus | 2026-12-25 | Public domain, Detroit Publishing Company | 11042740 | `acb28324ef06504a9d8b97223d8deef3a60baba2422feb069dd77013c051591e` |
| `landmarks/phelps-hall/street.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/6/60/Welch_Hall_New_Haven_Green_c1900.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Welch_Hall_New_Haven_Green_c1900.jpg>) | old-campus | 2026-12-25 | Public domain, Detroit Publishing Co. | 14844693 | `525882bd2d6495d3c7bb5d415b268ce173f0649267f6b36451871b8519e35325` |

## Sky photo

- From: Greg Zaal and Jarod Guest, Poly Haven
- Licence: CC0. Credit is optional, and given on the credits screen.
- Licence or metadata page: https://polyhaven.com/license
- Used for: The sky picture in public/looks/
- Needed for: remaking one asset
- 1 file, 20.7 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `looks/kloofendal_48d_partly_cloudy_puresky/kloofendal_48d_partly_cloudy_puresky_4k.hdr` | [request](<https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/kloofendal_48d_partly_cloudy_puresky_4k.hdr>) | everywhere | 2026-12-25 | as above | 20674857 | `3061c00a16ecae748e84fd6c44c04804f539c118bb66325db858bad87b11bf88` |

## Connecticut Hall drawings and photographs

- From: Historic American Buildings Survey, 1934, from copies on Wikimedia Commons
- Licence: Public domain, as US government work. Used only to read sizes; not in the game.
- Licence or metadata page: https://commons.wikimedia.org/wiki/Category:Connecticut_Hall_(Yale_University)
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 17 files, 15.5 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/connecticut-hall/front-1934.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/a/a6/1._HABS_Northeast_Elevation_%28front%29_Connecticut_Hall%2C_Yale_University_New_Haven%2C_CT.jpg>), [page](<https://commons.wikimedia.org/wiki/File:1._HABS_Northeast_Elevation_(front)_Connecticut_Hall,_Yale_University_New_Haven,_CT.jpg>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 3312537 | `30b49a89bbc3c65d8009f777c1233c33d562f758b530f14bbd454e0f9629e967` |
| `landmarks/connecticut-hall/rear-1934.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/0/0c/2._HABS_Southwest_Elevation_%28Rear%29%2C_Connecticut_Hall%2C_Yale_University%2C_New_Haven%2C_CT.jpg>), [page](<https://commons.wikimedia.org/wiki/File:2._HABS_Southwest_Elevation_(Rear),_Connecticut_Hall,_Yale_University,_New_Haven,_CT.jpg>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 3731190 | `7b62402ab3050aaadf32cb4edf13ebe9a4f5692a61c9b5bd682fc252c98f9c5b` |
| `landmarks/connecticut-hall/sheet-01.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/c/c8/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_1_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_1_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 782814 | `5c97eaeb82cc411623036e40211c813b13f90c4c8ab72fac308f9c0c6604efa6` |
| `landmarks/connecticut-hall/sheet-02.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/1/1d/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_2_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_2_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 615358 | `d91d4334add48f3623c0a50f64b2c324067c1de3cdd01f3656c43fd46ebe5713` |
| `landmarks/connecticut-hall/sheet-03.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/7/72/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_3_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_3_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 596482 | `a08386eb690a00716dd4d66a081a237523383de9d350e2718cd559abe01602cd` |
| `landmarks/connecticut-hall/sheet-04.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/d/d3/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_4_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_4_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 532302 | `3cce4701457d629326e7dd340faa7fbceae38409c182d45c47a0bc8b273e7925` |
| `landmarks/connecticut-hall/sheet-05.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/c/c2/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_5_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_5_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 503404 | `d910f8dd0c0e2f0ba8179a0f741a43efb0163a625466b2d0540e1fd73af266e3` |
| `landmarks/connecticut-hall/sheet-06.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/a/aa/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_6_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_6_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 811062 | `5bdb719a78f93200350578f03d5c8e6e32f03a0331ebf05b8046cbad18d3cf7d` |
| `landmarks/connecticut-hall/sheet-07.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/8/84/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_7_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_7_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 612914 | `378819a47bb7dd5f1274bcdaef0f28b17aebca23f7dbf0f7010c7db5cedcfe8c` |
| `landmarks/connecticut-hall/sheet-08.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/9/91/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_8_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_8_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 479018 | `8b2b44de7522370ba8f8e1ae69427a5e7c23edc6871944d9ba9d7c76046e2938` |
| `landmarks/connecticut-hall/sheet-09.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/8/88/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_9_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_9_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 685498 | `56c8bdbc3356e41ce8590503422e207b99607a76748e4a90f10ffa40ef9e3bbb` |
| `landmarks/connecticut-hall/sheet-10.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/f/fa/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_10_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_10_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 685442 | `0e8945812177b0c9934cb9e1069e50d34b34d737d2fec3cf0fffb58c74464065` |
| `landmarks/connecticut-hall/sheet-11.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/7/76/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_11_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_11_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 535400 | `3802b8b68955f9ba21baa0aea0aaaab07215bcebb522cdbe02bc7c9d49bf8131` |
| `landmarks/connecticut-hall/sheet-12.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/e/ed/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_12_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_12_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 392856 | `7453cd7817d9bbade0c3a5d4872b32221e29d3a41d5c30890af89e9697b7e7bd` |
| `landmarks/connecticut-hall/sheet-13.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/5/5a/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_13_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_13_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 395894 | `e28d5c513d838ac090e22b2ebe3abd57842617f210d384283d7a305804d9e3ce` |
| `landmarks/connecticut-hall/sheet-14.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/f/f4/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_14_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_14_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 435752 | `647a97b656bde091e8283ac3822ea5a23ca7bba0ef84b6e1d8f15928ca46ee3b` |
| `landmarks/connecticut-hall/sheet-15.tif` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/b0/Yale_University%2C_Connecticut_Hall%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C6A-_%28sheet_15_of_15%29.tif>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University,_Connecticut_Hall,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,6A-_(sheet_15_of_15).tif>) | old-campus | 2026-12-27 | Public domain, Historic American Buildings Survey | 382358 | `eafb65c027bb6809103be6c95aeb65f9006a2fd520e979ad7a3f5443bee86c27` |

## Old Campus hall photos

- From: Gunnar Klack, Francisco Anzola, Nick Allen, GK tramrunner229, Roman Eugeniusz, Jdbrandt, Kenneth C. Zirkel, Pascal Walschots, m10229, Z3lvs, Gill Engineering Company, Yale University Manuscripts & Archives, the Rijksmuseum, and the architect's drawing of Farnam Hall, all on Wikimedia Commons, and the Detroit Publishing Company, kept by the Library of Congress
- Licence: CC BY-SA 4.0 (Klack, Zirkel), CC BY-SA 3.0 (Allen, GK tramrunner229, Roman Eugeniusz, one by Jdbrandt), CC BY 2.5 (one by GK tramrunner229), CC BY 2.0 (Anzola, Walschots, m10229), CC0 or public domain (the rest). Credit is given on the credits screen. The distant street view was copied from the Lost New England site; the Library's own record of it could not be checked. Only sizes, shapes and colours were read from them: no drawing or photograph is in the game.
- Licence or metadata page: https://creativecommons.org/licenses/by-sa/4.0/
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 31 files, 84.9 MB
- **The download script cannot fetch 1 of these:** a small copy saved by hand. The page has the full-size picture

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/bingham-hall/corner-2014.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/1/13/2014-04-17-Bingham-Hall-Yale-University-Chapel-Street-College-Street-New-Haven-Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:2014-04-17-Bingham-Hall-Yale-University-Chapel-Street-College-Street-New-Haven-Connecticut.jpg>) | old-campus | 2026-12-25 | CC BY-SA 4.0, Gunnar Klack | 748655 | `10ada1f045e84aa83a7e2f8c5a304e6fc71ebcf5d311f445feb41a9474fc429d` |
| `landmarks/bingham-hall/street.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/9/98/Yale4975.JPG>), [page](<https://commons.wikimedia.org/wiki/File:Yale4975.JPG>) | old-campus | 2026-12-25 | CC BY-SA 3.0, GK tramrunner229 | 358775 | `4113d399e2a2c8017800f22ce2132d655710a17cd3ee6438846198e2e913aa6a` |
| `landmarks/bingham-hall/wall-2009.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/1/1d/Yale_Campus_%284138530857%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_Campus_(4138530857).jpg>) | old-campus | 2026-12-25 | CC BY 2.0, Francisco Anzola | 4293324 | `948475562b5df29ad586c2d84e2ed7f84fdcbf02a66c317f493ee225f6f71e4c` |
| `landmarks/connecticut-hall/north-2010.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/6/6a/Connecticut_Hall_Yale_from_north.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Connecticut_Hall_Yale_from_north.jpg>) | old-campus | 2026-12-26 | CC BY 2.0, Pascal Walschots | 2440661 | `47dad30e9b3a072d64f8e38538182715364f40fafb1b7c62d513cf6f37dd042f` |
| `landmarks/durfee-hall/south-1890.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/6/63/Exterieur_van_Durfee_Hall_van_Yale_University_te_New_Haven%2C_RP-F-2001-7-1014-54.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Exterieur_van_Durfee_Hall_van_Yale_University_te_New_Haven,_RP-F-2001-7-1014-54.jpg>) | old-campus | 2026-12-26 | CC0, Rijksmuseum | 2213550 | `60b0715b741a6483b1229d2432484d50bc84541bb7a21d7c3e2fbaeec656cec6` |
| `landmarks/durfee-hall/south-2009.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/e/e4/DurfeeHall.jpg>), [page](<https://commons.wikimedia.org/wiki/File:DurfeeHall.jpg>) | old-campus | 2026-12-26 | Public domain, Jdbrandt at English Wikipedia | 858190 | `55223a3c526bfd13e27ec78e5430cc359b596d7d3bc30bf3f1550e7e61d0b64e` |
| `landmarks/durfee-hall/south-2014.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/f/f4/Durfee_Hall_spring.JPG>), [page](<https://commons.wikimedia.org/wiki/File:Durfee_Hall_spring.JPG>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Nick Allen | 5195052 | `c5fb6747660f219a0b53ad0d13039da8ab1ab5c52263f4888f8b90d823af89d5` |
| `landmarks/dwight-hall/courtyard.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/4/48/YaleOldCampus4937.JPG>), [page](<https://commons.wikimedia.org/wiki/File:YaleOldCampus4937.JPG>) | old-campus | 2026-12-26 | CC BY 2.5, GK tramrunner229 | 409062 | `3afb99ef3c58552ff5b2cb99f6a6edd0f59769f8b63eab977425587007e82db4` |
| `landmarks/dwight-hall/facade-2023.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/bd/Dwight_Hall_chapel_facade%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Dwight_Hall_chapel_facade,_Yale_University,_New_Haven,_Connecticut.jpg>) | old-campus | 2026-12-26 | CC0, Z3lvs | 5872038 | `cf25aeebd8ecdac67700c391a1ae7badb419b786b3371c02dc8e8f0f304d361b` |
| `landmarks/dwight-hall/turret-2023.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/3/3d/Dwight_Hall_copper_turret_and_roof_ornament%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Dwight_Hall_copper_turret_and_roof_ornament,_Yale_University,_New_Haven,_Connecticut.jpg>) | old-campus | 2026-12-26 | CC0, Z3lvs | 4757490 | `cc7b2f1eaf86b26c2cfd173984551e8ec0feb885b1d7a898993d70b31b26dc4e` |
| `landmarks/farnam-hall/courtyard-2014-small.jpg` | [page](<https://commons.wikimedia.org/wiki/File:Farnam_Hall_Yale_University.JPG>) | old-campus | 2026-12-25 | CC BY-SA 3.0, Nick Allen | 177253 | `5702698843471af70a1cb9aa1cc331925af7408734cc3defd7408fd5dc04607c` |
| `landmarks/farnam-hall/drawing-1868.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/b8/Farnam_Hall_by_architect_Russell_Sturgis.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Farnam_Hall_by_architect_Russell_Sturgis.jpg>) | old-campus | 2026-12-25 | Public domain, Russell Sturgis | 97042 | `53ceac6bd3cbc2811688cc2e19361699e9d1d55d0d58b818276063b40aa2eee3` |
| `landmarks/lanman-wright-hall/court-2014.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/7/73/Lanman_Wright_courtyard_elevated.JPG>), [page](<https://commons.wikimedia.org/wiki/File:Lanman_Wright_courtyard_elevated.JPG>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Nick Allen | 4252078 | `b99f00fe344c14d1e51562679c9200c8a727b01ae5d1755e90f6a20c288221d2` |
| `landmarks/lanman-wright-hall/south-2014.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/f/f0/Lanam_Wright_facade_horizontal.JPG>), [page](<https://commons.wikimedia.org/wiki/File:Lanam_Wright_facade_horizontal.JPG>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Nick Allen | 3456042 | `0cd88bc25a889ef701b02bc5ace96d609a891135df5e107ea42984d4bd8846ee` |
| `landmarks/lanman-wright-hall/south-tall-2014.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/9/9a/Lanman_Wright_facade_vertical.JPG>), [page](<https://commons.wikimedia.org/wiki/File:Lanman_Wright_facade_vertical.JPG>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Nick Allen | 4288360 | `36aa4896f55f27fe9a89c1243d89fd2d3e975de1a9f57139be0fa8a073cd33f8` |
| `landmarks/lawrance-hall/courtyard-1895.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/be/Exterieur_van_Lawrence_Hall_en_Farnam_Hall_van_Yale_University_te_New_Haven%2C_RP-F-2001-7-1014-52.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Exterieur_van_Lawrence_Hall_en_Farnam_Hall_van_Yale_University_te_New_Haven,_RP-F-2001-7-1014-52.jpg>) | old-campus | 2026-12-25 | CC0, Rijksmuseum | 2227352 | `190acdafb94fabef3d531cf731f539fcb4a20b4edfa39ecb5871022f7f936d92` |
| `landmarks/lawrance-hall/courtyard-2014.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/1/17/Lawrence_Hall_spring.JPG>), [page](<https://commons.wikimedia.org/wiki/File:Lawrence_Hall_spring.JPG>) | old-campus | 2026-12-25 | CC BY-SA 3.0, Nick Allen | 5298187 | `96458f726b25982d88655becbb3fa1e0efeb3611dc68920e89231e3f1486d362` |
| `landmarks/lawrance-hall/row-1900.jpg` | [request](<https://lostnewengland.com/wp-content/uploads/2019/07/695BF499-04D3-4069-92E9-FD3090E2ACDC.jpeg>), [page](<https://lostnewengland.com/2019/07/old-campus-new-haven-connecticut/>) | old-campus | 2026-12-25 | Library of Congress, Detroit Publishing Company Collection; its own record was not checked, Detroit Publishing Company | 199981 | `01cbde69d26d90265f504cfba35858b8fbf0d9ea25c302c731686d0f0f547a16` |
| `landmarks/linsly-chittenden-hall/chittenden-1895.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/8/8e/Chittenden_Library_and_Reading_Room_Yale_University.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Chittenden_Library_and_Reading_Room_Yale_University.jpg>) | old-campus | 2026-12-26 | Public domain, Gill Engineering Company, New York | 816677 | `c282f6e6d1f9d14badf4b14456104fdce097d7e5fb014fd6599504bac9870f3d` |
| `landmarks/linsly-chittenden-hall/courtyard.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/9/9f/YaleOldCAmpus4936.JPG>), [page](<https://commons.wikimedia.org/wiki/File:YaleOldCAmpus4936.JPG>) | old-campus | 2026-12-26 | CC BY-SA 3.0, GK tramrunner229 | 384391 | `6261b5019ae9376790e686c68eca97ce9f409cdae99249b80696ae1133a1afba` |
| `landmarks/mcclellan-hall/corner-2015.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/f/f8/Downtown%2C_New_Haven%2C_CT%2C_USA_-_panoramio_%2818%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Downtown,_New_Haven,_CT,_USA_-_panoramio_(18).jpg>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Roman Eugeniusz | 4095445 | `0d8afda40c31a044e141923a68a5823fe382bc33cab388b92a601c0294e843c7` |
| `landmarks/mcclellan-hall/pair-2014.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/4/46/McClellan_and_Connecticut_Halls_spring.JPG>), [page](<https://commons.wikimedia.org/wiki/File:McClellan_and_Connecticut_Halls_spring.JPG>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Nick Allen | 5402015 | `918d3adaa8914f91c483c59740aba513b5164ada55be715c34e8ba8d950bf374` |
| `landmarks/old-campus/panorama-2009.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/2/2f/YaleOldCampus2009.jpg>), [page](<https://commons.wikimedia.org/wiki/File:YaleOldCampus2009.jpg>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Jdbrandt at English Wikipedia | 2812256 | `2cfcd1fed542394c6243f142cbeff13a51b805932ac3db388cc8eb8287b0aa4a` |
| `landmarks/street-hall/chapel-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/e/e0/Daffodils_at_Street_Hall%2C_Yale_University.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Daffodils_at_Street_Hall,_Yale_University.jpg>) | old-campus | 2026-12-26 | CC BY-SA 4.0, Kenneth C. Zirkel | 2299669 | `2b1bd8015a3ef22d2d7b6a46f666dbb7df45b0b1e556f4349ffd0647510cee9a` |
| `landmarks/street-hall/corner-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/2/2e/Street_Hall%2C_at_Yale_University.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Street_Hall,_at_Yale_University.jpg>) | old-campus | 2026-12-26 | CC BY-SA 4.0, Kenneth C. Zirkel | 5793122 | `0f77345c1e104d3abe56035075b28c96c92c0f1e590bc75c95c68962d97e3924` |
| `landmarks/street-hall/courtyard-1890.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Street_Hall%2C_Yale_University_ca_1888%E2%80%931894.jpg/3840px-Street_Hall%2C_Yale_University_ca_1888%E2%80%931894.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Street_Hall,_Yale_University_ca_1888%E2%80%931894.jpg>) | old-campus | 2026-12-26 | Public domain, Yale University Manuscripts & Archives | 4340869 | `35df8cac55cb472125ddcb57558ce334a5132a883fd73cb6f6325af59eb279a9` |
| `landmarks/vanderbilt-hall/chapel-1900.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Vanderbilt_Hall%2C_Yale_University%2C_New_Haven%2C_Conn_c1900.jpg/3840px-Vanderbilt_Hall%2C_Yale_University%2C_New_Haven%2C_Conn_c1900.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Vanderbilt_Hall,_Yale_University,_New_Haven,_Conn_c1900.jpg>) | old-campus | 2026-12-26 | Public domain, Detroit Publishing Co. | 2367628 | `f6879b647c761a423884f2bb9e8fb59c698361a512c9b173cbd4d83edb51fc37` |
| `landmarks/vanderbilt-hall/court-2014.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Vanderbilt_Hall_and_courtyard.jpg/3840px-Vanderbilt_Hall_and_courtyard.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Vanderbilt_Hall_and_courtyard.jpg>) | old-campus | 2026-12-26 | CC BY 2.0, Flickr user m10229 | 4315921 | `eb4ff8c3876a375f311ae0069568c9db31acd4637318f6bf8e0b5f707ebf974c` |
| `landmarks/vanderbilt-hall/front-2015.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Downtown%2C_New_Haven%2C_CT%2C_USA_-_panoramio_%2810%29.jpg/3840px-Downtown%2C_New_Haven%2C_CT%2C_USA_-_panoramio_%2810%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Downtown,_New_Haven,_CT,_USA_-_panoramio_(10).jpg>) | old-campus | 2026-12-26 | CC BY-SA 3.0, Roman Eugeniusz | 2501517 | `cea0b47b39f7ccf4897473fdaad86de58f1e49af0eda349a554c0d6c1b5bd36c` |
| `landmarks/vanderbilt-hall/inside-2009.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/bd/ConnHallVanderbiltMclellan.jpg>), [page](<https://commons.wikimedia.org/wiki/File:ConnHallVanderbiltMclellan.jpg>) | old-campus | 2026-12-26 | Public domain, Jdbrandt (talk) (Uploads) | 422968 | `1f71ec3259d141bb213a68570ce62c42ec3771cfa4222912c976d1b786faa253` |
| `landmarks/welch-hall/courtyard-1890.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/3/3a/Exterieur_van_Welch_Hall_van_Yale_University_te_New_Haven%2C_RP-F-2001-7-1014-51.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Exterieur_van_Welch_Hall_van_Yale_University_te_New_Haven,_RP-F-2001-7-1014-51.jpg>) | old-campus | 2026-12-25 | CC0, Rijksmuseum | 2225267 | `68c956e83874d08c76364c4c8351292e298e2bc926243a7e2165a5edfc05ff19` |

## College Street building photos

- From: ajay_suresh (2024), Kenneth C. Zirkel (2025) and Wobbanight (2025), on Wikimedia Commons, and a photograph of 1926 shared by CharmaineZoe's Marvelous Melange on Flickr
- Licence: CC BY 2.0 (ajay_suresh, CharmaineZoe's Marvelous Melange), CC BY-SA 4.0 (Zirkel): credit required, and given on the credits screen. CC0 (Wobbanight). Only sizes, shapes and colours were read from them: no photograph is in the game.
- Licence or metadata page: https://commons.wikimedia.org/wiki/Category:College_Street_(New_Haven,_Connecticut)
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 10 files, 12.7 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/100-college/corner-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/1/1b/100_College_Street.jpg>), [page](<https://commons.wikimedia.org/wiki/File:100_College_Street.jpg>) | college-street | 2026-12-27 | CC0, Wobbanight | 381569 | `4d265d18067a1b30c7ab9e3105d78f24c30be242b4b63031bcba45026b6cc3fc` |
| `landmarks/100-college/front-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/6/62/100_College_Street%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:100_College_Street,_New_Haven,_Connecticut.jpg>) | college-street | 2026-12-27 | CC BY-SA 4.0, Kenneth C. Zirkel | 2805017 | `8029aed5d16eba5c89118246865315cb591f86dc0dbdcfc8288941e5fa930461` |
| `landmarks/101-college/corner-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/8/80/101_College_Street%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:101_College_Street,_New_Haven,_Connecticut.jpg>) | college-street | 2026-12-27 | CC BY-SA 4.0, Kenneth C. Zirkel | 2766915 | `1f0380966b4ea71bd0153e64be0fe27ab624d416b458e9fa50d416b03779fbb5` |
| `landmarks/101-college/east-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Alexion_Pharmaceuticals_%2854106261348%29.jpg/1920px-Alexion_Pharmaceuticals_%2854106261348%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Alexion_Pharmaceuticals_(54106261348).jpg>) | college-street | 2026-12-27 | CC BY 2.0, ajay_suresh | 779735 | `b20ac77910407742b7409630bd41904ad131eb5a3414d1803c4782bd2c4df371` |
| `landmarks/101-college/east-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/d/d5/101_College_Street_New_Haven_September_2025.jpg>), [page](<https://commons.wikimedia.org/wiki/File:101_College_Street_New_Haven_September_2025.jpg>) | college-street | 2026-12-27 | CC0, Wobbanight | 642254 | `7843c1bfa69fa017a0dbbbf338abb189535fadad426573efe7bdf6b93379f6f2` |
| `landmarks/101-college/entrance-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/bc/101_College_Street_daffodils.jpg>), [page](<https://commons.wikimedia.org/wiki/File:101_College_Street_daffodils.jpg>) | college-street | 2026-12-27 | CC BY-SA 4.0, Kenneth C. Zirkel | 3321572 | `21a59faabb787a0700de8a659c69405cd7b06776aa139c593c40c67899881b15` |
| `landmarks/101-college/north-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/b/ba/101_College_Street_New_Haven.jpg>), [page](<https://commons.wikimedia.org/wiki/File:101_College_Street_New_Haven.jpg>) | college-street | 2026-12-27 | CC0, Wobbanight | 435535 | `8a22f765995049a171a53ba5fdc4b3b6654174446e1ed0e35f4f0e2db6300e4c` |
| `landmarks/palace-theater/front-1926.jpg` | [request](<https://live.staticflickr.com/3680/12349893874_838e95a09b_b.jpg>), [page](<https://www.flickr.com/photos/53499099@N00/12349893874>) | college-street | 2026-12-27 | CC BY 2.0, CharmaineZoe's Marvelous Melange (scan of a 1926 magazine page) | 124963 | `72fef2269ffdbb17ebc0b4e488c32112d894e3f185fda12538d6224277fec08c` |
| `landmarks/palace-theater/front-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/College_Street_Music_Hall_-_New_Haven_%2854105136442%29.jpg/1920px-College_Street_Music_Hall_-_New_Haven_%2854105136442%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:College_Street_Music_Hall_-_New_Haven_(54105136442).jpg>) | college-street | 2026-12-27 | CC BY 2.0, ajay_suresh | 671473 | `fff41961471d2e2a5fa68558736b13ced9fac52ab08eb072bd91e7bcd810d050` |
| `landmarks/shubert-theater/front-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Shubert_Theatre_%28New_Haven%29_%2854106346114%29.jpg/1920px-Shubert_Theatre_%28New_Haven%29_%2854106346114%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Shubert_Theatre_(New_Haven)_(54106346114).jpg>) | college-street | 2026-12-27 | CC BY 2.0, ajay_suresh | 806146 | `154337f796f04090c5fbbafa887c6898341c6c599ce215fc18d147f008830bd2` |

## York Street building photos

- From: ajay_suresh (2024), Kenneth C. Zirkel (2025), Z3lvs (2023), Carol M. Highsmith (2011) and Ragesoss (2006), on Wikimedia Commons
- Licence: CC BY 2.0 (ajay_suresh) and CC BY-SA 4.0 (Kenneth C. Zirkel): credit required, and given on the credits screen. CC0 (Z3lvs). Public domain (Carol M. Highsmith, Ragesoss). Only sizes, shapes and colours were read from them: no photograph is in the game.
- Licence or metadata page: https://commons.wikimedia.org/wiki/File:Yale_School_of_Architecture_(54105136637).jpg
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 8 files, 8.5 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/art-gallery/glass-and-brick-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Yale_University_Art_Gallery_-_Louis_Kahn_%2854106261603%29.jpg/1920px-Yale_University_Art_Gallery_-_Louis_Kahn_%2854106261603%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University_Art_Gallery_-_Louis_Kahn_(54106261603).jpg>) | york | 2026-12-28 | CC BY 2.0, ajay_suresh | 812081 | `6b4a79a0b776aa33b80b2e37b5736b510371ef019c92058c9599cfcaace8ff2f` |
| `landmarks/art-gallery/old-part-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/The_Yale_University_Art_Gallery_%28YUAG%29_%2854106458230%29.jpg/1920px-The_Yale_University_Art_Gallery_%28YUAG%29_%2854106458230%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:The_Yale_University_Art_Gallery_(YUAG)_(54106458230).jpg>) | york | 2026-12-28 | CC BY 2.0, ajay_suresh | 815189 | `fbeebad3b674187a4db66efc12c2530531f36b12ed97020190e07270efccd3fb` |
| `landmarks/harkness-tower/from-the-south-2011.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Harkness_Tower_Highsmith.jpg/1920px-Harkness_Tower_Highsmith.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Harkness_Tower_Highsmith.jpg>) | york | 2026-12-28 | Public domain, Carol M. Highsmith | 1093244 | `7b4848c6bf6d821ea5a31fe9619d34e8283e05e0b85604fd7b51b57374b0ab6e` |
| `landmarks/harkness-tower/high-street-2023.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Closer_view_of_Harkness_Tower_from_High_Street%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg/1920px-Closer_view_of_Harkness_Tower_from_High_Street%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Closer_view_of_Harkness_Tower_from_High_Street,_Yale_University,_New_Haven,_Connecticut.jpg>) | york | 2026-12-28 | CC0, Z3lvs | 1753917 | `eacd00c1d264137049d999f7fa70531e9000cc5d07eb7afd30902de6082d0c02` |
| `landmarks/harkness-tower/over-the-roofs-2006.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/4/49/Harkness_in_context.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Harkness_in_context.jpg>) | york | 2026-12-28 | Public domain, No machine-readable author provided. Ragesoss assumed (based on copyright claims). | 783244 | `5432ce269f70eee00e005d116bf3dee51d21914aa1021936658b47e6a075731c` |
| `landmarks/repertory-theatre/front-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Yale_Repertory_Theatre_%2854105136652%29.jpg/1920px-Yale_Repertory_Theatre_%2854105136652%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_Repertory_Theatre_(54105136652).jpg>) | york | 2026-12-28 | CC BY 2.0, ajay_suresh | 1744712 | `d090ba8ef3aa089689579e8750b3a28ac109fae42b14f0fc9bf0cfd9531492a2` |
| `landmarks/rudolph-hall/corner-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Yale_School_of_Architecture_%2854105136637%29.jpg/1920px-Yale_School_of_Architecture_%2854105136637%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_School_of_Architecture_(54105136637).jpg>) | york | 2026-12-28 | CC BY 2.0, ajay_suresh | 801907 | `679d31071ba978c80efebff0967500237694733a11c7887db4f57a71e7e364aa` |
| `landmarks/rudolph-hall/york-street-2025.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Rudolph_Hall_and_Loria_Center%2C_Yale_School_of_Architecture.jpg/1920px-Rudolph_Hall_and_Loria_Center%2C_Yale_School_of_Architecture.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Rudolph_Hall_and_Loria_Center,_Yale_School_of_Architecture.jpg>) | york | 2026-12-28 | CC BY-SA 4.0, Kenneth C. Zirkel | 694137 | `9d007cafa70cc532e3d57d9679812d9b1b8836579e25bb9ccb4df3d8014140eb` |

## Medical school building photos

- From: Raf2016 (2007 and 2012), YNHHEditor (2010), Emilie Foyer (2011), ajay_suresh (2024) and Wobbanight (2025), and a book of the school from 1922, on Wikimedia Commons
- Licence: CC BY-SA 4.0 (Raf2016), CC BY-SA 3.0 (YNHHEditor, Emilie Foyer), CC BY 2.0 (ajay_suresh): credit required, and given on the credits screen. CC0 (Wobbanight). No known copyright restrictions (the 1922 book). Only sizes, shapes and colours were read from them: no photograph is in the game.
- Licence or metadata page: https://commons.wikimedia.org/wiki/File:YMS1012_0037_SHM-Edit.jpg
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 10 files, 25.7 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/anlyan-center/corner-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/The_Anlyan_Center_-_Yale_School_of_Medicine_%2854106458045%29.jpg/3840px-The_Anlyan_Center_-_Yale_School_of_Medicine_%2854106458045%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:The_Anlyan_Center_-_Yale_School_of_Medicine_(54106458045).jpg>) | medical | 2026-12-28 | CC BY 2.0, ajay_suresh | 2794627 | `1235675ccc8e955b6fc9f1b9ca1e5a0ff6f61822974bed4026b7a313fe27f4f1` |
| `landmarks/brady-laboratory/book-page-1922.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/4/4f/The_past%2C_present_and_future_of_the_Yale_University_School_of_Medicine_and_affiliated_clinical_institutions_-_including_the_New_Haven_Hospital%2C_the_New_Haven_Dispensary%2C_the_Connecticut_Training_%2814778221784%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:The_past,_present_and_future_of_the_Yale_University_School_of_Medicine_and_affiliated_clinical_institutions_-_including_the_New_Haven_Hospital,_the_New_Haven_Dispensary,_the_Connecticut_Training_(14778221784).jpg>) | medical | 2026-12-28 | No restrictions, Yale University. School of Medicine, author | 1715605 | `4a46a0cb4bcfaae6b8e0b2e547efc75a664ddeb66f421e3e119816f9771e6c06` |
| `landmarks/hospital-front/york-street-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Yale_New_Haven_Hospital_%2854106261403%29.jpg/3840px-Yale_New_Haven_Hospital_%2854106261403%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_New_Haven_Hospital_(54106261403).jpg>) | medical | 2026-12-28 | CC BY 2.0, ajay_suresh | 2685601 | `559484b2c39687bafda59a57e55ce251c4d2d2cd965f90e36afee195d1fe2839` |
| `landmarks/public-health/block-from-above-2010.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/7/70/Aerial_closeup_YNHH_2010.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Aerial_closeup_YNHH_2010.jpg>) | medical | 2026-12-28 | CC BY-SA 3.0, YNHHEditor | 509642 | `cf8bb03d6518ad9bc040fa193301afe8405037ea03718939d21f4d7d078837c3` |
| `landmarks/public-health/city-from-above-2011.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/3/3a/Yale_University_Aerial_view.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_University_Aerial_view.jpg>) | medical | 2026-12-28 | CC BY-SA 3.0, Emilie Foyer | 7332883 | `96f6567e5b8e80eabff437a0488e53d9416df6e4d0cc091c074b9884e67ce39b` |
| `landmarks/public-health/laboratory-2025.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Yale_School_of_Public_Health.jpg/1920px-Yale_School_of_Public_Health.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_School_of_Public_Health.jpg>) | medical | 2026-12-28 | CC BY-SA 4.0, Kenneth C. Zirkel | 1603102 | `70d37e9ea347100fb65a97cee533f96f9081160f78bca2cd416ab146186a6a34` |
| `landmarks/sterling-hall/arch-2007.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/9/9b/SHM_07-068_113_%281%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:SHM_07-068_113_(1).jpg>) | medical | 2026-12-27 | CC BY-SA 4.0, Raf2016 | 1852430 | `314995a7be51cce6b5a0f3bbd8680e49690f719e43cc94cf8f112b2f6b39a14f` |
| `landmarks/sterling-hall/front-above-2012.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/YMS1012_0037_SHM-Edit.jpg/3840px-YMS1012_0037_SHM-Edit.jpg>), [page](<https://commons.wikimedia.org/wiki/File:YMS1012_0037_SHM-Edit.jpg>) | medical | 2026-12-27 | CC BY-SA 4.0, Raf2016 | 2846423 | `d14d74ff81e997645744e4fc1255d87b3b14835a60e1351af8993756b8137388` |
| `landmarks/sterling-hall/front-street-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Yale_School_of_Medicine_%2854106346034%29.jpg/3840px-Yale_School_of_Medicine_%2854106346034%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_School_of_Medicine_(54106346034).jpg>) | medical | 2026-12-27 | CC BY 2.0, ajay_suresh | 3657961 | `2f192d8c57ff4dc478572946f140d153c9326ebf4a4ce1fc2ba9d7ad64aa7c4a` |
| `landmarks/sterling-hall/portico-2025.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/3/37/Yale_School_Of_Medicine.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Yale_School_Of_Medicine.jpg>) | medical | 2026-12-27 | CC0, Wobbanight | 747251 | `1304052dc4f007df18327d15597bfcfc34432ca71b01b5490244535a7ee40457` |

## Car models

- From: Comrade1280, on Sketchfab
- Licence: CC BY 4.0. Credit required, and given on the credits screen. The shapes were thinned, recoloured, and their lettering left out.
- Licence or metadata page: https://creativecommons.org/licenses/by/4.0/
- Used for: The cars and buses in public/traffic/cars.bin
- Needed for: remaking one asset
- 2 files, 76.9 MB
- **The download script cannot fetch 2 of these:** the site needs your own sign-in

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `cars/generic_civil_service_vehicles_pack.zip` | [page](<https://sketchfab.com/3d-models/generic-civil-service-vehicles-pack-8ff2a13f30914932a70c7950cfa58465>) | everywhere | 2026-12-25 | as above | 52361960 | `febac26bb9f58346ba0c55ed8ed4edd86aba158230540d7faa4e39a987a670b4` |
| `cars/generic_passenger_car_pack.zip` | [page](<https://sketchfab.com/3d-models/generic-passenger-car-pack-20f9af9b8a404d5cb022ac6fe87f21f5>) | everywhere | 2026-12-25 | as above | 24550215 | `a2d97d1a437d1e6dd6f02c4b0d879b7ccdac28993b056bd4b99896476dd96d4a` |

## Public library drawings and photos

- From: The architect's front and section drawings of 1908 and photographs of about 1987, from the Historic American Buildings Survey, and a photograph of 2024 by ajay_suresh, all on Wikimedia Commons
- Licence: Public domain, except the 2024 photograph: CC BY 2.0, credit required, and given on the credits screen. Only sizes, shapes and colours were read from them: no drawing or photograph is in the game.
- Licence or metadata page: https://creativecommons.org/licenses/by/2.0/
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 5 files, 11.0 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/public-library/corner-2024.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/New_Haven_Free_Public_Library_%2854106346209%29.jpg/3840px-New_Haven_Free_Public_Library_%2854106346209%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:New_Haven_Free_Public_Library_(54106346209).jpg>) | green | 2026-12-25 | CC BY 2.0, ajay_suresh | 3426645 | `d171d00cb66253bd878c7526fb8dee67069c2e4c99248a630cdbc1156f6b57d2` |
| `landmarks/public-library/front-1908.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Historic_blueprint%2C_Front_Facade%2C_Presently_owned_by_the_New_Haven_Preservation_Trust%2C_Dated_1908._-_Ives_Memorial_Library%2C_133_Elm_Street%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C49-48.tif/lossy-page1-3840px-thumbnail.tif.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Historic_blueprint,_Front_Facade,_Presently_owned_by_the_New_Haven_Preservation_Trust,_Dated_1908._-_Ives_Memorial_Library,_133_Elm_Street,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,49-48.tif>) | green | 2026-12-25 | Public domain | 1933747 | `912d25c1dc4449aacac14a0296238ceac8bd2e336fb52015e96be67f614e45c8` |
| `landmarks/public-library/front-east.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/View_Northwest%2C_Front_and_east_sides_-_Ives_Memorial_Library%2C_133_Elm_Street%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C49-4.tif/lossy-page1-3840px-View_Northwest%2C_Front_and_east_sides_-_Ives_Memorial_Library%2C_133_Elm_Street%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C49-4.tif.jpg>), [page](<https://commons.wikimedia.org/wiki/File:View_Northwest,_Front_and_east_sides_-_Ives_Memorial_Library,_133_Elm_Street,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,49-4.tif>) | green | 2026-12-25 | Public domain | 1836163 | `33a527c7f3f55e803cea9cdb89b59a7599f40d3474a57b5113b7905d6d28541b` |
| `landmarks/public-library/front-west.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/View_Northeast%2C_Front_and_west_side_-_Ives_Memorial_Library%2C_133_Elm_Street%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C49-2.tif/lossy-page1-3840px-View_Northeast%2C_Front_and_west_side_-_Ives_Memorial_Library%2C_133_Elm_Street%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C49-2.tif.jpg>), [page](<https://commons.wikimedia.org/wiki/File:View_Northeast,_Front_and_west_side_-_Ives_Memorial_Library,_133_Elm_Street,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,49-2.tif>) | green | 2026-12-25 | Public domain | 2156598 | `a5fcf483148c0a1a55c69ce8b3cacd370358ce28fca7976f9c898f572a3e9726` |
| `landmarks/public-library/section-1908.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Historic_blueprint%2C_Section%2C_Presently_owned_by_New_Haven_Preservation_Trust%2C_Dated_1908._-_Ives_Memorial_Library%2C_133_Elm_Street%2C_New_Haven%2C_New_Haven_County%2C_CT_HABS_CONN%2C5-NEWHA%2C49-49.tif/lossy-page1-3840px-thumbnail.tif.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Historic_blueprint,_Section,_Presently_owned_by_New_Haven_Preservation_Trust,_Dated_1908._-_Ives_Memorial_Library,_133_Elm_Street,_New_Haven,_New_Haven_County,_CT_HABS_CONN,5-NEWHA,49-49.tif>) | green | 2026-12-25 | Public domain | 1613467 | `bfdbf7da6db648c38b0ebcf2559e817e78e3e78a330a12c6cd8242f431143fad` |

## County courthouse photos

- From: A photograph of 2024 by ajay_suresh and an old postcard, on Wikimedia Commons
- Licence: The 2024 photograph is CC BY 2.0, credit required, and given on the credits screen. The postcard is in the public domain. Only sizes, shapes and colours were read from them: neither is in the game.
- Licence or metadata page: https://creativecommons.org/licenses/by/2.0/
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 2 files, 10.5 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/county-courthouse/corner-2024.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/f/f3/New_Haven_County_Courthouse_%2854106347074%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:New_Haven_County_Courthouse_(54106347074).jpg>) | green | 2026-12-25 | CC BY 2.0, ajay_suresh | 7743053 | `35355bcec060ada6bb85a6b3b7e2ad070b485a4d26d1bcfd1c22fafce149f15e` |
| `landmarks/county-courthouse/postcard.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/0/09/County_Court_House%2C_New_Haven%2C_Conn_%2871079%29.jpg>), [page](<https://commons.wikimedia.org/wiki/File:County_Court_House,_New_Haven,_Conn_(71079).jpg>) | green | 2026-12-25 | Public domain, Tichnor Brothers, Publisher | 2707911 | `7237c448645d1cf67c2d80962bfc17fd3d5461a478f6f1a36f43798e591140b9` |

## Battell Chapel photos

- From: Z3lvs, 2023, and the Rijksmuseum, about 1890, on Wikimedia Commons
- Licence: CC0. Credit is optional, and given on the credits screen. Only sizes, shapes and colours were read from them: no photograph is in the game.
- Licence or metadata page: https://creativecommons.org/publicdomain/zero/1.0/
- Used for: Reading sizes and shapes for the model. They are noted in data/overrides/landmarks.json
- Needed for: reference only
- 4 files, 6.2 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `landmarks/battell-chapel/corner-1890.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Exterieur_van_Battell_Chapel_te_New_Haven%2C_RP-F-2001-7-1014-53.jpg/1920px-Exterieur_van_Battell_Chapel_te_New_Haven%2C_RP-F-2001-7-1014-53.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Exterieur_van_Battell_Chapel_te_New_Haven,_RP-F-2001-7-1014-53.jpg>) | green | 2026-12-25 | CC0, Rijksmuseum | 801933 | `c48379ae420d4c34a4cfa9a780ddee5cb790e2c8b42959462aa9666544e07fa1` |
| `landmarks/battell-chapel/elm-2023.jpg` | [request](<https://upload.wikimedia.org/wikipedia/commons/6/67/Battell_Chapel_rose-window_facade%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Battell_Chapel_rose-window_facade,_Yale_University,_New_Haven,_Connecticut.jpg>) | green | 2026-12-25 | CC0, Z3lvs | 2655412 | `374b2261c6c8cb916d2f06ab1f2676916e68634162ba0eb761c90689671285f8` |
| `landmarks/battell-chapel/oblique-2023.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Battell_Chapel_in_an_oblique_view%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg/1280px-Battell_Chapel_in_an_oblique_view%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Battell_Chapel_in_an_oblique_view,_Yale_University,_New_Haven,_Connecticut.jpg>) | green | 2026-12-25 | CC0, Z3lvs | 976684 | `6843be7062b8a84cece9486b0bda336f033bfcefdc8e30b7fb3b98b75a580772` |
| `landmarks/battell-chapel/tower-2023.jpg` | [request](<https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Battell_Chapel_tower_from_Old_Campus%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg/1920px-Battell_Chapel_tower_from_Old_Campus%2C_Yale_University%2C_New_Haven%2C_Connecticut.jpg>), [page](<https://commons.wikimedia.org/wiki/File:Battell_Chapel_tower_from_Old_Campus,_Yale_University,_New_Haven,_Connecticut.jpg>) | green | 2026-12-25 | CC0, Z3lvs | 1815389 | `50dedad505b2a686abc4c64bdc89b9c945c4e54cbbb6374cb6a733f688198665` |

## Passing car sounds

- From: Soundholder, on Freesound
- Licence: CC BY 3.0. Credit required, and given on the credits screen. Cut to short loops.
- Licence or metadata page: https://creativecommons.org/licenses/by/3.0/
- Used for: Sounds in public/traffic/
- Needed for: remaking one asset
- 2 files, 12.8 MB
- **The download script cannot fetch 2 of these:** the site needs your own sign-in

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `sounds/425527__soundholder__cars-in-motion-random-car-passby-2-slow-mono-follow.wav` | [page](<https://freesound.org/s/425527/>) | everywhere | 2026-12-25 | as above | 5422978 | `f9bd7a2b776ea1bb6d2fd70e8cbedf03233bb0e5225fbe28b89a68a673b03c6a` |
| `sounds/425649__soundholder__renault-kangoo-16-16v-exterior-passby-slow-40kmph-mono-ntg3.wav` | [page](<https://freesound.org/s/425649/>) | everywhere | 2026-12-25 | as above | 7414560 | `e92d32bb5d787e2fec6225153bacdbf8e2bf5256494074bb7a6125898f76e624` |

## Waiting bus sound

- From: Rylius, on Freesound
- Licence: CC BY 4.0. Credit required, and given on the credits screen. Cut to a short loop.
- Licence or metadata page: https://creativecommons.org/licenses/by/4.0/
- Used for: Sounds in public/traffic/
- Needed for: remaking one asset
- 1 file, 3.9 MB
- **The download script cannot fetch 1 of these:** the site needs your own sign-in

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `sounds/165281__rylius__bus-idle-1.wav` | [page](<https://freesound.org/s/165281/>) | everywhere | 2026-12-25 | as above | 3850276 | `8c0da2d750491d95f917927da7a7f76898f10cc96e2eddf4d17a86a2035721ad` |

## Distant traffic sound

- From: jjjeahh, on Freesound
- Licence: CC0. Credit is optional, and given on the credits screen. Cut to a short loop.
- Licence or metadata page: https://creativecommons.org/publicdomain/zero/1.0/
- Used for: Sounds in public/traffic/
- Needed for: remaking one asset
- 1 file, 10.3 MB
- **The download script cannot fetch 1 of these:** the site needs your own sign-in

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `sounds/319184__jjjeahh__traffic.wav` | [page](<https://freesound.org/s/319184/>) | everywhere | 2026-12-25 | as above | 10277724 | `e7a06f45a8af70a64fb78dc392f6b54c8b11c69283fc330c26952077380cee89` |

## Trailer font

- From: The Barlow Project Authors, from Google Fonts
- Licence: SIL Open Font License 1.1. Free to use and share; the licence travels with the font in src/trailer/font/. Not in the finished game.
- Licence or metadata page: https://openfontlicense.org/
- Used for: The words in the trailer. A copy is in src/trailer/font/
- Needed for: remaking one asset
- 2 files, 0.1 MB

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `fonts/BarlowCondensed-BlackItalic.ttf` | [request](<https://raw.githubusercontent.com/google/fonts/main/ofl/barlowcondensed/BarlowCondensed-BlackItalic.ttf>), [page](<https://github.com/google/fonts/tree/main/ofl/barlowcondensed>) | everywhere | 2026-12-28 | as above | 112592 | `e1ed5d7e50c6a4498454d40509ce2362384a2c7870df3418fdbd010f81dffad3` |
| `fonts/OFL.txt` | [request](<https://raw.githubusercontent.com/google/fonts/main/ofl/barlowcondensed/OFL.txt>), [page](<https://github.com/google/fonts/tree/main/ofl/barlowcondensed>) | everywhere | 2026-12-28 | as above | 4377 | `186d750eb496a4c17a76385f82be6aea2ac1cf2de074a811d63786cf374ea73f` |

## National Geodetic Survey marks

- From: NOAA National Geodetic Survey
- Licence: US government work, public domain. Used only to check positions.
- Licence or metadata page: https://geodesy.noaa.gov/datasheets/
- Used for: Checking our positions against surveyed points, once
- Needed for: reference only
- 1 file, 0.0 MB
- This is a live service and can change any day, so the files we used are kept, packed, in `data/kept/`

| File | Request | Area | Downloaded | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|---|
| `ngs/marks.json` | [request](<https://geodesy.noaa.gov/api/nde/radial?lat=41.308&lon=-72.926&radius=1>) | nine-squares | 2026-12-25 | as above | 28453 | `b59339ba7ea8f6d5d90dad87057c4cf0e45477b1cc0e58d9a5b0f963b7fc6a88` |

## Software

| Package | Licence |
|---|---|
| three 0.186.1 | MIT |
| earcut 3.2.4 | ISC |
| meshoptimizer 1.3.0 | MIT |
| fflate 0.8.4 | MIT |

## Not used

- Google Maps, Google Earth and Street View: not allowed by the project rules.
- Yale Urban Resources Initiative street tree inventory: waiting for permission.
