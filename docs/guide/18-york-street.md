# 18. York Street, and closing the loop

*Claude wrote this in my voice, from the project's records, and I approved it on 28 December 2026. The work was done on 28 December 2026.*

**In short:** I asked for York Street up to Elm Street. Claude suggested one street more, so that I wouldn't have to turn round at the end. The streets were straight again, and the tools were ready. The mistakes were in small things: a wall as thin as a book, a tree in the middle of a sidewalk, and a road that isn't a road.

## Words you need

| Word | Meaning |
|---|---|
| Outline | The line round a building's plan, seen from above |
| Sliver | A piece of a shape that is far too thin to be real |
| Tag | A label on something in OpenStreetMap, such as "closed to cars" |

## The goal
Ride from the medical school up York Street to Elm Street, and get back without turning round.

## The prompts

**Typed:**

```text
Can we next do from the intersection of York and Cedar, travel down York all the way to York and Elm.
```

**It names both ends.** Claude could answer at once that the first 114 metres were already built, and that about 740 were new.

| The button | What it promised |
|---|---|
| **York plus Elm link** | "About 17 MB. York, then Elm back to College, so it makes a loop. Measure, stop" |

## What happened

**1. A suggestion I hadn't asked for.** York Street would have ended at Elm Street. Claude pointed that out, and offered 282 metres of Elm Street, back to College Street, for about 4 MB more. I took it.

**2. The usual order.** Claude fetched only the missing strips, 15 MB in the end. It traced the paint from the state's 2023 photos, placed the signs and meters from the city's records, and laid out the lanes for the cars.

**3. Trees from two sources.** The 2023 heights show anything tall, so they gave 176 likely places. That includes lamp posts and wires. Claude kept 85, each one a tree that the photo shows too.

![Left: York Street from the south, passing under a wide parking garage. Right: a stone arch between two red-brown halls, with a path leading through.](images/york-garage-and-gate.jpg)

*The garage over York Street, and the arch from Elm Street into Old Campus. The space under the garage is a guess. So is the open gate.*

**4. Looking at every junction.** Claude drew our map beside the photo, block by block, and compared them by eye before it rode anything.

## What went wrong

**1. A list cut in the wrong place.** The kerbs are kept in one long list, and each new area starts at a number in it. Claude was one off. One side of York Street was measured with another street's ruler, and its parked cars stood across the kerb. A check that asks "is every parked car on the road?" stopped the build.

**2. A wall that wasn't there.** Under the parking garage, a wall about 11 centimetres thin crossed each sidewalk. The garage's outline and the parts that cross the street didn't quite meet, and a sliver was left between them. In this game a wall stops the chair, so it would have been a made-up barrier, on both sides of the street. Claude found it while looking for a way through. The same thing had happened under a footbridge in [chapter 17](17-the-medical-school-block.md), and was fixed there by hand. Now the builder removes such slivers itself.

**3. A road that isn't one.** The state's map shows High Street as road north of Elm Street too, so the sidewalk stopped at a kerb without a ramp. A test ride got stuck there. OpenStreetMap calls that part a walk, closed to cars, and the photo shows the sidewalk running straight across. So did we, after that.

**4. Trees in the way.** Three trees stood in the middle of a narrow sidewalk and left too little room. The photo shows them close to the kerb. They were up to a metre off.

**5. A garage with office windows.** The state lists the garage by its owner, so our rules had given it the windows and shop glass of a public building. It had been like that since chapter 17. Now it has plain walls, like the other garages.

**6. Things that opened by themselves.** The game used to end at the gates of Old Campus on Elm Street. Once the sidewalk outside was built, one gate was simply an open arch, and beside the other the chair could roll down past the steps. A test that says "there is no way out here" noticed. The arch stays open, which is a guess, because the map has a gate there but doesn't say when it is open. The way round the steps is closed by two short walls that are on the map.

**The lesson:** three of these six were barriers that don't exist. They came from tiny errors in good data, not from guesses. The way to find them is to ask a simple question of every new street: can the chair get from one end to the other?

## Then, four well-known buildings

Two more buttons, one after the other:

| The button | What it promised |
|---|---|
| **Plan York's landmarks** | "I look for free photos of its well-known buildings; no building yet" |
| **Build the best four** | "I download 8 photos (about 9 MB), build, measure speed, then stop" |

Claude found free photos good enough to build from for seven buildings, and I took the best four: Rudolph Hall with the Loria Center, the Repertory Theatre, the art gallery and Harkness Tower. It worked as in [chapter 11](11-landmarks.md): widths and heights from the state's 2023 data, shapes from the photos.

![Left: a pale block with ordinary windows at a street corner. Right: the same corner with rough concrete towers and bands of dark glass.](images/york-rudolph-before-after.jpg)

*Rudolph Hall, before and after. The colours are guesses.*

