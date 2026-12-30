# Performance

Measured from 25 to 28 December 2026 on the owner's Mac: Apple M1 chip, Chrome 156 inside the Claude app's Browser pane, 2560 x 1440 pixels, finished build. The newest numbers are for the loop round the Green with photo ground and sky, leafy trees, windows, brick and stone, street fixtures, road markings, cars, Old Campus, College Street down to Congress Avenue, the medical school block, the block of the Anlyan Center, and York and Elm Streets. This is a real screen and a real graphics chip, not a hidden test browser.

## Targets

| Target | Result with WebGL 2 | Met? |
|---|---|---|
| First view under 3 s on home broadband | 2.0 s on an imitated connection: 25 Mbit/s, 40 ms delay. Four tries: 2,019, 1,985, 1,971 and 1,967 ms. Slower readings are explained under "What the library, courthouse and Battell Chapel cost" | Yes |
| First download under 10 MB | About 3.6 MB before the first view, 7.9 MB for the whole loop, 8.6 MB at most for the medical school block, and 0.14 MB of car sounds | Yes |
| 60 fps on a laptop | 60 on the loop and in the courtyard. Now and then the Mac or the Browser pane shows any drawing at 30, even an empty one: see "What Old Campus cost" | Yes |
| 30 fps on a phone | **Not measured.** No real phone has been tried | Not known |
| Under 300 draw calls | 171 at most in the newest rides | Yes |
| No frame over 50 ms while tiles load | Worst was 33.3 ms in the newest rides | Yes. One disturbed ride in M3 is explained below |
| Tiles load and unload during the ride | 206 added, 120 removed, 0 failed on York and Elm Streets | Yes |

**The exception.** The very first automatic ride, in M3, on an earlier build the same day, averaged 43.9 fps, with 58 frames over 50 ms and one of a full second. The four WebGL rides after it had none. **The likely cause is the laptop's lid.** The owner remembers closing and reopening the laptop, and the Mac's own log shows the lid opening at 11:37:58, about 40 seconds into that ride. This fits well but is not proof, because that ride did not record when its slow frames came. Rides now record that while the page is open. For a fair result, keep the lid open and the window in view.

## The automatic ride

The chair rides a fixed route by itself: down Chapel Street, along Church, back up Elm and along College, about 1.1 km. The newest result of each kind is kept here. **The WebGPU column is from M3,** on the shorter Chapel Street route, so do not compare the two columns. "KB in all" counted repeated map pieces before Pass 1; it now counts each file once.

<!-- automatic ride: start -->
| Date | 2026-12-25 | 2026-12-25 | 2026-12-25 | 2026-12-25 | 2026-12-25 | 2026-12-25 | 2026-12-27 | 2026-12-27 |
|---|---|---|---|---|---|---|---|---|
| Graphics | not told by WebGPU | ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version) | ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version) | ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version) | ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version) | ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version) | ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version) | ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version) |
| Browser | Chrome 156 | Chrome 156 | Chrome 156 | Chrome 156 | Chrome 156 | Chrome 156 | Chrome 156 | Chrome 156 |
| Renderer | WebGPU | WebGL 2 | WebGL 2 | WebGL 2 | WebGL 2 | WebGL 2 | WebGL 2 | WebGL 2 |
| Look | not available | plain | photo | photo, leafy trees | photo, leafy trees, fronts | photo, leafy trees, fronts, wall photos | photo, leafy trees, fronts, wall photos, cars, College Street ride | photo, leafy trees, fronts, wall photos, cars |
| Build | finished | finished | finished | finished | finished | finished | finished | finished |
| Picture | 2560 x 1440 | 2560 x 1440 | 2560 x 1440 | 2560 x 1440 | 2560 x 1440 | 2560 x 1440 | 2560 x 1440 | 2560 x 1440 |
| fps | 59.8 | 60 | 60 | 60 | 60 | 60 | 60 | 60 |
| 99% of frames within (ms) | 18.7 | 18.6 | 17.8 | 17.7 | 18.7 | 17.7 | 17.7 | 17.7 |
| Worst frame (ms) | 66.6 | 18.8 | 18.7 | 17.8 | 18.8 | 17.8 | 17.8 | 33.4 |
| Frames over 50 ms | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Our code per frame, average (ms) | 2.4 | 1.63 | 1.68 | 1.73 | 1.71 | 1.51 | 2.52 | 2.58 |
| Our code per frame, most (ms) | 53.8 | 19.2 | 19.6 | 18.1 | 14.4 | 10.6 | 5.9 | 7.2 |
| Most draw calls | 100 | 109 | 109 | 112 | 141 | 145 | 168 | 172 |
| Most triangles | 335,607 | 379,214 | 379,214 | 485,146 | 486,434 | 501,726 | 538,387 | 902,994 |
| First view (ms) | 490 | 318 | 388 | 407 | 442 | 523 | 733 | 703 |
| KB before first view | 896 | 893 | 1,576 | 1,576 | 1,615 | 1,777 | 3,206 | 3,206 |
| KB in all | 2,617 | 3,271 | 3,986 | 3,986 | 4,238 | 4,392 | 6,977 | 7,116 |
| Tiles added | 83 | 149 | 149 | 149 | 149 | 149 | 135 | 177 |
| Tiles removed | 23 | 75 | 75 | 75 | 75 | 75 | 72 | 88 |
| Tiles failed | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Memory (MB) | 65 | 52 | 44 | 52 | 65 | 57 | 77 | 100 |
| Errors | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ride (s) | 93 | 164 | 164 | 164 | 164 | 163 | 117 | 163 |
| Finished | yes | yes | yes | yes | yes | yes | yes | yes |
<!-- automatic ride: end -->

