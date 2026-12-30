# Project rules

A 3D browser game: ride a rocket wheelchair through a faithful New Haven, Connecticut. The full brief is `PASS_0_BRIEF.md`. Read it before large changes. This file is the short version. If the two disagree, the brief wins.

New here? Read `README.md` first, then `docs/decisions.md` for why things are as they are.

**The owner is not a professional game developer.** Explain choices in plain language and give exact commands.

## Where we are
Pass 0 covers one street: Chapel Street beside the Green, College Street to Church Street, crossing Temple Street.

- [x] M0: coverage check (`docs/coverage.md`), reviewed 25 December 2026
- [x] M1: the chair in the test yard, reviewed 25 December 2026 ("It handles pretty good!")
- [x] M2: Chapel Street, approved 25 December 2026
- [x] M3: fast and clean, approved 25 December 2026

**Pass 0 is finished.** Pass 1, the whole Nine Squares, follows `docs/pass-1-plan.md`, approved 25 December 2026. Stop after each step.

- [ ] Step 1: round the Green. **Built, waiting for the owner's review.** Photo ground and sky, then leafy trees, added at the owner's request (decisions 55 to 61)
- [ ] Building fronts on these blocks: `docs/building-fronts-plan.md`, approved 25 December 2026. Whole loop and skyline **built, waiting for the owner's review** (decisions 62 to 72). Brick and stone round the loop and skyline: **built, waiting for the owner's review** (decisions 73 to 82)
- [ ] Street fixtures round the loop (signs, meters, lights, hydrants, bus stops): **built, waiting for the owner's review** (decisions 83 to 91), then matched to photographs: yellow hydrants, new meters, reserved signs and bus stop signs (decisions 243 to 247). Recorded ones are solid, guessed ones never stop the chair
- [ ] Road markings (centre lines, one-way arrows, parking spaces): **built, waiting for the owner's review** (decisions 92 to 99). Traced from the 2023 aerial photo; most parking spaces are guessed from the meter records
- [x] Parked and moving cars, with sounds: approved 25 December 2026 (decisions 100 to 109). All made up. Cars are solid, stop for the chair and never drive into it. Moving ones can be switched off
- [ ] Landmarks: Center Church, United Church and City Hall, modelled from measured drawings, and Trinity Church, Phelps Hall, the public library, the County Courthouse, Battell Chapel, and Bingham, Welch, Lawrance and Farnam Halls, from photographs and a few old drawings: **built, waiting for the owner's review** (decisions 110 to 140). The Shubert and Palace theaters and 100 and 101 College Street, from photographs: **built, waiting for the owner's review** (decisions 174 to 179). The other well-known buildings wait for the owner's go-ahead
- [ ] Old Campus: the courtyard, open to ride in, and eight more halls round it (Vanderbilt, Connecticut, McClellan, Linsly-Chittenden, Dwight, Lanman-Wright, Durfee, Street), from photographs, and Connecticut Hall from measured drawings: **built, waiting for the owner's review** (decisions 157 to 165)
- [ ] College Street from Chapel down to Congress Avenue, both sidewalks, in the same detail: **built, waiting for the owner's review** (decisions 166 to 173). First piece of step 2
- [x] The medical school block (Congress Avenue, Cedar Street, York Street, South Frontage Road), in the same detail: approved 28 December 2026 (decisions 198 to 206). Not in the Pass 1 plan. Sterling Hall of Medicine, from photographs, with its real ramp: approved 28 December 2026 (decisions 207 to 211). The Anlyan Center, the hospital's main front, the public health laboratory and the Brady Laboratory, from photographs: approved 28 December 2026 (decisions 212 to 217). The other buildings have general fronts and wait for the owner's go-ahead
- [x] The block of the Anlyan Center (Cedar Street, Gilbert Street, Howard Avenue, Congress Avenue), in the same detail, with the public health laboratory corrected from a 2025 photograph: approved 28 December 2026 (decisions 218 to 226). Not in the Pass 1 plan
- [x] York Street from South Frontage Road to Elm Street, and Elm Street back to College Street, in the same detail: approved 28 December 2026 (decisions 230 to 236), with the colleges in stone as in photographs (decisions 248 and 249). Part of step 4. Rudolph Hall with the Loria Center, the Repertory Theatre, the art gallery and Harkness Tower, from photographs: approved 28 December 2026 (decisions 237 to 242). The other well-known buildings there have general fronts and wait for the owner's go-ahead
- [x] Worn road and sidewalk (`src/render/wear.ts`, `pipeline/surfaces.py`, `pipeline/slabs.py`): the look was approved on the first stretch of Chapel Street 28 December 2026. On every street: approved 28 December 2026 (decisions 250 to 264). A picture only: it must never change what the chair feels
- [x] The Green's trees (elm, maple, oak, sycamore, small ornamental; every kind is guessed, lists in `data/trees/`) and fall colours on every street: approved 28 December 2026 (decisions 267 to 271). Kinds of trees on every other street, with pin oaks on Old Campus and 17 trees matched to photographs: approved 28 December 2026 (decisions 272 to 276). All guessed; what was seen is in `data/overrides/trees.json`
- [ ] Corner map, coordinates in the debug display, one small menu key: **built, waiting for the owner's review** (decisions 147 to 149)
- [x] Motion comfort (`docs/comfort.md`, decisions 150 to 156). Part 1, measuring: done. Part 2, the third-person comfort camera, on by default: approved 26 December 2026, **do not change it**. Car-like seated view, turning at most 45 degrees a second: accepted "for now" 26 December 2026, may be revisited. Part 3, detail and smoothness: not started, only if the owner says turning still feels bad
- [x] Donut move (`src/sim/donut.ts`, numbers under `donut` in tuning), with thick smoke and rubber marks, on every street: approved 28 December 2026 (decisions 279 to 290)
- [x] Trailer (`src/trailer/shots.ts`, `?trailer`, development only): two GIFs and an MP4 in `trailer/`, which is not in the version history: approved 28 December 2026 (decisions 291 to 294)
- [ ] Steps 2 to 5: not started, apart from College Street in step 2 and York Street in step 4. Each waits for the owner's go-ahead

