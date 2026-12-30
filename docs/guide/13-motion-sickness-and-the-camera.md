# 13. Motion sickness and the camera

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 26 December 2026.*

**In short:** turning the view made me feel sick. We measured first and found that the picture was smooth, but the camera spun far too fast. A slower camera fixed the view from behind. The view from the seat needed a second fix, because there the chair itself had to turn more slowly.

## Words you need

| Word | Meaning |
|---|---|
| Camera | The point the game is seen from. It is a set of numbers, not a thing |
| Third-person view | You see the chair from behind |
| Seated view | You see what the rider sees, also called first-person |
| Pivot | Turning on the spot, without moving forward |
| Frame | One picture. At 60 frames a second (60 fps), each lasts 16.7 thousandths of a second (ms) |
| Degrees a second | How fast something turns. 360 is once all the way round |
| Test | A small program that checks one promise about the game, such as "the view never turns faster than 60" |

## The goal
Riding should not make anyone feel sick. I set three limits: measure before changing anything, stop after each part, and leave nitro's speed alone.

## The prompts

These are my exact words, apart from the marked removal. The project's records don't say where I drafted the two long prompts, or where their numbers (15, 60 and 45 degrees) came from: **not recorded**.

**Prompt 1. Pasted.**

```text
The game is giving me motion sickness, and I want to fix it.

WHAT I'VE NOTICED
- It happens when the third-person camera rotates. Going straight feels
  fine, even with nitro and full detail.
- It began as we added map detail. Plain boxes were fine.
- [removed: a detail about another person]
So treat camera rotation as the main suspect, with visual detail making
it worse. Stutter that happens only while turning is also possible.

HOW TO WORK
Do the parts in order. STOP after each one, explain the results in plain
language, and wait for my go-ahead. Put all numbers in tuning.ts. Leave
nitro's speed alone.

PART 1: QUICK CHECK (no fixes yet)
1. Explain how the camera follows the chair now.
2. Using a repeatable automatic ride, compare frame times while going
   straight, turning, and pivoting on the spot. Report average, 95th
   percentile and worst. Say which machine and renderer you used.
3. Check for camera jitter while turning.
4. Give me exact steps to run the same ride on my own Mac.

PART 2: COMFORT CAMERA (the main fix)
Most important:
1. Let the chair turn about 15 degrees before the camera follows.
2. Limit camera turn speed (start around 60 degrees/second), easing in
   and out with no overshoot or bounce.
3. When pivoting on the spot, hold the camera still, then bring it
   around gently once the chair drives off.
4. During a drift, follow the direction of travel, not the chair's nose.
5. Make the camera behave the same at 30, 60 and 120 fps, and test it.
Then:
6. Keep the horizon level: no camera roll, and smooth out bumps.
7. Add a "Comfort camera" setting, ON by default, that uses all of the
   above and turns off shake and the nitro view change.
8. Add sliders for camera turn speed, distance, height and field of view.
9. Add a "fixed direction" camera that never rotates by itself.
10. Keep the old camera as an option, with a key to switch between them,
    so I can compare.

PART 3: DETAIL AND SMOOTHNESS (only if I say turning still feels bad)
1. Add an on/off switch for each detail layer and a 30 fps cap, for
   testing.
2. Repeat the automatic ride with plain boxes, then add one detail layer
   at a time. Report frame times for each.
3. Check for shimmering, flickering surfaces, and objects popping in.
4. Propose fixes and wait for my approval before building them. Consider
   steadier frames while map tiles load, anti-aliasing, mipmaps on any
   textures, softer contrast on fine patterns, simpler distant detail
   that changes gradually, and a "Reduced detail" setting for players.
5. After the approved fixes, repeat the ride and show me before and after.
```

**Prompt 2. Button.** Claude wrote these words, and I chose them.

```text
Start Part 2
```

**Prompt 3. Pasted,** after trying the new camera.

