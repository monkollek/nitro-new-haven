# 12. What the rider noticed

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 26 December 2026.*

**In short:** all the tests passed, and the sidewalk was crooked. I noticed it while riding past the new halls. This chapter is about what a person finds that tests don't, about a fix that matched the measurements better and that I still didn't want, and about giving a rider an easy way to say "here".

## Words you need

| Word | Meaning |
|---|---|
| Cross slope | How much a sidewalk tilts sideways. |
| Smoothing | Averaging each height with its neighbours, to remove bumps and noise |
| To revert | To go back to an earlier saved version |
| Coordinates | Two numbers that name one exact spot |
| Debug display | Extra numbers on screen that help to find faults |

## The goal
At first there wasn't one. I was riding, and something looked wrong.

## The prompts
All four were typed.

**1. The report**

```text
I noticed when I did the roll through the area that the footpath in front of the new Halls that you added were tilted and trees were planted in the footpaths themselves. Can you please fix that.
```

**2. It wasn't finished**

```text
Still tilted at the grass between sidewalk and the Halls on College Street. Can you please check?
```

**3. Undo it**

```text
I don't like the fix. Let's just go back to what we had there before the fix and we can come back and fix in the future once I have someone look at this area in New Haven for me.
```

**4. Better tools.** This one came with three screenshots, which aren't shown here.

```text
Okay can we work on three display fixes

1. The top left debug display (see image). Can you also include map coordinates that you understand so if there is an issue, I can give you the map coordinates where the issues are.
2. I would like a map in the bottom left corner like the example image so I know exactly where I am in New Haven.
3. The menu in the top right (see image) is too big and intrusive. Can we just have something in the top right that indicates a key that opens the complete options/menus.
```

**None of these uses a technical word, and they didn't need to.** Each one says what I saw and where. The third also says what should happen later, and that turned out to be useful.

## What happened

### Part 1: the tilt and the trees

![Two views of the same sidewalk. Left: it slopes sideways, and a tree stands on the paving. Right: it is flat, and the tree stands in the grass.](images/sidewalk-before-after.jpg)

*College Street, before and after.*

**The tilt was real, and it was Claude's mistake.** A steep grass bank rises right behind that sidewalk. The builder smoothed the ground by averaging heights over a few metres, so part of the bank got mixed into the paving.

It had been there since the loop was built. The new halls only gave me a reason to look that way.

| Sideways slope | In the game | After the fix | Real, 2023 |
|---|---|---|---|
| Typical | 9% | 4% | 3% |
| Steepest parts | 20% | 7% | 6% |

The fix changed what counts. Roads and sidewalks now decide the shape of the ground, and lawns hardly matter.

**The trees came from the map.** OpenStreetMap can put a tree a metre or more from its real place, which was enough to plant 13 of them in the paving. Claude *had* checked them, but it had asked only whether the chair could squeeze past. Nine on College Street moved into the grass strip by the kerb, and their new places are estimates.

### Part 2: the fix I didn't want
I wrote that the grass was still tilted. Claude compared it with the laser heights and found that I was right: the lawn was typically 42 cm off. It built the shape the measurements show, a short steep bank and then a flat lawn. Now it was only 3 cm off.

**By the numbers, this was a great success. I didn't like it, and I asked to go back.**

What I disliked about it is **not recorded**. Claude didn't argue. It undid the change the same day and checked that the map matched the earlier version exactly. Then it wrote three questions for someone to answer on the spot, and a note to leave that lawn alone until then.

There was good reason to wait. The laser shows the ground rising more than a metre almost straight up beside Farnam Hall. It can't say whether that is a bank or a wall.

### Part 3: a way to say "here"
"In front of the new Halls" is a long stretch. So I asked for coordinates I could send, a small map, and a menu that didn't get in the way.

![The game with a panel of numbers in the top left, a round map in the bottom left and a small menu key in the top right.](images/coordinates-and-map.jpg)

*Top left: the place and the direction I'm facing. Bottom left: the map. Top right: one small key.*

If I stop beside a problem and send the first two lines, Claude can go straight to the spot.

## What went wrong
1. **The tests asked the wrong question.** "Can the chair get past?" was true. "Would a sidewalk look like this?" was never asked.
2. **The first fix stopped at the edge of the paving.** The lawn beside it still sloped, so I had to write again.
3. **Measured isn't the same as wanted.** The second fix was closer to the measurements, and I still didn't want it.
4. **Removing buttons nearly broke a promise.** The map's licence wants a credit on screen or one click away, and the Credits button had been doing that job. Claude checked before removing it. A small "© OpenStreetMap" now sits beside the map.
5. **"Esc" means nothing on a phone,** so that label is hidden on touch screens.

## How we checked it
- **Two new tests:** one for sidewalks that tilt, and one for trees in the paving. Every fault I find should leave a test behind.
- **The undo** was compared with the old version, file by file.
- **The rest of the loop,** because the new smoothing touched all of it. On Chapel Street, half of the paving moved by less than 2 cm, and none of it by more than 11 cm.

## What changed
The sidewalk by the halls is close to level. The lawn beside it is still the gentle slope I asked for, and it's still waiting for a visit. The choices are 142 to 149 in the [decision list](../decisions.md).

A bigger report of mine came next: the game was making me feel sick. That's [chapter 13](13-motion-sickness-and-the-camera.md).

## Exercise: how averaging bends a sidewalk

You only need Terminal and Python 3, not the project.

This is a walk from the road to the halls, with one height for each metre. The road and the paving are flat. Then the grass climbs 1.5 m.

1. Save this as `smear.py`:

   ```python
   # Height of the ground every metre, in cm, walking from the road to the halls
   ground = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50, 100, 150, 150, 150, 150]
   kind   = 'RRRRRRPPPPGGGGGG'   # R road, P paving, G grass

   def smooth(weights, reach=3):
       result = []
       for here in range(len(ground)):
           total = parts = 0
           for there in range(max(0, here - reach), min(len(ground), here + reach + 1)):
               weight = weights[kind[there]]
               total += weight * ground[there]
               parts += weight
           result.append(round(total / parts))
       return result

   for name, weights in (('all the same  ', {'R': 1, 'P': 1, 'G': 1}),
                         ('paving counts ', {'R': 1, 'P': 1, 'G': 0.01})):
       paving = smooth(weights)[6:10]
       print(name, 'paving heights:', paving, ' tilt:', max(paving) - min(paving), 'cm')
   ```

2. The real paving is perfectly flat. Guess what averaging does to it.
3. Run it:

   ```bash
   python3 smear.py
   ```

4. Change `0.01` to `0.2` and run it again.

<details>
<summary>What you should see</summary>

- **All the same:** the paving goes 0, 7, 21, 43 cm. A flat sidewalk now climbs 43 cm from one side to the other.
- **Paving counts:** 0, 0, 0, 1 cm. The bank has almost no say.
- **With 0.2:** 0, 2, 6, 13 cm. That's better than the first, but still a tilt in a sidewalk that is really flat.

The averaging did what it was told. **The mistake was letting a lawn vote on the shape of a sidewalk.**

</details>

## To take away
- **Ride it yourself,** and say what looks wrong in your own words.
- **Turn each thing you notice into a test.**
- **Ask the question a person would ask,** not only the one that is easy to test.
- **You may turn down a correct answer.** Save it, go back, and write down what you'd need to know.
- **Make it easy to point at a place.**