**Four more mistakes, all Claude's:**

1. **The buildings that weren't there.** The first rebuild took four minutes and changed nothing. A check on the way in had refused the new records, and the rebuild carried on without them. Claude noticed because it expected new steps to be in the way, and there were none.
2. **A wall you could ride through.** The low wall on Chapel Street is in the photo, and it was drawn. Nobody had told the chair about it. The first test looked only at the corners of each shape and missed it. A stricter one looked all over each face, and found it.
3. **A barrier with no evidence.** The same test showed the chair bumping into buttresses on a side of the theatre that no photo shows. Claude had guessed them for looks. They are gone.
4. **Six arches where there are five.** Claude saw it when it put the photo beside the picture from the game.

**The lesson:** what you see and what stops the chair are two separate lists. Something can be missing from either one, so check them against each other.

## Then, the small things in the same photos

The photos for the buildings also showed the street in front of them. Claude had drawn red hydrants, grey meters and a blue bus sign, all guesses. The photos showed yellow hydrants, meters with silver tops, and a plain cream bus sign. I pressed a third button:

| The button | What it promised |
|---|---|
| **Match the photos** | "Yellow hydrants, and meters and signs like the 2025 photo. Blue paint stays" |

The same photo shows no blue paint on the ground at the reserved space. I had already decided to keep the paint, and I kept it.

**The lesson:** a photo you fetched for one thing may answer three other questions. Look at the edges.

Then came a fourth button:

| The button | What it promised |
|---|---|
| **Fix stone walls** | "Give the colleges on York the stone seen in photos, not guessed brick" |

The computer had guessed brick or stone for each college by chance, half and half, and got several wrong. The photos settled it. Claude's first stone colour was too golden beside the photos, so it was made greyer. A photo of one wing now speaks for a whole college, which is better than chance but still partly a guess.

![York Street and the corner of Elm Street, before and after](../images/pass-1/york-street/stone-colleges-before-after.jpg)

## How we checked it
- **The old streets first:** no building, tree or traffic light on them had changed. The ground had moved by up to 6 centimetres in one spot, near the corner of Elm and College Streets.
- **From end to end:** a program rode both sidewalks of York Street and both of Elm Street, each way, and tried the kerbs with nitro.
- **The walls:** every spot in Old Campus that a chair can reach was tried, to see that the steps can't be passed.
- **Speed:** an automatic ride along both streets held 60 frames a second, and the slowest frame took 17.8 milliseconds. With the four buildings added, the same ride still held 60, and one frame took 33.3 milliseconds. The older streets were as fast as before. The first view took about a tenth of a second longer. This was on an Apple M1 Mac.

## What changed
You can ride one long loop now: College Street, South Frontage Road, York Street and Elm Street. The choices are 230 to 249 in the [decision list](../decisions.md).

I approved these streets and the four buildings on 28 December 2026. The 46 new ramp records are all guesses, and so is the height of the garage above the road. The other well-known buildings have general fronts for now.

## Exercise: find the wall that isn't there

You need Python 3. You don't need the project. Save this as `slivers.py`, then run `python3 slivers.py`.

```python
import math

# Corners in metres, going round each shape
shapes = {
    "garage": [(0, 0), (40, 0), (40, 30), (0, 30)],
    "sliver": [(40, 0), (40.1, 0), (40.1, 3), (40, 3)],
    "kiosk": [(50, 0), (52, 0), (52, 2), (50, 2)],
}

for name, corners in shapes.items():
    area = edge = 0
    for (x1, y1), (x2, y2) in zip(corners, corners[1:] + corners[:1]):
        area += (x1 * y2 - x2 * y1) / 2
        edge += math.dist((x1, y1), (x2, y2))
    width = 2 * area / edge
    print(name, "- area:", round(area, 1), " width, roughly:", round(width, 2))
```

1. One of these shapes would stop a wheelchair, but isn't a real thing. Which one, and how do the numbers show it?
2. Suppose you remove everything with an area under 5 square metres. What else would you lose?
3. Which is the better rule here: a small area, or a small width?

<details>
<summary>What you should see</summary>

```text
garage - area: 1200.0  width, roughly: 17.14
sliver - area: 0.3  width, roughly: 0.1
kiosk - area: 4.0  width, roughly: 1.0
```

1. The sliver. Nobody builds a wall 10 centimetres thick and 3 metres long beside a garage, and calls it a building.
2. The kiosk, which is real.
3. The width. **A rule that removes things should be as narrow as you can make it.** Ours also looks only near places where something crosses above a road. A thin garden wall somewhere else may be real.

</details>

## To take away
- **Say where you want to start and stop,** and let the helper point out what would make it better.
- **Ask of every new street: can I get from one end to the other?**
- **When the same mistake comes back, fix the rule and not just the place.**
- **Two sources are better than one,** even for a tree.
