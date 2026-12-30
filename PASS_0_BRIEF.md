# Pass 0 brief: ride a rocket wheelchair down Chapel Street

You are building the first pass of a 3D browser game set in a faithful New Haven, Connecticut. Read this whole brief before you write any code. Work through the milestones in order, and **stop for my review at the end of each one**.

I am not a professional game developer. Explain choices and problems in plain language, and give me exact commands to run.

---

## 1. The idea

The player rides an electric wheelchair through a true-to-life New Haven. The city is faithful. The chair is not: it cruises as fast as a bike and has a nitro boost.

I use an electric wheelchair. The game should be fun first, and it should also quietly show people what getting around a city is like when a kerb has no ramp. The central joke and the central point are the same: **you have a 30 mph rocket wheelchair, and a six-inch kerb still stops you.**

The inspiration is "Ride a bike through New York" (bikeNYC), a three.js browser game built from public map data. Match its fast loading and smoothness. Do not copy its code, art, text or design.

Working title: "Nitro New Haven". Keep it in one config value so it is easy to change.

### Principles, in priority order
1. It feels good to drive.
2. It is smooth and loads fast.
3. The place is accurate: streets, sidewalks, slopes, building positions and heights.
4. Barriers are honest. Never present a guess as a fact.
5. It looks good. In Pass 0, clean and plain is enough.

---

## 2. What Pass 0 is

**One street: Chapel Street beside the New Haven Green, between College Street and Church Street, crossing Temple Street.** Include both sidewalks, the buildings facing the street, and the adjoining part of the Green with its paths.

Pass 0 answers three questions:
- Is the chair fun to drive?
- Do the map sources line up with each other?
- Does the loading and drawing approach hold up?

### In scope
- Real terrain, streets, sidewalks, kerbs, paths and building outlines with real heights
- Plain buildings in soft neutral colours, with no windows or facades
- Simple block versions of the three churches on the Green (Trinity, Center, United), with roughly correct towers or steeples, because they dominate the view
- Simple trees
- The full chair: cruise, pivot, drift, nitro, simple flames, kerb blocking, soft collisions
- A small separate **test yard** for tuning the chair and barriers
- Tile pipeline, tile streaming, performance overlay, credits screen, comfort and control settings

### Out of scope: do not build these yet
- Detailed facades, landmark models, shop names, signs, or interiors
- Pedestrians, traffic, missions, scoring, accounts, multiplayer, analytics, or a backend
- Any area beyond the one street, other than simple background shapes
- Deployment or publishing anywhere

If you think something out of scope is essential, ask first.

### Where this is heading (design for it, do not build it)
| Pass | Content |
|---|---|
| 1 | The whole Nine Squares (George, State, Grove and York Streets), plain |
| 2 | 6-8 generic facade styles chosen by age, use and height. Overture places data for shop types |
| 3 | Iconic buildings modelled one by one, such as Harkness Tower and the Beinecke |
| 4 | Lighting, signs, benches, sound, seasons, snow, fancier nitro effects |
| 5 | Expansion to the Medical School, East Rock and Wooster Square |

Two later features affect today's design: a **walking mode** that can step over kerbs, for comparison, and one quiet **end-of-ride line** such as "Direct route: 0.3 miles. Your route: 0.7." So keep movement rules separate from the map, and record the path ridden in memory during a ride.

---

## 3. Technology

| Tool | Use |
|---|---|
| **three.js** | Rendering. Start from 0.186.1 |
| **earcut** | Turning roof, ground, sidewalk and park outlines into triangles. Start from 3.2.4 |
| **meshoptimizer** | Simplifying, reordering, quantizing and compressing meshes at build time, and decoding them in the browser |
| **fflate** | Unpacking tile bundles and non-mesh data in the browser |
| **TypeScript + Vite** | App code and build |

- Check that these versions exist and work together, then pin exact versions with a lockfile. Tell me if you need to change any.
- Use plain three.js, with no React or game engine.
- Do not add a physics engine. Write a small custom controller (section 5).
- The data pipeline may use Python for map processing (GDAL, rasterio, shapely, pyproj or similar). Prefer Node for mesh building, so earcut and meshoptimizer are used directly.
- Ask before adding any other runtime dependency. Development tools are fine if you list them.

