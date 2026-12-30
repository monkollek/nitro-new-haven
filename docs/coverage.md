# M0 coverage check: the Nine Squares

Checked 25 December 2026. Area: George, State, Grove and York Streets plus 40 m beyond their centre lines, 83 hectares. Full numbers are in [coverage-data.json](coverage-data.json).

## The short answer

**The layers line up.** One known one-metre offset had to be corrected. After that, every layer agrees with the aerial photos to about 0.2 m.

**Nothing blocks Chapel Street, but one thing is missing: kerb ramps.** No map source records a single ramp on our stretch. That is 24 ramp positions, which the game will assume and mark as guessed.

| Layer | Covered | Main gap |
|---|---|---|
| Building heights | 100% of state outlines have measured roofs | Church steeples are cut short in the state 3D model |
| Building outlines | Complete for spring 2023 | The state file merges neighbours into blocks. Five newer buildings are missing, none on our stretch |
| Sidewalks | 99% in OpenStreetMap, 93% in state data | On our stretch, the south side from Temple to Church |
| Crossings | Mapped at every corner on our stretch | Hardly any detail about kerbs |
| Kerb ramps | 2% | Nearly everything |
| Ground height | 100% | Too coarse to prove a ramp |
| Trees | 80 on the Green | Lidar suggests about 145 |

## How well the layers line up

![Every layer on Chapel Street](images/overlay-chapel-street.jpg)

The same picture for the whole area: [overlay-nine-squares.jpg](images/overlay-nine-squares.jpg). Zoom in to see detail.

**The one-metre offset.** OpenStreetMap uses a slightly different definition of latitude and longitude from the state. Left alone, everything from OpenStreetMap lands about a metre too far north. The published correction fixes it, and our own measurements agree with it.

![Before and after the correction, Chapel and Temple](images/alignment-before-after.jpg)

| What was compared | Still off by, after correction |
|---|---|
| State building outlines and photos | 0.1 m |
| State sidewalks and photos | 0.1 m |
| State building outlines and lidar | 0.1 m |
| State 3D buildings and state outlines | under 0.1 m |
| OpenStreetMap buildings and photos | 0.1 m |
| OpenStreetMap buildings and lidar | 0.2 m |
| OpenStreetMap sidewalks and state sidewalks | 0.3 m |

These are averages. A single OpenStreetMap building is typically drawn 0.8 m off, and a single sidewalk line 0.4 m off.

**An independent check.** The National Geodetic Survey has surveyed positions for six towers here, including the Center Church spire. The lidar finds all six within 0.7 m, and within 0.2 m on average. The lidar grid used has 1.2 m cells, so that is as close as it can show.

## Buildings

- **147 building outlines** in the state 2023 file. **All 147 (100%) have a measured roof height** from the state's 3D building model.
- As a second check, 133 of the 147 agree within 1 m with a separate lidar height grid. The rest are mostly stepped towers, where one middle number hides several roof levels. Two blocks, one near Church and Grove Streets and one near Orange and Wall Streets, differ by more than 10 m and need a look before Pass 1.
- **The outline file named in the brief has no height field.** Heights come from the 3D model and lidar instead.
- **The state outlines merge touching buildings.** On our stretch there are 9 state outlines, 20 OpenStreetMap buildings and 45 pieces in the state's paved-surface layer.
- Only 46 of 305 OpenStreetMap buildings (15%) have a height or storey count.
- **Five OpenStreetMap buildings went up after the spring 2023 flight:** Anthem at Square 10, The Archive, The Archive II, The Estelle, and an unnamed four-storey building on State Street near Chapel. None is on our stretch.
- **The steeples.** Height above ground:

| Church | State 3D model | Lidar |
|---|---|---|
| Trinity | 35.6 m | 38.6 m |
| Center | 44.3 m | 57.1 m |
| United | 39.5 m | 42.9 m |

## Sidewalks

We walked every named street on a 5 m step and looked to both sides, about 16.5 km of street edge.

