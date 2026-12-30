# 20. A donut

*Draft. Claude wrote this in my voice, from the project's records. I have not reviewed it yet. The work was done on 28 December 2026.*

**In short:** I asked for a new move, a donut done by holding two keys. My request said how it should feel, what the screen should show, who must be able to do it, and how to test it. Most of my lines became a test. The faults that were left were ones that only pictures showed.

## Words you need

| Word | Meaning |
|---|---|
| Scripted move | The game steers for you along a planned path |
| Prompt | A short message that says which keys to press |
| Remap | Choose your own keys |
| Tuning file | The one file that holds all the numbers for how the game feels |

## The goal
A show-off move that never crosses a kerb, never spins the view, and can be done with one finger.

## The prompt

**Pasted.** It is long, so these are parts of it, word for word. The gaps are marked.

```text
Add a donut move to the wheelchair, done by holding two keys. If any
donut already exists, change it to match this. First read the current
chair, input, camera, menu and collision code, and tell me briefly if
anything conflicts. Commit the working version before changing anything.
[...]
4. The donut runs only while BOTH are held down. It ends when I let go
   of either one, or when nitro runs out.
[...]
- "One key at a time", off by default, for people who can't hold two
  keys.
[...]
- The camera direction does not change during a third-person donut.
[...]
Put every number in tuning.ts. Build it in the test yard first. Then
stop and give me run instructions
```

## What happened
1. Claude read the code and found no donut. It found two project rules that the request bends: nothing needs two keys at once, and no pop-ups. My request already answered both.
2. The move was built as its own small file, and turned on only in the test yard.
3. Tests were written from my list: both directions, letting go, quick taps, changed keys, one finger, kerbs, a narrow space, and 30, 60 and 120 frames a second.
4. Then it was looked at in the yard, on a phone-sized screen and in the seated view.
5. I tried it and asked for changes three times: more smoke, then more still with darker marks, then marks that look real.
6. I approved it for every street. It was then tested in 240 random places, at every starting place, and in front of moving cars.

## What went wrong
- **The keys had no letters.** The prompt drew two blank keys. The tests passed, because they checked which key was meant, not what was drawn.
- **Nobody could see the dust.** It was there, but the road and the chair hid most of it.
- **A wide road was sometimes too narrow.** The circle only fits an 8 metre road in some directions, so the chair often just spun on the spot. Now it keeps looking for a direction that fits while it spins.
- **Then I tried it, and it was too tidy.** Claude had made the dust visible but faint. I typed: "I want a lot more smoke! It's not really a donut otherwise!" It became thick smoke that hangs in the air. The first thick version hid the rider, so the smoke in front of the rider is thinner.
- **I still wanted more.** I typed: "make it thicker and longer lasting, and also the tire marks on the ground more intense, still only in the yard." Darker marks showed a fault the faint ones had hidden: thin gaps between the pieces. Each piece now starts exactly where the last one ended.
- **Dark was not the same as real.** I typed: "the tire marks on the ground look too cartoonish and regular. Make it more realistic!" Real rubber is streaky, patchy and different under each wheel, so the marks now are too. "More intense" had been answered with darker and wider, and nothing else.
- **A test found a fault that was not there.** On the real map, the first test did a donut in random places, and the ground dropped 15 cm with no kerb. That place was behind a barrier, where the chair can never go. The test now first works out everywhere the chair can reach, and picks from those.
- **The prompt was under the on-screen stick** on a phone-sized screen.
- **A test run saved its own settings over the real ones.** They were put back.

## How we checked it
42 tests for the donut, and all the older ones. The camera's direction is measured in every frame, and may not change by more than a millionth of a degree. At its smokiest, a frame takes about 2 milliseconds longer to draw, or 4 in a large window, on an Apple M1. A real gamepad and a real phone were not used.

## What changed
Decisions 279 to 290 in [the list](../decisions.md).

## Exercise: make your own donut
1. Open `src/config/tuning.ts` and find `donut`.
2. Change `radius` from 1.8 to 1.2 and save.
3. Run `npm run dev` and open the address it prints, with `?yard` at the end.
4. Stop, hold right for a second, then hold Space too. The circle is tighter.
5. Now put it back, and change `noseIn` from 40 to 60.

## To take away
Say what must *not* happen as clearly as what must. "A quick tap must not run a full donut" is easy to test. "It should feel good" is not. Then look at the picture, because a test only sees what it was told to look for.