"Our code per frame" is the time our own code takes. It does not include the graphics chip's work.

## What the stone walls on the colleges cost

On 28 December 2026. Finished builds, on battery at 67%, at 2560 x 1440 pixels, at the same places as below. One earlier run of the old version drew fewer shapes than all the others, for a reason not found, so it was thrown away and repeated.

| | Before | After |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **4.93, 4.87** | **5.02, 4.90** |
| The same, on York and Elm Streets (ms) | 4.69, 4.68 | 4.75, 4.70 |

**Nothing beyond normal variation.** The same number of triangles is drawn. The automatic ride and the first view were not timed again.

## What the new meters, hydrants and signs cost

On 28 December 2026. Finished builds, on battery at 70%, in the order before, after, before, after, at the same places as below, at 2560 x 1440 pixels.

| | Before | After |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **4.91, 4.92** | **4.97, 4.97** |
| The same, on York and Elm Streets (ms) | 4.62, 4.63 | 4.72, 4.69 |
| The same, facing the four buildings (ms) | 4.09, 4.07 | 4.11, 4.12 |
| Most triangles on the loop | 741,076 | 749,356 |

**Less than 0.1 ms.** The automatic ride and the first view were not timed again.

## What the four buildings near York Street cost

Rudolph Hall with the Loria Center, the Repertory Theatre, the art gallery and Harkness Tower, on 28 December 2026. Finished builds, on battery at 75%, in the order before, after, before, after, at 8 places on the loop, 8 on York and Elm Streets and 8 facing the four, at 2560 x 1440 pixels.

| | Before | With the four |
|---|---|---|
| **Time to draw a frame facing the four, no 60 fps cap (ms)** | **3.88, 4.02** | **4.01, 3.97** |
| The same, on the loop (ms) | 4.79, 4.88 | 4.95, 4.86 |
| The same, on York and Elm Streets (ms) | 4.47, 4.58 | 4.60, 4.57 |
| The same, at the slowest place of all (ms) | 5.4, 5.5 | 5.5, 5.5 |
| Most triangles facing the four | 766,036 | 835,220 |
| First view, imitated home connection (ms) | 2,022, 2,061, 1,972, 1,966 | 1,991, 1,967, 1,961, 1,978 |
| Downloaded before the first view (MB) | 3.2 to 3.5 | 3.2 to 3.5 |

**Nothing we can measure.** The automatic ride along York and Elm (`?ride=york`, the finished build in the visible Browser pane) took 261 seconds: 60 fps, slowest frame 33.3 ms, none over 50 ms, at most 154 draw calls, 206 tiles added, 120 removed and none failed. The same ride before the four buildings had 17.8 ms as its slowest frame. 33.3 ms is one late frame, and one ride each is too few to say whether the buildings caused it. An earlier try ran at 5 fps because the pane was not on screen, so it was stopped and is not counted.

## What York Street and Elm Street cost

About 1,020 m more street and 54 moving cars instead of 46, on 28 December 2026. Finished builds, on battery at 100%, in the order before, after, before, after, before, at 8 places on the loop, 12 on the medical school block and 8 on the new streets, at 2560 x 1440 pixels.

| | Before | With York and Elm |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **5.57 (just after opening), 4.80, 5.08** | **4.84, 4.92** |
| **The same, on the medical school block (ms)** | **4.41, 4.43, 4.37** | **4.34, 4.45** |
| **The same, on the new streets (ms)** | 3.82, 3.30, 3.23 (plain, not yet ridden) | **4.63, 4.70** |
| The same, at the slowest place of all (ms) | 7.1, 5.5, 5.6 | 5.6, 5.8 |
| First view, imitated home connection (ms) | 1,913, 1,859, 1,867, 1,860 | 2,019, 1,985, 1,971, 1,967 |
| Downloaded before the first view (MB) | 3.2 to 3.5 | 3.6 |

**Nothing we can measure on the older streets, and about 0.1 s on the first view.** The automatic ride along York and Elm (`?ride=york`, the finished build in the visible Browser pane) took 261 seconds: 60 fps, slowest frame 17.8 ms, none over 50 ms, at most 164 draw calls, 206 tiles added, 120 removed and none failed. Two earlier tries stopped themselves because the pane was hidden, so they gave no numbers. The result was read from the screen, because the server used for finished builds cannot save it.

## What the block of the Anlyan Center cost

About 520 m more street, 46 moving cars instead of 42, a new model of the public health laboratory and more detail on the Anlyan Center, on 27 December 2026. Finished builds, in the order before, after, before, after, at 8 places on the loop, 8 on the medical school block and 8 on the new streets, at 2560 x 1440 pixels.

