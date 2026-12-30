# 3. The chair in a test yard

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** we built the wheelchair in an empty, made-up yard before we built any of the city. The yard has one of every kind of barrier. Two things had to be true before we moved on: it was fun, and a kerb always stopped it.

## Words you need

| Word | Meaning |
|---|---|
| M1 | "Milestone 1", the second piece of work |
| Nitro | The rocket. It takes the chair from 15 to 30 mph for about 3 seconds. Later raised to 45 mph |
| Barrier | Anything that stops the chair, such as a kerb or a step |
| Physics engine | Ready-made software that works out how things fall, bounce and collide |
| Tuning | Changing numbers until something feels right |
| Test | A small program that checks one promise about the game |

## The goal
The [brief](../../PASS_0_BRIEF.md) said:

> **Done when:** it is fun with plain boxes, kerbs always stop it, even at nitro speed, and one-handed play works.

**Why a made-up yard?** I had not chosen any real barriers yet, and the brief says "**Never invent a barrier at a real place.**" In a place that is clearly not real, we could try every kind and claim nothing about New Haven.

## The prompts
**Not recorded.** This milestone was made in the same earlier session as [chapter 2](02-check-the-map-first.md), and its transcript is not with the project. The handoff notes, which are not in this copy, kept what I said after riding it:

> "It handles pretty good! The fps looks good."

"Fps" is frames per second, or how smooth the picture is.

## What happened

![Two pictures. Left: a plain grey yard from above, with box buildings, a road, a sidewalk and a sloping path. Right: the wheelchair with its rocket firing, stopped dead at a kerb and showing 0 mph.](images/test-yard.jpg)

*Left: the yard. Right: nitro is on, and a 15 cm kerb still holds the chair at 0 mph.*

**The yard has eight numbered places to try:**

| | Place | What it asks |
|---|---|---|
| 1 | High kerb | Does it stop you? |
| 2 | Proper ramp | Does it let you up and down? |
| 3 | Corner with no ramp | Is there another way round? |
| 4 | Two shop doors, one with a step | Does one step shut you out? |
| 5 | Broken pavement | Can you pick a way through? |
| 6 | Poles with narrow gaps | Do you fit? |
| 7 | Slope | Can you get up, over and down? |
| 8 | Long straight | Is there room for a full nitro? |

**The most important choice was how a kerb works.** We didn't use a physics engine, because the brief ruled it out. The rule is much simpler: if a movement would take any part of the chair over an edge higher than 4 cm, that movement is undone. Speed isn't in the rule, so no speed can beat it.

**Some smaller choices:**
- **Every driving number is in one file,** with a note beside it. I can change how it feels without reading the rest.
- **There are two sets of keys,** one for each hand, and both always work. Holding nitro also drives forward, so nothing needs two keys at once.
- **Sliding never makes you faster.** It is for style, and it refills nitro sooner.
- **The rocket hides until you use it.** That is the joke.

## What went wrong
**Very little was written down, and that is a lesson too.** A first try at handling is rarely right, but without the transcript we can't say what was thrown away. These are the problems the records do show:

1. **Claude could not run anything on my computer.** Its workspace needed up to 17 GB of free disk space. I could still play, because Claude packed the whole yard into one file that opens with a double-click and needs nothing installed.
2. **Claude can't hear.** It measured the sound but never listened to it. It also never held a real gamepad.
3. **Traffic cones are solid.** Hit one at full speed and you stop dead. It was listed as a known problem and left alone.
4. **The camera seemed fine here.** It copied every turn at up to 170 degrees a second. Among plain boxes that didn't bother me. In a detailed city it made me feel sick, and [chapter 13](13-motion-sickness-and-the-camera.md) is about fixing it. **A test yard can't show you everything.**

## How we checked it
- **55 automatic tests,** which run in seconds.
- **Kerbs of four heights,** from 4.1 cm to 30 cm, hit at 15 angles, from both sides, with and without nitro.
- **Ten minutes of random driving,** to look for any way through a kerb or out of the yard, and any place to get stuck.
- **The same ride at 30, 60 and 120 frames a second,** so a slow computer doesn't change the handling.
- **On my laptop:** 60 frames a second, with the slowest at 17.7 ms. The brief allows 50.
- **By riding it.** No test can say "fun".

## What changed
We had a chair that was good to drive, and a set of promises it had to keep. When the real street arrived in M2, the chair's code went across unchanged.

In the code: the numbers are in [tuning.ts](../../src/config/tuning.ts), the yard in [testYard.ts](../../src/world/testYard.ts) and the tests in [driving.test.ts](../../tests/driving.test.ts).

**To ride the yard,** double-click `play/nitro-m1.html`. If games ever make you feel sick, be careful. This file still has the old, fast camera.

## Exercise: break the most important rule

You need the project and its tools installed. You don't have to ride anything.

1. Open `src/config/tuning.ts` and find `maxClimb: 0.04`. This is the highest edge the chair can cross, in metres.
2. Change it to **0.10**, which is 10 cm. The kerbs are 15 cm, so guess: will anything break?
3. Run:

   ```bash
   npx vitest run tests/driving.test.ts
   ```

4. Now try **0.02**, and run it again.
5. Put it back to **0.04**.

<details>
<summary>What you should see</summary>

- **With 0.10, six of the 30 tests fail.** But the test for the yard's high kerb is not one of them, because 15 cm is still too high. If we had only checked that kerb, we would have missed the mistake. The tests that try other heights caught it.
- **With 0.02, five fail.** The chair can no longer cross small edges that it should manage.

**Your turn:** think of the one rule your own game must never break. Write three ways to try to break it.

</details>

## To take away
- **Make it fun with boxes first.** Scenery won't rescue a dull ride.
- **Put the difficult things in one place** where you can try them in a minute.
- **Test just past the limit,** not only far beyond it.
- **Keep notes on what you threw away.** We didn't, and it can't be recovered from what we have.