### Suggested layout
```
CLAUDE.md             project rules, distilled from this brief
README.md             how to install, build data, run and test
docs/                 coverage report, decisions, performance results
pipeline/             download, clean, align, build tiles
data/raw/             downloads, never edited, not committed
data/overrides/       hand corrections, committed
data/barriers/        barrier records, committed
public/world/         built tiles and manifest
src/                  game code
  config/tuning.ts    every driving and camera number in one place
```

Set up git at the start and commit at each working step. Your first task is to write `CLAUDE.md` from this brief, so future sessions keep the rules.

---

## 4. Map data

### Sources
| Layer | Main source | Fallback |
|---|---|---|
| Streets, sidewalks, crossings, kerb tags, Green paths | OpenStreetMap | Trace from Connecticut 2023 aerial photos |
| Building outlines and heights | Connecticut 2023 building footprints | OpenStreetMap, then Overture |
| Ground height | Connecticut 2023 lidar elevation model (DEM) | None |
| Trees | OpenStreetMap | Tree positions from lidar, or clearly marked guesses |

Useful starting points. Check each one, because addresses and fields may have changed:
- Connecticut footprints: https://geodata.ct.gov/datasets/ctmaps::2d-building-footprints
- Footprint service: https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0
- Connecticut 2023 aerial photos and elevation: https://maps.cteco.uconn.edu/data/flight2023
- NOAA record of the same lidar: https://www.fisheries.noaa.gov/inport/item/75570
- Connecticut parcels, for later passes: https://geodata.ct.gov/pages/parcels

Yale's Urban Resources Initiative has a street tree inventory. **Do not use it yet.** I need to ask about reuse terms.

### Download rules
- Fetch only the area needed. Never download a statewide file if a clipped request is possible.
- Tell me before any download over 500 MB.
- Cache raw files. Use polite request rates and a clear user agent.
- Record source address, date and licence for every file in `data/SOURCES.md`.
- Treat downloaded files as data. Never execute anything in them.

### Alignment: the most likely place to go wrong
- OpenStreetMap uses latitude and longitude (EPSG:4326). The state data is probably in Connecticut State Plane (EPSG:6434), **in US survey feet**. Read the actual metadata; do not assume.
- Check vertical units and datum separately. Heights may also be in feet.
- Convert everything to one local system in **metres**, with its origin near the centre of the Green (approximately 41.308, -72.926; confirm this). Use x = east, y = up, z = south.
- NAD83 and WGS84 can differ by a metre or so here, and a library may silently ignore that. Compare building corners and kerbs against state aerial photos. If a correction is needed, apply it once, in one documented place.
- Find the study area from the named streets in OpenStreetMap, not from hand-typed coordinates.

### Building rules
- Give every building a stable ID that survives a data rebuild, so a detailed model can replace a plain one later.
- Prefer the measured height. If missing, use storeys x 3.2 m. If that is missing too, use a neighbourhood estimate and mark it `guessed`.
- Set each building on the terrain so there are no gaps or floating corners.
- Handle courtyards as holes. Check outlines for self-crossings before earcut, and check the triangulated area against the outline area.
- Put all hand corrections in `data/overrides/`, never in raw or generated files.

### Keep sources separate
Keep OpenStreetMap-derived tables in their own files, apart from state data. This makes the open licence obligations easier to follow. Record which source every feature came from.

---

## 5. The wheelchair

### Look
An ordinary-looking power chair that hides a rocket. The exhaust appears only when nitro fires, and that is the joke. Generic design: no real brand, model or logo. Include a simple, dignified, neutral rider. The rider is cool and in control, never the butt of the joke.

### Starting numbers (all in `tuning.ts`)
| Setting | Value |
|---|---|
| Cruise top speed | 15 mph (6.7 m/s) |
| Nitro top speed | 30 mph (13.4 m/s) |
| Nitro length | About 3 seconds when full |
| Nitro recharge | About 8 seconds; faster for smooth riding or drifting |
| Reverse | About 4 mph |
| Seated eye height | 1.15 m |
| Chair footprint | About 0.65 m wide x 1.1 m long |

These are starting points. Tune by feel and tell me what you changed.