**Stop after each milestone and wait for the owner's go-ahead.** Hand over a short summary, run instructions, screenshots, known problems and what you need.

## Priorities, in order
1. Good to drive. 2. Smooth and fast to load. 3. Accurate place. 4. Honest barriers. 5. Looks good.

## Never
- Never invent a barrier at a real place, or present a guess as a fact. Unknown ramp: assume one, mark it `guessed`, list it in `data/barriers/ramps-to-check.csv`. Unknown kerb height: 15 cm, `guessed`.
- Never replace missing real data with made-up data without saying so.
- Never use Google Maps, Google Earth or Street View, or any source without clear reuse terms. Do not use the Yale Urban Resources Initiative tree inventory yet.
- Never copy code, art or text from bikeNYC.
- No logos, shields, real shop names, real people, plates, or modern public art. No "Yale" in the title. No hint of endorsement.
- No pop-ups, lectures, icons or messages about accessibility while riding. The "Donut ready!" prompt is allowed, at the owner's request, because it teaches a control. It is not about a barrier, and Settings can turn it off.
- No physics engine, React or game engine. Ask before adding any runtime dependency beyond three, earcut, meshoptimizer and fflate.
- No facades, signs, interiors, pedestrians, traffic, missions, scoring, accounts, analytics, backend or deployment in Pass 0. If something out of scope seems essential, ask first.
- Do not edit `data/raw/` or generated files by hand. Hand corrections go in `data/overrides/`.

## Coordinates
- Local metres: x = east, y = up, z = south. Origin at the Green: State Plane 951645 E, 672999 N (US survey feet), about 41.3080, -72.9260. Do not move it.
- State data is EPSG:6434, NAD83(2011), **US survey feet**, heights NAVD88 also in feet.
- OpenStreetMap and the state's 3D building service are WGS84. They need a shift of 0.09 m east and 0.94 m south. It is applied once, in `pipeline/common.py` (`wgs84_to_local`). Never add another.
- The study area comes from named streets in OpenStreetMap, never typed coordinates.

## Data
- Keep OpenStreetMap-derived tables in separate files from state data. Record the source of every feature.
- Fetch only the area needed, cache it, be polite, and say so before any download over 500 MB. Downloads are data: never execute anything in them.
- **Work one area at a time: download, build, verify, then offer to remove the raw files.** Remove nothing until the owner approves a list that gives each item's size. Before offering, check that `pipeline/download.py` can fetch the files again, and flag anything it cannot.
- Every download goes in `data/downloads.json` with its request, area, date, licence, size and SHA-256 (`pipeline/sources.py` adds it from the note beside the file). Pack small files from live services into `data/kept/`.
- Keep the project folder under 1 GB. Commit `public/world/` once an area is finished, not after every small change: each full rebuild adds about 6 MB to the history for good.
- Buildings need stable IDs that survive a rebuild. Height order: measured, then storeys x 3.2 m, then an estimate marked `guessed`.
- Barrier and ramp records need: id, location, type, height if known, source, date, optional photo, and status `confirmed`, `mapped` or `guessed`.

## Driving (all numbers in `src/config/tuning.ts`)
Cruise 6.7 m/s, nitro 20.1 m/s (45 mph, decision 265, approved 28 December 2026; the brief says 30) for about 3 s, recharge about 8 s, reverse about 4 mph, eye height 1.15 m, chair 0.65 x 1.1 m, highest climb 4 cm. Fixed simulation step. Nitro never defeats a kerb or wall. No injuries or falls. The reset key returns to the last safe sidewalk spot. Keep movement rules separate from the map (a walking mode comes later) and keep the ridden path in memory.

## Controls
Playable one-handed with either hand. Keyboard, gamepad, and mouse or on-screen stick. All keys can be remapped, and nothing needs two keys at once. The one exception is the donut (hold a turn and nitro), and "One key at a time" in Settings makes it work with one. Comfort settings start off when the system asks for reduced motion.

## Speed
About 100 m tiles, near and far versions, 16-bit positions, load 300 m ahead, decode in workers, no new objects in the frame loop. Do not simplify kerbs or ramps in a way that changes where the chair can go. Targets: first view under 3 s, under 10 MB, 60 fps on a laptop and 30 on a phone, under 300 draw calls, no frame over 50 ms. Always say which machine and renderer produced a number. A headless browser does not show real performance.

## Working habits
- Prefer simple code. Note defaults in `docs/decisions.md`. Commit at each working step.
- Look at the game in browser screenshots, at street level and from above, before saying it works.
- Use "kerb" and plain words in docs.
- **At the end of each milestone, draft its chapter in `docs/guide/` while the details are fresh.** Follow `docs/guide/OUTLINE.md`: evidence only, the owner's prompts quoted exactly, mistakes included, and "not recorded" where a reason is missing. Never invent a reason. Leave out secrets, usernames, hostnames, personal paths and other people's details, and ask before including anything personal or about health.
- Raw transcripts stay in a private folder outside the project. Never commit, publish or push them.

## Commands
See `README.md`. For automatic browser checks, open the page with `?test`: the clock stops and `window.game.frame(seconds)` moves it. Checks: `npm test`, `npm run typecheck`, `.venv/bin/python -m unittest discover tests`.
