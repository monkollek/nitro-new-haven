# 5. One real street

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** we turned the checked maps into one street I could ride: Chapel Street, from College to Church. The buildings were plain boxes. Almost everything that went wrong was invisible in the map data and obvious on the street, or the other way round. We needed both tests and eyes.

## Words you need

| Word | Meaning |
|---|---|
| M2 | "Milestone 2", the first piece with a real place in it |
| Triangle | The only shape a graphics chip draws. Everything else is cut into triangles |
| Mesh | A surface made of many triangles |
| Tile | A square piece of the map, 100 m on each side |
| Outline | The shape of something seen from straight above, as a list of corners |
| Overhang | The upper floors of a building sticking out over the sidewalk |

## The goal
The [brief](../../PASS_0_BRIEF.md) said:

> **Done when:** I can ride both sidewalks from College to Church, recognize where I am from shape alone, and see no floating buildings, holes or roads through buildings.

"From shape alone" is why there were no windows, signs or cars. If a street only works with decoration, its shape is wrong.

## The prompts
Both were buttons. Claude wrote the words, and I chose them.

| When | The button | What it promised |
|---|---|---|
| Start | **Start M2** | "Install git (46.5 MB), save the notes, then set up the map tools and build" |
| End | **Approve, start M3** | "I record M2 as reviewed and begin M3, fast and clean" |

The real instructions were the brief and the eight answers in [chapter 4](04-changing-computers-and-eight-questions.md).

## What happened

![The game as plain shapes: the wheelchair on a striped crossing, with a road, a sidewalk, simple trees and box buildings.](../images/m2/temple-crossing.jpg)

*Chapel at Temple Street, as I first rode it.*

1. **The ground.** The laser heights became one smooth surface. Everything that isn't road was lifted 15 cm, which made the kerbs. At each guessed ramp, the lift fades away to nothing.
2. **The buildings.** Each outline was pulled up to its measured height. There were 492 pieces in view, and 479 of them took their height from the laser.
3. **The packing.** It was all cut into 48 tiles.
4. **The riding.** The chair came across from the [test yard](03-the-chair-in-a-test-yard.md) unchanged. It asks "what is under me?", and now a real street answered.

**One choice made the rest easier.** What you see and what the chair feels are separate files. A fault in the picture can't move a kerb.

## What went wrong

| What we saw | The real cause | What found it |
|---|---|---|
| The builder refused to finish | Rounding the corners had made one outline cross over itself | A check that triangles cover the same area as their outline |
| A strip of paving lay across the road | Triangles too thin to keep left stray corners behind, which mixed up the others | Looking |
| One ramp wouldn't let the chair through | The kerb line wiggled out in front of it | A test that rides every ramp |
| The chair jumped 15 cm at one spot | See below | A test that rides at random |
| Four buildings floated | Their feet were set by the height at their corners, and the ground dipped in between | A test, on its second try |
| Pale specks in the view from above | The plain backdrop poked up through dips in the street | Looking |
| A dark line on a church | Its roof was open underneath | Looking |

**The 15 cm jump took two tries.** Claude saw a needle-thin triangle, decided that was the cause and removed it. **The jump was exactly the same afterwards.** The real fault was in the code that looks up the height. It let pieces overlap slightly, and that stretched the sharp tip of one piece a long way across the floor. The first idea was sensible and wrong. Running the same test again is what showed it.

**The floating check lied first.** The first version said "0 problems". It had read the wrong field, so it had checked nothing at all. Claude noticed, wrote it again, and it found four buildings.

**The double-click starter failed twice.** Opening the game while it was already running went wrong, and the first repair didn't work.

## How we checked it
- **80 automatic tests.** The chair rode both sidewalks in both directions, and up and down all 24 ramps. It also rode at random for fifteen minutes.
- **By eye,** from the street and from high above. Three of the faults in the table were found only that way.
- **On my laptop:** 60 frames a second. One frame took 50 thousandths of a second, just as the first ride began.
- **By me.** I rode it and approved it. What I noticed on that ride is **not recorded**.

## What changed

![The seated view, riding along a sidewalk under the upper floors of a plain building.](../images/m2/overhang-seated.jpg)

*Under the overhang on the south side. The height above your head, 4.5 m, is a guess.*

I had one street with real shapes, slopes and heights. Every ramp, every kerb height and the space under the overhang were still guesses, and were marked that way.

In the code: [street.py](../../pipeline/street.py) shapes the street, and [build-tiles.mjs](../../scripts/build-tiles.mjs) packs it. The choices are 26 to 34 in the [decision list](../decisions.md).

## Exercise: catch a bad shape

Graphics chips only draw triangles, so every outline must be cut up. If an outline crosses over itself, the cutting still "works", and gives you the wrong shape with no error message. You need the project and its tools installed.

1. In the project folder, make a file called `try-shapes.mjs` with this in it:

   ```js
   import earcut from 'earcut';

   const shapes = {
     square: [[0, 0], [4, 0], [4, 4], [0, 4]],
     crossed: [[0, 0], [4, 0], [4, 4], [3, -1], [0, 4]],
   };

   // Area of any outline, from its corners
   const area = (p) => Math.abs(p.reduce((sum, [x, y], i) => {
     const [x2, y2] = p[(i + 1) % p.length];
     return sum + x * y2 - x2 * y;
   }, 0)) / 2;

   for (const [name, points] of Object.entries(shapes)) {
     const corners = earcut(points.flat());
     let covered = 0;
     for (let i = 0; i < corners.length; i += 3) covered += area(corners.slice(i, i + 3).map((k) => points[k]));
     console.log(name, '- outline:', area(points), ' triangles:', covered);
   }
   ```

2. Draw the `crossed` shape on squared paper. Where does it cross itself?
3. Guess what the two numbers will be for each shape. Then run it:

   ```bash
   node try-shapes.mjs
   ```

4. Delete the file when you have finished.

<details>
<summary>What you should see</summary>

- **square:** outline 16, triangles 16. They agree.
- **crossed:** outline 6, triangles 14. They don't, so something is wrong with the shape.

Nothing crashed, and nothing complained. **Only comparing the two numbers gives it away.** Our builder does this for every shape and stops if they differ.

**Your turn:** move one corner of `crossed` so that the two numbers agree.

</details>

## To take away
- **Test and look.** Each one found faults that the other missed.
- **After a fix, run the same test again.** A likely cause is still a guess.
- **Be suspicious of zero problems.** Check that the check can fail.
- **Keep what you see apart from what you feel.**
