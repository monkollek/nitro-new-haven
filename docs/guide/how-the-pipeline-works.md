# How the pipeline works

*Claude wrote this in my voice, from the project's records, and I approved it on 27 December 2026.*

**In short:** a pipeline is a row of small programs. Each one reads files, does one job and writes new files for the next. Ours turns public maps into streets you can ride. Nobody drew the ground, kerbs or plain buildings by hand, so when we fix a rule or a fact, we run it again and the whole map is remade.

![Five boxes in a row: get, check, shape, pack and ride. Hand corrections feed into shape, and what you find while riding becomes a new correction.](images/pipeline.svg)

## Words you need

| Word | Meaning |
|---|---|
| Layer | One kind of map information, such as building outlines or trees |
| Lidar | Heights measured from a plane with a laser |
| Coordinates | Numbers that say where a point is |
| Kerb | The step between the road and the sidewalk. Americans write "curb" |
| Tile | A square piece of the finished map, 100 m on each side |
| Override | A small file where we correct the map by hand |
| Python | The programming language most of these programs are written in |

## The five stages

### 1. Get
The programs download only the box around our streets, not the whole state. The files are kept exactly as they arrived, and nobody edits them. A list records each file's address, date, licence and **fingerprint**, a code that changes if even one letter of the file does.

| Layer | Where it came from |
|---|---|
| Streets, crossings, trees, fences, stairs | OpenStreetMap |
| Paved ground and building outlines, ground heights, roof heights | State of Connecticut, 2023 |
| Year built and use of each building | State of Connecticut, 2025 |
| Parking meters and bus stops | City of New Haven |

### 2. Check
Before building anything, we asked two questions: do the layers line up, and what is missing?

- **They did not line up.** Everything from OpenStreetMap landed about a metre too far north, because it uses a slightly different version of latitude and longitude. One published correction fixed it.
- **Kerb ramps were missing.** On our first street there were 24 places where a crossing meets a kerb. The maps described none of them.

The answers are in the [coverage report](../coverage.md).

### 3. Shape
This is the largest stage. It turns outlines into things you can ride on or bump into.

- **The ground** is one smooth surface made from the laser heights.
- **Kerbs** stand 15 cm above the road everywhere. That height is our guess.
- **Ramps** are places where the kerb fades to nothing.
- **Walls, fences and steps** become lines that stop the chair.

Smaller programs then add windows, signs, meters, road paint and parked cars. Some things did need a person's eye: the road lines were traced from an aerial photo, and the landmarks were modelled one by one.

### 4. Pack
The map is cut into 120 tiles. Each tile is saved twice: once in full for when you are close, and once simplified for far away. What the chair can touch goes in a separate file and is **never** simplified, so a kerb is always where it should be.

### 5. Ride
The game downloads the tiles near you and about 300 m ahead. That is about 3.2 MB before you see the street. A player never needs the pipeline, only its finished files.

## Follow one building

This is a shop building on the south side of Chapel Street, called `b-289861-204994` in our files. The numbers are its position, so it keeps the same name every time the map is rebuilt.

| Step | What we learned | Where from | How sure |
|---|---|---|---|
| Outline | 16 corners | State paved-surface layer | Mapped |
| Height | 11.4 m | Laser survey | Measured |
| Floors | 3 | OpenStreetMap | Mapped |
| Walls | Brick, with a terra cotta front | A record from 1984 | Recorded, but old |
| Year built | 1900 or 1923 | The state says one, the 1984 record says the other | **They disagree** |
| Window style | "Old shops" | Our own rule, from its age and use | **Guessed** |

No single map knew all of this. That is the pipeline's real job: to combine sources **and remember which one said what.**

## Rules that saved us
- **Never edit a download.** Put the correction in its own file, with a reason and a date. We have ten of these files. One adds a strip of road that the state's map left out. The laser heights and the parking meters showed that it was there.
- **Mark every guess.** All 130 ramp spots on our list say `guessed`.
- **Make the result the same every time.** Then you can compare two versions and see exactly what a change did.
- **Stop when something is lost.** See the first mistake below.

## What went wrong
1. **Ground vanished.** After we added a church, the shaping program silently lost about 15,000 square metres of ground, mostly grass, somewhere else on the map. A test caught it. The program now stops if any ground goes missing.
2. **The obvious file was the wrong one.** The brief named the state's building outlines. That file had no heights, and it joined neighbouring buildings into one block. A different layer from the same state survey kept them apart.
3. **A tidy-up changed the city.** One command was made to run every step inside a single program, and 12 building heights changed. Two steps were sharing one source of random numbers. Now each step runs separately.
4. **Smoothing tilted a sidewalk.** A steep bank beside College Street got smeared across the paving. I noticed it while riding. The tests had not.

## Run it yourself
You only need this to change the map. The [README](../../README.md#rebuild-from-nothing) has every command. In short:

```
python3 pipeline/download.py            shows which map files are here. Downloads nothing
.venv/bin/python pipeline/run.py        shapes the map
npm run tiles                           packs it for the game
.venv/bin/python pipeline/slabs.py      lines the sidewalk slabs up with each street
npm test                                checks it
```

Shaping and packing take about 4 minutes on my laptop.

## Exercise: be the detective

You need the project folder, but nothing here changes the map.

1. Run `python3 pipeline/download.py`. Which layer is the largest one marked "rebuilding the map"?
2. Open [ramps-to-check.csv](../../data/barriers/ramps-to-check.csv). Look at the `source` and `status` columns.
3. Open [building-styles.md](../building-styles.md) and find a building marked **guessed**.

**Now think:** what evidence would turn that guess into a fact? Who could collect it, and how would you record the date?

<details>
<summary>Answer to question 1</summary>

The state's 3D buildings: about 51 MB in the first area. In the end, only 15 of our 1,245 building pieces took their height from it. Most came from a laser file of about 3 MB. **The biggest file is not always the most useful one.**

</details>
