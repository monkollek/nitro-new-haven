# 9. Street fixtures and road markings

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** I asked for signs, meters, lights and hydrants, and hoped there was official information on where they stand. For some there was. For others there was nothing, so we had to decide what a guess is allowed to do. The answer became a firm rule: **a guess may be seen, but it must never block the chair.**

## Words you need

| Word | Meaning |
|---|---|
| Fixture | Anything fixed to the street, such as a sign, meter or hydrant |
| Record | A list somebody keeps, such as the city's list of parking meters |
| Terms of reuse | What the owner of the data lets you do with it |
| Aerial photo | A photo of the ground taken from a plane |
| Tracing | Drawing over a photo to get the position of a line |

## The goal
Fill the street with what you'd expect to see there, using real positions wherever a record exists.

## The prompts

**Typed.** The hydrant is on my list twice.

```text
can we add street fixtures:

1. Street name signs
2. One way signs
3. parking signs
4. parking meters
5. traffic lights
6. fire hydrants
7. bus stops and bus shelters
8. fire hydrant


I'm hoping there is official information on where these things are located
```

| The button | What it promised |
|---|---|
| **Whole loop** | "Download city meter and bus stop records (under 0.2 MB), build, measure, stop" |

**Typed,** once the fixtures were in:

```text
Can we add road markings:

1. Center line for two way driving and noting which streets are one way.
2. Parking spots relative to the parking meter
```

**"I'm hoping there is official information" did a lot of work.** It told Claude to look for records first, before drawing anything.

## What happened

### Part 1: who knows where things are?
Claude counted first and downloaded nothing. This is what it found:

| Fixture | Is there a record of the place? | What we did |
|---|---|---|
| Parking meters | Yes, the city's | Used it |
| Bus stops | Yes, the city's | Used it |
| Hydrants | Yes, OpenStreetMap's | Used it |
| Traffic lights | Which junctions, but not where the poles stand | Guessed the poles |
| Signs | Names, directions and time limits, but no places | Guessed the places |
| Bus shelters | A consultant's list, with no terms of reuse | **Left them out** |

The city's map server had a hydrant list too. It wasn't in the city's public catalogue and gave no terms, so we didn't use it. **Being able to open a file isn't the same as being allowed to use it.**

### Part 2: may a guess stop the chair?
The project's rules say never to invent a barrier. A guessed pole in the middle of a real sidewalk would be exactly that. So:

- **Recorded things are solid.** 198 meters, 12 bus stops and 19 hydrants stop the chair.
- **Guessed things aren't.** You roll straight through a guessed sign pole. It looks odd, and it's honest.

### Part 3: reading the paint
No record had the road markings, so they were traced from the state's 2023 aerial photo, using pictures already saved for [the map check](02-check-the-map-first.md). Each line is marked `traced`, `faint` or `guessed`. Yellow means two-way here, and white means one-way.

![Left: a sidewalk with parking meters, a sign and traffic lights. Right: a one-way street with white arrows.](images/meters-and-arrows.jpg)

*Left: meters on Chapel Street, from the city's list. Right: arrows on Elm Street, traced from the photo.*

Then each meter got a parking space. The city gives a point and not a shape, so the sizes are guessed.

## What went wrong
1. **Some meters stood in the road.** The city's points were up to 2.4 m away from our kerbs. Each one moved to the nearest free spot behind the kerb, and its record says how far it went.
2. **A sign cut through a traffic light.** The one-way plate went right through the signal box. Plates now hang to the side.
3. **Meters lost their parking spaces.** Claude looked for room only behind each meter. Looking in front as well fixed some of them. About 20 on the loop still have none, because a ramp, a crossing or a hydrant is in the way.
4. **Elm Street was too narrow again.** [Chapter 7](07-round-the-green.md) found one missing strip of road, and this was another, 2 m wide. Three things agreed that it was road: the heights, the meters standing along it, and the cars parked on it in the photo.
5. **Some arrows couldn't be checked,** because that part of the photo was in shadow. We left them out.
6. **The federal sign manual's website was down.** Our signs are our own drawings, close to the standard ones. We couldn't confirm at the source that those designs are free to use.

**One thing we left out on purpose:** the photo shows a mural of large letters on Temple Street. The rules say no modern public art, so that stretch is plain road.

## How we checked it
- **All the riding tests again,** now with 229 solid posts in the way. The chair still got everywhere.
- **By eye,** in every street.
- **Against the photo,** for the paint.
- **Speed.** Both changes were too small to measure: about 4.1 ms a frame before and after.

## What changed
The street could now tell you its name, its direction and how long you may park. The choices are 83 to 99 in the [decision list](../decisions.md).

**Still open.** Claude asked me what colour the hydrants are, whether the streets are still one-way, which stops have a shelter, and whether rolling through a guessed pole bothers me. I don't have answers on record. As of 27 December 2026, I haven't given the fixtures or the markings their final approval.

## Exercise: how far did we move things?

You need the project folder and Python 3, but not the game.

1. In the project folder, make a file called `moves.py` with this in it:

   ```python
   import csv, re
   moves = []
   for row in csv.DictReader(open('data/barriers/fixtures-city.csv')):
       moved = float(re.search(r'moved ([\d.]+) m', row['note'])[1])
       moves.append((moved, row['type'], row['note']))
   moves.sort()
   print(len(moves), 'posts. Middle one moved', moves[len(moves) // 2][0], 'm')
   print('more than 1 m:', sum(m[0] > 1 for m in moves), ' more than 2 m:', sum(m[0] > 2 for m in moves))
   for m in moves[-3:]: print(m)
   ```

2. Guess how far a typical post was moved. Then run it:

   ```bash
   python3 moves.py
   ```

3. Look at the last three lines. Would you still make those posts solid? Write down your reason.
4. Delete the file when you have finished.

<details>
<summary>What you should see</summary>

There are 307 posts, because College Street was added after this chapter. The middle one moved 0.5 m. 55 moved more than 1 m, and 11 moved more than 2 m. The furthest is a bus stop, at 5.7 m.

**There's no right answer to step 3.** We kept them solid, because the city does record a post there. But a post that moved 5 m is really a guess about *where*, so you could fairly say it shouldn't stop anyone. What matters is that the distance was written down, so that you can ask.

</details>

## To take away
- **Ask for official information first,** and count it before you download it.
- **Check that you're allowed to use it.**
- **Decide what a guess may do.** Ours may be seen, and may never block.
- **Write down every nudge.**
- **When two sources disagree, look for a third.**