| | Before | With the new block |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **4.94, 4.94** | **4.90, 4.92** |
| **The same, on the medical school block (ms)** | **4.08, 4.08** | **4.34, 4.30** |
| **The same, on the new streets (ms)** | 3.77, 3.75 (plain, not yet ridden) | **4.56, 4.57** |
| The same, at the slowest place of all (ms) | 5.6, 5.6 | 5.5, 5.6 |
| Automatic ride round the new block | none | 60 fps, worst frame 18.8 ms, 166 draw calls (1 ride) |
| First view, imitated home connection (ms) | 1,864, 1,857, 1,855, 1,880 | 1,898, 1,882, 1,880, 1,882 |

**Nothing on the loop, and about 0.2 ms on the medical school block.** To repeat the ride, open the game with `?ride=anlyan` at the end of the address. The heights of nine buildings were put back after these numbers were taken; nothing else changed.

## What the four other medical school buildings cost

The Anlyan Center, the hospital's main front, the public health laboratory and the Brady Laboratory, on 27 December 2026. Finished builds, plugged in, in the order before, after, before, after, at 8 places on the loop and 8 facing the four, at 2560 x 1440 pixels.

| | Before | With the four |
|---|---|---|
| **Time to draw a frame facing the four, no 60 fps cap (ms)** | **3.98, 3.96** | **4.06, 4.04** |
| The same, on the loop (ms) | 4.85, 4.83 | 4.85, 4.87 |
| The same, at the slowest place of all (ms) | 5.6, 5.5 | 5.5, 5.5 |
| Most triangles facing the four | 391,756 | 429,386 |
| Automatic ride round the block | 60 fps, worst frame 18.8 ms (earlier ride) | 60 fps, worst frame 18.8 ms (1 ride) |

**Less than 0.1 ms.** The first view on a slow connection was not timed again.

## What Sterling Hall of Medicine cost

One building as a model, on 27 December 2026. Finished builds, plugged in, in the order before, after, before, after, at 8 places on the loop and 8 facing the hall, at 2560 x 1440 pixels.

| | Before | With the hall |
|---|---|---|
| **Time to draw a frame facing the hall, no 60 fps cap (ms)** | **5.14, 5.10** | **4.91, 4.91** |
| The same, on the loop (ms) | 4.97, 4.87 | 4.86, 4.90 |
| The same, at the slowest place of all (ms) | 5.7, 5.7 | 5.5, 5.6 |
| Most triangles facing the hall | 411,098 | 442,645 |
| Automatic ride round the block | 60 fps, worst frame 18.8 ms (earlier ride) | 60 fps, worst frame 18.8 ms (1 ride) |

**No cost that we can measure.** The first view was not timed again.

## What the medical school block cost

About 740 m more street, and 42 moving cars instead of 36, on 27 December 2026. Finished builds, plugged in. Frame times were taken in the order before, after, before, after, at 8 places on the loop, 6 on College Street and 12 on the new block, at 2560 x 1440 pixels.

| | Before | With the block |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **4.89, 4.92** | **4.90, 4.91** |
| **The same, on College Street (ms)** | **4.36, 4.40** | **4.42, 4.39** |
| **The same, on the new block (ms)** | none | **4.41, 4.44** |
| The same, at the slowest place of all (ms) | 5.5, 5.6 | 5.7, 5.6 |
| Automatic ride round the loop | not repeated | 60 fps, worst frame 18.7 ms, 171 draw calls (1 ride) |
| Automatic ride round the new block | none | 60 fps, worst frame 18.8 ms, 162 draw calls (1 ride) |
| First view, imitated home connection (ms) | 1,784, 1,734, 1,727, 1,752 | 1,838, 1,821, 1,814, 1,812 |
| Downloaded before the first view (MB) | 3.2 | 3.3 |

**Nothing we can measure per frame, and 0.07 s on the first view.** The ride round the loop now downloads 7.9 MB, and the ride round the block 8.6 MB at most. One ride stopped itself and was not counted, because the Browser pane was hidden.

To repeat the new ride, open the game with `?ride=medical` at the end of the address.

## What the theaters and towers on College Street cost

The Shubert, the Palace, and 100 and 101 College Street as models, on 27 December 2026. Finished builds, on battery, in the order before, after, before, after, at 8 places on the loop and 10 beside or facing the four, at 2560 x 1440 pixels.

| | Before | With the four |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **4.81, 4.80** | **4.81, 4.85** |
| **The same, beside or facing the four (ms)** | **4.20, 4.17** | **4.22, 4.19** |
| The same, at the slowest of those places (ms) | 5.0, 4.9 | 5.1, 5.0 |
| Automatic ride from Chapel to Congress | 60 fps, worst frame 17.8 ms (earlier rides) | 60 fps, worst frame 17.8 ms, 168 draw calls (1 ride) |
| First view, imitated home connection (ms) | 1,743, 1,751, 1,747, 1,717 | 1,730, 1,794, 1,738, 1,745 |

**No difference we can measure.** The ride round the loop was not repeated.

## What College Street to Congress Avenue cost