```text
The third-person comfort camera is much better, so keep it as the
default view and don't change it. The seated first-person view still
makes me sick when it turns.

A clue: I'm fine in first-person car games. Cars turn slowly, can't spin
on the spot, and often have a steady dashboard in view. So make the
seated view feel car-like.

Build these for the seated view only, with all numbers in tuning.ts:

1. Smooth, slower turning. The chair and view turn together, at most 45
   degrees/second, easing in and out with no overshoot.
2. Apply the same 45 degrees/second limit when pivoting on the spot.
3. Show the armrests, joystick and footplate at the bottom of the
   screen. They stay steady in the view while the city moves.
4. Keep the horizon level, smooth out kerbs and bumps, and have no
   shake or nitro view change.
5. Add a "Seated turn speed" slider in the Comfort settings.
6. Make it behave the same at 30, 60 and 120 fps, and test it.

Third-person handling must stay exactly as it is, including the fast
pivot. When switching views in the middle of a turn, change the turn
speed smoothly.

Don't build these yet. Just note them in the comfort notes as later
options: turning in steps with a quick fade, and darkening the screen
edges while turning.

Run the turning test in the seated view before and after, and check that
kerbs still stop the chair and one-handed play still works. Update the
comfort notes, commit the work, then STOP so I can try it. Explain the
results in plain language.
```

**Prompt 4. Typed,** later the same day.

```text
I think it's fine for now. We can always revisit this in the future
```

### Why these prompts worked
- **They say what happens and what does not.** "Going straight feels fine, even with nitro" ruled out speed at once.
- **They name a suspect but ask for a check.** Prompt 1 also gives a second possible cause, stutter, and asks for numbers to tell them apart.
- **They compare with something that works.** Car games feel fine, and the prompt says why. That became the design.
- **They protect what is already good.** "Don't change it" turned into a test.

## What happened

### Part 1: measure, change nothing
Claude built a robot ride that always goes the same way: straight, turning, then pivoting. It recorded every frame and every camera movement.

| | Straight | Turning | Pivoting |
|---|---|---|---|
| Average frame (ms) | 16.7 | 16.7 | 16.7 |
| Worst frame (ms) | 17.8 | 17.8 | 17.8 |
| Fastest camera turn (degrees a second) | 0 | 118 | 170 |
| Biggest hop up or down in one frame (cm) | 0.7 | 12 | 21 |

The frames were steady, so stutter was not the cause. The camera was. It copied every turn almost at once, and it jumped near walls and kerbs.

### Part 2: a calmer camera
The new camera waits until the chair is heading 15 degrees away from the view. Then it eases round at 60 degrees a second at most. When the chair pivots, it does not move at all.

![Line chart of one corner. The old camera starts turning at once and peaks at 88 degrees a second. The comfort camera waits, never passes 60, and settles about a second later.](images/13-one-corner.svg)

*Worked out by running the game's own camera code without a screen, for this chapter.*

Claude also added three things nobody had asked for, and said so: a key that puts the camera behind the chair, a corner map that turns with the view, and smoothing for the browser's slightly uneven clock.

### The seated view
I told Claude the new camera was "much better", but the seated view still made me sick. A seated camera cannot wait behind the chair, because it is *in* the chair. So the chair now turns more slowly when you are seated, at 45 degrees a second at most. The armrests, joystick and footplate stay still in the picture, like a car's dashboard.

## What went wrong

1. **The command meant for me failed.** Claude tried it before handing it over, and it stopped with an error. Claude's own measuring program was still using the same address on the computer.
2. **The first camera swung the wrong way.** When the chair rode in a circle, the camera turned back instead of carrying on round. A test caught it.
3. **Then the test was wrong.** It still failed after the fix. A step-by-step printout showed the camera was right, but needed about 2 seconds to reach full speed. The test had allowed 1.5.
4. **The camera went inside buildings.** In five minutes of random riding, the gentle version was behind a wall in 363 of 18,000 frames, once for 2.5 seconds. The rule became: jump if you must, but never show the inside of a wall.
5. **One improvement did not help.** Claude expected that looking further ahead for walls would remove most of the last jumps. There were 3 before and 3 after.
6. **A measuring ride was cut short** when a second one was started too early. It had to be done again.
7. **The robot driver got stuck** on its way round the Green, because the seated chair turned too slowly for its old habits. The driver was changed to slow down for bends. The chair was not.
8. **You could not see the footplate.** It took three tries: the speed display covered it, then the seat cushion did.
9. **One check never ran.** While writing this chapter, Claude found that part of a test sat behind a comment mark, so the computer skipped it. It was meant to check for hops at kerbs. It passes now that it runs, but for a day Claude claimed more than it had checked.

