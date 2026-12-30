# Decisions

Newest last. Each entry says what was chosen, why, and how to change it.

## M0

**1. State Plane is the base grid.** Most of our data is already in Connecticut State Plane feet, so local coordinates are those numbers moved to the Green and scaled to metres. "East" is therefore State Plane east, 0.12 degrees off true east. You cannot notice that in the game, and it means no state picture or height grid has to be rotated or blurred.

**2. One shift for WGS84 data: 0.09 m east, 0.94 m south.** OpenStreetMap and the state's 3D building service use the WGS84 system. The rest of the state data uses NAD83(2011). Many tools treat the two as the same and leave a 1 m error without warning. We use the published shift, and measured it separately:

| Check | Needed shift before | Left over after |
|---|---|---|
| OpenStreetMap buildings against photos | 1.10 m south | 0.10 m west, 0.10 m south |
| OpenStreetMap buildings against lidar | 1.10 m south | 0.10 m west, 0.20 m south |
| OpenStreetMap sidewalks against state sidewalks | 0.14 m west, 1.12 m south | 0.23 m west, 0.19 m south |
| 3D buildings against state outlines | 0.10 m east, 0.90 m south | none measurable |

We did not tune the leftover 0.2 m away. It is smaller than the drawing error of a typical OpenStreetMap line.

**3. The outer edge is 40 m past the centre lines** of George, State, Grove and York Streets, so both sides of those streets are included.

**4. Heights come from lidar, not from the outline file.** The state outline file named in the brief has no height field. The state's 3D building model has measured roofs, and the lidar surface grid is an independent check.

**5. (Confirmed by decision 20.) Proposed for M2: use the building pieces in the state's paved-surface layer as the main outlines.** The brief names the state footprints. Those merge touching buildings into one block. The paved-surface layer comes from the same state programme and the same year, is also CC0, and separates them. The footprints stay as a check. This needs no change to M0 and is easy to reverse.

**6. Aerial photos were downloaded at half detail** (15 cm a pixel rather than 7.5 cm) to stay near 200 MB. Sharper pieces can be fetched for single corners when needed.

**7. Library versions.** three 0.186.1 and earcut 3.2.4 as asked, with meshoptimizer 1.3.0 and fflate 0.8.4. `tests/libraries.test.ts` checks that they work together. Development tools: TypeScript 7.1.2, Vite 8.4.6, Vitest 5.1.2 and type definitions for three and Node. Python map tools are in `pipeline/requirements.txt`.

**8. Download name.** The brief asks for a clear user agent. Scripts identify themselves as a small map extract tool and leave out your name and the project's name.

**9. (Replaced by decision 18.) South side of Chapel Street, Temple to Church: no covered passage.** The owner decided on 25 December 2026 that nobody rides under a building. **Our plan, not yet confirmed by the owner:** in M2 the ground-floor wall there is pulled back to the edge of the mapped sidewalk, so the sidewalk stays open to the sky and rideable. The change goes in `data/overrides/` with this reason. To undo it, remove that override.

**10. The 24 ramps on Chapel Street stay assumed.** The owner chose to go with the guess. Their status stays `guessed`, not `confirmed`, because nobody has checked them.

## M1

**11. Our own driving rules, no physics engine.** The chair is a rounded shape 0.65 m wide and 1.1 m long. If a movement would put any part of it over an edge higher than 4 cm, or into a wall, that movement is undone. This is why speed cannot carry it over a kerb. Kerbs block in both directions, so you also cannot drop off one.

**12. Two sets of keys, one for each hand, both always on.** "Press once to go" also makes nitro a single press, and braking cancels a running nitro, so one key at a time is enough for everything.

**13. Holding nitro drives by itself.** You do not have to hold forward as well.

**14. Sliding never adds speed.** Total speed is capped at the normal top speed, so drifting is for style and for faster nitro recharge.

**15. WebGL 2 for now.** It runs in every current browser. Whether WebGPU or automatic picture quality is worth adding is a question for M3, with real measurements.

**16. The rocket shows only while it fires.** A small hatch opens at the back, two nozzles slide out, and they go away afterwards.

**17. One-file version.** `play/nitro-m1.html` holds the whole M1 game, so nothing has to be installed to try it. M2 needs map tiles and may not fit this way.

## Before M2

**18. South side of Chapel Street, Temple to Church: the chair can ride under the building.** This replaces decision 9. The owner took that decision back on 25 December 2026: they think the building overhangs the sidewalk, so riding under it is fine. In M2 the upper floors stay where the outline puts them, and the mapped sidewalk below stays open and rideable. Lidar shows a roof about 10 m above the sidewalk. The height of the underside, the position of the ground-floor wall and any columns are not in our data. Mark what we assume about them `guessed`, and do not add columns that no source shows. The hand correction goes in `data/overrides/` with this reason.

**19. M2 waits for the open questions.** The owner decided on 25 December 2026 to settle all eight questions in the handoff notes first, and then to be asked for a final go.

**20. M2 uses the separate building pieces.** The owner confirmed decision 5 on 25 December 2026. The main outlines come from the building pieces in the state's paved-surface layer, and the footprint file named in the brief stays as a check.

**21. No specific real barriers for now.** The owner decided on 25 December 2026. M2 has ordinary kerbs and the 24 assumed ramps only. A real barrier is added once it is confirmed, with a record in `data/barriers/`. Until then, barriers such as missing ramps, door steps and broken pavement stay in the test yard.

**22. The ramps get checked later, and do not hold up M2.** The owner decided on 25 December 2026. All 24 stay `guessed` until someone has looked. The printable sheet for the visit is `docs/ramp-checklist.html`. Checked ramps go in a separate hand-kept file in `data/barriers/`, with the date. This is not a go-ahead for M2 (decision 19).

**23. M2 is built without the Urban Resources Initiative tree list.** The owner decided on 25 December 2026. Trees come from OpenStreetMap, and missing ones on the Green come from lidar, marked as estimates. The list stays off limits until its owners have agreed to reuse in writing.

**24. M1's sound, seated view and one-handed play are approved.** The owner said "All good" on 25 December 2026. M1 stays as it is. Whether the owner uses a gamepad is still unknown, and a real one is still untested.

**25. M2 opens with a double-click starter.** The owner chose this on 25 December 2026. M2 adds a small file that runs `npm run dev` and opens the game. The one-file version of M1 stays.

## M2

Chosen by Claude while building. The owner has not ruled on these one by one.

**26. The ground is one smooth surface plus one kerb height.** Lidar gives the slope on a 4 m grid. Everything that is not road sits 15 cm above it (`guessed`, as the brief says), and ramps bring that down to nothing. So kerbs are the same height everywhere until someone measures them.

**27. The rideable area ends at a low pale band.** It runs 45 m past College and Church Streets, 75 m into the Green and up to 45 m behind the shops. The band is ours, not a real thing on the street. The view carries on beyond it.

**28. The 24 ramps are drawn as 13 shapes.** Where one corner serves two crossings, both share one wide ramp. All stay `guessed`.

**29. Two driveways cross the sidewalk with a lowered kerb,** at the south side between College and Temple and beside Trinity on Temple Street. The driveways are mapped. That their kerbs are lowered is assumed, and marked so.

**30. Fences come from OpenStreetMap and are solid.** Their height, 1 m, is guessed. Where a mapped path runs through a fence, we leave an opening.

**31. Crossings are painted as plain stripes.** The map says where they are, not how they are painted.

**32. The south overhang is a hand correction,** in `data/overrides/south-chapel-overhang.json`. The underside is 4.5 m up and the ground-floor wall is 2.5 m behind the middle of the mapped sidewalk. Both are guesses. No columns are drawn.

**33. The whole street loads at once, in its near version only.** It is about 2 MB. Far versions, loading as you ride and workers belong to M3. The map tiles are kept in git, so the game runs without the map tools.

**34. A missing or damaged map tile leaves a gap in the picture and does not stop the game.** The ground the chair feels is in a separate file.

## M3

Chosen by Claude while building. The owner has not ruled on these one by one.

**35. Every tile has a near and a far version.** Near has everything. Far keeps every building at full shape but has simpler ground, and no raised kerbs, fences or painted lines. This only changes the picture. The ground the chair feels is one separate file, loaded in full before the ride, so where the chair can go never depends on what has loaded.

**36. Near tiles appear within 120 m and go at 150 m. Far tiles appear within 430 m and go at 460 m.** The gap between the two numbers stops tiles flickering in and out. Near files are fetched from 300 m, and further in the direction of travel.

**37. Tiles are packed twice, because measuring showed it helps.** meshoptimizer alone gives 1.92 MB, and fflate brings that to 1.52 MB. The files are already compressed, so a web host should not compress them again.

**38. The picture gets less sharp when the frame rate stays under 50,** in steps down to 55%, and sharper again when there is room. If fewer pixels do not help, it goes back to full sharpness, because something else is slow.

**39. WebGL 2 stays the default.** WebGPU took less time per frame on the owner's Mac, but both hold 60 fps, and WebGPU stuttered at the start, needs a bigger download, and lacks our flame and matching haze. It can be tried with `?renderer=webgpu`. Numbers are in `docs/performance.md`.

**40. If the picture under the chair is late, the chair slows down gently** until it arrives.

**41. Haze takes the colour of the sky behind it,** so distant tiles come and go unseen.

**42. The automatic ride writes its own results.** `npm run measure` rides a fixed route and updates the table in `docs/performance.md`. That part only runs on your own computer and is not in the built game.

## Pass 1

The owner approved the plan in `docs/pass-1-plan.md` on 25 December 2026, with all four of its recommendations.

**43. Pass 1 is built in five steps, with a stop after each:** round the Green, south, east, north and west, then a finishing step.

**44. New ramps are assumed and marked `guessed`,** except the few the map describes. Each step comes with a sheet for checking them in person.

**45. No courtyards or passages through buildings in Pass 1.** The map shows gates, but not whether they are open to the public. Where the ride ends, the low pale band marks our limit. It does not claim a real barrier.

**46. Mapped stairs stop the chair,** marked `mapped`, with OpenStreetMap as the source. This is an exception to decision 21.

**47. The ride reaches 45 m past the four streets round the Green.** The low pale band marks the end. The Old Campus courtyard is closed off at its College Street gate, following decision 45.

**48. A strip along the south side of Elm Street is road.** The state's paved surfaces leave about 3 m empty there, College to Temple, which would have been drawn as grass. OpenStreetMap maps parking spaces on part of it, and lidar shows the gutter on its far side. The correction is in `data/overrides/elm-kerb-lane.json`.

**49. Stairs are drawn 2.4 m wide, which is guessed.** Their place comes from OpenStreetMap and their height from lidar. The chair cannot use them from any side. Two of the three mapped flights are drawn. The third lies inside a building outline.

**50. Five places to start,** chosen on the first screen or in the menu: four corners of the loop and the middle of the Green. Reset goes back to the last safe spot, and pressed twice, to the place you chose.

**51. Six more driveways get lowered kerbs, marked `guessed`.** The driveways are in the state data. That their kerbs are lowered is assumed, as on Chapel Street.

**52. Drawn kerbs follow every bend in the ground.** Long straight kerbs used to dip under the pavement in places, on Chapel Street too. Only the picture changed, not what the chair feels.

**53. The barrier files lost "chapel" from their names,** because they now cover five streets: `street-osm.csv` and `street-state.csv`.

**54. The speed report counts each downloaded file once.** On a full loop, map pieces are dropped and used again, and they come from the browser's own store the second time.

**55. Real photos for the road, sidewalk, grass, tree trunks and sky.** The owner asked for this on 25 December 2026, and approved the five downloads. The files come from ambientCG and Poly Haven, both CC0. Nothing was taken from bikeNYC, whose credits page only pointed to these libraries. The photos show other places. They are not a record of what New Haven's streets are made of.

**56. Buildings keep plain walls.** Brick or stone photos would suggest materials nobody has checked. Fronts belong to Pass 2.

**57. The photos are prepared once, by `pipeline/looks.py`.** Bumps are lit by our sun in advance, so they cost nothing while riding. Sidewalk joints are still drawn by us, 1.5 m apart, because they show your speed. Each photo keeps the average colour of the old drawn ground, so far ground still matches near ground.