About 650 m more street, and 36 moving cars instead of 24, on 27 December 2026. Finished builds, plugged in. Frame times were taken in the order before, after, after, before, at 16 places on the loop and 12 on the new stretch, at 2048 x 1536 pixels.

| | Before | With College Street |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **4.19, 4.25** | **4.23, 4.28** |
| **The same, on the new stretch (ms)** | none | **3.88, 3.89** |
| The same, at the slowest place (ms) | 5.4, 5.6 | 5.5, 5.6 |
| Automatic ride round the loop | not repeated | 60 fps, worst frame 33.4 ms (1 ride) |
| Automatic ride from Chapel to Congress | none | 60 fps, worst frame 17.8 ms (2 rides, one of them in a small window) |
| First view, imitated home connection (ms) | 1,689, 1,648, 1,642, 1,626 | 1,741, 1,748, 1,730, 1,741 |

**Almost nothing per frame, and 0.1 s on the first view.** The new stretch draws faster than the loop, because it has no landmarks or courtyard. Only the pieces near the chair are loaded.

To repeat the new ride, open the game with `?ride=college` at the end of the address.

## What Old Campus cost

The courtyard, open to ride in, and eight halls, on 26 December 2026. Finished builds, on battery. Frame times were taken in the order before, after, after, before.

| | Before | With Old Campus |
|---|---|---|
| **Time to draw a frame on the loop, no 60 fps cap (ms)** | **4.63, 4.72** | **4.68, 4.73** |
| **The same, at 10 places in and around the courtyard (ms)** | **4.72, 4.88** | **5.20, 5.17** |
| The same, at the slowest of the 49 places on the loop (ms) | 6.4, 6.7 | 6.6, 6.7 |
| Automatic ride round the loop | not repeated | 60 fps, worst frame 17.8 ms (1 ride) |
| First view, imitated home connection (ms) | 1,704, 1,663, 1,660, 1,631 | 1,685, 1,652, 1,668, 1,659 |

**About 0.4 ms in the courtyard and almost nothing on the loop.** The limit set beforehand was 1 ms.

**Riding through the courtyard in real time**, in through the Phelps arch, past Dwight Hall and out through the Vanderbilt arch, about 64 seconds:

| Ride | fps | Worst frame (ms) | Frames over 25 ms |
|---|---|---|---|
| 1 | **31** | 35.6 | 1,874 of 2,000 |
| 2 | 60 | 30.3 | 58 of 3,813 |
| 3 | 60 | 19.0 | 0 of 3,822 |

**Ride 1 was not the game's fault.** On 27 December a ride ran at 31 fps again, this time on mains power, and it was tested while it lasted:

| Drawn in the Browser pane during the slow spell | fps |
|---|---|
| An empty page, nothing drawn | 60 |
| **An empty canvas with one plain colour, no game at all** | **28 to 33** |
| The game, courtyard and street, this version | 31 to 32 in two of three tries, 53 and 35 in the third |
| The game, the version before | 30, 32 |
| The game with the plain look | 31, 31 |

A full frame of the game still took only 5 ms, of the 16.7 ms that 60 fps allows. So during these spells the Mac or the Browser pane shows any drawing at half speed. What sets them off is not proven. macOS's own photo analysis (`mediaanalysisd`) was using a whole processor core on 27 December. **Before trusting a slow result, draw an empty canvas and see if it is slow too.**

Two sets of timings were thrown away. In the first the camera was pointing at nothing, and in the second the page had fallen back to the plain look. The timing code now stops if the camera is not beside the chair.

## What rebuilding Connecticut Hall cost

On 27 December 2026, finished builds, on mains power, in the order before, after, after, before.

| | Before | Rebuilt |
|---|---|---|
| **Time to draw a frame facing the hall, 6 places, no 60 fps cap (ms)** | **4.88, 4.95** | **4.93, 5.04** |
| The same, at the 10 courtyard places (ms) | 5.23, 5.34 | 5.27, 5.28 |
| Most triangles in one view | 811,483 | 821,192 |

**Too small to measure:** two runs of the same version differ by as much. The first real-time ride fell in a slow spell that also slowed an empty canvas (see "What Old Campus cost"). After it passed, the finished version rode the whole courtyard at 60 fps, slowest frame 23.8 ms, none over 25 ms. That version has small corrections made after the table was measured, and slightly fewer triangles (819,976).

## What the four halls beside Phelps Hall cost

Bingham, Welch, Lawrance and Farnam, on 25 December 2026. Finished builds. Frame times were taken in the order before, after, after, before.

| | Before | With the four halls |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.43, 4.48** | **4.46, 4.54** |
| The same, at 8 places beside or facing the halls (ms) | 4.22, 4.26 | 4.38, 4.48 |
| The same, at the slowest of the 49 places (ms) | 5.8, 5.9 | 6.3, 6.3 |
| Automatic ride | 60 fps, worst frame 18.4 ms (1 ride) | 60 fps, worst frame 18.8 ms (1 ride) |
| Most draw calls | 166 | 166 |
| Most triangles | 656,542 | 745,009 |
| First view, imitated home connection (ms) | 1,592, 1,567, 1,566, 1,549 | 1,643, 1,600, 1,609, 1,599 |
| Download for the whole ride (KB) | 5,848 | 6,100 |