![Two pictures of the seated view. In the first the speed display covers the rider's knees. In the second it is at the top, and the footplate shows between the feet.](images/13-seated-first-try-and-final.jpg)

*Left: the first try. Right: the version I accepted.*

## How we checked it

**The same ride, before and after.** One ride each, on an Apple M1 laptop, at 2560 x 1440 in Chrome 156.

| Fastest view turn (degrees a second) | Before | After |
|---|---|---|
| From behind, turning | 119 | 60 |
| From behind, pivoting | 171 | 0 |
| Seated, turning | 151 | 45 |
| Seated, pivoting | 170 | 45 |

The first row says 119 where Part 1 says 118, because it was measured again on a second ride.

**Tests** check that:
- the view moves the same at 30, 60 and 120 fps
- it never turns past its goal and swings back
- kerbs still stop the chair

Claude also compared the third-person handling with the approved version over about 180,000 steps of random riding. It was exactly the same.

**What the numbers cannot say.** They show that the view turns more slowly, not that it feels better. Only I could tell us that, and one person is not everyone.

## What changed

| | Before | After |
|---|---|---|
| Camera from behind | Copies every turn | Waits, then eases round. On by default |
| Seated turning | Up to 170 degrees a second | Up to 45 |
| Settings | Shake and wide view could be turned off | Also a comfort switch, a fixed camera and five sliders |

The old camera is still there, on the **V** key, for comparing.

**The price:** seated corners are about twice as wide, and turning right round on the spot takes about 8 seconds.

**Where it ended:** I approved the third-person camera and accepted the seated view "for now". Part 3, about visual detail, was never started, because it depended on turning still feeling bad. So my idea that detail makes it worse **was never tested**.

In the code: the numbers are in [tuning.ts](../../src/config/tuning.ts), the movement in [comfortRig.ts](../../src/sim/comfortRig.ts) and the tests in [comfort.test.ts](../../tests/comfort.test.ts). The full measurements are in [comfort.md](../comfort.md).

## Exercise: what do the tests really protect?

You need the project and its tools installed. You do not have to ride anything, so this cannot make you feel sick.

1. Open `src/config/tuning.ts` and find `slack: 15 * deg`. This is how far the chair turns before the view follows.
2. Change 15 to **5**. Guess which promises will break. Then run:

   ```bash
   npx vitest run tests/comfort.test.ts
   ```

3. Now change it to **30** and run it again.
4. Put it back to **15**.

<details>
<summary>What you should see</summary>

- **With 5, three tests fail.** The view no longer waits for 15 degrees, it changes direction too often, and it jumps more near walls.
- **With 30, nothing fails.** The tests check that the view waits long enough, but not that it starts soon enough. Nobody noticed until this exercise was tried.

**Your turn:** describe the missing test in one sentence. For example: "After the chair turns about 23 degrees and rides on for 4 seconds, the view must have come round behind it." Then ask an AI to write it, and make sure it fails with 30 and passes with 15. Claude tried this one, and it does. Its first idea let the chair turn 35 degrees, so it passed both times and proved nothing.

</details>

## To take away
- **Measure before you fix.** Here it ruled out stutter in one step.
- **A failed test means that one of two things is wrong:** the program or the test. Find out which before you change either.
- **Keep the old version one key away,** so you can compare.
- **Ask a person.** No test can feel sick.
