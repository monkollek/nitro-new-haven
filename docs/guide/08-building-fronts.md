# 8. Building fronts

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** the buildings were plain boxes. No map we had said where a single window was, so Claude guessed them from each building's age, use and height, and labelled every one a guess. Then I asked about nicer surfaces. That question led to a public record from 1984 that lists what many of the walls are really made of.

## Words you need

| Word | Meaning |
|---|---|
| Front | The side of a building that faces the street |
| Bay | One column of windows. Counting bays tells you how wide a front is |
| Assessor records | A public list of buildings kept for taxes, with things like age and use |
| National Register | The official US list of historic places. Its forms describe buildings one by one |
| `guessed` | Our mark for anything we made up sensibly, because no source said |

## The goal
From the [plan](../building-fronts-plan.md):

> **The goal.** Buildings that read as buildings at riding speed: rows of windows, a clear ground floor, and old ones that look different from new ones. They are general styles, not copies of the real fronts.

## The prompts

**First, windows.** These were buttons. Claude wrote the words, and I chose them.

| The button | What it promised |
|---|---|
| **Plan building fronts** | "I write a short plan for windows and doors on these blocks; I build nothing yet" |
| **Approve, try one block** | "I take my recommendations, get the ages, build south Chapel, then stop" |
| **Do the whole loop** | "I add windows to the rest of the loop and the skyline, then measure speed again" |

**Then walls. Typed.**

```text
Can we use some of the surfaces mentioned here
https://bikenyc.netlify.app/credits/

or else where to give the buildings a nicer look
```

| The button | What it promised |
|---|---|
| **South Chapel first** | "Download both, build Chapel from College to Temple, measure speed, then stop" |
| **Do the whole loop** | "I look for records on the other three streets, and mark walls without one as guessed" |

**Notice the shape.** Plan, one block, then the rest, and then the same again for the walls. If the first block had looked bad, we would have lost one block of work and not a whole loop.

## What happened

### Part 1: windows, guessed honestly
The state's records gave the age or use of nearly every plot. Claude asked for those and the outlines only. The same records hold owners' names and sale prices, so it never downloaded them.

From age, use and height came seven general styles, such as old shop, tower and college hall. The graphics chip draws the windows from a few numbers on each wall, so there were no pictures to download.

![The same corner twice. Left: beige boxes. Right: the same boxes with rows of windows and shop fronts.](images/walls-and-windows.jpg)

*Chapel Street before and after windows. The shapes are measured. The windows are guessed.*

### Part 2: walls, from a record
The plan had said that no source gave wall materials. **That was wrong.** While looking into my question about surfaces, Claude found the [National Register form for Chapel Street](https://npgallery.nps.gov/NRHP/GetAsset/NRHP/84001123_text), from 1984. It goes building by building: brick here, polished granite there, twelve floors on the corner.

![The same tower twice. Left: pale walls. Right: red brick.](images/plain-and-brick.jpg)

*The Taft, with its recorded material. The record says brick. It doesn't say which red.*

Two free photos were enough, one of brick and one of cut stone. Each building adds its own colour.

**For the whole loop, we kept count of what we knew.** These are the 98 building pieces that face it:

| Where the wall came from | Pieces |
|---|---|
| An official record | 28 |
| A local history, university or encyclopedia page, which is weaker | 37 |
| Guessed from age and use | 31 |
| Left plain, because no source was found | 2 |

## What went wrong
1. **The doors were on the wrong side.** The plan was to draw ten doors where the map had entrances, "all on College Street". When Claude checked each one, all ten faced the courtyard behind. Drawing them on the street would have been false, so there were none.
2. **"No source" really meant "not found yet".** The plan stated it as a fact.
3. **The Taft had too many floors.** Dividing its height by a normal floor gave 14. The record says 12.
4. **The first windows were flat black,** and one tower had a huge blank side.
5. **The first brick looked wrong.** It was too red, the mortar had turned pink, and even the window frames were made of brick.
6. **Shop glass reflected clouds it couldn't see,** because it sat under an overhang.
7. **The reading tools froze.** The old forms are scans, and two ways of turning them into text got stuck. Turning the pages into pictures and reading those worked.
8. **An old result nearly passed as a new one.** After the last change, the speed numbers matched the previous ride down to the last triangle. Claude found that suspicious. The new ride had never been saved: the game stops a test if its window gets hidden.

## How we checked it
- **From the street and from above,** on every side of the loop.
- **For shimmer.** Fine patterns can flicker as you move, so Claude compared one frame with the next. Brick flickered a little more than plain walls, so it was softened in the distance.
- **Speed,** with a limit set beforehand of 0.7 ms a frame for the windows, and the same again for the walls:

| Added to each frame | Whole loop |
|---|---|
| Windows | 0.27 ms |
| Brick and stone, first block | 0.08 ms |
| Brick and stone, the rest | 0.13 ms |

The automatic rides stayed at 60 fps on my laptop.

## What changed
The street looked like a street. Every guess and every source is in the [style list](../building-styles.md), which I can correct in plain words. The choices are 62 to 82 in the [decision list](../decisions.md).

As of 27 December 2026, I haven't given the fronts their final approval. What I thought of the first block when I pressed "Do the whole loop" is **not recorded**.

## Exercise: test a guess against a record

You need a pencil. You don't need the project.

Claude's rule for shops and flats was: **height ÷ 3.7 m, rounded, is the number of floors.** Here are the nine buildings on one block, with the floors that the 1984 record gives.

| Address on Chapel Street | Height | Your answer | Record |
|---|---|---|---|
| 994–1000 (the Taft) | 51 m | | 12 |
| 986 | 4 m | | 1 |
| 976–982 | 11 m | | 3 |
| 970 | 5 m | | 1 |
| 962–964 | 15 m | | 3 |
| 954–960 | 16 m | | 4 |
| 950 | 10 m | | 2 |
| 934–942 | 10 m | | 2 |
| 926–930 | 8 m | | 2 |

1. Fill in the empty column.
2. How many does the rule get right?
3. When it's wrong, is it wrong in a particular direction? Why might that be?

<details>
<summary>What you should find</summary>

The rule gives 14, 1, 3, 1, **4**, 4, **3**, **3** and 2. It is right for five and wrong for four.

**Every mistake is too many floors.** A height includes the roof edge, and shops often have a tall ground floor, so there is less room for floors than you'd think. Those are likely reasons, and we haven't checked them.

So is it a bad rule? For distant buildings with no record, it's good enough, as long as it's marked `guessed`. For a building you ride past, look for the record.

**Your turn:** try it on a building near you whose floors you can count.

</details>

## To take away
- **Guess in the open.** Give each guess a rule, a label and a place to correct it.
- **Write "not found yet", not "doesn't exist".**
- **Ask only for the data you need,** and leave people's names where they are.
- **Try one block first.**
- **Be suspicious when nothing changes.** Two identical results may be one result.
