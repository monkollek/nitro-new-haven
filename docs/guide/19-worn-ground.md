# 19. A worn road and sidewalk

*Claude wrote this in my voice, from the project's records, and I approved it on 28 December 2026. The work was done on 28 December 2026.*

**In short:** The road and sidewalk looked too clean, so I asked for wear: joints, dirt, cracks and leaves. I asked for 50 metres first. That short piece was quick to judge, and it showed what had to change before every street could have it. The worst mistake was easy to miss from the chair, and plain from above.

## Words you need

| Word | Meaning |
|---|---|
| Texture | A picture laid over a surface |
| Tiling | The same texture repeated side by side. If you can see the repeat, it looks false |
| Shimmer | Fine detail that flickers as you move |
| Draw call | One order to the graphics chip. Fewer is better |

## The goal
Ground that looks used, without a single thing on it that the chair can feel, or that could be taken for a real barrier.

## The prompts

**Pasted.** It is long, so these are parts of it, word for word. The gaps are marked. I also sent three screenshots of another game.

```text
Make the road and sidewalk look real instead of clean and cartoonish.
[...]
- The bikeNYC screenshots show the LOOK I want. Use them as reference only:
  don't crop, trace or copy them, and don't commit them to git.
[...]
- Visual only. Don't change collision, kerb heights, ramps or handling.
- Don't draw anything that looks like a real barrier, such as a raised slab,
  pothole or broken ramp. Those need a barrier record.
- I get motion sickness. Keep fine detail low contrast, with no shimmer or
  crawling while moving.
[...]
Do one short stretch of Chapel Street first (about 50 m, both sidewalks).
[...]
fix the biggest differences, then stop and show me. Don't apply it everywhere until
I approve.
```

**What works in it:** it says what must not change, and it asks for a small piece before the whole.

| The button | What it promised |
|---|---|
| **Use it everywhere** | "I spread it to every street, trim its cost, measure again, then stop" |

## What happened

**1. A short stretch.** Claude chose four free photos: asphalt, concrete and two kinds of leaves. The joints, cracks, stains, patches and manhole covers are drawn in code. On those 50 metres, Claude chose the place of each larger mark by hand.

**2. Rules instead of places.** Nobody can place marks by hand on every street, so each kind got a rule. Dirt goes along gutters and walls. Oil goes under parked cars. Leaves gather in the gutter, more of them near trees. The dice always fall the same way, so every visit looks the same.

**3. Slabs that follow the street.** Many of our streets are not square to each other. A small file now says, for each square metre beside a kerb, which way that kerb runs.

**4. Trimming.** Three older pictures are no longer downloaded, and stains are drawn only near the rider.

![Four streets, before on the left and after on the right. The pale, clean sidewalks and roads become grey and worn, with leaves in the gutter.](../images/pass-1/worn-ground/streets-before-after.jpg)

*Before and after, on four streets. Every mark is made up.*

## What went wrong

**1. Streets that went dark in the distance.** Far ground uses simpler drawing, so it needed the new greys too. Claude's change darkened those colours twice. In the pictures taken from the chair, Claude had passed it as right. A picture from high above showed black roads and dark green grass beyond a sharp line. The tests had all passed. There is a test for that kind of slip now.

**2. Leaves across a ramp.** The rule for leaves followed every kerb, so it also ran across the foot of the ramps. Leaves there could look like something in the way. Now it skips every low part of a kerb, and a test looks at each heap.

**3. A test that was wrong three times.** That same test first found too few ramps, then a heap that wasn't there. Each time the test was at fault and not the street. Claude looked at the numbers for one corner before changing anything.

**4. One lost picture, and the whole look was gone.** On one visit a single picture didn't arrive, and the game fell back to its plain look. It was Claude's small test server that had dropped it, but a player's connection could do the same. The game now asks a second time.

**The lesson:** look from where the player never goes. A mistake that hides at eye level can be obvious from above.

## How we checked it
- **From the chair and from above,** on every group of streets, beside the same views of the old version.
- **The chair:** the map files didn't change at all, so kerbs, ramps and walls are as they were.
- **Flicker:** the same view was drawn eight times, each turned by a hair. The road close to you flickers about a third as much as it did. The sidewalk is about the same. This is a measurement, and not proof that it feels better.
- **Speed:** a frame takes about 0.4 thousandths of a second longer, on an Apple M1 Mac. Short rides on five routes held 60 frames a second.

## What changed
Every street has the worn ground. A setting turns it down, or off. The choices are 250 to 262 in the [decision list](../decisions.md).

I approved the look on the first stretch, and then on every street, on 28 December 2026. The trees were still summer green above autumn leaves when this was built. Later that day I asked for fall colours, and for the kinds of trees that grow on the Green (decisions 267 to 271). The other streets followed, with most kinds guessed from a tree's height (decisions 272 to 276).

## Exercise: darken a colour twice

You need Python 3. You don't need the project. Screens store colours in a way that suits the eye, and games turn them into amounts of light before they work with them. This shows what happens if that is done twice. Save it as `twice.py`, then run `python3 twice.py`.

```python
def to_light(v):
    return (v / 255) ** 2.2

def to_picture(light):
    return round(255 * light ** (1 / 2.2))

for name, grey in {"road": 116, "sidewalk": 168, "ramp": 196}.items():
    once = to_picture(to_light(grey))
    twice = to_picture(to_light(grey) ** 2.2)
    print(name, "- chosen:", grey, " once:", once, " twice:", twice)
```

1. Which surface changes most?
2. Would white (255) or black (0) have shown the mistake?

<details>
<summary>Answers</summary>

1. The road, from 116 to 45. The sidewalk goes from 168 to 102, and the ramp from 196 to 143.
2. Neither. White stays 255 and black stays 0. **Test colours with a middle grey.**

</details>

## To take away
- **Ask for a small piece first,** and say that the rest waits for your yes.
- **Say what must not change** as clearly as what must.
- **Replace a list of places with a rule** when you go from one street to many. Then look for the spots where the rule is wrong.
- **Look from above as well as from the seat.**