**About 0.05 ms round the loop and 0.2 ms beside the halls.** The limit set beforehand was 0.5 ms. The "before" ride is the one measured for the library, courthouse and Battell Chapel. First views were timed inside a blank page, and earlier sections may have timed them differently, so compare the columns here and not the sections.

## What the library, courthouse and Battell Chapel cost

On 25 December 2026. Finished builds. After one warm-up, frame times were taken in the order before, after, before, after.

| | Before | With all three |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.80, 4.84** | **4.84, 4.85** |
| The same, at 8 places beside or facing the three (ms) | 4.25, 4.29 | 4.34, 4.34 |
| The same, at the slowest of the 49 places (ms) | 6.2, 6.5 | 6.4, 6.5 |
| Automatic ride | 60 fps, worst frame 33.4 ms (1 ride) | 60 fps, worst frame 18.4 ms (1 ride) |
| Most draw calls | 166 | 166 |
| Most triangles | 598,007 | 656,542 |
| First view, imitated home connection (ms) | 1,553, 1,536, 1,596 | 1,602, 1,550, 1,544 |
| Download for the whole ride (KB) | 5,641 | 5,848 |

**About 0.03 ms round the loop and 0.07 ms beside the three.** The "before" ride is the one measured for Phelps Hall.

**The Mac was slower at times while this was measured.**
- Both versions took about 0.5 ms more per frame than the same old version did for Phelps Hall, so compare the columns here and not the sections.
- An earlier round of first views took 2.4 to 2.6 s in both versions, and the very first round took 2.6, 5.0 and 4.7 s in the new one. The old version was not timed in that first round. Once the Mac settled, both took 1.5 to 1.6 s.
- The first ride stopped by itself because the window was hidden. In the second, the pane seems to have started drawing over a minute late. Its 163 s of riding were recorded in full.

## What Phelps Hall costs

On 25 December 2026. Finished builds, in the order after, before, before, after.

| | Before | With Phelps Hall |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.30, 4.31** | **4.33, 4.30** |
| The same, at 8 places beside or facing the hall (ms) | 4.43, 4.42 | 4.37, 4.42 |
| The same, at the slowest of the 49 places (ms) | 5.9, 5.9 | 6.0, 6.0 |
| Automatic ride | 60 fps, worst frame 18.7 ms (1 ride) | 60 fps, worst frame 33.4 ms (1 ride) |
| Most draw calls | 166 | 166 |
| Most triangles | 575,475 | 598,007 |
| First view, imitated home connection (ms) | 1,572, 1,523, 1,531 | 1,574, 1,541, 1,540 |
| Download before first view (KB) | 2,537 | 2,647 |
| Download for the whole ride (KB) | 5,582 | 5,641 |

**Too little to measure.** The worst frame of 33.4 ms means the screen skipped a refresh. That has come up in earlier rides too, and one ride each way cannot say whether the hall had a part in it. The "before" ride and first views are the ones measured for Trinity Church.

## What Trinity Church costs

On 25 December 2026. Finished builds, in the order after, before, before, after.

| | Before | With Trinity Church |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.42, 4.46** | **4.44, 4.42** |
| The same, at 8 places beside or facing the church (ms) | 4.44, 4.39 | 4.48, 4.50 |
| The same, at the slowest of the 49 places (ms) | 5.9, 6.1 | 6.6, 6.0 |
| Automatic ride | 60 fps, worst frame 18.7 ms (1 ride) | 60 fps, worst frame 18.7 ms (1 ride) |
| Most draw calls | 166 | 166 |
| First view, imitated home connection (ms) | 1,564, 1,562, 1,540 | 1,572, 1,523, 1,531 |
| Download before first view (KB) | 2,493 | 2,537 |
| Download for the whole ride (KB) | 5,555 | 5,582 |

**Too little to measure round the loop, and about 0.07 ms beside the church.** The "before" ride and first views are the ones measured for the first three landmarks.

## What the first three landmarks cost

Center Church, United Church and City Hall, on 25 December 2026. Finished builds, in the order after, before, before, after.

| | Before | With landmarks |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.46, 4.41** | **4.56, 4.50** |
| The same, at 8 places beside or facing the three (ms) | 4.74, 4.69 | 4.98, 4.90 |
| The same, at the slowest of the 49 places (ms) | 6.1, 6.0 | 6.0, 6.0 |
| Automatic ride | 60 fps, worst frame 18.8 ms (1 ride) | 60 fps, worst frame 18.7 ms (1 ride) |
| Most draw calls | 166 | 166 |
| Most triangles | 555,484 | 575,808 |
| First view, imitated home connection (ms) | 1,540, 1,524, 1,530 | 1,564, 1,562, 1,540 |
| Download before first view (KB) | 2,475 | 2,493 |
| Download for the whole ride (KB) | 5,309 | 5,555 |

**About 0.1 ms a frame, or 2%, and 0.2 ms beside them.** The limit set beforehand was 0.5 ms. From about 120 m each one switches to a simpler version. The "before" times are a little higher than in the next section, measured earlier the same day, so only compare numbers within one table.