- OpenStreetMap has a sidewalk line for 99%.
- The state paved-surface layer has a real sidewalk shape, with width, for 93%.
- Neither has one for 0.7%, about 110 m in total. The gaps are on Broadway, Center Street, Grand Avenue and short pieces elsewhere.
- State shapes are weakest on Center Street (54%) and State Street (64%).

**One finding on our stretch.** On the south side of Chapel Street from Temple to Church, the building outline reaches almost to the kerb, and OpenStreetMap draws the sidewalk underneath it. Lidar shows a roof about 10 m above that sidewalk. It looks as if the upper floors overhang a covered walkway. If we built the plain outline, a wall would block the sidewalk. **Decided after review:** keep the overhang, with the sidewalk under it open and rideable (decision 18).

## Crossings and kerb ramps

- 93 crossing lines and 211 crossing points are mapped. All three junctions on our stretch have all four crossings.
- Those crossings meet a kerb in 328 places. **Only 7 (2%) say anything about the kerb.** All 7 say "flush", and all are at Chapel and State Streets.
- **On our stretch: 0 of 24.**
- 64 of the 211 crossing points say whether there is textured paving for blind people. That hints at rebuilt corners, but it does not prove a ramp.
- 28 flights of steps are mapped in the whole area.
- Lidar shows kerbs clearly as a group: a typical rise of 12 cm. The grid is too coarse to separate a ramp from a kerb at one spot, so we will not use it that way.

## Ground height

- One height every 0.61 m (2 feet), from lidar flown 22 March to 7 May 2023.
- Heights are in **US survey feet** above the NAVD88 sea-level reference. We convert them to metres.
- Stated accuracy: 10 cm class for height.
- The area runs from 0.7 m to 16.9 m. Chapel Street falls 5.7 m from College to Church, with a steepest 10 m of 3.7%. That is a gentle, steady downhill, and it will suit nitro.
- Under buildings and the possible covered walkway, the ground is filled in from nearby points, not measured.

## Trees

316 trees are mapped in the area, 80 of them on the Green. A quick lidar count suggests about 145 tree tops on the Green. That count is an estimate, because wide crowns can count twice and close trees can merge.

## Dates and licences

| Source | Date | Licence |
|---|---|---|
| OpenStreetMap | 25 December 2026 | ODbL. Credit needed, and any database built from it stays open |
| State building outlines | Spring 2023 | CC0 |
| State paved surfaces | 2023 photos, published 2026 | CC0 |
| State 3D buildings | Spring 2023 | No restrictions |
| State ground height | 22 March to 7 May 2023 | No restrictions |
| State highest-surface grid | Spring 2023 | No restrictions, from the parent project's notes |
| State aerial photos | 27 March to 13 April 2023 | No restrictions |

Addresses are in [data/SOURCES.md](../data/SOURCES.md). The state flew again in 2026. Its page says photos and ground height are "coming soon" and buildings are due in 2027, so 2023 is still the newest usable set.

## What I recommend for each gap

| Gap | Recommendation |
|---|---|
| No ramp data on Chapel Street | Decided: assume a ramp at all 24 positions, marked `guessed`. They can be checked any time in person or from dated photos. The list is [ramps-to-check.csv](../data/barriers/ramps-to-check.csv) |
| Kerb height at each spot | Use 15 cm, marked `guessed`. Lidar's typical 12 cm says that is reasonable |
| Merged building outlines | Use the building pieces from the state paved-surface layer as the main outlines. They separate neighbours, keep courtyards, and are CC0. 97% have a lidar height. Keep the state footprints as a check |
| Possible covered walkway, south side | Decided: keep the overhang, and let the chair ride under it (decision 18) |
| Steeples cut short | Model the three churches by hand at the lidar heights above |
| Missing trees | Use OpenStreetMap trees first, then add lidar tree tops on the Green, marked as estimates |
| Sidewalk shapes missing in state data | Use the OpenStreetMap line with a width traced from the aerial photo |
| Five newer buildings | Not needed in Pass 0. For Pass 1, use the OpenStreetMap outline and storeys x 3.2 m, marked `guessed` |