**58. The sky photo is turned so that its sun sits where our shadows say.** Its sun is 48 degrees up and ours is 54, which nobody will notice. Haze takes its colour from the same photo, so far buildings still fade into the sky behind them.

**59. The plain look stays.** The game uses it if you untick "Photo ground, walls and sky, leafy trees, windows" in Settings, if a picture does not arrive within 4 seconds, and in the one-file yard. Adding `?look=plain`, `surfaces`, `sky` or `photo` to the address picks one for comparing.

**60. Leafy treetops, drawn by us.** A picture of leaves is made in code when the game opens, so nothing is downloaded. Small cards of it cover a dark middle. Trees keep the places, heights and widths they had, and the chair still only bumps into trunks. The leaves do not show any real kind of tree, and each tree gets a slightly different green. (Replaced on 28 December 2026 by decisions 267 to 270.)

**61. The simple treetops stay as part of the plain look,** for slower computers. `?trees=simple` shows them with the photos, for comparing.

**62. Building fronts are tried on one block first,** south Chapel from College to Temple. The owner approved the plan and its four recommendations on 25 December 2026. This replaces decision 56 for that block. The rest of the loop waits for a yes.

**63. A front's style comes from age, use and height, and every one is marked `guessed`.** Age and use come from the state's 2025 assessor records (CC0). Only the outline, year and use were requested, never owners, addresses or prices. The rules are in `pipeline/fronts.py`, the result for each building in `docs/building-styles.md`, and corrections go in `data/overrides/building-styles.json`. "1900" is so common in the records that it may only mean "old".

**64. No doors on this block.** The map has no entrances there, and a drawn door would claim that you can get in. (See decision 69 for the rest of the loop.)

**65. Windows are drawn by the graphics chip, with no pictures.** Each wall corner stores how many bays along and floors up it is. Floors are the mapped number where OpenStreetMap has one that fits the height, and otherwise the height divided by 3.7 m. Glass mirrors the sky photo.

**66. A wall against a neighbour's building stays blank,** unless it rises 12 m or more above it. The building with church use on this block stays plain, as planned.

**67. Windows belong to the photo look.** The plain look keeps plain walls. `?fronts=plain` shows plain walls with the photos, for comparing.

**68. Windows go on the whole loop and the skyline.** The owner asked for this on 25 December 2026, after the first block was built. 901 of the 925 building pieces now have windows. The other 24 are churches, car parks and the like. For 442 of them, nearly all more than 100 m from the loop, the saved records stop short, so their style comes from height alone.

**69. No doors anywhere on the loop.** The plan was to draw the ten mapped entrances beside College Street. All ten turned out to be on the courtyard side of those halls, which nobody riding can see. Drawing them on the street side would be false.

**70. Battell Chapel, and any other building the map calls a church, stays plain** until Pass 3. City Hall, the library and Phelps Hall have general styles, not their real fronts.

**71. University and public buildings get taller floors,** 4.2 and 4.6 m. The few floor counts on the map fit these better than 3.7 m. Small university buildings from before 1900 are drawn as houses.

**72. Under the south Chapel overhang there is shop glass,** because the map has 15 shops there. It mirrors less, because there is no sky above it.

**73. South Chapel, College to Temple, gets its recorded materials.** The owner chose this block first, on 25 December 2026. The National Register of Historic Places listed this district in 1984, with a building-by-building list. For each of the nine addresses it gives the walls and floors, and for five of them the number of bays. The facts are in `data/overrides/building-records.json`. Only facts were used, never the text, drawings or photographs. This corrects the plan, which said no source had wall materials.

**74. The match between addresses and our shapes is ours.** It follows the order along the street, checked by width, depth and height. The map's own 3 floors at 976 to 982 Chapel agree. Fronts may have changed since the record was made, so nothing here is marked `confirmed`.

**75. Every wall colour is a guess.** The record says "brick" or "granite", not which shade. Pale stone round the windows of brick walls is also our choice, as are lower buildings behind the fronts being the same brick.

**76. 950 Chapel is no longer blank.** The state's records list it as church use, but the 1984 record describes a bank with a polished granite front, so it has a general modern front. 986 Chapel has a wood front on record. We have no wood photo, so it is a plain brown.

**77. One picture holds brick, cut stone and granite.** It is 45 KB. It stores only light and dark, and each building adds its own colour. The photos are Bricks059 (ambientCG), Sandstone Blocks 08 (Poly Haven) and the Concrete034 we already had, all CC0. `?walls=plain` shows the colours without the photos.

**78. Brick and stone go round the whole loop and the skyline.** The owner chose this on 25 December 2026. 26 buildings and the three churches on the Green have walls from a source. Every other wall is a guess, marked `guessed`.

**79. Two kinds of source, never mixed up.** An "official record" is a National Register form: south Chapel (1984), the county courthouse (2003), the federal courthouse (2015), City Hall (1975) and the Green's churches (1970). A "local page" is a history, university or encyclopedia page, which is weaker. Each building in `data/overrides/building-records.json` names its source, year and web address. Three of the local pages were only seen as search results, and their notes say so. Only facts were used.

**80. Walls with no source follow age and use.** For example, three in four old shop buildings get brick, and most old houses get painted walls. A building always gets the same material and colour, and all its pieces match. The chances are in `CHANCES` in `pipeline/fronts.py`. They are our judgement, not a count of real buildings.

**81. City Hall and Hendrie Hall have a stone front and brick sides,** as described. They stand back from the sidewalk, so the file says which street they face. City Hall's bands of dark and light stone are drawn as one colour.

**82. The three churches and Battell Chapel have their wall material, but no windows.** They stay simple shapes until Pass 3. The Methodist church on Elm Street stays plain, because no source we read gave its walls.

**83. Street fixtures come forward from Pass 4.** The owner asked for them on 25 December 2026: street name, one-way and parking signs, meters, traffic lights, hydrants and bus stops.

**84. Where each place comes from.** Meters and bus stops: the City of New Haven's own records (`data/raw/city/`), last edited in July 2025. Hydrants, and which junctions have lights: OpenStreetMap. Nobody publishes where the signs or light poles stand, as far as we could find, so those places are guessed. The city's hydrant layer was not used, because it is not in the city's public catalogue and states no terms.

**85. Recorded fixtures stop the chair. Guessed ones do not.** A guessed pole must never narrow a real sidewalk, because that would be an invented barrier. So the chair passes through sign poles and light poles. Recorded ones are in `data/barriers/fixtures-city.csv` and `fixtures-osm.csv`.

**86. Every fixture goes to the nearest free kerb.** The city's points use the same coordinates as our map, but sit up to 2.4 m from our kerbs, some of them in the road. No shift was added. Each goes to the nearest spot just behind the kerb that is off the ramps and at least 1 m from any wall or fence, because the records are not exact enough to say that a gap is blocked. Each row says how far it moved: half a metre for a typical meter, and 5.5 m at most, for one bus stop.

**87. No meter is drawn for the spaces with no meter number.** They still count for the parking signs.

**88. What signs say comes from a record.** Street names and one-way directions are OpenStreetMap's. Time limits, loading hours and reserved spaces are the city's. There is one parking sign for each run of spaces with the same rule, and another every six spaces. Reserved spaces say so in words, with no symbol (changed by decision 244).

**89. The designs are our own, close to the standard US signs.** A traffic sign site says those basic designs are in the public domain. The federal manual's website was down, so that is not confirmed at the source. Street names are white on green, which is a guess. Hydrants are red, also a guess (changed by decision 243). There are no logos.

**90. The traffic lights change, but nothing obeys them.** Their timing is made up. Two crossing streets never get green or yellow together. The crossing halfway along Church Street has a light too, because the map says so. There are no walk signals.

**91. No bus shelters yet.** A consultant's survey for the city lists 10 stops round the Green with a shelter or a bench, but it states no terms of reuse. It needs permission, or someone who has seen them.

**92. Road markings, at the owner's request on 25 December 2026.** Centre lines, one-way markings and parking spaces, on the loop and Temple Street.

**93. Lines are traced from the state's 2023 aerial photo.** Only the pictures already in `docs/images/` were used, so nothing was downloaded. Chapel Street comes from the 15 cm picture. The others come from the 40 cm one, so their lines may be up to about 30 cm off. They are in `data/overrides/road-lines.json`, each marked `traced`, `faint` (partly hidden, so placed by the lanes beside it) or `guessed`. The paint may have changed since 2023.

**94. Yellow means two-way.** Chapel and College have a double yellow centre line. Elm, Church and Temple are one-way, so they have white lane lines and arrows. Turn arrows, and the ones near stop lines, are where the photo shows them. Extra straight arrows, marked `guessed`, make the direction clear along the rest of each block.

**95. Lane lines, bike lanes and stop lines came along too.** The photo shows them, and a one-way street cannot be read without its lanes. The left-turn arrows OpenStreetMap lists on Chapel, Temple to Church, are not drawn: that part of the photo is in shadow, so they could not be checked.

**96. One parking space for each meter record.** The meter stands at the front of its space, and the space reaches back to the next meter if that is within 9.5 m, or 6.7 m if not. The city gives points and not outlines, so these are `guessed`. Where OpenStreetMap maps the spaces themselves, on part of south Elm, those 12 are used instead. No space is painted across a ramp, crossing, hydrant or stop line. Where that leaves less than about 5 m, the meter gets no space.

**97. Reserved spaces look like the others.** They have a sign in words, and no symbol on the ground. (Changed on 27 December 2026: see decision 228.)

**98. The road on Elm's north side is 2 m wider, College to Temple.** The state's paved surfaces stop short of the sidewalk there. Lidar shows the gutter further out, the city's meters stand along it, and cars are parked on it in the photo. It is the same kind of gap as decision 48. The correction is in `data/overrides/elm-north-kerb-lane.json`. The kerb moved, and so did the meters. The sidewalk did not.

**99. The street mural on Temple Street is not drawn.** The photo shows large painted letters there. Modern public art stays out, so that stretch is plain road.

**100. Parked and moving cars, at the owner's request on 25 December 2026.** Pass 0 ruled traffic out and the Pass 1 plan did not have it. The brief also ruled out downloaded sounds. The owner asked for both.

**101. All traffic is made up.** No record says who parks or drives where. Parked cars stand only in the painted spaces: 108 of 176, picked at random but the same every time. Spaces reserved for disabled drivers and loading zones stay empty. The credits screen says the cars are invented.

**102. The car shapes and sounds are not ours, but free to use with credit.** Two car packs by Comrade1280 on Sketchfab (CC BY 4.0), and four sounds on Freesound by Soundholder (CC BY 3.0), Rylius (CC BY 4.0) and jjjeahh (CC0). The owner signed in to both sites. The files came from there, not from bikeNYC. We use eight cars and one bus. The author says the cars are generic. Two were left out because they look like real makes or carry lettering. All other lettering was removed, and there are no number plates.

**103. Cars are solid, and never drive into the chair.** A parked or moving car stops the chair like a wall, with no injury or fall. Moving cars brake for the chair, and for where it will be in the next second and a half. As a last check, a car that would touch the chair does not move at all. They do not use their horns.

**104. How cars drive.** There are 24 cars and 2 buses. They keep to the painted lanes, one-way directions and turn arrows, stop at red, give way at junctions, and wait at some bus stops. They come and go at the far ends of the streets. Nobody turns on red, which is a simplification. Lanes are in `data/overrides/traffic-lanes.json`, and are guessed beyond the painted lines. Speed is about 19 mph.

**105. Buses use 4 of the 12 bus stops.** They only drive straight through, so stops on the other side of a street, or beside a lane they do not use, are left out. Real bus routes are not used.

**106. Temple Street south of Chapel has one moving lane.** The parking spaces there leave room for only one. Nobody has checked this.

**107. Moving cars can be switched off** in Settings. Parked cars stay.

**108. Sounds are quiet and local.** The five nearest cars can be heard, with a low hum of the city behind them. The loops were checked by measuring them, and nobody has judged them by ear yet.