## What the worn road and sidewalk cost

**About 50 m of Chapel Street,** on 28 December 2026. Apple M1 chip, WebGL 2, Browser pane, 2560 x 1440, finished builds. Six views along the stretch, drawn as fast as possible.

| | Before | Worn ground | Set to "less" | Set to "none" |
|---|---|---|---|---|
| Time to draw one frame | 4.9 to 5.0 ms | 6.0 to 6.1 ms | 6.1 ms | 5.2 ms |
| Most draw calls | 166 | 167 | 167 | 166 |
| Triangles | 733,404 | 739,204 | 738,066 | 733,404 |

"Less" and "none" were measured on a slightly slower version of the shader, when everything took 6.3 ms. So nearly all the cost is in the ground itself and hardly any in the small pieces. For now the old and the new ground are both worked out on this stretch.

**Moving along the stretch in real time for 22 seconds:** 60 fps, 95% of frames within 17.1 ms, worst 17.7 ms.

**Download:** 0.56 MB more (road 327 KB, slab 36 KB, sheet of details 200 KB). On the imitated home connection the first view took 2.24 and 2.20 s, against 2.00 and 1.98 s. The first try of each, 3.07 and 2.61 s, was slower.

**Flicker.** The same view was drawn eight times, each turned by an eighth of a pixel. The numbers are the average change in brightness, out of 255. Lower is calmer.

| | Before | Worn ground |
|---|---|---|
| Road, near | 4.4 | 1.6 |
| Road, further off | 2.2 | 1.0 |
| Gutter with leaves, near | 4.5 | 1.9 |
| Gutter with leaves, further off | 2.2 | 1.8 |
| Sidewalk, near | 0.6 | 0.7 |
| Sidewalk, further off | 0.8 | 0.8 |

In the gutter further off, slightly more spots change strongly (2.5% against 2.1%). This is a measurement, not a comfort test: only a ride can tell.

## The worn ground on every street

28 December 2026. Apple M1 chip, WebGL 2, Browser pane, 2560 x 1440, finished builds. "Before" is the build without any worn ground. Mean time to draw one frame, as fast as possible, at eight or six places.

| | Before | Worn ground everywhere |
|---|---|---|
| Loop round the Green | 4.9 ms | 5.3 ms |
| York and Elm | 4.7 ms | 5.0 ms |
| Facing the four York landmarks | 4.1 ms | 4.4 ms |
| First stretch of Chapel Street, the heaviest | 4.9 to 5.0 ms | 5.5 to 5.6 ms (6.0 to 6.1 on the first version) |
| Most draw calls | 166 | 171 |
| Most triangles | 848,828 | 865,169 |

The first three rows are one run each, new build first. With the setting at "none" the first stretch took 5.0 ms, on a slightly earlier version.

**Moving in real time, 10 to 22 seconds on each of five routes** (the loop, York, College, the medical block, the Anlyan block; four of them at nitro speed, 13.4 m/s): 60 fps on all, worst frame 17.8 ms. Two last runs after the final change, on York and the loop, gave 60 fps and a worst frame of 18.8 ms. The chair was moved along the route by a script, not driven.

**Loading:** 0.29 MB more than before the worn ground (3.61 MB against 3.32 MB), down from 0.56 on the first version, because three older pictures are no longer fetched. First view on the imitated home connection: 2.10 to 2.16 s against 1.97 to 1.99 s. The first try of each, 3.03 and 2.77 s, was slower.

**Flicker,** measured as above on the first stretch: road 1.5 near and 1.0 further off, gutter 1.8 and 1.6, sidewalk 0.6 and 0.9. The numbers without worn ground are in the table above. In the gutter further off, 2.2% of spots change strongly, against 2.1% before.

## What the cars cost

108 parked cars, 24 moving cars and 2 buses, on 25 December 2026. Finished builds, in the order after, before, before, after.

| | Before | With cars |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.13, 4.14** | **4.36, 4.40** |
| The same, at the slowest of the 49 places (ms) | 5.4, 5.3 | 6.0, 6.0 |
| Automatic ride | 60 fps, worst frame 17.8 ms (1 ride) | 60 fps, worst frame 18.8 ms (1 ride) |
| Most draw calls | 145 | 166 |
| First view, imitated home connection (ms) | 1,157, 1,139, 1,136 | 1,540, 1,524, 1,530 |
| Download before first view (KB) | about 1,700 | about 2,500 |

**About 0.24 ms a frame, or 6%.** The limit set beforehand was 1 ms. Each kind of car is drawn in one go, and cars get simpler at 20 m and 60 m. Deciding how 26 cars drive takes about 0.5 ms for each second of riding. The drawing times were measured with the cars standing still.

**A hitch at the start, found and fixed.** The first ride with cars had one frame of 67 ms, a tenth of a second in. The cars did not cause it. The rocket's flame carries a light, and every shadow needs one version with that light and one without. The second kind was made on the first moving frame. Now both are made while the game loads. The first moving frame fell from 22 to 7 ms in a direct test, and the most time our own code took in one frame is now 5 ms. It was 10.6 ms before the cars.

## What the road markings cost

