# Nitro New Haven (working title)

Ride a rocket wheelchair round the New Haven Green. A 3D browser game built from public map data.

![The trailer, 20 seconds, no sound. The camera glides down from the sky to a rider in a teal rocket wheelchair. They cruise along College Street, fire blue nitro flames, blast down Cedar Street at 45 mph and spin a smoky donut. The last line reads: Still can't climb a curb.](docs/images/trailer/trailer.gif)

*Filmed in the real game, with the haze cleared for the opening and a few parked cars taken out of the way. It moves fast, so look away if motion on screen makes you feel sick.*

**Status: Pass 0 is finished, and step 1 of Pass 1, now with photo ground and sky, leafy trees, windows, brick and stone, street fixtures, road markings, landmarks and Old Campus, is built and waiting for review. So is College Street from Chapel down to Congress Avenue, the first piece of step 2, with its two theaters and two towers modelled. Approved so far: the cars, the trees and fall colours, the worn road and sidewalk, nitro at 45 mph, the block round the medical school with Sterling Hall of Medicine and four more of its buildings modelled, the block of the Anlyan Center beside it, and York Street up to Elm Street with Elm Street back to College Street, with four well-known buildings there modelled.** You can ride the full loop round the Green: Chapel, Church, Elm and College Streets, plus Temple Street, the paths of the Green about 650 m of College Street to the south, and a second loop from there by Congress Avenue, Cedar Street, York Street and South Frontage Road, with a third one round Gilbert Street and Howard Avenue. York Street and Elm Street close one long loop round all of it. It is built from public map data and loads in pieces as you ride. What comes next is in [docs/pass-1-plan.md](docs/pass-1-plan.md). Speed results are in [docs/performance.md](docs/performance.md). The map check from M0 is in [docs/coverage.md](docs/coverage.md). New here? [How this city was made](docs/guide/README.md) tells the whole story.

![Elm Street beside the Green](docs/images/pass-1/step-1/elm-street.jpg)

## Play
**The streets:** double-click `Play Nitro.command`. A Terminal window opens, then the game opens in your browser. Keep that window open while you play. The first time on a new computer, run `npm install` first (see below).

If the Mac says the file cannot be opened, right-click it, choose Open, and confirm.

**Start somewhere else:** choose a place under "Start at" on the first screen, or "Go to" in the menu while riding.

**The test yard:** double-click `play/nitro-m1.html`. It needs no installing and no internet.

| | Left hand | Right hand | Gamepad |
|---|---|---|---|
| Drive | W A S D | Arrow keys | Either stick, or the D-pad |
| Nitro | Space | Enter | Either trigger |
| Change view | C | / | Y, or left bumper |
| Look ahead: camera behind the chair at once | F | . | Press either stick |
| Switch between comfort and old camera | V | , | None |
| Back to a safe spot | R | Delete | X, or right bumper |
| Sound on or off | X | M | |
| Menu | Esc | P | Menu or View |
| Debug display, with coordinates | ` | \\ | |

- **One key at a time:** tick "Press once to go" on the first screen. Forward and nitro then switch on and off with single presses, and the brake cancels both.
- **Mouse or one finger:** tick "On-screen stick". Push up to go, sideways to turn, and past the top edge for nitro.
- Every key can be changed in Settings, under "Keys and buttons".

## The donut
It works on every street. Where there is no room for the circle, the chair spins on the spot:

1. Stop, then hold left or right for 1 second.
2. When you see "Donut ready!", hold Space too. Keep both down.
3. Let go of either key to stop.

It needs at least 75% nitro. In Settings you can turn the prompt off, change the hold time, or choose "One key at a time".

| To make it | Change this in `src/config/tuning.ts`, under `donut` |
|---|---|
| Tighter | `radius`, now 1.8 metres. Smaller is tighter |
| Faster | `loopSeconds`, now 2. Smaller is faster |
| More sideways | `noseIn`, now 40 degrees. Larger is more sideways |
| Smokier | `going`, `to` and `lasts`, under `smoke`. Larger is thicker, bigger and longer lasting. Keep `most` above `going` times `lasts` |
| Darker or longer-lasting tyre marks | `dark` (1 is black), `wide` and `lasts`, under `marks` |
| Rougher tyre marks | `patchy`, `uneven` and `wander`, under `marks`. Larger is rougher |

In the test yard, numbers are painted on the ground:

| | What to try | What should happen |
|---|---|---|
| 1 | High kerb | It stops you, nitro or not |
| 2 | Proper ramp | You roll up and down it |
| 3 | Corner with no ramp | You go round by the driveway to the east |
| 4 | Shop door with one step | The step stops you. The door before it is level |
| 5 | Broken pavement | A straight line gets stuck, a careful line gets through |
| 6 | Narrow gaps between poles | Only the wide gap fits |
| 7 | Slope | You slow a little going up |
| 8 | Long straight | Room for a full nitro |

The square slabs in the open area are 2, 4, 6, 10 and 15 cm high. The chair climbs the first two.

## Change how it feels
Speeds, turning, sliding, nitro and camera numbers are all in `src/config/tuning.ts`, each with a note. To see changes as you save them, open Terminal in this folder, run these one line at a time, and open the address it prints:

```
npm install
npm run dev
```

Add `?yard` to the address for the test yard. `npm run single` makes a double-click yard file from the current code, `play/nitro-yard.html`.

## The trailer

`http://localhost:5173/?trailer` sets the game up for filming. It shows a still picture until it is told to play, and it is not in the finished game. Every camera position, time, key and line of text is in `src/trailer/shots.ts`, with a note beside each number. The plan is in `docs/images/trailer/storyboard.jpg`. The small finished GIF is `docs/images/trailer/trailer.gif`.

To render it again, start the game with `npm run dev`. Then, in a second Terminal window in this folder:

```bash
.venv/bin/python scripts/trailer.py catch /tmp/nitro-frames
```

Open `http://localhost:5173/?trailer`, type `await trailer.render()` in the browser's console, and wait about a minute and a half. That makes `trailer/trailer.mp4`. Then make the GIF:

```bash
.venv/bin/python scripts/trailer.py gif /tmp/nitro-frames
```

And the smaller one, 480 px wide with 96 colours:

```bash
.venv/bin/python scripts/trailer.py gif /tmp/nitro-frames 480 96 20.0 4 15 20 trailer-small.gif
```

The pictures in `/tmp/nitro-frames` take about 370 MB. Delete them when you are happy with the result.

## What you need for that
- [Node.js](https://nodejs.org) 22.12 or newer
- Python 3.12 or newer, only if you want to rebuild the map data
- About 600 MB of free disk space: roughly 105 MB for map data and the rest for tools

`npm test` runs the automatic checks.

## Measure the speed
```
npm run measure
```

This builds the finished game, opens it and rides a fixed route by itself for about 165 seconds. Keep the window in view and leave the keys alone. The results appear on screen and go into [docs/performance.md](docs/performance.md). Press Control-C in Terminal when you are done.

## Version history
This is a clean copy of the project as it stood on 28 December 2026. The working history before that is private, so the saved versions that the notes and the guide mention are not here.

## Rebuild from nothing
You only need this to change the map. **Playing the game never needs it:** the finished files are in `public/`, which is in the version history.

**1. Get the tools** (about 400 MB on disk)
```
npm install
python3 -m venv .venv
.venv/bin/pip install -r pipeline/requirements.txt
```

**2. See which map files are here, and which are missing**
```
python3 pipeline/download.py
```

**3. Fetch the missing ones, one area or one layer at a time.** Without `--go` it only shows the sizes.
```
python3 pipeline/download.py --area nine-squares --go
python3 pipeline/download.py --area college-street --go
python3 pipeline/download.py --area medical --go
python3 pipeline/download.py --area anlyan --go
python3 pipeline/download.py --area york --go
python3 pipeline/download.py --layer ground-height --go
```
The map tools need every layer marked "rebuilding the map", in all five areas: about 129 MB. These areas also bring a few reference files.

**4. Rebuild the map, then pack it for the game** (about 4 minutes)
```
.venv/bin/python pipeline/run.py
npm run tiles
.venv/bin/python pipeline/slabs.py
```

**5. Check it**
```
npm test
npm run typecheck
.venv/bin/python -m unittest discover tests
```

### What the download script tells you
It reads [data/downloads.json](data/downloads.json), the list of every file we ever downloaded. Files already here are skipped. Each new one is compared with the fingerprint (SHA-256) of the file we used.

| It says | Meaning |
|---|---|
| fetched, unpacked, rebuilt | The file is back, exactly as it was |
| changed | The site now sends something else. It is saved as `NAME.changed` and not used. Look at it before renaming it |
| dead link | The address no longer works |
| refused | The site asked us to slow down or stop. Try again later |
| by hand | Needs your own sign-in, or has no direct address. The script prints the page to open |
| no room | It would take the project folder over 1 GB |

- `python3 pipeline/download.py --check` compares the files here with the list, without downloading.
- `--live` asks for today's OpenStreetMap, meters, bus stops and plots. Otherwise you get the packed copies we used, from `data/kept/`. In this copy, the OpenStreetMap ones have contributors' usernames and all phone, fax, email and social media details taken out. The map tools use none of them.

**Two car packs and four sounds** come from sites that only let signed-in people download. Put them in `data/raw/cars/` and `data/raw/sounds/`, then run `.venv/bin/python pipeline/run.py --assets` and `node scripts/build-cars.mjs`. This is only needed to change a car or a sound.

### Adding a new area
One at a time: **download, build, check, then offer to remove the raw files.**
1. Fetch the new strip, giving `fetch()` the new area's name. Add that name to `AREAS` in `pipeline/sources.py`.
2. Run `pipeline/run.py`, which also adds the new files to the list. Then `npm run tiles`, `pipeline/slabs.py` and the checks.
3. Commit, including `data/downloads.json`.
4. Test that the script can fetch the new files again before removing any. The map is rebuilt as a whole, so the next area needs the older areas' map files back.

### The steps

| Step | File | Makes |
|---|---|---|
| | `pipeline/download.py` | `data/raw/`, from `data/downloads.json` |
| | `pipeline/fetch.py`, `fetch_college.py`, `fetch_medical.py`, `fetch_anlyan.py`, `fetch_york.py` | The first download of each area, and `data/study-area.json` |
| 1 | `pipeline/coverage.py` | `docs/coverage-data.json`, `data/barriers/ramps-to-check.csv` |
| 2 | `pipeline/street.py` | `data/build/street-*.json`, `data/barriers/street-*.csv` |
| 2b | `pipeline/trees.py` | `data/build/trees-*.json` and `data/trees/*.csv`: which kind each tree is, guessed |
| 3 | `pipeline/minimap.py` | `data/build/minimap-osm.json` |
| 4 | `pipeline/fronts.py` | `data/build/fronts-*.json`, `docs/building-styles.md` |
| 5 | `pipeline/fixtures.py` | `data/build/fixtures-*.json`, `data/barriers/fixtures-*.csv` |
| 6 | `pipeline/markings.py` | `data/build/markings-*.json` |
| 7 | `pipeline/traffic.py` | `public/traffic/streets.json`: parked cars, and lanes for moving ones |
| 8 | `pipeline/sources.py` | `data/downloads.json`, `data/SOURCES.md` |
| 9 | `npm run tiles` | `public/world/`, the files the game loads |
| 10 | `pipeline/slabs.py` | `public/looks/slabs.bin`: which way the sidewalk slabs lie on each street |
| `--checks` | `pipeline/align.py`, `overlay.py` | `data/build/alignment.json`, `docs/images/`. Need the aerial photos, 190 MB |
| `--assets` | `pipeline/cars.py`, `sounds.py` | `data/car-sizes.json`, `public/traffic/` (sounds on macOS only) |

## Where things are
| Folder | Holds |
|---|---|
| `docs/` | Coverage report, decisions, performance results |
| `pipeline/` | Map download, alignment and checks |
| `data/raw/` | Downloads. Never edited, not in git. `data/downloads.json` lists them all |
| `data/kept/` | Packed copies of small downloads that change over time, such as OpenStreetMap |
| `data/overrides/` | Hand corrections |
| `data/barriers/` | Barrier and ramp records |
| `play/` | The first test yard as one file to double-click |
| `src/sim/` | Driving rules and barriers, with no drawing |
| `src/world/` | The street loader and the test yard |
| `public/world/` | The streets, ready for the game. Made by `npm run tiles`, never edited by hand |
| `src/render/`, `src/audio/` | Picture and sound |
| `src/input/`, `src/ui/` | Controls, settings and menus |
| `src/auto/` | The automatic ride that measures speed |
| `src/config/` | Numbers to tune |
| `tests/` | Automatic checks |

## Credits
Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License. Buildings, ground, paved surfaces and aerial photos, 2023: Connecticut GIS Office, with Dewberry, Ecopia AI and CT ECO (University of Connecticut). Software: three.js, meshoptimizer and fflate (MIT), earcut (ISC); their full notices are on the game's credits screen. Full list in [data/SOURCES.md](data/SOURCES.md).

## Licences
**The code is under the [MIT License](LICENSE):** you may use, change, share and sell it, if you keep the copyright and permission notice. That means `src/`, `pipeline/`, `scripts/`, `tests/` and the settings files, except where a file says otherwise.

**The MIT License does not cover other people's work, or everything here:**

| What | Its terms |
|---|---|
| OpenStreetMap data in `data/`, and the map files made from it, including those in `public/world/` | [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Credit "© OpenStreetMap contributors", and share changed databases under the same licence |
| State and city records | Their own terms, listed in [data/SOURCES.md](data/SOURCES.md) |
| Car models and sounds in `public/traffic/` | Each has its own terms, listed on the game's credits screen and in [data/SOURCES.md](data/SOURCES.md). Most need a credit |
| Surface and sky pictures in `public/looks/` | Made from CC0 pictures, free for any use. Listed in [data/SOURCES.md](data/SOURCES.md) |
| The trailer's font | [SIL Open Font License](src/trailer/font/OFL.txt) |
| Libraries built into `play/nitro-m1.html` | [Their notices](play/THIRD-PARTY-LICENSES.txt) |
| The guide in `docs/guide/`, and the words and pictures in `docs/` | No licence chosen yet, so please ask before reusing them |

## Please note
Not for navigation or accessibility planning. Records may be out of date, and some details are guessed. Not affiliated with or endorsed by the City of New Haven, Yale University or anyone else named here.
