# 15. College Street to Congress

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 27 December 2026.*

**In short:** I asked for one more street, about 650 metres of it. The download was about 15 MB, not the 125 MB in our plan for the whole area, because we fetched only what that street needed. Most of the work was making old tools accept a new place without disturbing the old one. Then we gave four well-known buildings a second pass, and found that a map can put a wall 4 to 5 metres from where it stands.

## Words you need

| Word | Meaning |
|---|---|
| Clipped download | Asking a map service for one small area, not the whole file |
| Outline | The shape of a building on the ground, as a map draws it |
| Second pass | Coming back to improve something that already works |
| Stub | A short piece of a side street, so that the corner looks right |

## The goal
Ride from Chapel Street to Congress Avenue and back, on either sidewalk, with the same details as the finished streets.

## The prompts

**Typed:**

```text
Can we now do College street all the way to Congress and apply similar details as what we have done for the streets already built. On second pass we will put more details on any iconic buildings.
```

**The last sentence splits the job in two:** the whole street first, and the well-known buildings later. It says what *not* to do yet.

| The button | What it promised |
|---|---|
| **Build to Congress** | "Download about 15 MB, build all 650 m in full detail, measure, then stop" |
| **Plan iconic buildings** | "I look for free drawings and photos of the main four; no building yet" |
| **Build all four** | "Download 10 photos (about 13 MB), build, measure speed, then stop" |

## What happened

**1. Look before downloading.** The map data we had stopped short of Congress Avenue. Our plan had put the next download at 125 MB, for a much larger area. For this one street, Claude asked the services how big each clipped piece would be. The answer was about 15 MB.

**2. The street.** Road, kerbs, sidewalks, signs, meters, lights, trees and road markings, with the same rules as before. The lines were traced from 2023 photos. All 36 new ramp spots are guesses, and they're on the list to check.

![The chair on a sidewalk beside shops, with parked cars and parking meters along a street with green bike lanes.](images/college-street.jpg)

*College Street, looking down from Chapel.*

**3. Cars.** A longer street with the same number of cars is an emptier street. So there are 36 moving cars instead of 24, to keep the loop as busy as it was.

**4. The second pass.** The Shubert Theatre, the Palace Theater, and 100 and 101 College Street, from ten photos.

![The same tower twice. Left: a plain glass block. Right: dark glass, a tan block above an open corner, steps and a round column.](images/101-college.jpg)

*101 College Street, before and after. The general style had given it 16 floors. The builder's own page lists twelve.*

## When two sources disagree
This happened again and again on this street, so here is how we chose:

| Question | One source said | Another said | What we did |
|---|---|---|---|
| Where is 101 College's wall? | The state's outline | The 2023 heights: 4 to 5 m closer to the street | Followed the heights, and checked that the sidewalk was still clear |
| Does the Palace have a curved top? | A 1926 photo: yes | The 2023 heights: no | Left it out |
| Are there footbridges at 101 College? | The builder's page: two | The 2023 heights: none | Left them out, and asked me |
| What happens over the boulevard, west of College? | The map: a building crosses the road | Nothing says how high | Drew it, and marked the 5.2 m of space under it as guessed |

**The heights won because they were measured, and recent.** They aren't always right. A bridge finished after the measuring wouldn't show, and that's why the footbridges are still a question.

## What went wrong

**1. Ten tests failed at once.** That was the first full run after the street went in. They were a mixture, and it was important to sort them:
- **Real faults.** The building over the boulevard had been cut in two by the new road, and the builder had kept only one of the pieces.
- **Tests that only knew the old streets.** One said that yellow lines belong on Chapel and the old part of College. Those tests were brought up to date.

The tempting mistake is to treat a real fault as an out-of-date test.

**2. A hole in the road.** The car lanes kept failing a check that they stay on the road. The state's map has a gap in the boulevard's surface, exactly where the building crosses above it. **The check was right, and the map was incomplete.**

**3. The boulevard had no name** on the small corner map. No test noticed. Claude saw it in a picture.

**4. An earlier request had stopped short.** Some meters at the far ends of the old side streets had never been fetched. The new request brought them in.

**5. The Shubert's glass was out of reach.** A new test tried to ride up to it, and failed. Claude corrected the steps and a sill before I ever saw it.

## How we checked it
- **The old streets first.** After the extension, the ground there had moved by no more than 1 mm. If you extend something that works, this is the most important check.
- **Both sidewalks,** ridden by a program all the way there and back, and kerbs tried at normal speed and with nitro.
- **Speed,** on my laptop: 4.2 ms a frame on the loop before, 4.3 ms after, and 3.9 ms on the new street. The four buildings added too little to measure.

## What changed
The ride now reaches Congress Avenue. The choices are 166 to 179 in the [decision list](../decisions.md).

As of 27 December 2026, I haven't given this street or the four buildings their final approval. The streets round the boulevard have been rebuilt in recent years, so that part is the most likely to be out of date.

## Exercise: which source would you believe?

You need a pencil. You don't need the project. For each case, choose *use it*, *leave it out* or *ask someone*, and write one line about why.

1. A map says a house has two floors. A photo from last year shows three.
2. A photo from 1950 shows a clock on a tower. The laser heights of 2023 show nothing there, but a clock is flat against the wall.
3. A company's website says that a new bridge "will connect" two buildings. No map shows it.
4. The map shows a kerb, and doesn't say if there's a ramp.

<details>
<summary>What we'd do</summary>

1. **Use the photo.** It's newer, and you can count the floors in it. Write down its date.
2. **Ask someone, or find a newer photo.** The laser looks down from above, so a flat clock wouldn't show. **A source that couldn't have seen something doesn't prove that it isn't there.**
3. **Leave it out, and write the question down.** "Will" is a plan, not a bridge.
4. **It depends on your game.** We assume a ramp and mark it `guessed`. If we drew a kerb with no ramp, we'd be inventing a barrier.

Your answers may differ. What matters is that you can say why, and that somebody reading your notes can find the guess.

</details>

## To take away
- **Say what can wait.** "On second pass" is a good phrase.
- **Ask for the exact size.** An estimate for a bigger job isn't the size of a smaller one.
- **When you extend something, prove that the old part didn't move.**
- **Before you change a failing test, ask if it's right.**
- **When sources disagree, write down who won, and why.**
