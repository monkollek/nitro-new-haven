# 14. Old Campus

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 26 and 27 December 2026.*

**In short:** I asked to finish the courtyard behind College Street, and this time I could ride inside. That meant changing an earlier decision. We then rebuilt one hall from better evidence, and found that half of the first version had been a copy. And a ride that ran at half speed taught us how to ask whether the game is really to blame.

## Words you need

| Word | Meaning |
|---|---|
| Old Campus | The large courtyard between College and High Streets, with halls all round it |
| Source | Where a fact comes from, such as a drawing, a photo or a map |
| Canvas | The part of a web page that a game draws on |
| Control | A test with the thing you suspect taken out. If the fault is still there, your suspect is innocent |

## The goal
Open the courtyard to ride in, with the halls round it modelled like the others.

## The prompts

**Typed:**

```text
Can we finish the Yale old campus courtyard and all the Halls: Vanderbilt, Connecticut, McClellan, Linsly - Chittenden, Dwight, Lanman Wright, Durfee
```

| The button | What it promised |
|---|---|
| **Build it all** | "Download about 60 MB, build courtyard and eight halls, ride in, measure, stop" |
| **Use the drawings** | "I tell you the size, then rebuild Connecticut Hall from its measured drawings" |
| **Drawings and photos** | "Download 18 files (15.7 MB), rebuild the hall, measure speed, then stop" |

**The third button is there because of the second.** "I tell you the size, then rebuild" sounds like one yes. But I hadn't seen the size when I pressed it. So Claude looked it up, told me, and asked again before downloading.

## What happened

### Part 1: changing our minds
When Pass 1 was planned, I had agreed to no courtyards, because we didn't know if the gates were open. In [chapter 11](11-landmarks.md), the chair stopped at the Phelps arch for the same reason.

Then Claude found [a page for graduation visitors](https://commencement.yale.edu/accessibility) saying that Old Campus is mostly level and has accessible entrances on three streets. It suggested letting the chair in, and I agreed.

**What we still don't know is written down:** which gates those are, and when they're open on ordinary days. A photo from 2014 shows one gate shut, so it is drawn shut.

### Part 2: the courtyard and eight halls
I had named seven halls. Claude pointed out an eighth, Street Hall. Without it, one corner would have stayed a plain block.

![The courtyard from above, twice. Left: plain flat-roofed blocks on one side. Right: halls with grey roofs, chimneys and turrets.](images/old-campus-above.jpg)

*Before and after. The College Street halls on the right were already done.*

The paths, benches, lamps and statues stand where the map has them. The statues are plain figures of nobody in particular, because our rules say no real people.

### Part 3: a better source
I had agreed to a download of about 60 MB, and Claude promised to stop at 70. **It stopped.** The measured drawings of Connecticut Hall were still in the queue. So that hall was built from photos instead, and the report said so.

The next day we fetched the drawings and built it again.

![The same brick hall twice. Left: built from photographs. Right: built from the drawings, with different stones over the windows.](images/connecticut-hall.jpg)

| | From photos | From the 1934 drawings |
|---|---|---|
| Back | **A copy of the front** | Its own pattern, with low brick arches |
| Outline | The state's map | About 20 cm further in on every side |
| Height | Fitted to the laser | 14.3 m drawn, and 14.2 to 14.3 m measured. **A real check** |

From a distance you'd hardly notice. But the first version had a guess in it that looked exactly like a fact.

## What went wrong

**1. The ride at half speed.** The first full ride through the courtyard ran at 31 frames a second. The next two ran at 60. Claude didn't know why, and told me that.

The next day it happened again, and this time Claude tested while it lasted:

| What was on screen | Frames a second |
|---|---|
| The game | 31 to 32, in two of three tries |
| An empty page, with nothing to draw | 60 |
| An empty canvas in one plain colour, and no game | **28 to 33** |

**Look at the second row.** It seems to prove that the game is slow. The third row shows that it isn't, at least not just then: *any* drawing was slow, even one flat colour. So was the older version of the game. The slowness later went away by itself.

What caused it isn't proven. The Mac was busy sorting photos at the time.

**2. A speed test of nothing.** The first timing of the courtyard had to be thrown away, because the camera was pointing at nothing. The test now stops unless the camera is beside the chair.

**3. Two tests that checked badly.** One searched for gaps with steps so long that it walked straight through thin walls. Another started some of its rides in the road, and one inside a wall.

**4. Windows with no glass.** The attic windows in the ends of two halls were empty holes. Rebuilding one hall showed up the same fault in its neighbour.

**5. One file never came.** The picture library refused the title sheet of the drawings, so 17 of 18 files arrived. The others cover the whole building.

## How we checked it
- **By riding:** in through the arch, along the paths, and against the walls of the halls, even with nitro.
- **What had to stay the same:** the lawns on College Street that I'd asked to leave alone in [chapter 12](12-what-the-rider-noticed.md). They hadn't moved, apart from up to 4 cm at the mouth of the arch.
- **Speed,** with a limit of 1 ms: about 0.4 ms more per frame in the courtyard, and almost nothing on the loop.

## What changed
There was now a quiet place to ride that isn't a street. The choices are 157 to 165 in the [decision list](../decisions.md).

As of 27 December 2026, I haven't given Old Campus its final approval, and two questions are open: which way in is step-free, and whether two of the halls still have their front steps.

## Exercise: is it the game?

You need a pencil. You don't need the project.

A game runs at 31 frames a second instead of 60. You run two more tests straight away. What would you say in each case?

| Case | The game | An empty page | One plain colour |
|---|---|---|---|
| A | 31 | 60 | 60 |
| B | 31 | 60 | 30 |
| C | 31 | 31 | 31 |
| D | 31 | 60 | not tested |

For each one, choose: *it's the game*, *it isn't the game*, or *I can't tell yet*.

<details>
<summary>Answers</summary>

- **A: it's probably the game.** The computer draws a simple thing at full speed, so look at what the game draws.
- **B: it isn't the game.** This is what we saw. Even one colour is slow, so all drawing is slow.
- **C: it isn't the game.** The whole browser is slow, even with nothing to draw.
- **D: you can't tell yet.** It could be A or B. If we had stopped at the empty page, we might have gone looking for a fault that wasn't there.

**A good control is as close as possible to the real thing, with only your suspect removed.** The empty page removed the drawing as well.

**One more rule:** do it straight away. An hour later, the slow spell may be over.

</details>

## To take away
- **An old decision can change when new facts arrive.** Write down which one it replaces.
- **Agree a limit, and then stop at it,** even when the best part is still to come.
- **"I tell you the size" isn't "you said yes".**
- **A copied side is a guess.** Label it.
- **Before you blame the game, test without the game.** Then ask if you took away too much.
