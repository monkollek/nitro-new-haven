# 2. Check the map first

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** before building anything, we downloaded the maps, laid them on top of each other and looked for gaps. Two things came out of it. One map was about a metre off, which we could fix. And no map recorded a single kerb ramp on our street, which we could not.

## Words you need

| Word | Meaning |
|---|---|
| M0 | "Milestone 0", the first piece of work. Each milestone ended with a stop, so I could look |
| Layer | One kind of map information, such as building outlines |
| Lidar | Heights measured from a plane with a laser |
| Kerb ramp | The slope that takes you from the sidewalk down to a crossing |
| Coverage | How much of the area a map really describes |
| Outline | The shape of a building seen from straight above |

## The goal
The [brief](../../PASS_0_BRIEF.md) gave M0 one finish line:

> **Done when:** I can see that the layers line up, and what is missing.

There was no game yet, on purpose. The brief calls alignment "the most likely place to go wrong".

## The prompts
**Mostly not recorded.** This milestone was made in an earlier session on another computer, and its transcript is not with the project. What we have is the brief, which ends "Begin with M0", and two of my answers, copied afterwards into the first version of the handoff, a document for whoever took over next:

| About | My words, as the handoff gives them |
|---|---|
| The 24 missing ramps | "Let's just go with the guess for the 24 ramp positions." |
| A sidewalk that seemed to run under a building | "Going under a building doesn't make any sense." |

I changed my mind about the second one. That story is in [chapter 4](04-changing-computers-and-eight-questions.md).

## What happened

**1. Find the area.** We didn't type in coordinates. A program found four named streets in OpenStreetMap (George, State, Grove and York) and took the box they make, plus 40 m.

**2. Download only that box.** Streets, sidewalks and trees came from OpenStreetMap. Outlines, heights and aerial photos came from the State of Connecticut.

**3. Put everything on one grid, in metres.** The state measures in feet. OpenStreetMap uses latitude and longitude.

**4. Draw it all over an aerial photo, and look.**

![An aerial photo of the crossing of Chapel and Temple Streets, covered in thin coloured lines for buildings, sidewalks, paths, crossings and trees.](images/overlay-chapel-street.jpg)

*Chapel Street from Temple to Church, with every layer drawn over the state's 2023 photo. Yellow and pink are building outlines from two different sources. Blue is sidewalk, white is a path, orange is a crossing, and green dots are trees. On the lower side of the street, the white path runs just inside the building outline. That is the sidewalk under a building. Lines: State of Connecticut and © OpenStreetMap contributors.*

**5. Count what is there and what isn't.**

| Question | Answer |
|---|---|
| Do the buildings have measured heights? | Yes, all 147 outlines |
| Are the sidewalks mapped? | 99% in OpenStreetMap, 93% in the state's data |
| Are the crossings on our street mapped? | Yes, at all three junctions |
| Does any map describe the kerb ramps on our street? | **No. 0 of 24** |

**For someone on wheels, the last row matters most, and it is the one that was empty.** In the wider area it was hardly better: only 7 of 328 places, or 2%, say anything about the kerb.

## What went wrong

1. **OpenStreetMap was about a metre too far north.** It uses a slightly different definition of latitude and longitude from the state. Many tools treat the two as the same and give no warning. One published correction fixed it.
2. **The file named in the brief had no heights.** We found measured roofs in a different file from the state.
3. **The same file joined neighbours together.** It showed 9 shapes on our street. Another state file showed 45 separate pieces.
4. **The steeples were cut short.** The state's 3D model made Center Church 44 m tall. The laser measured 57 m.
5. **The laser could not find ramps.** It has one height about every 60 cm. That shows kerbs in general, but it can't tell a ramp from a kerb at one spot. We decided not to pretend that it could.
6. **Our own report had mistakes.** It put two odd buildings, and one new one, near the wrong streets. That was corrected in the next saved version. How the mistake was noticed is **not recorded**.
7. **We gave away a name.** A few early test downloads told OpenStreetMap's servers the game's working title. The programs now use a general name.

## How we checked it
- **Against photos and the laser.** After the correction, the layers agreed to about 0.2 m on average.
- **Against something independent.** The National Geodetic Survey, a US government agency, has surveyed positions for six towers here. Our laser data put all six within 0.7 m.
- **We left the last 0.2 m alone.** It is smaller than the drawing error of a typical OpenStreetMap line. Adjusting until the numbers looked perfect would have proved nothing.

## What changed
- **All 24 ramps are assumed and marked `guessed`.** They are listed in a [file to check](../../data/barriers/ramps-to-check.csv). Nobody has checked them yet.
- **The metre is corrected once, in one place,** so nobody adds it twice.
- **The full findings** are in the [coverage report](../coverage.md).

Later work did not follow all of it. For example, the report expected heights to come from the 3D model. Today almost all of them come from the laser.

## Exercise: the foot that isn't a foot

The state measures in **US survey feet**, which are very slightly longer than ordinary feet. Does it matter? You only need Terminal and Python 3, not the project.

1. Our starting point on the Green is 951,645 feet east on the state's grid. Guess how far off you'd be if you used the wrong foot: a hair, a hand or a step?
2. Work it out:

   ```bash
   python3 -c "print(951645 * 1200/3937, 951645 * 0.3048)"
   ```

3. Subtract the second number from the first. The answer is in metres.

<details>
<summary>Answer</summary>

**0.58 m.** That is nearly the width of our wheelchair, which is 0.65 m. Each foot is wrong by less than a hair, but there are almost a million of them.

The brief warned about this one, and it didn't catch us. The one-metre error in this chapter is the same kind of trap: two things with nearly the same name that are not the same.

</details>

## To take away
- **Look before you build.** One picture with every layer on it shows more than a page of numbers.
- **Write down what is missing,** not only what you found.
- **A gap is not permission to invent.** Guess if you have to, and mark it.
- **Fix an offset once, in one place.**
