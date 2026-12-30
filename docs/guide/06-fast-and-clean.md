# 6. Fast and clean

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** the street already ran well, but it loaded all at once, which can't work for a whole city. We made it load in pieces as you ride, then built an automatic ride to measure it. The first measurement had a full-second freeze in it. The likely cause turned out to be me, closing my laptop.

## Words you need

| Word | Meaning |
|---|---|
| M3 | "Milestone 3", the last piece of the first pass |
| Frame | One picture. At 60 frames a second (60 fps), each one lasts 16.7 thousandths of a second (ms) |
| Worst frame | The longest time one picture took. You feel this as a stutter |
| Streaming | Loading things shortly before you need them |
| Near and far versions | The same tile saved twice, once in full and once simplified |
| Draw call | One order to the graphics chip. Many small orders are slower than a few big ones |
| WebGL and WebGPU | Two ways for a web page to use the graphics chip. WebGPU is newer |

## The goal
The [brief](../../PASS_0_BRIEF.md) gave numbers, and it gave them before anything was built:

- The first view in under 3 seconds, after less than 10 MB
- 60 frames a second on a laptop, and 30 on a phone
- No frame over 50 ms

> **Done when:** the targets are met or you can show why not, and streaming is proven by loading and unloading tiles during the automatic ride.

**"Or you can show why not" matters.** It makes an honest failure an acceptable answer.

## The prompts

| When | The button | What it promised |
|---|---|---|
| Start | **Approve, start M3** | "I record M2 as reviewed and begin M3, fast and clean" |
| End | **Approve M3** | "I record Pass 0 as finished and stop; Pass 1 waits for your go" |

After I approved it, I sent this. **Typed.** The first part quotes what Claude had just written.

```text
"The stutter in the first automatic ride is still unexplained. If you see it, run `npm run measure` and keep the numbers." Note: for this I think I closed my laptop then reopened it. This may have contributed!
```

## What happened

**1. Measure first.** Claude looked at where the size and the triangles went before changing anything. The ground was the surprise. Far away, it had 370,000 triangles that nobody could see. The far version has 17,000.

**2. Save every tile twice.**

![The same crossing seen from a distance, twice. On the left it has white stripes, a fence and rounder trees. On the right the stripes and part of the fence are gone, and the trees are more angular.](images/near-and-far.jpg)

*Part of the view, enlarged. Left: every tile in full. Right: the tiles further away in their simple version. The buildings keep their full shape in both.*

**3. Load ahead.** Near tiles are fetched from 300 m away and shown at 120 m. Simple ones fill the distance out to 430 m. The haze takes the colour of the sky, so tiles can come and go unseen.

**4. Never load the kerbs late.** The ground that the chair feels is one small file, loaded in full before the ride. If a *picture* is late, the chair slows down gently until it arrives.

**5. Build a ride that measures itself.** The chair follows a fixed route and writes down every number, so two versions can be compared fairly.

## What went wrong

**1. The first automatic ride stuttered badly.** It averaged 43.9 fps. 58 frames took longer than 50 ms, and one took a full second. The next four rides had none. Claude couldn't find the cause, wrote "unexplained" in the report and handed it over that way.

Then I remembered closing and reopening the laptop, and sent the note above. Claude checked the Mac's own log. **The lid had opened about 40 seconds into that ride.** The ride had also taken 111 seconds instead of 93.

It fits, but it isn't proof, because that ride hadn't recorded *when* its slow frames came. Rides record that now. The report still says "likely".

**2. The newer technology looked better, and we didn't choose it.**

| | WebGL 2 | WebGPU |
|---|---|---|
| Time for one frame | 2.5 ms | **1.7 ms** |
| Worst frame in a ride | **18.8 ms** | 67 ms, and 550 ms in an earlier ride |
| Download before the first view | **0.7 MB** | 0.9 MB |

Both had plenty of room inside 16.7 ms, so the faster frames bought nothing a rider would notice. The stutters could be noticed.

**3. Smaller slips.**
- One counter read zero, because it was read at the wrong moment.
- One WebGPU ride had to be repeated, because Claude left the page before it finished.
- The one-file version of the yard broke, and the builder stopped with an error instead of saving a bad file.

## How we checked it

| Target | On my laptop | Met? |
|---|---|---|
| First view under 3 s | 0.8 s, on an imitated home connection | Yes |
| Under 10 MB to start | About 0.7 MB | Yes |
| 60 fps on a laptop | 60 | Yes |
| No frame over 50 ms | 18.8 ms at worst, in the last four rides | Yes, apart from the first ride |
| Tiles load and unload | 83 added, 23 removed, none failed | Yes |
| 30 fps on a phone | **Not measured** | **Not known** |

This was on an Apple M1 chip, at 2560 × 1440. **A speed without a computer beside it means nothing.** The last row is still "not known" today.

## What changed
The street could now grow without the start getting much slower. The first pass was finished: one street, honestly measured.

These numbers are from that day. The [speed report](../performance.md) has the newest ones, and `npm run measure` repeats the ride. The choices are 35 to 42 in the [decision list](../decisions.md).

## Exercise: how an average hides a stutter

You only need Terminal and Python 3, not the project.

Here is one second of a smooth game, with 60 frames of 16.7 ms. Beside it is the same thing with three slow frames of 100 ms.

1. Guess the average fps of the second one. Would you call it bad?
2. Run this:

   ```bash
   python3 -c "
   smooth = [16.7] * 60
   hitch = [16.7] * 57 + [100] * 3
   for name, times in (('smooth', smooth), ('hitch', hitch)):
       print(name, 'average fps', round(1000 * len(times) / sum(times), 1), 'worst frame', max(times), 'ms')
   "
   ```

3. Change the `3` to `1`, and the `57` to `59`. Is the average still a useful warning?

<details>
<summary>What you should see</summary>

- **smooth:** 59.9 fps, worst frame 16.7 ms.
- **hitch:** 47.9 fps, worst frame 100 ms.
- **With one slow frame:** 55.3 fps. That sounds fine, but you would see a jerk every second.

**So report both,** the average and the worst. Our first ride's average, 43.9, was poor. "One frame took a full second" says much more.

</details>

## To take away
- **Set the targets before you build.**
- **Report the bad run too.** Hiding it would have hidden the clue.
- **The person in the room knows things the computer doesn't.** I knew about the lid.
- **"Likely" and "proven" are different words.** Use the right one.
- **Newer isn't better until you have measured it.**
