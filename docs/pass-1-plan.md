# Pass 1 plan: the whole Nine Squares, plain

**Status: approved on 25 December 2026, with all four recommendations. Step 1 is built and waiting for review.** Its results are at the end.

**The goal.** Ride any street and sidewalk between George, State, Grove and York Streets, and across the Green. It looks like Chapel Street does now: true shapes and heights, no shop fronts.

**Not in Pass 1:** building fronts, signs, detailed landmarks, people, traffic, a walking mode, or publishing.

## The steps

Four areas, one at a time. After each one I stop, and you ride and review it.

| | York to College | College to Church | Church to State |
|---|---|---|---|
| **Grove to Elm** | Step 4 | Step 4 | Step 3 |
| **Elm to Chapel** | Step 4 | **Step 1**, the Green | Step 3 |
| **Chapel to George** | Step 2 | Step 2 | Step 2 |

| Step | Area | New ramp spots | Buildings | Work |
|---|---|---|---|---|
| 1 | Round the Green: a full loop by Chapel, Church, Elm and College Streets | 30 | 11 | Medium |
| 2 | South: Crown, George and Center Streets | 132 | 409 | Large |
| 3 | East: Orange, State and Court Streets | 71 | 252 | Medium |
| 4 | North and west: York, High, Wall and Grove Streets | 61 | 402 | Large |
| 5 | Finish: speed, credits and documents for the whole area | 0 | 0 | Small |

**Step 1** looks small but holds the main change. The map builder measures everything along Chapel Street today, and it has to work in any direction. I would check that Chapel Street still rides exactly as it does now.

**Step 2** has the most ramps. It also has three buildings newer than the state data, with a fourth just past its edge, and long stretches where the map draws a sidewalk under a building. Each stretch needs a hand correction, as on south Chapel. It needs the one download below.

**Step 3** has two buildings whose measured heights disagree by more than 10 m, one newer building, and State Street, where the state data shows only 64% of the sidewalk. I would fill the rest from OpenStreetMap.

**Step 4** has most of the courtyards: 31 passages through buildings, 22 gates and 16 flights of stairs.

**Every step ends with:** a ride along every new sidewalk by the automatic checks, no holes or floating buildings, pictures from the street and from above, a new speed measurement, and a printable ramp sheet for that area.

## Sizes

| | Now | After Pass 1 (estimate) |
|---|---|---|
| Map files the game can load | 1.7 MB | About 9 MB |
| Downloaded before the first view | 0.7 MB | 2 to 3 MB |
| Project folder | 554 MB | About 650 MB |

- **One download, about 125 MB,** at step 2. The saved state data stops as little as 83 m past the edge streets, and the view needs 265 m. It would replace files you have, so it adds only about 45 MB. I would tell you the exact size first.
- **No new tools.**
- **Your disk** had 2.1 GB free today. That is enough, but a Mac this full can slow down.

**Speed targets stay the same.** The estimates come from scaling up Chapel Street, so each step measures again.

**The ground the chair feels can probably stay in one file.** I said earlier that it should load in pieces. I have now timed it: it takes about 10 ms today, which suggests about 0.2 s on your Mac for the whole area. One file is simpler, and a kerb can never be missing because it loaded late. I would split it only if step 2 shows a need, or a phone is too slow.

## Questions for you

**1. Is the order right?** *I recommend it as above.* Step 1 gives you a complete loop to ride. If you know one area much better, we could do that second instead, because you would spot mistakes there.

**2. May I guess the new ramps?** There are 294 new places where a crossing meets a kerb. The map describes 4 of them, all as level with the road. *I recommend the brief's rule: assume a ramp at the other 290 and mark each one `guessed`.* The risk is that the game looks kinder than the real streets. Checking even one street per area in person would help most.

**3. Can the chair go into courtyards and through passages?** The map shows gates, but not whether they are open to the public. *I recommend no for Pass 1:* streets, sidewalks, the Green and open public walks only. You would see into courtyards, and the same low pale band would mark where the ride ends. It marks our limit and does not claim a real barrier. **Changed on 26 December 2026 for Old Campus only:** The owner chose to ride in there (decision 157).

**4. Should mapped stairs stop the chair?** You decided not to show specific real barriers until they are confirmed. OpenStreetMap has 25 flights of stairs in the new areas. *I recommend yes, marked `mapped`,* with OpenStreetMap as the source. The alternative is to draw no stairs and leave those spots closed off.

## What I would do unless you object

- Start the ride on Chapel Street, as now, and add a short list of other starting corners to the first screen, so you can go straight to a new area.
- Keep kerbs at 15 cm, marked `guessed`.
- Use typical nearby heights, marked `guessed`, for newer buildings with no storey count.
- Leave out the underground service tunnels.
- Keep Battell Chapel and other landmarks as plain blocks until Pass 3.

## Step 1: what was built

| | Plan | Result |
|---|---|---|
| New ramp spots | 30 | 30, all `guessed` |
| Downloaded before the first view | 2 to 3 MB for all of Pass 1 | 0.9 MB so far |
| Ride | A full loop | 60 fps on the owner's Mac, no frame over 50 ms |

- **Chapel Street kept its shape.** Kerbs are within 5 cm of the approved version, apart from about 40 cm in all at the edges of three ramps. All its earlier ride checks still pass.
- **Two flights of stairs, not three.** The third is inside a building outline in the state data, so it is not drawn.
- **One hand correction:** a strip of Elm Street that the state data leaves empty is road (`data/overrides/elm-kerb-lane.json`).
- **Six more driveways** have lowered kerbs, all `guessed`.

## Step 2, first piece: College Street to Congress Avenue

Built on 27 December 2026, at the owner's request, and waiting for review. About 650 m, with 36 new ramp spots, all `guessed`. The download was about 15 MB instead of 125 MB, because only a strip was needed. Crown, George and Center Streets are still to do. Notes are decisions 166 to 173.

## Outside the plan: the block round the medical school

Built on 27 December 2026, at the owner's request, and waiting for review. Congress Avenue, Cedar Street, York Street and South Frontage Road, about 740 m, with 28 new ramp spots, all `guessed`. The download was 18.9 MB. Crown, George and Center Streets are still to do. Notes are decisions 198 to 206.

## How these numbers were made

Counted from the saved map data on 25 December 2026. Ramp spots are places where a mapped crossing meets a kerb. The 24 on Chapel Street are already built and are not counted here. One corner ramp can serve two spots. Buildings are state building pieces over 10 m2, so one real building can be several pieces.