**109. The cars are approved as they are.** The owner, 25 December 2026: keep the traffic as it is, and build nothing new. No separate comment was made on the sounds, so decision 108 still holds: they were measured, not judged by ear by Claude.

**110. Three landmarks modelled one by one, at the owner's request on 25 December 2026.** Center Church, United Church and City Hall, because free measured drawings exist for them. The brief keeps landmarks for Pass 3, so these three came early. Trinity Church, Battell Chapel, Phelps Hall, the library and the courthouse keep their general looks for now.

**111. Sizes come from the Historic American Buildings Survey** (Library of Congress): Center Church CT-109, redrawn in 1967 from 1913 tracings; United Church CT-3-1, 1934; City Hall CT-281, 1971. The shapes are our own, in `scripts/landmarks.mjs`. No drawing or photograph is in the game. All three towers agree with the 2023 lidar heights to within 0.2 m.

**112. Where drawings and the state's map disagree.** United Church's outline on the map is the edge of its roof, so its walls now stand about 0.8 m further in. City Hall's front now stands 1 to 2 m further out, as the 2023 heights show too. What you see and what stops the chair are the same line. The sidewalk past City Hall is still free, and a test checks it.

**113. The front steps of both churches are solid.** They are in the drawings, and the 2023 heights show them too: about a metre high. They count as mapped stairs, so they stop the chair (the choice from the Pass 1 plan). Their exact number and depth are guessed. The ground in front of City Hall slopes up to the doors in the 2023 heights, so no steps are drawn there.

**114. What is guessed on the landmarks.** Every colour, how City Hall's light and dark stripes alternate, the sizes of small ornaments, City Hall's back and side walls, and the lower ends of its two corner turrets. City Hall's front was scaled from photographs, not from a measured drawing, so it is less exact than its tower. The survey calls its own drawing of the tower's top conjectural.

**115. These three have doors.** Decision 69 leaves doors out where no source shows them. Here the drawings and photographs do. They are only drawn: nobody can go in, and nothing is claimed about which entrance is step-free today.

**116. The clocks always say ten past ten.**

**117. Trinity Church is the fourth landmark,** at the owner's request on 25 December 2026. No measured drawings of it were found, so it is less exact than the first three. It replaces the plain block with a tower that stood there before.

**118. Trinity's sizes come from photographs, an old description and the 2023 heights.** Four photographs from 2023 on Wikimedia Commons, by Sean Dudley and Z3lvs, all free of copyright limits (public domain or CC0). The camera's place was worked out from the tower's measured width and height, and the other sizes read from that. Expect errors of about half a metre. The architect's own 1816 figures, as quoted on Wikipedia, gave the length, the width and the side windows. None of the photographs is in the game.

**119. The tips of Trinity's tower are 39.7 m high, not the 38.6 m that was measured.** The photographs show thin points about 2.8 m above the top wall. The laser survey has one height per square metre and can miss them.

**120. What is guessed on Trinity.** Both long sides: five windows each, from the 1816 description, because no clear recent photograph was found. Also the number and depth of the front steps, every colour, how deep the openings are, and the smaller carving. Railings and noticeboards are left out. The red doors at the front, and one at the back on the side facing the Green, are in the photographs.

**121. Trinity's front steps are solid.** The photographs show them across all three doors, about 0.7 m high in all. They stop the chair, like the steps of the other two churches. The sidewalk beside Temple Street is still free, and a test checks it.

**122. Trinity's step-free entrance is not drawn yet.** The church's own noticeboard, readable in one of the photographs, says there is a step-free entrance and a lift on the left side, which is the side towards Chapel Street. The exact place is not known, so it is not in the game. The front steps must not be read as the only way in.

**123. A fault in the map builder was found and fixed.** Where two outlines only touch, some pieces of ground came back packed inside other shapes, and the builder dropped them without a word. Trinity's new outline set this off: 15,000 square metres of grass and some paving went missing in other parts of the map. A test caught it before anything was saved. The builder now unpacks such shapes, and stops with an error if any ground is lost.

**124. Phelps Hall is the fifth landmark,** at the owner's request on 25 December 2026. It replaces three plain blocks beside College Street. No measured drawings of it were found.

**125. Its sizes come from two photographs of about 1900 and the 2023 heights.** Both are in the public domain, on Wikimedia Commons: a postcard of 1901 seen straight on, and a view from the Green. Where both cameras stood was worked out from corners seen in both, together with the places of the four turrets in the height data. The top of the stepped front wall comes out at 32.2 m, against 32.3 m measured in 2023. Widths should be good to about 0.1 m and heights to about half a metre. The spikes on the domes reach 39.7 m, which the laser survey can miss. Neither photograph is in the game.

**126. What is guessed on Phelps Hall.** Whether the street front still looks as it did in 1901, because no free recent photograph of it was found. Also the inside of the arch and the pattern of its iron gate, both long sides, every colour and the smaller carving. The courtyard side follows photographs of 2014 and 2024 that were only looked at. A metal fire stair on that side is left out. The coat of arms and the lettering are left out too, following the rule on logos and shields: a blank panel stands in their place.

**127. You can see through the arch, but the ride stops at it.** The map shows a footpath there. The courtyard behind is outside the ride (decision 45), so the low pale band marks our limit at the mouth of the arch. It does not claim a real barrier. The gate is drawn open, as in the old photograph. Nobody has checked whether it is open today.

**128. The public library, the County Courthouse and Battell Chapel are the sixth, seventh and eighth landmarks,** all built in one go at the owner's request on 25 December 2026. They replace 18 plain blocks. Eleven free files were used as references only, and none is in the game. Two of them, by ajay_suresh, are CC BY 2.0, so the credits name the photographer. The rest are public domain or CC0. The last three chapel photographs were taken as smaller copies, because the site limits how many originals it hands out.

**129. The library follows its architect's front drawing of 1908.** That drawing has written heights, which give its scale. The railing on the roof comes out at 15.6 m, against 15.7 m measured in 2023. The rear was enlarged later and keeps its plain blocks. The old map outline had made a block about 14 m high where the low front terrace is. That is corrected.

**130. The courthouse is scaled from one photograph of 2024, and that photograph was fitted to the 2023 heights.** So its heights agree with the survey by design, and there is no separate check. The file says so by leaving the drawn height empty. The west and north sides follow the National Register record in words only. The figures, the carving and the two seated statues are simplified, and the seals are left out.

**131. Battell Chapel comes from photographs of about 1890 and 2023.** The Elm Street gable was read from a square-on photograph and comes out at 23.05 m, against 23.2 m measured. The nave, the round end and the towers were read from slanted ones, so they are less exact. The courtyard side and the west front are guessed.

**132. New things that stop the chair on Elm and Church Streets.** The front steps of the library and the courthouse, the library's stone railing, the courthouse's lamp blocks, and the low stone wall round Battell Chapel. All are in the photographs, and the 2023 heights show the steps, the railing and the chapel wall. The sidewalks past all three were checked and stay clear. The wall by the chapel is cut back at the corner of Elm and College: a kerb ramp there, whose place we only guessed, points straight at the wall's corner, and a guess must not leave the chair stuck. The one mapped flight of stairs at the library is now part of its modelled steps.

**133. Step-free ways in are not drawn.** Battell Chapel's is on Old Campus, outside the ride. The courthouse record describes a ramp on the west side in 2002, and nobody has confirmed it is still there. No reliable answer was found for the library. The front steps must not be read as the only way in.

**134. Bingham, Welch, Lawrance and Farnam Halls are modelled, so the College Street row is complete from Chapel to Elm.** No measured drawings were found. Each is scaled from photographs, with heights set or checked by the 2023 data. Only Welch has an independent check: its south gable came out at 19.5 m from an old photograph, and 19.5 m was measured. The other three were fitted to the 2023 heights, and the file leaves their drawn height empty to say so.

**135. Three of the four street fronts follow pictures of about 1900.** No free recent photograph of the street side of Welch, Lawrance or Farnam was found. Lawrance and Farnam are seen only from far off, so the spots of their windows could be half a metre out, and their upper windows, dormers and brick patterns are partly guessed. Bingham was scaled from a photograph of 2014. The courtyard sides are simplified, because the ride only sees them through the arch and the gaps.

**136. Farnam has no street door.** The sources say its three entrances face the courtyard. The map shows a short path running up to the middle of the street wall, which may mean a door there. Nobody has confirmed it, so none is drawn.

**137. New things that stop the chair on College Street.** Welch's front steps, which are in the old photograph, though how many and how deep is guessed. And the low stone edge along the lawn beside Bingham, on both streets: photographs show it, and the 2023 ground rises about 0.4 m behind it. It stands at the back of the sidewalk. The sidewalks past all four halls were checked, and there is room beside every tree and bus stop. Bingham's own outline moved out at two corner turrets, which the state's outline leaves out.

**138. Farnam's roof follows 2023, not the old pictures.** The architects' drawing shows a taller roof, and the photograph of about 1900 shows thin spires on the ridge. Neither is in the 2023 heights.

**139. The test for missing ground now looks at spots, not at added-up area.** Added-up area counted every ledge and window sill over the lawn as more ground, so detailed buildings made it fail with nothing missing. The test now asks, for every square metre, whether the far version covers what the near one does. Taking 3% of the shapes out makes it fail, as it should.

**140. One of the nine pictures is a small copy.** Wikimedia refused the full 4.3 MB photograph of Farnam's courtyard side every time, so a 960-pixel copy was used. It was enough for floor heights.

**141. Spare copies and finished source pictures went to the Trash, at the owner's request on 25 December 2026.** They were the packed map data, the old `history.bundle` and the full-size ground, sky and wall files, 97 MB in all. The project folder went from 915 to 819 MB. Before that, the packed data was checked against the unpacked files, and the bundle against the current history. The landmark pictures stay until the buildings are approved, and the car models and sounds stay because getting them again needs a sign-in.

**142. The sidewalk by the College Street halls no longer tilts.** The owner noticed it while riding, on 26 December 2026. The cause was how the ground was smoothed, and it had been there since step 1. A grass bank up to 1.5 m high stands right behind that sidewalk, and averaging the heights over a few metres smeared the bank across the paving. The ground is now fitted so that roads and the sidewalks beside them count most and lawns hardly at all. Across the middle of that sidewalk the typical sideways slope went from 9% to 4%, and the steepest twentieth of it from 20% to 7%. One spot by Battell Chapel still reaches about 11%. The 2023 heights say 3% and 6%. Roads fit better too, all round the loop. On Chapel, half of the paving moved by less than about 2 cm, and the most any part moved was 11 cm.

**143. The bank itself is simpler than the real one.** The ground is made of 4 m squares, so the bank is now a gentle grass slope over about 4 m, where the real one is short and steep. Smaller squares would show it, but mean about four times as much ground to draw. A few paved spots away from the kerb, such as beside buildings on Church Street, now sit 30 to 50 cm from their measured height, and a few small ones up to a metre, where steps or banks are.

**144. No tree stands in the paving any more.** OpenStreetMap places trees to within a metre or three, which put 13 of them in sidewalks inside the ride. A tree in the paving now moves to the nearest planted ground, first of all the strip along the kerb, by at most 3.5 m. On College Street nine trees moved 0.6 to 1.9 m, to stand in line with the others. The new places are our estimate. Trees with no planting nearby stay where they are mapped and get a 1.2 m square of soil, which is guessed: three of them, all on or near side streets. Two parking meters shifted by about 30 cm to make room.

**145. The steps at the Battell Chapel corner start 1.9 m further back.** The map draws them from the middle of the sidewalk, where they blocked part of it. The 2023 ground is flat there and only starts to climb further in.

**146. The lawns by the College Street halls stay as one gentle slope for now.** On 26 December 2026 a version with a short, steep bank and a flat lawn was built from the 2023 heights. The owner did not like it and asked to go back, so it was undone the same day. The level sidewalk and the moved trees stay. Do not rebuild the bank from the height data alone: wait until someone has looked at the place for the owner. The questions for that visit are in the owner's private notes.

