# 7. Round the Green

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** one street became a loop of four. Claude wrote a plan first, with sizes and four questions, and built only its first step. Then, instead of rushing on, I asked to make those blocks nicer. We added real photos for the ground and sky, and leafier trees, and measured what each one cost.

## Words you need

| Word | Meaning |
|---|---|
| Pass 1 | The second big stage: all of the Nine Squares, New Haven's old three-by-three grid |
| The Green | The large open park in the middle |
| CC0 | A licence that lets anyone use something for anything, without asking |
| Look switch | A setting that turns new graphics on and off, so that both can be compared |
| Uncapped | Drawing as fast as the computer can, instead of stopping at 60 a second |

## The goal
Grow the map without spoiling the street I had already approved. After that, make it look nicer without making it slow.

## The prompts

**First, planning.** I typed a question and pressed two buttons.

```text
What will happen on Pass 1?
```

| The button | What it promised |
|---|---|
| **Write the plan** | "I split Pass 1 into steps with sizes and questions; I build nothing yet" |
| **Approve, start step 1** | "I take all four recommendations and build the loop round the Green, then stop" |

**Then a change of direction. Typed.**

```text
Before we go on to the next steps. I like to work on thes block(s) a bit more and make it nicer. 

Can we try to use some of the relevant assets from surfaces and skies from this web site?
https://bikenyc.netlify.app/credits/

However, we will need to test it's impact on performance if we do this.
```

| The button | What it promised |
|---|---|
| **All five** | "Download 49.8 MB: road, sidewalk, grass, bark and sky; then compare looks and speed" |
| **Nicer trees** | "I replace the angular treetops with leafier ones, then measure speed again" |

## What happened

### Part 1: a plan you can say no to
Claude counted before it planned: how many buildings, stairs, gates and places for ramps were in each part. The grid made the split easy: five steps, with a stop after each. The [plan](../pass-1-plan.md) also had the sizes and four questions, each with a suggestion.

**The hardest question was about ramps.** The bigger area had 294 new places where a crossing meets a kerb, and the map described only 4. Guessing the rest means the game may be kinder than the real streets. The plan said so. I accepted that, with every guess marked.

**The plan corrected its author.** Claude had told me that the ground the chair feels would have to load in pieces. Then it timed the loading, found that one file would probably do, and said so.

### Part 2: the loop
Chapel, Church, Elm and College Streets, with 30 new ramps, all guessed. **The plan promised that Chapel Street would still ride as it did.** Claude compared the new version with the approved one. The kerbs were within 5 cm, apart from about 40 cm in all at the edges of three ramps.

### Part 3: making it nicer
The page I had found belongs to another game, and our rules say never to copy its art. But its credits led to two free libraries, [ambientCG](https://ambientcg.com/) and [Poly Haven](https://polyhaven.com/). Both use CC0, so we went straight to them.

![The same spot twice. Left: flat grey road and a pale sky. Right: rough asphalt, and a blue sky with clouds.](images/plain-and-photo.jpg)

*Before and after. Only the ground, the sky and the tree trunks changed.*

The five originals came to 49.8 MB. The game's own small versions add about 0.7 MB to the start. Then Claude drew leafier treetops in code, with nothing to download.

**Each change had to earn its place.** Before starting, we agreed it would stay only if the game held 60 fps, had no frame over 50 ms and opened in under 3 seconds.

| | Time to draw one frame | Added |
|---|---|---|
| Plain | 2.6 ms | |
| With photos | 3.1 ms | 0.5 ms, nearly all from the ground. The sky was almost free |
| With photos and leafy trees | 3.6 ms | 0.5 ms more |

At 60 fps there are 16.7 ms to spend, so my laptop had plenty left. The plain look is still there for slower computers.

## What went wrong
1. **A strip of Elm Street was missing.** The state's data left about 3 m of road empty, and we would have drawn it as grass. Mapped parking spaces and the laser heights showed it was road.
2. **There were slits in the ground,** a few centimetres wide, beside two churches. A test that adds up the ground found them.
3. **Some kerb edges looked patchy.** The pale strip along each kerb dipped under the pavement on long stretches. Chapel Street had the same fault, and it had already been approved.
4. **One flight of stairs made no sense.** The map puts it inside a building, so we left it out.
5. **The first photos looked wrong.** The grass was too bright, the ramps looked like wooden planks, and the grass pattern repeated.
6. **The first speed test showed no difference,** and that was the test's fault. It waited for the graphics chip after every single frame, which hid the cost. Drawing 20 at a time showed it.
7. **Leaves had specks in them.** At their soft edges, the web page behind the game was shining through.
8. **Leaves cost too much at first,** 0.8 ms. Drawing them last brought it down to 0.5, because leaves hidden behind something are then skipped.

## How we checked it
- **113 tests** after the loop was built. The chair rode every new sidewalk in both directions, and all 54 ramps.
- **Three automatic rides round the loop,** all at 60 fps, with no frame over 18.8 ms.
- **The same 49 places,** drawn uncapped with each look, more than once.
- **By eye,** from the street and from above.

## What changed
There was now a full loop to ride, with five places to start from. It looked much more like outdoors, although the buildings were still plain boxes. They now stood out, and [the outline](OUTLINE.md) shows that they come next.

**The photos aren't of New Haven.** They make the ground look real, but they don't show what it is really made of. The game's credits say so. The choices are 43 to 61 in the [decision list](../decisions.md).

As of 27 December 2026, I haven't given this loop its final approval.

## Exercise: what is a change worth?

You need the project and its tools installed. **Stay still after pressing Ride,** so this shouldn't make anyone feel sick.

1. Start the game with `npm run dev`, and leave that window open.
2. Open these addresses one after another. Press **Ride** each time, but don't move.

   | Address | What you get |
   |---|---|
   | `http://localhost:5173/?look=plain` | The old look |
   | `http://localhost:5173/?look=sky` | Only the photo sky added |
   | `http://localhost:5173/?look=surfaces` | Only the photo ground added |

3. Which of the two changes improves the picture more, in your opinion?
4. Now look at the cost: on my laptop, the ground added about 0.4 ms to each frame, and the sky nothing we could measure.
5. If you could keep only one, which would it be?

<details>
<summary>Is there a right answer?</summary>

No. We kept both, because my laptop could afford it. On a slow phone, the sky alone might be the better bargain.

What matters is the way of deciding: **a switch to compare, a number for the cost, and a limit you chose before you fell in love with it.**

If you open the game with no `?look=` at all, you'll also see brick walls and windows. Those came later.

</details>

## To take away
- **Ask for the plan before the work,** and make it end in questions.
- **Protect what you have already approved.** Compare it, and don't assume.
- **Follow credits to their source.** Someone else's page can lead you to free material without copying anything of theirs.
- **Choose the limit before you see the result.**
- **If a test shows no difference, test the test.**