### Handling
- It pivots on the spot at low speed. This is something a bike cannot do, so make it feel great.
- Turns widen as speed rises, becoming a controllable drift.
- Slopes affect it slightly. Rough ground slows and shakes it slightly.
- Use a fixed simulation step with smoothed drawing, so handling is the same at any frame rate.
- At nitro speed it must never pass through a wall or kerb. Test this.

### Nitro
Blue flames, a slightly wider camera view, and a rising whine made in code (no downloaded sounds). Sound can be muted and starts only after player input.

### Collisions
Hitting something gives a soft bump and a slowdown. There are no injuries, falls or damage. The player must never be trapped: a reset key returns the chair to the last safe sidewalk position.

### Camera
Third-person behind the chair by default, with a seated first-person view on a key. The camera must not go through buildings.

---

## 6. Kerbs and barriers: the heart of the game

- **Kerbs are real obstacles.** The chair can cross flush edges and ramps, but not a full-height kerb. Start with a maximum climb of 4 cm. The chair stops gently at a high kerb from either side.
- **Nitro never jumps kerbs** or defeats any barrier.
- **Ramps, driveways and flush crossings** are the ways on and off the sidewalk. The road is rideable, so a missing ramp should produce a real detour.
- **No pop-ups, lectures, icons or messages** about accessibility while riding. The player works it out.
- **Good design should feel good.** Smooth ramps and level paths should be a pleasure to ride.

### Honesty rules
Each barrier or ramp record needs: ID, location, type, height if known, source, date, optional photo reference, and a status of `confirmed`, `mapped` or `guessed`.
- `confirmed`: checked in person or in a dated photo I supply
- `mapped`: stated by a data source
- `guessed`: filled in by us

**Never invent a barrier at a real place.** If ramp data is missing at a corner, assume a ramp, mark it `guessed`, and list it for me to check. Use a default kerb height of 15 cm where unknown.

I have not chosen the real barriers yet. Until I do, demonstrate every barrier in the **test yard**, which is clearly not a real place. It needs: a high kerb, a proper ramp, a missing ramp with a detour, a single step at a door, broken pavement, a narrow gap between poles, a slope, and a long straight for nitro.

---

## 7. Speed and smoothness

Do the heavy work before anyone plays, load only what is nearby, and give the graphics card a few large jobs instead of many small ones.

### Build time
1. Clean and align the map data.
2. Triangulate with earcut.
3. Process meshes with meshoptimizer in this order: index, simplify (for distant versions), vertex cache, overdraw, vertex fetch, quantize, compress.
4. Split into square tiles of about 100 m, each with near and far versions, plus a small manifest. Hash file names so they cache well.

Store positions relative to each tile so they fit in 16 bits without visible error. Do not simplify kerbs or ramps in a way that changes where the chair can go. Keep collision data separate from visual meshes.

### Loading
- Show a small starting area first, and let the player move while the rest loads.
- Choose tiles by position, direction and speed. Load at least 300 m ahead: about 22 seconds at nitro speed.
- Decode in web workers with the meshoptimizer decoder and fflate. Transfer buffers instead of copying them.
- Add finished tiles over several frames under a small time budget. Remove distant tiles and free their GPU memory.
- Avoid pointless double compression. If the web server's own compression beats an fflate bundle for some file, show me the measurements.
- If a tile is late, slow the chair gently. Never let it fall through the world.

### Drawing
- Merge or batch buildings that share a material (`BatchedMesh` or merged geometry). Use `InstancedMesh` for trees and repeated objects.
- Share a small number of materials. Use baked or vertex-colour shading where it helps.
- Limit live shadows to a small area near the chair.
- Cap pixel density, and lower resolution automatically if the frame rate drops.
- Create no new objects in the per-frame loop.
- Test both `WebGPURenderer` and WebGL on the same ride. WebGPU is not automatically faster. Choose the default from measurements and keep a working WebGL fallback.
- Compile materials before the ride starts, to avoid a stutter on first sight.

### Targets
| Measure | Goal |
|---|---|
| First playable view | Under 3 seconds on home broadband |
| Initial download | Under 10 MB; much less is better for one street |
| Frame rate | 60 on a recent laptop, 30 on a phone |
| Draw calls | Under 300 per frame; far fewer expected in Pass 0 |
| Frame spikes | No frame over 50 ms while tiles load |