**147. The debug display gives the place.** The owner asked for this on 26 December 2026, to report problems by coordinates. It shows the chair's x and z in game metres (x is east, z is south, from the middle of the Green), the direction it faces, and latitude and longitude. x and z are the ones to quote: every map file and script uses them. Latitude and longitude come from a straight-line fit, good to about 10 cm, and can be put in any phone map. The key is still `, and the menu now has a button for it too.

**148. A round map in the bottom left corner, with the street and the nearest crossings in words.** All of it is OpenStreetMap, kept in its own file (`public/world/map-*.json`, 10 KB) made by `pipeline/minimap.py`. Streets past the edge of the game are drawn darker. It turns with the chair. For people who ask for reduced motion it starts with north at the top, and Settings can switch between the two or turn it off. It moves to the right when the on-screen stick is on the left, and under the speed gauge on a phone. It adds about 0.3 ms to a frame (Apple M1, Browser pane, 1280 x 720).

**149. One small menu key replaces the five buttons at the top right.** It shows the key that opens the menu, and can still be clicked, so mouse-only and touch play keep working. Change view, back to safe spot, sound and the debug display moved into the menu, each with its own key beside it. The brief wants the OpenStreetMap credit visible or one click away, which the old Credits button did. A small "© OpenStreetMap" beside the map does it now, and it stays when the map is off.

**150. Motion comfort comes before new streets, in three parts.** The owner reported motion sickness when the camera turns, on 26 December 2026. Part 1 only measured (`docs/comfort.md`). The frames are steady while turning, so the camera itself is the cause to fix: it copies every turn at once, at up to 170 degrees a second, and jumps at walls and kerbs. Parts 2 and 3 each wait for the owner's go-ahead.

**151. The comfort camera is on by default, and the old one is kept.** The owner asked for both. The details are in `docs/comfort.md`. Three things were added that were not asked for: a key that puts the camera behind the chair at once, because a camera that never turns needs one; a corner map that turns with the view, because a spinning map beside a still view would undo some of the good; and smoothing of the browser's clock.

**152. The camera never goes behind a wall, even if it must jump.** The first version let it glide in more gently, but then the inside of a building could fill the screen.

**153. The third-person comfort camera is approved and stays as it is.** The owner's words on 26 December 2026: much better, keep it as the default and don't change it.

**154. In the seated view the chair itself turns slowly, not only the picture.** The owner asked for chair and view to turn together, at 45 degrees a second at most, like a car. So handling now depends on the view, for turning only: speed, nitro, brakes and what stops the chair are the same in both. It goes with the comfort camera, and the old camera keeps the old seated view for comparison.

**155. The seated picture is posed so the chair can be seen.** Your eyes are 0.42 m behind the middle of the chair and look down about 15 degrees. The rider's knees are a little apart and the seat cushion is not drawn, because both hid the footplate. The chair is drawn level, and in front of the ground, so a kerb never cuts through it. The speed display moves to the top. None of this shows from behind.

**156. The car-like seated view is accepted for now.** The owner's words on 26 December 2026: "I think it's fine for now. We can always revisit this in the future." Part 3 and the two later ideas (stepped turns with a quick fade, darker screen edges) stay unbuilt until the owner asks.

**157. The chair can ride into Old Campus.** The owner asked on 26 December 2026 to finish the courtyard, and chose to ride in. This replaces "no courtyards or passages" (decisions 45 and 127) for Old Campus only. Yale's page for graduation visitors calls Old Campus mostly level, with accessible entrances on College, High and Chapel Streets. It does not say which gates, and we do not know when they are open on other days. The ways in are the Phelps arch and the two side openings in the fence on Chapel Street, where OpenStreetMap maps the paths. A 2014 photograph shows the tall middle gate shut, so it is drawn as closed fence.

**158. The ride ends at High Street and at the two gates to Elm Street.** Those are marked with the same low pale band as elsewhere. It is the edge of the game, not a real barrier. High Street comes with step 4 of Pass 1. Since 28 December 2026 the ride no longer ends at the Elm Street gates (decision 235).

**159. Eight halls are modelled from photographs:** Vanderbilt, Connecticut, McClellan, Linsly-Chittenden, Dwight, Lanman-Wright and Durfee, which the owner named, and Street Hall, which closes the corner. None is measured from a drawing (Connecticut Hall since is: decision 164). Heights were fitted to the 2023 survey, so nothing independent confirms them. The sides on Elm and High Streets are guessed to match the sides we could see, and so is every colour. Lettering, shields and carved lions are left out. Notes for each are in `data/overrides/landmarks.json`.

**160. Connecticut Hall did not use its measured drawings at first.** The download stopped at the 70 MB agreed with the owner before reaching them. Replaced by decision 164 on 27 December 2026. Three 1964 photographs of Dwight Hall are still not downloaded and need a new yes.

**161. Steps stop the chair only where a photograph or the map shows them:** at Dwight Hall, the campus door of Street Hall, Durfee's five porches, and the raised court in front of Lanman-Wright Hall, which also has a low wall. Their heights are estimates. They are recorded with the other landmarks.

**162. Benches, statues and lamps stand where OpenStreetMap has them.** There are 15 benches, 3 statues and 3 lamps, all solid, moved off the paths where they overlapped. Their sizes and shapes are ours. The statues are plain figures of nobody in particular. A modern sculpture by Street Hall is left out.

**163. The courtyard side of the College Street row got doorways and Battell Chapel its low wing.** Doorways stand at the mapped entrances of Welch, Lawrance and Farnam Halls, and their shape is a guess. The wing follows a photograph of about 1890 whose middle is hidden. The lawns on the street side were not touched (decision 146): the ground there is what it was, apart from up to 4 cm at the mouth of the Phelps arch. The floors of both archways are paved from wall to wall, which is a guess: the map only has the line of the path.

**164. Connecticut Hall is rebuilt from its measured drawings,** at the owner's request on 27 December 2026 (Historic American Buildings Survey, February 1934, public domain, from Wikimedia Commons). Sheets 1 to 11 give all four sides, the roof, a cut through the building and written sizes, so nothing on its four sides is copied or guessed except the colours and the small mouldings. The heights were not fitted this time, so the 2023 survey is a real check: the ridge is 14.3 m drawn and 14.2 to 14.3 m measured, the chimneys 15.4 m drawn and 15.5 to 15.6 m measured. The walls that stop the chair now follow the drawn outline, 12.2 by 30.5 m, which is about 20 cm inside the state's outline on every side.

**165. What the drawings changed, and what is left out.** The front has flat stones with keystones over its openings, the back and north end low brick arches, the south end flat brick ones. The middle windows are narrow, the middle dormer is wider, and there are four downpipes. A photograph of 2010 shows the front and north end still like this; the back and south end are as drawn in 1934. Left out: two tablets and a date stone, because they are lettering, the cellar grilles, and the window air conditioners in the photograph. The attic windows in the end walls had no glass before, here and on McClellan Hall. Both are fixed.

**166. College Street runs on to Congress Avenue,** at the owner's request on 27 December 2026. The ride goes about 650 m further, across Crown, George, Martin Luther King Jr Boulevard and South Frontage Road, with short stubs into each side street. It is the first piece of step 2 of Pass 1. The new map strip was about 15 MB, from the same free sources, and `pipeline/fetch_college.py` fetches it. Everything already built stayed where it was: ground heights within 1 mm, and the same trees, landmarks, stairs and paint. Beside the old streets, some meters appeared at the far ends of side streets where the earlier request stopped short.

**167. The corner ramps are guessed, as before.** There are 36 new ramp spots, all marked `guessed` and listed in `data/barriers/ramps-to-check.csv`. Two crossings at Congress Avenue are not in OpenStreetMap and were traced from the photo.

**168. A building crosses above the boulevard.** About 90 m west of College Street the state data has a strip of building over the road, with road on both sides, so the road goes under it (`data/overrides/mlk-bridge.json`). That it crosses is on the map. The 5.2 m of space under it is our guess. It is past the edge of the ride.

**169. Lines, arrows, green bicycle lanes and 60 street trees are traced by eye from the state's 2023 photos** (`data/overrides/college-street.json`). The lines are good to about half a metre and the trees to about a metre. Words, bicycle signs and hatching are left out. The streets round the boulevard have been rebuilt in recent years, so this is the part most likely to be out of date.

**170. Walls on College Street.** The 1984 National Register form gives brick, terra cotta or concrete for eight addresses, among them the two theaters and the Crown Street garage. Which map shape is which address was matched by order, width and height, and nobody has checked it in person. 100 College Street is glass, according to a local page read through a search result. 101 College Street has no record, so it has the general look of a tall modern building. Every colour is guessed. The well-known buildings wait for a second pass, as the owner asked.

**171. Meters and signs.** Meters, hydrants and bus stops come from the same records as before, and they are solid. The stop sign at Congress Avenue is on the map, but its exact pole is a guess, so the chair passes through it. The slanted meters on Congress Avenue have no painted spaces. One meter is left out because it is 7.5 m from any kerb. One stands 45 cm from the edge of the ride on Crown Street, at the very end of the stub.

**172. There are 36 moving cars instead of 24,** and still 2 buses. That keeps the loop as busy as it was and puts about 6 on the new stretch. Cars stop at the stop sign before Congress Avenue. No bus uses the four new bus stops: buses only drive straight through on the streets where they did before.

**173. The rebuild remembers the ground.** `pipeline/street.py` keeps the solved ground in `data/build/terrain-kept.npz` and uses it again when nothing that shapes it has changed.

**174. Four well-known buildings on College Street are modelled one by one,** at the owner's request on 27 December 2026: the Shubert Theatre, the Palace Theater (now a music hall), and 100 and 101 College Street. There are no measured drawings of them. Shapes were read from ten photographs, nine of 2024 and 2025 and one of 1926, and set on the 2023 height data. Heights were therefore fitted, so nothing independent confirms them. The shapes are in `scripts/college.mjs`. No photograph is in the game, and the three share-alike ones were only used for measuring.

**175. The Shubert.** Its glass front stands on a slant behind a small open court, so the court is now paved and the chair can ride up to the glass. The raised walk beside the Taft and its steps stop the chair: they are in the photograph and in the heights. A low part beside the garage is not in the state's building outlines, but the photograph and the heights both show it, so it is solid. The theater behind the lobby hardly shows in any photograph: plain brick blocks on the state's outlines.

**176. The Palace.** The entrance and canopy follow the photograph of 2024. That photograph stops above the first row of windows, so the rows above follow the one of 1926 and the 27 windows counted in the state's record of 1984. The curved top of 1926 is left out, because the 2023 heights do not show it. The chair can pass under the canopy and into the entrance, which stands back 2.8 m, a guess.

**177. 100 College Street.** A folded blue glass front with a deep entrance under a canopy, and pale bands on the north side. The south and west sides are guessed from the north one.

**178. 101 College Street stands 4 to 5 m closer to College Street than the state's outline says.** The 2023 heights show its wall there, so the wall moved. The sidewalk beside it is still clear. It now has the right number of floors, ten and two for machines, where the general style gave 16. The steps from the boulevard and their railing stop the chair, and so does the round column; the paving from College Street is level enough to ride. Two enclosed footbridges named on the builder's page are left out, because the 2023 heights do not show them.