Centre lines, lanes, arrows and parking spaces, on 25 December 2026. Finished builds, in the order after, before, before, after.

| | Before | With markings |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.06, 4.10** | **4.11, 4.09** |
| The same, at the slowest of the 49 places (ms) | 5.5, 5.5 | 5.6, 5.6 |
| Automatic ride | 60 fps, worst frame 33.3 ms (1 ride) | 60 fps, worst frame 17.8 ms (1 ride) |
| Most draw calls | 143 | 145 |
| Download, whole ride (KB) | 4,365 | 4,392 |

**Too small to measure.** Yellow paint is one more drawing step for each map piece that has any.

**Flicker.** At nitro speed, looking along Chapel and Elm, brightness changed unevenly by 5.5 and 6.5 steps out of 255, against 4.6 and 6.0 without paint. Nobody has judged it by eye yet. Paint is only in the near version of each map piece, so lines appear from about 120 m away.

## What the street fixtures cost

Signs, meters, hydrants, lights and bus stops round the loop, on 25 December 2026. Finished builds, in the order after, before, before, after.

| | Before | With fixtures |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **4.09, 4.13** | **4.10, 4.11** |
| The same, at the slowest of the 49 places (ms) | 5.3, 5.4 | 5.5, 5.6 |
| Automatic ride | 60 fps, worst frame 17.8 ms (1 ride) | 60 fps, worst frame 33.3 ms (1 ride) |
| Most draw calls | 141 | 143 |
| Download, whole ride (KB) | 4,294 | 4,365 |

**Too small to measure on average,** and about 0.2 ms at the slowest place. Posts and boxes are part of the map pieces, so they add no drawing steps. All sign faces are one step, and all lamps another. The 33.3 ms frame is one missed frame in a ride of 163 seconds.

## What brick and stone cost

**The whole loop and skyline,** on 25 December 2026. "Before" already had brick and stone on south Chapel. Finished builds, in the order after, before, before, after.

| | Before | Whole loop |
|---|---|---|
| **Time to draw a frame, no 60 fps cap (ms)** | **3.98, 3.93** | **4.08, 4.10** |
| The same, at the slowest of the 49 places (ms) | 5.3, 5.2 | 5.5, 5.5 |
| Automatic ride | 60 fps, worst frame 17.8 ms (1 ride) | 60 fps, worst frame 17.8 ms (1 ride) |
| Download, whole ride (KB) | 4,283 | 4,294 |

**About 0.1 ms more a frame.** Two earlier tries at this ride gave no result: the game stops a ride when its window is hidden, and at least one was stopped that way.

**Flicker.** At nitro speed, brightness changed unevenly by 5 to 7 steps out of 255 on the brick and stone of Church, Elm and College Streets, much like south Chapel. Nobody has judged it by eye yet.

**The first block.** South Chapel, College to Temple, on 25 December 2026. Finished builds from before and after this change, taking turns.

| | Before | Brick and stone |
|---|---|---|
| **Time to draw a frame on this block, no 60 fps cap (ms)** | **3.44, 3.41** | **3.63, 3.65** |
| The same, at the slowest of 10 places on this block (ms) | 3.7, 3.8 | 3.9, 3.9 |
| Time to draw a frame, whole loop (ms) | 3.92, 3.98 | 4.02, 4.03 |
| Automatic ride | 60 fps, worst frame 17.8 and 18.8 ms | 60 fps, worst frame 17.8 ms (1 ride) |
| Extra download | | 45 KB for the photos |

**They add about 0.2 ms a frame on their own block,** and less than 0.1 ms over the whole loop. The limit was 0.7 ms.

**Flicker.** At nitro speed, brightness changed unevenly by 4 to 7 steps out of 255 in views full of brick, against 3 to 6 for the same walls without the photos, and about 10 for a whole picture of the street. The brick is drawn slightly soft to keep this down. Nobody has judged it by eye yet.

## What the windows cost

The same finished build, with and without windows, both with photos and leafy trees, on 25 December 2026. Runs took turns.

| | Plain walls | Windows |
|---|---|---|
| Automatic rides | 2, before this change | 2 |
| fps | 60 in each | 60 in each |
| Worst frame of each ride (ms) | 17.8, 17.8 | 17.8, 18.8 |
| **Time to draw a frame, no 60 fps cap (ms)** | **3.61, 3.61** | **3.88, 3.88** |
| The same, at the slowest of the 49 places (ms) | 5.0, 5.0 | 5.3, 5.3 |
| Most draw calls | 112 | 141 |
| Extra download, whole ride | | 0.25 MB |

**Windows add about 0.3 ms a frame.** The limit in the plan was 0.7 ms. Photos, leaves and windows together take a frame from about 2.6 ms to 3.9 ms, and 60 fps allows 16.7 ms. In the first trial, with windows on one block, one ride had a single 33 ms frame while other work was running on the Mac. It has not come back.

**Flicker.** At nitro speed, brightness changed unevenly by 1 to 6 steps out of 255 between frames in views full of windows (with some trees in them), against about 10 for a whole picture of the street. Nobody has judged it by eye yet.

## What the leafy trees cost

The same finished build, with leafy and simple treetops, both with photos, on 25 December 2026.