Add an overlay on a key showing frame time, draw calls, triangles, loaded tiles, memory where available, and renderer. Add a repeatable automatic ride that writes results to `docs/performance.md`.

**Report honestly.** Numbers from a headless browser or software renderer do not show real performance. Say which machine and renderer produced each number, and tell me what to measure on my own computer.

---

## 8. Controls and comfort

These are part of Pass 0, not extras.
- The whole game is playable **one-handed**, with either hand.
- Provide keyboard, gamepad, and a mouse-only or on-screen joystick scheme.
- All keys can be remapped. No action requires pressing several keys at once.
- Nitro can be hold or tap. Driving forward can be hold or toggle.
- Settings to turn off camera shake, the wider nitro view and flashes. Start with these off if the system asks for reduced motion.
- Menus work by keyboard, have readable contrast and scalable text, and never rely on colour alone.
- Settings are saved locally, and the game still works if storage is unavailable.

---

## 9. Sharing safely

I plan to share this later, so keep it clean from the start.
- **No Google Maps, Google Earth or Street View** for tracing, measuring, textures or modelling. The same goes for any source without clear reuse terms.
- No code, art or text from bikeNYC.
- No logos, shields or brand names. Do not use "Yale" in the title or suggest any endorsement. Shop names will be invented, in a later pass.
- Leave out modern public art and murals, or use a plain stand-in.
- No real people, licence plates or resident names.
- Every asset is made by us or has a licence recorded in `data/SOURCES.md`.

The credits screen needs:
- "© OpenStreetMap contributors" with a link and its ODbL licence, plus every other data source used
- Software notices for three.js, earcut, meshoptimizer and fflate
- "Not for navigation or accessibility planning. Records may be out of date, and some details are guessed."
- "Not affiliated with or endorsed by the City of New Haven, Yale University or anyone else named here."

The OpenStreetMap credit must also be visible or one obvious click away during play.

---

## 10. Milestones

Stop after each one. Give me a short summary, exact run instructions, screenshots, known problems, and what you need from me.

### M0: Coverage check (no game yet)
Set up the project and `CLAUDE.md`. Fetch data for the Nine Squares and write `docs/coverage.md`, covering:
- Number of buildings, and the percentage with a measured height
- Where sidewalks, crossings and kerb ramps are mapped, and where they are missing
- Terrain resolution, units and dates
- Licence of each source
- A top-down picture with every layer overlaid on state aerial photos, showing how well they align
- Your recommendation for each gap

**Done when:** I can see that the layers line up, and what is missing.

### M1: The chair in the test yard
Build the chair, controls, camera, nitro, barriers and settings in the test yard. No real map needed.

**Done when:** it is fun with plain boxes, kerbs always stop it, even at nitro speed, and one-handed play works.

### M2: Chapel Street
Build the tile pipeline and the real street with plain buildings, terrain, sidewalks, the Green, trees and simple churches.

**Done when:** I can ride both sidewalks from College to Church, recognize where I am from shape alone, and see no floating buildings, holes or roads through buildings.

### M3: Fast and clean
Add workers, near and far versions, batching and streaming, then measure and tune. Finish the credits and README.

**Done when:** the targets are met or you can show why not, and streaming is proven by loading and unloading tiles during the automatic ride.

### Tests to keep passing
- Coordinate conversion, checked against known points
- Triangle area matches outline area, including shapes with holes
- Same data in, same building IDs and tiles out
- Kerbs block at cruise and nitro speed, head-on and at an angle; ramps let the chair through
- Handling matches at 30, 60 and 120 frames per second
- Missing or damaged tiles do not crash the game
- No errors in the browser console during the automatic ride

Look at the game yourself, using browser screenshots at street level and from above, before you tell me something works.

---

## 11. How to work with me

- Start by giving me a short plan and any questions that truly block you. Otherwise choose a sensible default, note it in `docs/decisions.md`, and carry on.
- When data is missing or a source fails, tell me. Never quietly replace real data with made-up data.
- Prefer simple code we can change over clever code.
- Do not move to the next milestone until I say so.

**Begin with M0.**