**179. Left blank or left out on all four:** names, signs, posters, screens and lettering. Colours are guessed. Nothing is said about step-free entrances, because no reliable record was found. The ground changed only beside these four buildings (by up to 61 cm, where 101's old outline used to be); everywhere else it is within 7 mm of what it was.

**180. Raw files can now be removed and fetched again,** at the owner's request on 27 December 2026. `data/downloads.json` lists all 260 files with request, area, date, licence, size, SHA-256 and use. `pipeline/download.py` fetches them by area or layer, skips what is here, and sets aside anything that no longer matches. It uses only Python itself, so it works before any tools are installed.

**181. Small files from live services are kept, packed, in the version history** (`data/kept/`, 0.6 MB): OpenStreetMap, meters, bus stops, plots and survey marks. In the test, the plots came back as the same records in another order, which is enough to change a fingerprint.

**182. `pipeline/run.py` no longer downloads anything.** It rebuilds only what the game's map needs. The position checks need 190 MB of aerial photos, so they are behind `--checks`. Each step runs as its own program: in a test, running them in one program changed 12 building heights, because two steps share a random number generator. Remaking cars and sounds is behind `--assets`. The car sizes moved to `data/car-sizes.json`, because the traffic step needs them and the car packs cannot be fetched without a sign-in.

**183. `public/world/` stays in the version history, but is saved less often.** It is 7 MB, and it lets a fresh copy of the project run without any map tools. Its files are already compressed, so git cannot shrink them: 25 versions take 69 MB of the 101 MB history. From now on it is committed when an area is finished.

**184. The project is being documented as a beginner's guide, in `docs/guide/`,** at the owner's request on 27 December 2026. The owner approved the outline the same day, and nothing is published. Raw transcripts are kept in a private folder outside the project. From now on each milestone's chapter is drafted when the milestone ends. The proposed deletions wait until the owner decides on them.

**185. The guide leaves out some personal details,** as the owner approved on 27 December 2026: it says "the owner", gives dates but no times, and marks a removed line about another person. It keeps the electric wheelchair and the motion sickness, because the game and one chapter are about them. The cost is left out unless the owner asks for it.

**186. A skipped check was found and fixed while writing the sample chapter.** In `tests/comfort.test.ts`, the check for sudden hops near walls sat behind a comment mark, so it never ran. It runs now and passes. The camera itself did not change.

**187. Chapter 0 of the guide is the owner's own text,** added on 27 December 2026 from a file they supplied. The words are unchanged. Only three links were set so that they work from `docs/guide/`. It takes over the subject planned for chapter 1, so number 1 is not used and "Start here" becomes an unnumbered front page.

**188. The guide's chapters say "I",** as the owner chose on 27 December 2026, so they read as one story. This replaces "the owner" in decision 185. The owner's name is still left out, and a chapter that Claude drafted says so at the top. The same day one line of chapter 0 was corrected: the state's outline file has no building heights.

**189. Chapter 13 is approved, and three more guide pages are drafted.** The owner approved the chapter on 27 December 2026. The front page, the pipeline page and "Build your own city" wait for review. The last one says that nobody has tried a second city. Its prompts are marked as new and untested. The cost is still left out.

**190. The three guide pages are approved, and chapters 2 to 4 are drafted.** The owner approved the front page, the pipeline page and "Build your own city" on 27 December 2026. Chapters 2 and 3 cover work whose transcript is not with the project, so their prompts are "not recorded", apart from the few words that the handoff kept.

**191. Chapters 2 to 4 are approved, and 5 to 7 are drafted.** The owner approved them on 27 December 2026. The earlier cloud session could not be read ("not found"), so chapters 2 and 3 still say "not recorded" for their prompts. Chapter 6 mentions the laptop's lid without clock times.

**192. Chapters 5 to 7 of the guide are approved, and 8 to 10 are drafted.** The owner approved them on 27 December 2026. The approval covers the chapters, not the parts of the game they describe: the loop, the fronts, the fixtures and the markings still wait for review.

**193. Chapters 8 to 10 of the guide are approved, and 11, 12 and 14 are drafted.** The owner approved them on 27 December 2026. The approval covers the chapters, not the parts of the game they describe: the landmarks and Old Campus still wait for review too.

**194. Chapters 11, 12 and 14 of the guide are approved, and 15 and 16 are drafted.** The owner approved them on 27 December 2026. The approval covers the chapters, not the parts of the game they describe: College Street to Congress Avenue and its four well-known buildings still wait for review too, and nothing on the deletion list has been removed.

**195. Chapters 15 and 16 of the guide are approved, and the prompt library, decision log and glossary are drafted.** The owner approved the chapters on 27 December 2026. That covers the chapters, not the parts of the game they describe. With these three pages, everything in the guide's outline has been written.

**196. The prompt library, decision log and glossary are approved, so the whole guide is approved.** The owner approved them on 27 December 2026. This covers the guide only: the parts of the game still listed as waiting in `CLAUDE.md` still wait, and nothing on the deletion list has been removed. The guide has not been published.

**197. The second clear-out: 284 MB moved to the Trash.** The owner approved the list on 27 December 2026. It held 108 landmark photographs and drawings (211 MB), Python's caches in `.venv` (53 MB), `dist/` (about 10 MB), and seven College Street aerial photographs with one National Register record (9 MB). Each photograph, drawing, aerial and record matched its fingerprint in `data/downloads.json` just before it moved. Kept: the map data, the car packs, the sounds, the 19 photographs the script cannot fetch, and every source note. Afterwards the game built, all tests passed and it ran.

**198. The block round the medical school,** at the owner's request on 27 December 2026: Congress Avenue from College to Cedar, Cedar Street, York Street and South Frontage Road, about 740 m, joined to College Street so that the ride goes all the way round. It was not in the Pass 1 plan, so Crown, George and Center Streets wait until after it. The new map strips were 18.9 MB, from the same free sources, and `pipeline/fetch_medical.py` fetches them. Only strips that we did not have were fetched, so the older streets are built from the same files as before. Ground heights inside the old ride changed by 1 mm at most.

**199. Every street has its own line to measure along.** Cedar Street and Congress Avenue run at an angle to the grid, and the older tools only knew two directions. The four lines are in `data/overrides/medical-block.json`. The older streets keep their old way of measuring, so nothing on them moves.

**200. Riding under buildings.** The map says that Cedar Street passes under two connections between buildings, and that York Street passes under the parking garage and South Frontage Road under a hospital walkway. A footbridge over South Frontage Road is in the 2023 photo and heights but not in the map's buildings. All are drawn, in `data/overrides/medical-bridges.json`. The space under each one is our guess: 4.6 m under the garage, 5.2 m under the others and 9 m under the footbridge. The three garage decks were missing at first, because the outlines only have the two ends of the garage.

**201. There are 28 new ramp spots, all guessed,** which makes 118 to check. At York and South Frontage the 2023 photo shows what look like red ramp pads at three corners, close to where we assumed ramps. They stay `guessed` until someone has looked. The fourth was first placed facing a building, and was moved to where the photo shows the sidewalk ending.

**202. A sidewalk beside a steep drop.** The west sidewalk of York Street leaned by up to 18%, because the ground falls away behind it under a covered walkway and the smoothing spread that fall across the paving. It is the same fault as beside the halls on College Street (decision 142). That strip is now left out of the smoothing. The steepest place on the new sidewalks is 11.5%, like the real ground there. The kerb on Cedar Street had a notch about 1 m deep where two pieces of the state's map do not meet. It was smoothed, and that is marked `guessed`.

**203. Lines, arrows and trees on the block are traced by eye from the state's 2023 photos:** 89 lines, 12 arrows and 37 trees. The lines are good to about half a metre, the trees to one or two metres. Tree shade hides some lines. Words, bicycle signs and yield marks are left out.

**204. The walls of the medical school buildings are guessed.** We have no record of what they are made of, so each has a general style from its age, use and height. No free drawings or photos were found, apart from two photos of food carts. **Corrected the same day:** that search was too quick. Wikimedia Commons has free photos of Sterling Hall of Medicine and of the Anlyan Center (decision 207). The well-known buildings wait for a second pass, and dated photos from the owner would help most.

**205. Left out on the block:** one hydrant, one meter and one bus stop whose recorded places do not fit our kerbs; moving cars on Liberty Street; and riding inside the block, as on the other streets.

**206. There are 42 moving cars instead of 36,** and still 2 buses, so that the older streets stay about as busy. With 40 cars the main loop streets had about 6% fewer than before.

**207. Sterling Hall of Medicine is modelled from four free photos** (2007, 2012, 2024 and 2025) and the state's 2023 outline, heights and aerial photo. The owner asked for it first among the medical school's buildings. We found no measured drawings. The 2012 photo was matched to the 2023 heights, which gave the sizes of windows, columns and mouldings to about 30 cm. The dome's lantern was first read about 2 m too tall, because the highest point in the 2023 heights is on its weather vane and not on its roof. The proportions in the photo settled it. The names in the stone and on the two arches are left out.

**208. There is a real ramp, and it is in the game.** The plan told the owner "I couldn't see a ramp". That was wrong. The 2012 photo, the 2023 aerial photo and the 2023 ground heights all show one beside the arch towards York Street. It climbs about 64 cm in 8.7 m, about 1 in 13.5, to a terrace that runs behind the planting to the front door. The chair can ride it. The front steps, the steps at both arches, the planting beds and the fences stop the chair. The width of the ramp and terrace is read from the aerial photo, to about 20 cm. Whether the ramp is the usual way in, or the door opens, is not known.

**209. Raised ground.** The game's ground is one smooth surface with 4 m squares, too coarse for a terrace. A landmark can now have `raised` pieces: flat areas set by three heights, cut along the ground's own triangles so that they come out flat. Everywhere one stands higher than the ground beside it there is a wall, a fence or steps, except at the foot of the ramp. Only this hall uses them.

**210. A landmark can be measured along its own street.** The others use metres along and across Chapel Street. Cedar Street is slanted, so this hall has `"street": "cedar"`. The older landmarks came out the same as before, and ground that can be ridden on away from the hall moved by 7 mm at most.

**211. What is guessed at Sterling Hall of Medicine:** all colours; the whole back; the ground floor of the wing towards York Street and one of its seven columns of windows; and nearly all of the wing towards Congress Avenue, which repeats the other. The game's hydrants stay red. The one outside this hall is yellow in the photos of 2012 and 2024, but one hydrant does not tell us about the rest.

**212. Four more buildings of the medical school block are modelled from five free pictures:** the Anlyan Center and the hospital's main front (photographs of 2024), the public health laboratory (two photographs from the air, 2010 and 2011) and the Brady Laboratory (a photograph printed in 1922). The owner asked for all four. Sizes come from the state's outlines and 2023 heights, with the pictures matched to them. The model is `scripts/medical-four.mjs`. Names, signs and logos are left out.

**213. How much we know differs a lot between them.** The Anlyan Center and the hospital front can be compared with a photograph from the street. The laboratory cannot: its ribs and dark slots are in the photographs from the air, but everything at street level and the number and size of its windows are guessed. The Brady Laboratory is drawn as it was in 1922, and only the part in that picture: nothing says what has changed since. For these two no step, ramp or door is drawn, and the walls that stop the chair stay exactly as they were.

**214. The ride now reaches two entrances.** At the Anlyan Center the chair can ride from the corner through the stone screen to the glass. The photograph and the 2023 heights both show that way as level. At the hospital it can go up both arms of the round drive and in under the canopy, to the glass. The mapped kerbs and guessed ramps there have not changed. No source shows a kerb under the canopy, so there is none in the game. A landmark can now have `rides` (ground added to the ride) and `road` (ground level with a drive).

**215. What stops the chair there is in a photograph:** the walls round the planting beds, the legs of the stone screen, two plant pots and the short steps from Congress Avenue at the Anlyan Center; the low wall and fence on the York Street side of the planting, and the four canopy columns, at the hospital. The width of the short steps and the exact place of the columns are guessed. Our first version had a gap behind one planting bed and a pot in the middle of the opening. Test rides steered at random found the gap, and a check for low objects found the pot. The photograph showed where both belong.

**216. Harkness Memorial Hall and its low wings are brick, not stone.** The photographs of 2010 and 2011 show red brick. The shade is guessed.

**217. What else is guessed at these four:** every colour; at the Anlyan Center the west side, the back and most of the long tan side; at the hospital the sides facing South Frontage Road, the back, the glass under the low brick front and most of the covered walkway beside York Street; at the Brady Laboratory the back, the plant on the roof and one column of windows at the end.

## The block of the Anlyan Center

**218. The next block:** Cedar Street from Congress to Gilbert, Gilbert Street, Howard Avenue and Congress Avenue from Howard to Cedar, about 520 m, at the owner's request on 27 December 2026. It joins the medical school block at Cedar and Congress, so there is now a third loop to ride. `pipeline/fetch_anlyan.py` fetches its map strip from the same free sources. Only what we did not have was fetched, and the ground inside the old ride changed by less than 1 mm. Only the old end of Congress Avenue, just past Cedar Street, was drawn again, because the street now goes on there. What was traced from the 2023 photos is in `data/overrides/anlyan-block.json`: 49 lines, 3 arrows and 49 trees. Riding inside the block, and the parking lot across Gilbert Street, are left out.

**219. There are 12 new ramp spots, all guessed,** which makes 130 to check.

**220. A footbridge over Congress Avenue.** It joins the Anlyan Center to the building across the street, about 66 m from Cedar Street. It is in the 2023 heights and outlines, and Claude's plan had not mentioned it. The top is measured, at 11.6 m. The 6 m of space underneath is our guess. A sliver of the state's outline first stood in the sidewalk under it and stopped the chair. The outline is now wide enough to take that in.

**221. A grassy bank is not a sidewalk.** Near Howard Avenue the map's sidewalk on Gilbert Street takes in a bank that steps up about half a metre, and the paving beside it leaned by 15%. The bank is now listed by hand, like the one on York Street (decision 202).

**222. The other sides of the Anlyan Center follow the 2011 aerial photograph.** We had it already, and it shows them much better than we had thought: red brick with pink stripes below, a pale band, and pale stone above, towards Howard Avenue and Gilbert Street. The height of the roof edge, the chimneys, and the low building and walls round the loading yard come from the 2023 heights. The number of windows, the material of the low building and every colour are guessed.

**223. The public health laboratory was wrong, and is corrected.** Claude had said that no photograph showed it from the street. There is one, of 2025. It shows tall piers, with strips of small square windows beside them, over a ground floor of dark glass set back behind the piers. The first version had long dark slots. The photograph shows the side away from South Frontage Road. The side towards the road repeats it, which is a guess. The steps, a ramp or its railings, and a terrace in the photograph are left out, because they are on the lawn side, where the chair cannot ride.

**224. There are 46 moving cars instead of 42,** so that the older streets stay about as busy: 14.8 on the loop at any time, against 15.1 before. The map has traffic lights at Howard and Congress. Gilbert Street has no lights at either end.

**225. The buildings round the new block have general fronts.** We looked for free photographs of the Gilbert Street and Howard Avenue sides and found none. Newer data for the wider area also changed the guessed walls of 40 buildings near it.

**226. Adding a new area no longer moves older buildings.** Heights from the state's 3D model are read at random sample points, and all the pieces shared one sequence of random numbers. The new pieces shifted it, and nine buildings outside the new block changed height, five of them by 2 m or more and one, near the corner of Church and Elm Streets, by 8.5 m. The older pieces now draw their numbers first, exactly as before, and each new area draws after them. The same mistake turned up in another form when the rebuild was tested. The block round the medical school was added before this was found, so a few buildings far from it may have shifted then in the same way. That was not checked.

**227. Meters at reserved spaces are blue.** On 27 December 2026 the owner said that these spots come with a blue parking meter. The city's records mark them "HC". There are 13 such meters in the game. None has been checked on the street one by one. The exact shade is a guess, and so is colouring only the head and not the post. Two reserved spaces on Elm Street have no meter number in the city's records, so no meter is drawn there (decision 87).

**228. Reserved spaces are painted blue with a white wheelchair.** The owner asked for it on 27 December 2026, and said these spots look like this. It copies paint on the real road, so it is not one of the messages about accessibility that the brief rules out. All 15 reserved spaces that the city records on the streets we ride have it. The wheelchair is our own plain drawing of the usual sign. The exact place, size and shade are guesses, marked `guessed`.

- **The 2023 aerial photo does not show it everywhere.** Three spots are in clear view: two on Cedar Street and one on Congress Avenue past Howard. All three show plain grey road. The paint may be newer than the photo. The three near Cedar and Congress are in shadow, and the others were not checked, because those photos are no longer on this computer. The owner was told this and chose to keep all 15 on 27 December 2026. The three stay marked `guessed` until somebody checks them on the street.
- **Four reserved spaces had no painted space before.** Two are on short side pieces of street, on Chapel Street west of College and on Church Street north of Elm. The others, one on Church Street and one on Elm Street, only fit by taking the place of an ordinary space. So two ordinary spaces went, with the parked car on each. Every other parked car stays where it was.

**229. The third clear-out: 29 MB moved to the Trash.** The owner approved the list on 27 December 2026. It held the 14 aerial photographs of the medical school block and the Anlyan Center block (16 MB) and `dist/` (13 MB). Every photograph matched its fingerprint first. Two of the 14 were downloaded again as a test, and nothing had changed. The landmark photographs stay until the owner has reviewed those buildings, and the map data stays because every rebuild needs it. To look at the road paint again, fetch the photographs with `python3 pipeline/download.py --file medical-photo --go` and `--file anlyan-photo --go`. The game still built and passed its tests.

**230. York Street to Elm Street, and Elm Street back to College Street,** at the owner's request on 28 December 2026: 738 m of York and 282 m of Elm. Together with College Street and South Frontage Road they make one long loop. `pipeline/fetch_york.py` fetches the extra map strips from the same free sources, 15 MB. What was traced from the 2023 photos is in `data/overrides/york-street.json`: 97 lines, 16 arrows and 85 trees. Most of this was step 4 of the Pass 1 plan, so Crown, George and Center Streets wait until after it. The courtyards of the colleges stay closed to the chair, as the plan says.

**231. There are 46 new ramp records, all guessed,** which makes 176 to check. Two of them stand where the sidewalks under the parking garage end, because the state's map shows road right up to the garage there.

**232. Nothing solid may stand on a sidewalk without evidence.** The outline of the parking garage left two strips, about 11 cm thin, across the sidewalks of York Street, one on each side. Drawn as walls, they stopped the chair. The street builder now removes such strips wherever something crosses above a road. The garage itself now has plain walls, like the other parking garages. The state lists it by its owner, so our rules had given it office windows.

**233. The trees on York and Elm Streets come from the 2023 photo and heights.** The heights gave the likely places, and only the trees that the photo also shows were added. They are good to a metre or two.

**234. What the paint leaves out.** Where the city's newer meter records have a parking space, the 2023 photo sometimes shows hatching, a box with a cross or a yellow kerb line. The newer records win. The triangles before the crossing halfway up York Street and the green blocks for bicycles are not drawn.

**235. High Street north of Elm Street is a walk, not a road.** The state's map calls it road. OpenStreetMap calls it a paved walk closed to cars, and the 2023 photo shows the sidewalk of Elm Street running straight across it with no kerb. The correction is `data/overrides/high-street-walk.json`. **Old Campus now opens to Elm Street** through the arch between Durfee and Lanman-Wright Halls, because the sidewalk outside it is built (this changes decision 158). OpenStreetMap records a metal gate there, but not whether it is open, so an open gate is our guess. The other gate, beside Battell Chapel, has mapped steps down to Elm Street. They stop the chair, and so do the mapped walls beside them.

**236. There are 54 moving cars instead of 46,** so that the older streets stay about as busy. Three more reserved spaces, all from the city's records, have blue paint and a white wheelchair, which makes 18: two on York Street with a blue meter, and one on Chapel Street near York without one. Left out because their recorded spots did not fit our kerbs: two hydrants, one meter and two bus stops. On the older streets, no building, tree or traffic light changed. The ground near Elm and College Streets moved by up to 6 cm in one spot, one guessed driveway on College Street is 2.5 m narrower, a few guessed sign poles moved, and eight more city meters appeared where the new streets begin.

## Four buildings on and near York Street

**237. Rudolph Hall with the Loria Center, the Repertory Theatre, the art gallery and Harkness Tower are modelled from eight free photographs** of 2006 to 2025, at the owner's request on 28 December 2026. Sizes come from the state's outlines and 2023 heights, with the photographs matched to them. On the theatre's roof the two agree to about 10 cm. The models are in `scripts/york-four.mjs`. That makes 33 landmark buildings. Names, signs, banners, shields, statues and the sculpture outside the gallery are left out.

**238. Harkness Tower follows the measured height, 70 m, and not the usual figure.** The figure usually published is 216 feet, about 66 m. The 2023 heights reach 70 m above the ground at the highest spike. The published figure may be measured to a different point, but we found nothing that says so. The clock always shows three. The lowest 23 m are guessed, because roofs and trees hide them.

**239. What stops the chair there is in a photograph:** the steps between the two halves of Rudolph Hall, the planter that bicycles stand against, a low concrete wall along Chapel Street, the theatre's porch steps, the steps at the doors of its two towers, and the buttresses of the square tower. The photographs show no ramp at either building, which does not prove that there is none. The doors of the Loria Center and a small door beside the theatre's porch look level with the ground, and nothing says who may use them.

**240. A guessed detail may not become a barrier.** Our first theatre had buttresses down its west side, which no photograph shows. The chair could have bumped into them, so they were taken out. The other way round, the low wall on Chapel Street was drawn but the chair rode straight through it. A new test found both: it looks at every face of the four buildings, not only at the corners, wherever the chair can get to.

**241. The ground in front of the theatre is brick paving, not grass.** The state's map leaves it blank, so the game had planted it. The photograph of 2024 and the aerial photo of 2023 show paving up to the walls. The chair can now ride there.

**242. What is guessed at these four:** every colour; the backs; the west tower and most of the Chapel Street side of Rudolph Hall, which is seen at a slant; the sides of the Loria Center that face away from York Street; the long sides of the theatre; the gallery's entrance, courtyard side and High Street side; and the bridge over High Street, whose arch shows only small in one photograph. High Street is not built, so the ride does not go under it.

## Hydrants, meters and signs as in the photographs

**243. Hydrants are yellow, with a rusty foot.** The owner asked on 28 December 2026 to match the photographs. The one outside Sterling Hall of Medicine is yellow in 2012 and 2024, and so is one on High Street in 2024. The other 56 or so are assumed to be the same. No place has changed.

**244. Meters and reserved signs follow the photograph of York Street from April 2025.** Every meter now has a silver top, a dark post and a round foot. Ordinary ones have a dark body. Those at reserved spaces are blue and lower: about 1.2 m, measured roughly against the sign beside them. The reserved sign is blue, on a dark green post, with a white wheelchair, which is our own plain drawing. It stands 0.4 m higher than before, as in the photograph. This is a sign on the street and not a message to the player, so it does not go against the brief. Its small print cannot be read in the photograph, so our words, "permit required", are a guess. Two meters share one post in that photograph. The game keeps one post for each meter, because the city's records do not say which are shared.

**245. Bus stop signs are cream, with BUS and STOP in black letters down each side of the post,** as at one stop in the same photograph. The others are assumed to look the same. The blue sign with a picture of a bus was our own design.

**246. The blue paint on the ground stays,** at the owner's word, although that photograph shows none at the reserved space on York Street (decision 228).

**247. A blue meter we do not have.** The photograph of the Repertory Theatre from 2024 shows a blue meter on Chapel Street, in front of the theatre. The city lists a reserved space there, but no meter number, so the game has a sign and paint and no meter (decision 87). It has not been added yet, because a meter stops the chair and its place can only be read roughly.

## Stone walls on the colleges

**248. Six colleges and a hall have the stone that photographs show, not a guess.** The owner asked for this on 28 December 2026 for the colleges on York Street. Branford, Saybrook, Jonathan Edwards and Weir Hall were guessed as brick. Davenport was already guessed as stone, and so was Trumbull, on Elm Street. Berkeley, also on Elm Street, was guessed as brick, and it was corrected too, because a photograph shows it. The photographs are from 2012 to 2025, and each is noted by year in `data/overrides/building-styles.json`. Only walls changed: no shape, window, or anything that stops the chair.

**249. One photograph stands for a whole college.** Each shows only part of one. Jonathan Edwards is judged from Dickinson Hall on York Street. Davenport's courtyard and back are red brick in photographs from the air, but the game gives one building one wall, so they are stone here. The street front is what a rider sees. A few pieces that the map leaves unnamed follow the college they join. Every colour is a guess, made a little greyer after comparing with the photographs. The stone blocks are larger and smoother than the real ones, and the pointed gables and bay windows are still missing.

## A worn road and sidewalk, on a first stretch

**250. The ground gets a worn, muted look, on about 50 m of Chapel Street first.** The owner asked for this on 28 December 2026, with three screenshots of another game as a reference for the look. They were only looked at. Nothing was cropped, traced or copied from them, and they are not in the project. The stretch starts 14 m from College Street, by the first starting place, and takes in both sidewalks. It ends suddenly, on purpose, until the owner approves the look for the other streets.

**251. It is only a picture.** The chair never feels it. The ride data and the map files are unchanged, and a test checks that no barrier is added. Nothing is drawn that could be taken for a hole, a raised slab or a broken ramp: a repair is a flat, slightly darker patch, and stains have soft edges. The top of the kerb stays paler than the slabs and its face darker, so a change of level is still easy to see.

**252. Every mark is made up.** No source says where real manholes, cracks, repairs, stains or leaves are. The larger ones have places listed in `src/config/tuning.ts`. The rest are scattered by a fixed rule, so they are the same on every visit. The credits screen says so.

**253. Four photos were chosen, all CC0 from ambientCG: Asphalt015, Concrete016, LeafSet021 and LeafSet008.** Asphalt031 and Concrete034, already in use, have too much contrast and too much pattern. Of the leaf sets looked at, LeafSet002 is green, and these two are autumn leaves. The asphalt damage set looks like broken road edges, which could be read as a barrier. Joints, cracks, stains, dirt, covers and patches are drawn in code by `pipeline/surfaces.py` or in the shader, so SurfaceImperfections was not needed.

**254. The ground, kerbs and paint keep their materials, and learn the new look.** Two grey photos hold only light and dark, and the colour is chosen in `tuning.ts`. Everything small is one mesh with one picture, so it costs one draw call. Slab joints and kerb joints are worked out for each pixel, and get fainter with distance instead of flickering. Cracks, leaves, covers and stains fade out between 16 and 80 m.

**255. A setting, "Wear on the ground": everything, less, or none.** Less leaves out leaves, cracks, manhole covers and chipped paint. None is exactly the old look. It changes at once, without a reload. *(None changed in decision 260.)*

**256. Kept as it is for now.** The trees are still in summer green above autumn leaves. Blue paint at reserved spaces is not worn. Before this is used on other streets, joints need to follow each street's own direction, and far ground needs the same grey, or a street would change colour as you come near.

## The worn road and sidewalk, on every street

**257. Every street has the worn ground now.** The owner approved the look on the first stretch on 28 December 2026, and asked for it everywhere. It takes the place of the listed spots in decision 252: rules now say where marks go. Dirt follows gutters and walls, tyre wear follows the lanes of our own cars, oil lies under parked cars, and covers, repairs, cracks and damp patches are scattered. They are still all made up, and the same on every visit. No map file changed, and nothing the chair feels.

**258. Slabs follow each street's own kerb.** `pipeline/slabs.py` makes `public/looks/slabs.bin` (24 KB) from the ride data: for each square metre within 14 m of a kerb, the direction of that kerb and where its rows begin. The street lines of the corner map, from OpenStreetMap, are used only to tell which kerbs belong together. On corners, two directions meet in a line. Real joints are not recorded anywhere, so the 1.5 m slabs are a guess.

**259. Ramps stay clear and easy to find.** They are paler than the slabs and have no joints. No leaves, gutter dirt or kerb joint is drawn where a kerb is lower than 8 cm, because leaves across the foot of a ramp could look like something in the way. Repair patches were made fainter, so that none reads as a dip.

**260. "None" is now plain grey ground, without marks.** Before, it was the old pale look. Keeping both would have meant downloading three more pictures and working out two kinds of ground. The old ground can still be seen with `?look=surfaces`.

**261. Far ground gets the same greys as near ground.** Otherwise a street would change colour as you come near. The first try darkened the far colours twice, which showed only from above. Two tests now watch the colours and the line of code this depends on.

**262. A picture that fails to arrive is asked for once more.** One lost picture used to turn the whole photo look off for that visit.

**263. The chair leaves tyre marks only at top speed on nitro.** The owner asked for this on 28 December 2026, because marks appeared too often. Before, every slide round a turn left them, at normal speed too. Now they start at 92% of nitro's top speed (`marksFrom` in `src/config/tuning.ts`), so that a gentle hill doesn't stop them, and end when nitro ends or the chair slows. They also appear when riding straight. How the chair drives, and the soft sound of a slide, are unchanged. The faint dark bands along car lanes are part of the worn road (decision 257) and are still there.

**264. The bands worn by car tyres are fainter, and broken up.** The owner found them a little excessive on 28 December 2026. They were one unbroken pair along every lane. Now they come in stretches with soft ends and gaps between, different in each lane and the same on every visit, and they are about a third fainter. Every lane has a certain gap at least every 80 m, so none runs on for a whole block. The numbers are `tyres`, `tyresPatch`, `tyresShare` and `tyresGapEvery` in `src/config/tuning.ts`. Pictures: `docs/images/pass-1/worn-ground/tyre-bands-before-after.jpg`.

**265. Nitro goes to 45 mph.** The owner asked for this on 28 December 2026: "The nitro is not fast enough. Can we go to 45 mph. As I have the need for speed!" It replaces the brief's 30 mph, and the earlier request to leave nitro's speed alone. It still lasts about 3 seconds. So that the extra speed can be used and controlled, the chair picks up speed faster (16 instead of 11 metres a second each second), eases back to cruising faster (4.8 instead of 3.2), and turns no faster than 46 degrees a second at the top. Cruising, turning at up to 30 mph, and the cameras are unchanged. Braking from the top now takes about 18 m.
- **Kerbs still hold.** Three checks failed at first. None was a kerb giving way. In one, the chair slid 22 m along the kerb and rolled down a real ramp at the corner. In another, it went down a steep bank fast enough to look like a jump. In the third, the automatic pilot used nitro too close to a bend. The first two checks now measure the largest change of level in a single step, which is stricter: a kerb is 15 cm, and the steepest bank at top speed is under 5.
- **Cars still stop the chair.** Of about 200 rides straight at a car at 45 mph, none got inside a car that was still there. In one, the car had just left at the edge of the map. In 40 rides down College Street, none got stuck, against 1 of 40 at 30 mph. A chair nose to nose with a car can wait for ever, at either speed, so the ride-without-looking checks now allow one backing up.
- **Not measured:** the frame rate at the new speed, because the game's window was hidden at the time.

**266. After nitro, the chair glides down slowly.** The owner said on 28 December 2026 that it came back down to 15 mph too quickly, whether nitro ran out or was let go. It took a little under 3 seconds. Now it takes about 7 seconds and 98 m while you keep going forward (`glide` in `src/config/tuning.ts`), and about 5 seconds and 68 m with nothing pressed (`glideFree`). Braking is as strong as before, about 18 m from the top. Grass still slows the chair sooner, at the rate used before decision 265. Nitro refills during a smooth glide, so it is ready again by the end of one.
- **The seated comfort check changed.** It limited how far your eyes move up or down in one frame, and went just over, 1.21 cm against 1.20. That was not a jolt, but Chapel Street's real slope of about 4%, ridden faster. The check now limits that movement by speed, and also limits sudden changes, which it did not look at before.

## The Green's trees, and fall colours

The owner asked on 28 December 2026 for trees like those really found in New Haven, starting with the Green, and for a fall theme to go with the leaves already on the ground.

**267. The Green has elms, maples, oaks, sycamores and small ornamental trees. Which tree is which is guessed.** Nobody publishes a list of its trees that we may use (decision 23), and OpenStreetMap does not name their kinds. What is written down:
- Elms line the edges of both halves of the Green, in double rows on the lower one, and are the most numerous kind ([New Haven Preservation Trust, 2025](https://nhpt.org/nhpt-blog/2025/2/12/character-defining-features-of-the-new-haven-green); [Town Greens](https://towngreens.com/greenlink/view/new-haven-green)).
- Inside the upper Green stand scattered old shade trees of several kinds, maple and oak among them, and recently planted lower ornamental trees.
- Sycamore is our own reading of [a photograph](https://commons.wikimedia.org/wiki/File:NewHavenGreen4958.JPG), which shows a spreading tree with pale upper limbs.
- `pipeline/trees.py` follows that: every tree on the lower Green, and those within 17 m of the edges of the upper one, are elms (95). Inside, trees under 9 m are small ornamentals (7), and the rest are maples (30), oaks (17) and sycamores (8), shared out by a rule that gives the same answer every time. All 157 are marked `guessed` in `data/trees/`, with a column to fill in for anyone who looks in person. Trees on every other street have no kind yet, and get a general round shape.

**268. Each kind has its own limbs, leaves and colours, drawn in code.** Nothing is downloaded. Elms divide low into steep limbs that arch over, as in [a photograph of Elm Street from 31 October 2009](https://commons.wikimedia.org/wiki/File:Elm_Street_New_Haven_(4138168431).jpg). Oaks reach out nearly level. Places, heights and the trunks the chair bumps into are as they were. Crowns are wider than before on some kinds, which only shows. The code is `src/render/trees.ts`.

**269. All trees are in fall colours, on every street and in the plain look.** Gold and yellow-green for elms and rust for others are helped by the 2009 photograph and [one from 29 October 2024](https://commons.wikimedia.org/wiki/File:New_Haven_Green_(54106261478).jpg). The exact shades are guesses. Some elms have lost up to about half of their leaves, as in the photographs. Photographs were only looked at: no part of one is in the game.

**270. Fallen leaves lie on the lawns below the trees.** Both photographs show it. They come from the leaf pictures already used in the gutters, thin out past the branches, and blend into a warm tint further off so that nothing glitters. "Less" and "None" under "Wear on the ground" take the single leaves away.

**271. Each tree has a small solid core, mostly hidden by its leaves.** The first version had none, and a frame took 8.0 ms instead of 5.0, because every leaf behind another was drawn too. With cores it takes about 5.7. Measured on an Apple M1 in the Browser pane at 2048 x 1536, WebGL 2, at eight places, against the version before it: draw calls go from 165 to 180 at most. Treetops flicker about 15% more than the old ones when the view turns or moves. The frame rate while riding was not measured, because the game's window was hidden.

**272. Every tree outside the Green has a kind too, 528 of them. All are guessed.** The owner chose this on 28 December 2026: "Pin oaks on Old Campus, photo matches where seen, the rest guessed by size". `pipeline/trees.py` does it, and `data/trees/streets-*.csv` lists each tree with its place, its kind, the reason and a column to fill in for anyone who looks in person.
- **Old Campus:** all 30 trees of the courtyard are pin oaks. 33 were planted there in 1974, after disease had killed the elms ([Yale Alumni Magazine, 5 September 2024](https://yalealumnimagazine.com/blog_posts/4446-throwback-thursday-reforesting-old-campus)). Nobody has checked that each of ours is one of them.
- **Seen in photographs:** 17 trees, listed with their sources in `data/overrides/trees.json` (decision 273).
- **The rest, 481:** a kind that fits the height. Under 9 m small ornamentals or vase-shaped trees, up to 14 m also maples and pin oaks, and above that pin oaks, maples, oaks, sycamores and a few elms. These are kinds the university planted round 1990 ([Yale Alumni Magazine, December 1992](http://archives.yalealumnimagazine.com/issues/92_12/details.html)), with zelkova as the vase-shaped one. The shares are made up. Trees within about 45 m of each other are mostly of one kind, as if planted together.
- **Not used:** the city's street tree inventory, run by Yale's Urban Resources Initiative, and a campus tree survey of about 2013 that turned out to use its data (decision 23). Yale's 2020 tree plan has its own survey, but we could only read excerpts and have not confirmed that it may be reused, so none of its numbers are in the rule.

**273. Trees matched to photographs, by eye.** Four vase-shaped trees in front of Rudolph Hall, a broad oak and a taller tree by the hospital's main front, eight small ornamentals and two evergreens at Sterling Hall of Medicine, and one with dark red leaves beside the Palace Theater. Each photograph was matched to the tree the map has at that spot. Two things did not match:
- The young orange trees beside 101 College Street, in [a photograph of November 2026](https://commons.wikimedia.org/wiki/File:MLK_Boulevard_wb,_New_Haven,_CT_(2),_Nov._2026.jpg), are not in our map. They were not added, because their places are not known.
- The two small trees in the middle bed at Sterling Hall show in 2012 but not in 2024. They may be gone. They were left in, because taking them out changes where the chair can go.

**274. Three new shapes, drawn in code:** a pin oak with one straight trunk and a crown that narrows upwards, a round-headed vase-shaped street tree, and a dark evergreen. Nothing is downloaded. Three ornamentals beside Sterling Hall's walls had heights of 16 to 17 m, which is the building behind them. A small ornamental listed above 12 m is now drawn 7 m high. Its trunk stays as thick as the chair feels it. The dusty red of small ornamentals was softened a little, on the Green too.

**275. Nothing changes for the chair.** The riding file is identical to the one before, and every tree stands where it stood.

**276. What it costs.** Measured old against new at the same eight places, taking turns, on an Apple M1 in the Browser pane at 2048 x 1536, WebGL 2: a frame goes from 4.8 to 5.0 ms, and draw calls from 153 to 181 at most. The download is 1 KB larger. Treetops flicker about 3% more when the view turns and about 10% more when it moves. It is less than before in the courtyard and up to 27% more under the trees at Sterling Hall. The frame rate while riding could not be measured: the pane was not in view, and the app slowed it to one frame a second even with nothing drawn. The first try at the speed test compared the new trees with themselves, which showed because the draw calls were equal too. It was fixed and run again.

**277. The trees and the fall colours are approved, on the Green and on every street.** The owner chose "Keep them" on 28 December 2026. That approves the look (decisions 267 to 276). Every kind stays marked `guessed`, because nobody has checked the trees in person.

**278. Five more parts are approved.** On 28 December 2026 the owner wrote "I approve all of the below" above this list:
- The worn road and sidewalk on every street (decisions 250 to 264).
- Nitro at 45 mph, with the longer glide (decisions 265 and 266).
- York and Elm Streets, with Rudolph Hall, the Repertory Theatre, the art gallery and Harkness Tower (decisions 230 to 242, and the colleges' stone, 248 and 249).
- The two medical school blocks and their main buildings (decisions 198 to 226).
- Guide chapters 17, 18 and 19.

The approval covers the work as built. Guesses stay marked `guessed`: ramps, fronts, colours and the space under bridges have not been checked in person. The rest still waits for review: step 1 round the Green, building fronts, street fixtures (with the later match to photographs), road markings, the landmarks round the loop and on College Street, Old Campus, College Street to Congress Avenue, and the corner map with its display changes.

**279. A donut, by holding two keys.** The owner asked for it on 28 December 2026. There was none before. Stop, hold left or right for a second, and when "Donut ready!" shows, hold nitro too. The numbers are the owner's: radius 1.8 m, a loop every 2 seconds, nose 40 degrees in, 0.4 s to blend in. It is a scripted move in `src/sim/donut.ts`, in the same fixed steps as the chair. All its numbers are under `donut` in `src/config/tuning.ts`.

**280. Two rules were bent on purpose, both by the owner's request.** "Nothing needs two keys at once" now has one exception, and the "One key at a time" setting covers it. "No pop-ups" still holds for barriers: the prompt teaches a control. Both are written in `CLAUDE.md`.

**281. Only in the test yard for now.** The owner asked for the yard first. On the streets the move is off and the menus do not mention it. Adding `?donut` to the address tries it there.

**282. How long it lasts.** Nitro lasts 3 seconds and is used at the normal rate, so a donut is about one and a third loops at most. One loop with its blend takes 73% of the nitro, so the prompt shows only above that.

**283. Room.** Before it goes round, the whole circle is checked every 4 steps of the way against the same kerbs, walls, poles and cars that stop the chair. If something is in the way, the chair spins on the spot, one turn in 0.9 s, and looks again as it turns, for one turn. So on an 8 m road it always finds a way round, and on a sidewalk it stays on the spot. This looking again is Claude's addition. Something that arrives midway gives the soft bump and ends it.

**284. The camera.** The comfort camera is unchanged in normal riding. From the start of a donut until normal driving is back, it does not turn at all, and it moves gently over to the middle of the circle, 1.1 m further back so the near side stays in the picture (Claude's addition). The old camera still swings during the first pivot, as it always did, and holds still once the donut starts. In the seated view the picture fades out in a quarter of a second, the donut is seen from behind, and it fades back afterwards.

**285. Other choices by Claude.** A donut needs a fresh press of nitro. Nitro still held at the end does nothing until it is let go, so the chair is not launched forward. The chair stops turning the same way round, never backwards. With "One key at a time", reversing ends it early. On narrow screens with the on-screen stick, the prompt sits above the chair, because the stick is where it would be. Donut tyre marks fade in 4.5 seconds and are separate from the marks at top nitro speed (decision 263), which have not changed.

**286. What it costs.** On an Apple M1, Browser pane at 1130 x 1432, WebGL 2, on Chapel Street: a frame goes from 3.9 to between 4.1 and 4.4 ms during a donut, with 4 more draw calls (177 to 181). Nothing is downloaded: the prompt, dust, marks and sounds are made in code. The frame rate on a visible screen was not measured, and no real gamepad or phone was used: both were imitated.

**287. Thick tyre smoke instead of thin dust.** On 28 December 2026 the owner tried the donut and wrote "I want a lot more smoke! It's not really a donut otherwise!" The dust was replaced by up to 270 puffs of pale smoke, drawn in code. It builds at the wheels while the turn is held, fills the circle, and hangs in the air for up to 3.6 seconds. Two choices by Claude: smoke in front of the rider is thinned to 12%, so the rider stays visible, and puffs within 2 m of the camera thin out, so the view is never blotted out. The numbers are under `donut.smoke` in the tuning file. At its thickest it adds about 1.9 ms to a frame (4.8 to 6.7 ms) and one draw call, on an Apple M1, Browser pane at 1130 x 1432, WebGL 2, on Chapel Street. A larger window costs more.

**288. Still thicker smoke, and burnt-in tyre marks.** After trying decision 287, the owner wrote on 28 December 2026: "make it thicker and longer lasting, and also the tire marks on the ground more intense, still only in the yard." The smoke now lasts up to 6 seconds, not 3.6, in bigger and more solid puffs, at most 340. The donut's marks are nearly black where they were grey, 13 cm wide instead of 7, drawn as one unbroken line for each wheel, and gone after 24 seconds instead of 4.5. Only the donut's marks changed: those at top speed on nitro are as before. Making more, smaller puffs looked no better and cost more, so there are fewer, larger ones. At its thickest the smoke adds 2.2 ms to a frame at 1130 x 1432 (5.2 to 7.4 ms) and 3.8 ms at 2560 x 1440 (8.4 to 12.2 ms), on an Apple M1, Browser pane, WebGL 2, on Chapel Street. This way of measuring makes the graphics chip finish each batch of frames, so it reads high.

**289. Smeared rubber instead of clean black bands.** On 28 December 2026 the owner wrote about decision 288: "the tire marks on the ground look too cartoonish and regular. Make it more realistic!" Each mark now has streaks along it, bare patches, ragged edges and a faint smudge round it, and takes to the high spots of the road. It changes in width and strength and wanders up to 3.5 cm to each side, differently for each wheel and each donut. It fades in and out at the ends, and wears off the thin places first. The two rear castors leave thin, broken scuffs. All of it is drawn in code, with nothing downloaded. The chair moves exactly as before. The marks add about 0.1 ms to a frame (4.8 to 4.9 ms), on an Apple M1, Browser pane at 1130 x 1432, WebGL 2, on Chapel Street. The faint marks at top speed on nitro keep their plain look, because that was not asked about.

**290. The donut is approved, and works on every street.** The owner chose "Use it everywhere" on 28 December 2026, with the smoke of decision 288 and the marks of decision 289. This replaces decision 281: the switch for the yard and `?donut` are gone, and the menus always explain the move. It is off only during the automatic rides, so that they measure the same as before. Two things were added for real ground: each wheel's mark follows the height of the street under it, and grass shows only 30% of a mark, as scuffed turf, because grass takes no rubber. Tested in 240 random places that the chair can reach, at every starting place, and right in front of moving cars. It never went through a kerb, a wall or a car. On a narrow sidewalk, or between parked cars, it is a spin on the spot. The frame rate while riding is not measured, because the app slowed the game's pane to about 2 frames a second at the time.

**291. The trailer is filmed by the game itself.** The owner asked on 28 December 2026 for a looping trailer "using only the real game", and answered the check of step 1 with "Use your picks": clear haze, blocking parked cars removed, 0.3 s donut hold. Open the game with `?trailer`: it plays scripted keys through the real chair, one fixed step for each picture. Every place, time and camera number is in `src/trailer/shots.ts`. The mode exists only in development, and a trial build was searched to check that nothing of it is left in the finished game.

- **Changed for the film only:** the haze is lifted in the opening and comes back before the glide ends; 12 parked cars are taken away (7 in front of the halls on College Street, 3 across from them, 2 by the Anlyan Center; all cars are made up); moving cars are off, with the ordinary setting; nitro starts full in each new shot, except that the two halves of Cedar Street share one tank; the traffic lights' clock is set so that the light on Cedar Street is green.
- **Not changed:** the map, buildings, trees, signs, kerbs, chair speeds, nitro and donut.
- **Motion:** the camera never rolls. It turns only in the opening glide, at most about 11 degrees a second sideways and 13 up and down. On College Street it goes slower than the chair on nitro, so the chair pulls ahead. The donut's camera stands still.
- **Tested** in `tests/trailer.test.ts`: the chair bumps nothing and climbs no kerb, never passes 45 mph, uses no more than one tank on Cedar Street, and the camera never goes into a treetop.

**292. Lines of text in the trailer.** On 28 December 2026 the owner asked for short lines that pop up, for people who see it as a silent GIF, building to "Still can't climb a curb." The words, times, places and colours are in `src/trailer/shots.ts`, under `LINES` and `WORDS`. The end card is now 2.5 s, so the trailer is 19.7 s.

- **"45 MPH.", not "30 MPH.":** the request said 30, but nitro has done 45 since decision 265, and the chair does 45 in that shot. Asked, the owner chose 45.
- **Font:** Barlow Condensed Black Italic, SIL Open Font License, 113 KB. The owner approved the download. The font and its licence are in `src/trailer/font/`, are recorded in `data/SOURCES.md`, and are not in the finished game.
- **Movement:** each line grows from 75% to full size in 0.15 s, stands still for at least 1 s, and fades in 0.1 s. Nothing flashes or shakes.
- **Places:** measured 30 times a second, no line touches the chair or the flames. "REAL STREETS." sits left of the middle, ahead of the chair. The end card starts at the left, so the doors of the Anlyan Center stay in view. The dark layer of the first end card is gone.

**293. How the trailer was rendered.** The owner chose "Render it" on 28 December 2026. The game drew 1,182 pictures at 1280 x 720, 60 a second, each drawn at double size first. No new tool was installed: the browser compresses the video, `scripts/trailer.py` writes the MP4 file, and Pillow, already here, makes the GIF.

- **`trailer.mp4`:** 29.1 MB, 1280 x 720, 60 a second, no sound, 19.7 s.
- **`trailer.gif`:** 14.3 MB, 640 x 360, 20 a second, looping, 19.7 s. Only the colours were reduced, from 128 (19.2 MB) to 64 for each shot, with light dithering. A dot that hardly changes is left as it was. The chair's teal and the flames' blue count for more in the palette, because at 64 colours the chair had turned grey. The two shots from a still camera have 128 colours, because at 64 Sterling Hall's green dome had turned grey too.
- **`trailer-small.gif`:** 9.3 MB, 480 x 270, 20 a second, 96 colours (192 in the two still shots), for sites with lower limits. The owner asked for it.
- **Where:** in `trailer/`, which is left out of the version history, because every version would stay there for good. `src/trailer/` and `scripts/trailer.py` make them again.
- **Not known:** how the motion feels. That is for the owner to judge.

**294. The trailer is approved.** The owner chose "Approve it" on 28 December 2026. The 1,182 temporary pictures (374 MB) were then deleted for good, as the owner had asked in the first trailer request. The three finished files stay in `trailer/`. Any change to them now needs a new render, which takes about two minutes.
