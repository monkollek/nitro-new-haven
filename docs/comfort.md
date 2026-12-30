# Motion comfort

The owner reported motion sickness on 26 December 2026: only when the third-person camera rotates, worse since detail was added, and felt by someone watching too. The work has three parts, with a stop after each: 1 a quick check, 2 a comfort camera, 3 detail and smoothness (only if turning still feels bad).

## Part 1: quick check, 26 December 2026. No fixes made.

**The turning test** is the game opened with `?ride=turns`. The chair goes straight, turns while moving, and pivots on the spot, on Chapel Street and on the Green, twice each. It takes about two and a half minutes and always goes the same way.

Apple M1, WebGL 2, Chrome 156 in the Claude app's Browser pane, 2560 x 1440, finished build, all detail, moving cars on:

| | Straight | Straight, nitro | Turning | Pivoting |
|---|---|---|---|---|
| Average frame (ms) | 16.7 | 16.7 | 16.7 | 16.7 |
| 95% of frames within (ms) | 17.6 | 17.6 | 17.5 | 17.4 |
| Worst frame (ms) | 17.8 | 17.7 | 17.8 | 17.8 |
| Frames over 25 ms | 0 of 2,159 | 0 of 480 | 0 of 3,539 | 0 of 2,512 |
| Average frame with no 60 fps limit (ms)* | 9.9 | 9.9 | 10.2 | 9.7 |
| Camera turning, average (degrees a second) | 0 | 2 | 47 | 138 |
| Camera turning, fastest | 0 | 4 | 118 | 170 |
| Biggest hop up or down in one frame (cm) | 0.7 | 1.6 | 12.2 | 21.2 |
| Biggest move in or out in one frame (cm) | 0 | 5.1 | 46.8 | 59.2 |

\* Add `&flatout` to the address. Waiting for the graphics chip after every frame slows this down, so compare its columns only with each other, not with other tests.

**What it means**
- There is no stutter while turning. Turning costs no more to draw than going straight.
- The camera copies the chair's turn, with no slack and no speed limit. It starts to move 0.07 s after you steer, and a pivot spins the whole view at up to 170 degrees a second.
- It also jumps. When a wall comes between the camera and the chair it is pulled in at once, from 4.3 m to as little as 1.7 m. When it swings over a kerb it hops up at once.
- Each frame's turn differs a little from its neighbours': up to 0.23 degrees in 95% of pivot frames. The browser's clock wobbles by about 1 ms, and the camera copies the wobble. With a perfect clock it is 0.003.
- Nitro widens the view from 60 to 72 degrees, pulls back 0.7 m, and adds a small constant shake.
- In a steady pivot the camera trails the chair by 34 degrees at 30 fps and 36 at 120: nearly the same, not quite.

Not measured: how it feels, other browsers, other computers.

## Part 2: the comfort camera, 26 December 2026. Approved by the owner the same day.

The owner called it much better, and asked to keep it as the default and not change it.

On by default. **V** (or comma) switches between it and the old camera while riding. **F** (or full stop) puts the camera behind the chair at once. Everything is in Settings, under Comfort. The numbers are in `src/config/tuning.ts` (`camera.comfort`, `camera.sliders`, `pace`), and the movement is in `src/sim/comfortRig.ts`.

| Asked for | What it does |
|---|---|
| 15 degrees of slack | The view stays still until the direction of travel is 15 degrees off, then comes all the way round |
| Turn limit, eased | 60 degrees a second at most. It speeds up and slows down over about 0.4 s, never passes its goal and never swings back |
| Pivot on the spot | Holds still below 0.6 m/s. It follows fully again from 2.5 m/s |
| Drift | Follows the direction of travel, not the nose |
| 30, 60 and 120 fps | Moves in the same fixed steps as the chair. A test gets the same view at all three |
| Level, no bumps | No roll, a tilt that never changes by itself, and kerbs smoothed out |
| Shake and nitro view | Both off with this camera |
| Sliders | Turn speed 20 to 150, distance 3 to 9 m, height 1.4 to 5 m, field of view 45 to 90 degrees |
| Fixed direction | Never turns by itself. F brings it behind the chair |

Also changed: the corner map turns with the view, so it is still in a pivot too, and the browser's uneven clock is smoothed (`src/sim/pacer.ts`). The old camera moves as it did.

**The same ride with each camera.** Apple M1, WebGL 2, Chrome 156 in the Browser pane, 2560 x 1440, finished build, one ride each:

| | Turning: old | Turning: comfort | Pivoting: old | Pivoting: comfort |
|---|---|---|---|---|
| Average frame (ms) | 16.7 | 16.7 | 16.7 | 16.7 |
| 95% of frames within (ms) | 18.2 | 18.3 | 18.2 | 18.4 |
| Worst frame (ms) | 18.7 | 18.8 | 18.7 | 18.8 |
| Camera turning, average (degrees a second) | 48 | 33 | 138 | 0 |
| Camera turning, fastest | 119 | 60 | 171 | 0 |
| Biggest hop, one frame (cm) | 11.6 | 0.7 | 21.2 | 0 |
| Biggest move in or out, one frame (cm) | 40 | 4.9 | 59.2 | 0 |

**Five minutes of random riding by the Chapel shops**, worked out without a screen (18,000 frames): jumps over 20 cm in one frame, old 72, comfort 3, fixed 11. Hops over 2 cm: old 417, comfort 0, fixed 0. Neither new camera is ever behind a wall.

**Known limits**
- Below the limit, the chair turns faster than the view. In a long circle at cruise it gets ahead, and for a while you see its side or front.
- The camera comes in gently for walls, but at a sharp corner it can still jump. The fixed camera does so more, about twice round the loop, once by 3.4 m: it cannot turn away.
- Close to a wall the camera is above the rider's head, so the chair is out of view.
- The seated view still turned with the chair, so a pivot spun it. That is what the next section fixes.
- Whether it feels better is not measured. Only riding it can tell.

## The seated view, made car-like, 26 December 2026. Accepted by the owner for now, the same day.

The seated view still made the owner sick when it turned. First-person car games do not, and there the turning is slow, a car cannot spin on the spot, and the dashboard stays still. This applies to the seated view with the comfort camera on (or with "Fixed direction"). With the old camera, the seated view is as it was, so **V** compares the two.

| Asked for | What it does |
|---|---|
| Slower, smoother turning | Chair and view turn together, at most 45 degrees a second. A turn takes about half a second to build up or die away, and never swings back |
| Pivot on the spot | The same limit. So has a glancing hit on a wall or kerb |
| Armrests, joystick, footplate | Drawn at the bottom of the picture, and they do not move in it at all. The speed display moves to the top, out of their way |
| Level, no bumps, no shake | No roll, one fixed tilt, one fixed field of view. Rises are smoothed: 0.7 cm at most in one frame |
| Slider | "Seated turn speed" in Settings, Comfort: 15 to 90 degrees a second |
| Changing view in a turn | The turn speed changes over in 0.8 s, both ways |
| 30, 60 and 120 fps | A test gets the same ride and view at all three |

The numbers are in `src/config/tuning.ts` (`camera.seated`, `camera.sliders.seatTurn`).

**The same ride, seated, before and after.** Apple M1, WebGL 2, Chrome 156 in the Browser pane, 2560 x 1440, finished build, one ride each (`?ride=turns&view=seated`):

| | Turning: before | Turning: after | Pivoting: before | Pivoting: after |
|---|---|---|---|---|
| Average frame (ms) | 16.7 | 16.7 | 16.7 | 16.7 |
| 95% of frames within (ms) | 17.6 | 18.5 | 17.5 | 18.4 |
| Worst frame (ms) | 17.8 | 18.8 | 17.8 | 18.8 |
| Frames over 25 ms | 0 | 0 | 0 | 0 |
| View turning, average (degrees a second) | 52 | 23 | 138 | 36 |
| View turning, fastest | 151 | 45 | 170 | 45 |

The controls are held for the same time in both rides, so the slower chair turns less far. Its weaving path is also gentler, because the robot driver now slows for bends when seated.

**Checked by tests:** kerbs stop the chair at cruise and with nitro, straight on and at an angle. Riding one-handed, one key at a time, works with either hand's keys. The robot driver gets all the way round the Green seated. **Third-person handling is unchanged:** 180,000 steps of random riding, with hits, gave exactly the same numbers as the approved version.

**Known limits**
- Corners are wider: at cruise the turning circle is about 8.5 m in radius, where it was about 4. Slow down for tight ones. Turning right round on the spot takes about 8 seconds.
- On an upright phone the armrests are partly past the sides of the screen.
- Whether it feels better is not measured. Only riding it can tell.

**Later options, not built.** The owner asked to note these only:
1. Turning in steps, with a quick fade between them.
2. Darkening the edges of the screen while turning.
