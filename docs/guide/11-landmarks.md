# 11. Landmarks

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** general styles are fine for most buildings, but not for the ones everybody knows. We modelled twelve of them, starting with the three that had measured drawings. I learned that there are good and bad kinds of evidence, and that a number you *fitted* can't also be your *proof*. Along the way, a church made 15,000 square metres of grass disappear.

## Words you need

| Word | Meaning |
|---|---|
| Landmark | A building people recognise on sight |
| Measured drawing | A drawing made by measuring the real building, often with the sizes written on it |
| HABS | The Historic American Buildings Survey, which has made such drawings since 1933. They are free to use |
| Lidar | Heights measured by laser from a plane |
| To fit | To adjust your scale until your answer matches a known one |
| To check | To compare your answer with one you did *not* use to make it |

## The goal
Make the well-known buildings round the loop recognisable, without inventing what we couldn't find.

## The prompts

**Typed,** to begin:

```text
What are the iconic buildings that are in the loop? As I would like to have more details for them.
```

Then the same two steps, over and over: first look for sources, and then build.

| The button | What it promised |
|---|---|
| **The three with drawings** | "Download about 24 MB, build Center, United and City Hall, measure, then stop" |
| **Trinity Church next** | "I look for free sources and tell you what I'd have to guess; no building yet" |
| **Build Trinity** | "Download 4 free photos (33.4 MB), build it, measure speed, then stop" |
| **Phelps Hall next** | "I look for free sources and list what I'd guess; no building yet" |
| **Build Phelps Hall** | "Download 2 free photos (25.8 MB), build it, measure speed, then stop" |

**Typed,** when I had seen the pattern work:

```text
Can we do all three at once?
```

| The button | What it promised |
|---|---|
| **Build all three** | "Download 11 free files (33.4 MB), build, measure speed, then stop" |

**Typed,** when I noticed a gap:

```text
We have done Phelps Hall but on that side of the block we still haven't done Bingham Hall, Welch Hall, Lawrance Hall and Farnam Hall.
```

| The button | What it promised |
|---|---|
| **Build all four** | "Download 9 pictures (19.8 MB), build, measure speed, then stop" |

**The "no building yet" step was worth it every time.** I got a list of what was known, what would be guessed and how big the download was, before I agreed to anything.

## What happened

**1. Start where the evidence is best.** Claude listed eight buildings. Three had measured drawings: Center Church, United Church and City Hall. We did those first.

![The same church twice. Left: a plain block with a pointed white tower. Right: columns, doors and a detailed white steeple.](images/center-church.jpg)

*Center Church, before and after. The drawings gave the sizes. The colours are guessed.*

**2. Then photos.** Trinity Church had no drawings that we could find. It had four free photos and a description by its architect from 1816.

A photo has no scale. But if you know some real sizes in it, you can work out where the camera stood, and then measure the rest. Expect to be wrong by about half a metre.

![The same building twice. Left: a plain brown block. Right: a gatehouse with an open arch and four corner turrets.](images/phelps-hall.jpg)

*Phelps Hall, from two photos of about 1900. Does it still look like this? We found no free recent photo of this side.*

**3. Then several at once.** The library, the courthouse and Battell Chapel came together, and then four college halls.

**4. Never use the pictures themselves.** Drawings and photos were only for measuring. None of them is in the game. Lettering, shields and coats of arms are left out.

**5. Steps stop the chair, and that needs care.** Several buildings have front steps, and the game has them too. Some have step-free ways in that we couldn't place exactly. The notes say so, because steps in a game shouldn't suggest that there's no other way in.

## What went wrong

**1. The grass that vanished.** When Trinity went in, one test reported a hole of 6,043 m² in the ground beside the streets. Simulated rides got stuck too. In all, about 15,000 m² had gone, mostly grass, and much of it far from the church.

The cause was in a small helper that turns shapes into ground. Sometimes the shapes came packed one inside another, and the helper **threw those away without a word.** The church's new outline was the first to set it off badly.

Nothing had been saved. The helper now unpacks them, and the builder stops with an error if any ground is lost.

**2. "No drawings" was wrong again.** Claude told me the library had photos but no drawings. Later it found the architect's own, from 1908. It's the same mistake as in [chapter 8](08-building-fronts.md): "not found yet" isn't "doesn't exist".

**3. One photographer had straightened the picture.** The sizes for Bingham Hall wouldn't fit, however hard Claude tried. The photo had been corrected so that its walls stood upright, and the sums had to allow for that.

**4. A guess met a fact.** A real stone wall beside Battell Chapel ended exactly where one of our guessed ramps pointed. The chair would have been stuck. We cut the wall's corner back a little and wrote down why.

**5. A test cried wolf.** The test for missing ground added up areas, and counted every window sill over the lawn as extra ground. Detailed buildings made it fail with nothing missing. It now asks about each square metre instead. Claude then took away 3% of the shapes on purpose, to be sure it still caught a real hole.

**6. The picture library asked us to slow down.** We waited. When it kept refusing one file, we used a smaller copy.

## How we checked it

**Is it the right height?** This table is the heart of the chapter:

| Building | From the drawing or photo | Laser, 2023 | Is that a real check? |
|---|---|---|---|
| Library railing | 15.6 m | 15.7 m | **Yes.** The drawing gave its own scale |
| Center Church, steeple | 57.0 m | 57.1 m | **Yes.** The sizes come from the drawings |
| Welch Hall, gable | 19.5 m | 19.5 m | **Yes** |
| Courthouse | matches | matches | **No.** We fitted the photo to the laser, so it had to match |

The last row looks just as good as the others, and proves nothing. Our notes leave the drawn height blank there, to say so.

**Is it fast enough?** Each round was measured against a limit of 0.5 ms a frame. The biggest cost was about 0.1 ms round the loop.

## What changed
The Green got its steeples, and College Street its row of halls. The choices are 110 to 140 in the [decision list](../decisions.md).

As of 27 December 2026, I haven't given the landmarks their final approval. Do Welch, Lawrance and Farnam Halls still look the way they did in about 1900? Nobody has checked.

## Exercise: measure a wall from a photo

You need a phone, a tape measure and a ruler. You don't need the project.

1. Find a wall with a door in it. Stand **straight in front of it**, well back, and take a photo.
2. Measure the real door with the tape.
3. On the screen or a print, measure the door and the wall with the ruler.
4. Work out the wall's height:

   > wall height = wall on the photo × (real door ÷ door on the photo)

   For example, with a real door of 2 m that is 4 cm on the photo, and a wall of 11 cm: 11 × (2 ÷ 4) = **5.5 m**.
5. Now measure something else on the wall for real, such as the width of a window. Does the photo give the same?

<details>
<summary>What to think about</summary>

- **Step 5 is a check,** because you didn't use the window to set the scale.
- Suppose the window came out wrong, and you changed the scale until it was right. Then the window would match perfectly. **It wouldn't be a check any more.** You'd need a third thing to measure.
- If you stood to one side, or tilted the phone, the far end comes out too small. That's why slanted photos need the harder method.

</details>

## To take away
- **Do the best-documented one first.** You learn the method where mistakes are easy to see.
- **Ask what will be guessed before you say yes.**
- **Never check a number against itself.**
- **A tool that throws something away should say so.**
- **Old photos show old buildings.** Write the year beside the fact.