| | Simple treetops | Leafy treetops |
|---|---|---|
| Automatic rides | 1 | 2 |
| fps | 60 | 60 in each |
| Worst frame of each ride (ms) | 18.7 | 17.8, 17.8 |
| **Time to draw a frame, no 60 fps cap (ms)** | **3.13** | **3.63** |
| The same, at the slowest of the 49 places (ms) | 3.4 to 3.6 | 5.1 to 5.2 |
| Most draw calls | 109 | 112 |
| Most triangles | 379,214 | 485,146 |
| Extra download | | None to speak of |

**Leaves add about 0.5 ms a frame on average, and about 1.7 ms right under big trees.** At first it was 0.8 and 2.5 ms. Drawing the leaves last saved the rest, because leaves hidden behind something are then skipped. The uncapped times come from the method described below: three runs with simple treetops, two with leafy ones.

Photos and leaves together take a frame from about 2.6 ms to 3.6 ms. That still leaves this Mac plenty of room, but a phone or an older computer has not been tried.

## What the photos cost

The same finished build, with the photos on and off, on 25 December 2026.

| | Plain look | Photo look |
|---|---|---|
| Automatic rides | 2 | 3 |
| fps | 60 in each | 60 in each |
| Worst frame of each ride (ms) | 33.3, 18.8 | 33.4, 18.8, 17.8 |
| Frames over 50 ms | 0 | 0 |
| **Time to draw a frame, no 60 fps cap (ms)** | **2.64** | **3.10** |
| First view on an imitated home connection (ms) | 892, 880, 884 | 1,112, 1,116, 1,108 |
| Before the first view | 0.9 MB | 1.6 MB |
| Whole ride | 3.3 MB | 4.0 MB |
| Most draw calls | 109 | 109 |

**The photos make each frame about 0.45 ms slower to draw, or 17%.** A frame has 16.7 ms at 60 fps, so this Mac has plenty to spare. The ground causes nearly all of it: surfaces alone took 3.07 ms and the sky alone 2.59 ms. A slower computer or a phone would feel the 17% more, and none has been tried.

One frame of about 33 ms appeared once with each look, so the photos are not the cause.

**How the uncapped time was measured:** 49 places round the loop, 60 frames at each, drawn in runs of 20 before waiting for the graphics chip. Plain and photo were each measured twice, plain first and last. Surfaces and sky alone were measured once each. Waiting after every single frame gave about 7 ms for every look and hid the difference, so those numbers are not used.

In graphics memory the six pictures take about 41 MB. That is worked out from their size, not measured.

## What the bigger loop costs

| | Chapel Street (M3) | Round the Green |
|---|---|---|
| Ride | 93 s | 164 s |
| fps | 60 | 60 |
| Worst frame | 18.8 ms | 18.8 ms |
| Most draw calls | 97 | 109 |
| Most triangles | 335,210 | 379,214 |
| Before the first view | 0.7 MB | 0.9 MB |
| Whole ride | 2.4 MB | 3.3 MB |

## Slower connections

Measured in M3, on Chapel Street. The same ride through a small test server that imitates a connection:

| Connection | First view | fps | Worst frame |
|---|---|---|---|
| 25 Mbit/s, 40 ms delay | 0.8 s | 60 | 18.8 ms |
| 1.5 Mbit/s, 150 ms delay | 4.3 s | 60 | 18.8 ms |

## WebGPU or WebGL

The screen shows at most 60 frames a second, so the ride alone cannot show which is faster. We also drew the same places along the route as fast as possible, waiting for the graphics chip to finish:

| | WebGL 2 | WebGPU |
|---|---|---|
| Time for a whole frame | 2.5 ms | 1.7 ms |
| Part of that spent in our code | 0.3 ms | 0.5 ms |
| Worst frame in the ride | 18.8 ms | 67 ms, and 550 ms in an earlier ride |
| Download before the first view | 0.7 MB | 0.9 MB |

**WebGL 2 stays the default.** WebGPU draws a frame faster, but both have plenty of time to spare: a frame may take 16.7 ms. WebGPU stuttered in the first seconds of both rides. It is also a bigger download, and our flame and haze are simpler there. Add `?renderer=webgpu` to try it. This is worth another look when the map grows.

## What made the difference

| | M2 | M3 |
|---|---|---|
| Most triangles drawn | About 534,000 | 335,210 |
| Most draw calls | 159 | 97 |
| Map picture files | 1.58 MB, one version | 1.52 MB, near and far versions |

**Compressing twice is worth it here.** meshoptimizer alone gives 1.92 MB for both versions. Adding fflate gives 1.52 MB, 21% less.

**Memory does not grow.** Over five laps, 168 tiles were added and 108 removed. The number of shapes held by the graphics chip was 83 after every lap, and the page used between 21 and 35 MB.

**Automatic sharpness** was tested with made-up slow frames, not on a slow computer. On this Mac it stayed at 100%.

## Measure it on your own computer

```
npm run measure
```

Keep the window in view and leave the keys alone for about 165 seconds. Results show on screen and in the table above. Most useful to try: your everyday browser, Safari, and the Mac on battery.
