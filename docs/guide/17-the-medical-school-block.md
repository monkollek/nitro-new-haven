# 17. The medical school block

*Claude wrote this in my voice, from the project's records, and I approved it on 28 December 2026. The work was done on 27 December 2026.*

**In short:** I asked for the block round the medical school, four more streets that aren't on the grid. The new problem was the angle: tools made for straight streets had to learn slanted ones. The other new thing was riding *under* buildings. Most of the faults showed up in pictures, or when Claude compared the game with the photos. The automatic tests missed them.

## Words you need

| Word | Meaning |
|---|---|
| Grid | Streets that cross at right angles, like the lines on squared paper |
| Along and across | Two measurements that place anything on a street: how far down it, and how far to the side |
| Underside | The bottom of something above you, like a bridge |
| Notch | A small bite out of an edge |

## The goal
Ride all the way round the block, on streets with the same details as College Street, and under the buildings that cross them.

## The prompts

**Typed, for the block:**

```text
Can you do the block contained by college, congress, cedar st, york st, frontage rd. This represents the main buildings of Yale medical school.
```

**It names the edges.** Five street names leave no doubt about what is inside. It also says why the place matters.

| The button | What it promised |
|---|---|
| **Build the whole block** | "Download about 20 MB, build all four streets in full detail, measure, then stop" |

**Typed, after the block was built:**

```text
Can we do some iconic buildings in the medical school block we just did. I want to start with the Sterling Hall of Medicine.
```

| The button | What it promised |
|---|---|
| **Build the whole hall** | "Download 4 photos (9.1 MB), build front and both wings, measure, then stop" |
| **Plan the next buildings** | "Look for free photos of the block's other main buildings; no building yet" |
| **Build all four** | "Download 5 pictures (about 15 MB), build all four, measure speed, then stop" |

**Typed, for the block next door:**

```text
Can you next do the cedar st, gilbert st, Howard ave, Congress ave block
```

| The button | What it promised |
|---|---|
| **Block and laboratory** | "Download about 15 MB, build all four streets, correct the laboratory, measure, stop" |

## What happened

**1. A look first.** College Street was already done, so four sides were left, about 740 metres. Claude listed the sizes of the missing map pieces, about 20 MB, and what it would have to guess. Then it waited for my answer.

**2. Only the missing strips.** Nothing we already had was downloaded again. That kept the download small, and it meant that the old streets were still built from the same files.

**3. A ruler for each street.** Our tools placed things by "metres from College Street" and "metres from Chapel Street". That works on a grid. Cedar Street and Congress Avenue are slanted, so each new street got its own line to measure along. The old streets kept their old way of measuring.

**4. Under the buildings.** The map says that Cedar Street passes under two connections between buildings, and that York Street passes under a parking garage. It doesn't say how high they are, so the space underneath is a guess, and marked as one.

![A street with trees, parked cars and meters, passing under a brick building.](images/medical-cedar.jpg)

*Cedar Street. That the building crosses the street comes from the map. Its brick walls and the height of the opening are guesses.*

**5. General fronts.** We found no record of what these buildings are made of. Claude also told me there were almost no free photos, which turned out to be wrong. So they got general windows and guessed walls to begin with.

![The same block from above, twice. Left: plain boxes. Right: windows, trees, painted roads and a round drive in front of the hospital.](images/medical-above.jpg)

*From above, before and after.*

**6. One real building.** I chose Sterling Hall of Medicine. Claude found four free photos, from 2007 to 2025. It matched one of them to the state's height measurements, which gave the sizes of the front's windows and columns to about 30 centimetres. The photos hardly show the wings, so most of their windows are guesses.

![The hall from Cedar Street, twice. Left: a plain block. Right: a curved stone front with four columns, a gable and a green dome.](images/sterling-hall.jpg)

*Sterling Hall of Medicine, before and after. The shape comes from photos and measurements. The colours are guesses.*

**7. A ramp we had missed.** Claude's plan told me: "I couldn't see a ramp." While measuring, it found one. It is in the corner of the 2012 photo, in the photo from the air, and in the ground heights: a gentle slope beside one of the arches, leading behind the planting to the front door. Now the chair can ride up it.

**8. Four more, with very different evidence.** Two buildings, a laboratory with a stone screen at its corner and the hospital's main front, had clear photos from 2024. A third had only two photos from the air. The fourth had one page of a book from 1922. All four are in the game, but not equally sure. Where nothing shows the building from the street, Claude drew no step, ramp or door.

![The corner of Cedar Street and Congress Avenue, twice. Left: a plain brown block. Right: a striped brick and stone tower behind a low stone screen.](images/anlyan-center.jpg)

*The Anlyan Center, before and after. You can now ride through the screen to the glass.*

**9. The block next door.** Four more streets, about 520 metres, go round the Anlyan Center. The tools now knew slanted streets, so this went faster. The best source for the building's other sides was a photo from the air that we already had. A new photo also showed that the laboratory was wrong, so Claude corrected it.

## What went wrong

**1. The garage didn't cross the street.** The map's outlines only had its two ends, on either side of York Street. The road had open sky above it. The tests passed. Claude saw it in a picture, then found the crossing parts in the photo and in the 2023 heights.

**2. The tilted sidewalk came back.** One side of York Street leaned by up to 18%. It was the same fault that I had found by the halls on College Street ([chapter 12](12-what-the-rider-noticed.md)): steep ground next to the sidewalk had been smeared across it. This time Claude measured every new sidewalk before I rode it.

**3. Some trees stood in the sidewalk.** Claude had guessed their places. The photo showed them in a planting bed.

**4. A ramp faced a wall.** The state's map calls the ground there a road, right up to a building. The photo shows where the sidewalk really ends, so the ramp moved.

**5. A kerb had a bite out of it,** about a metre deep. Two pieces of the state's map didn't quite meet.

**6. "Almost no free photos."** Claude had searched too quickly the first time. A second search, for one building by name, found four good ones.

**7. "I couldn't see a ramp."** It was there, at the edge of a photo that Claude had already looked at. In a game about riding a wheelchair, that is the last thing to miss.

**8. A gap beside the porch.** The new terrace had a 90-centimetre gap in its edge, where the chair could drop into a flower bed. Rides steered at random found it.

**9. The same mistake again, and a pot in the way.** At the next building, a planting bed stopped short of the stone screen behind it, and left a gap to fall through. Random rides found that too. A plant pot stood in the middle of the opening, and the chair could have driven straight through it. The photo showed the right place for both.

**10. A building corrected the day it was built.** Claude had told me that no photo showed the laboratory from the street. There was one, from 2025. The real building has small square windows and dark glass at street level. Ours had long dark slots.

**11. A bridge that wasn't in the plan.** A footbridge crosses Congress Avenue. Claude's plan hadn't mentioned it. When it was first built, a thin piece of its outline stood in the sidewalk below and stopped the chair. A test ride found it.

**12. Buildings that changed far away.** Claude had written in the notes that no building on a finished street had changed. Then it checked, and that was wrong. Nine buildings outside the new block had a new height, and one of them had changed by more than 8 metres. It was the random numbers from [chapter 16](16-space-sources-and-rebuilding.md) again. The new map pieces had shifted the numbers used for the old ones. Now the old pieces go first, and new ones can't disturb them.

**The lesson from all of them:** a map can be right in general and wrong in one place. Tests only find the mistakes you thought of. So measure, and also look.

## How we checked it
- **The old streets first:** their ground had moved by 1 mm at most.
- **The new sidewalks:** a program rode them, and tried the kerbs at normal speed and with nitro. The steepest sideways lean is now 11.5%, like the real ground there.
- **Speed,** on my laptop: 4.9 ms a frame on the old loop, before and after. The new streets take 4.4 ms. A ride round the block held 60 frames a second.
- **The block next door:** its streets take 4.6 ms a frame, and a ride round it held 60 frames a second. The first block now takes 4.3 ms instead of 4.1.
- **The hall:** a program rode up the ramp to the front door and back, and drove at the steps and walls with nitro. The hall made no difference to speed that we could measure.

## What changed
There is a second loop to ride, joined to College Street, and a third one beside it. The choices are 198 to 226 in the [decision list](../decisions.md).

I approved both blocks and their main buildings on 28 December 2026. Their 40 new corner ramps are all guesses, and so are the walls of every building except the hall, the four that came after it, and one more that photos show in red brick. I don't know yet whether the hall's own ramp is the usual way in.

## Exercise: a ruler for a slanted street

You need Python 3. You don't need the project. Save this as `slanted.py`, then run `python3 slanted.py`.

```python
import math

start, end = (0, 0), (60, 80)      # a slanted street: metres east, metres north
things = {"tree": (28, 29), "hydrant": (2.8, 10.4), "sign": (66, 88)}

length = math.dist(start, end)
east, north = (end[0] - start[0]) / length, (end[1] - start[1]) / length
print("The street is", length, "metres long")
for name, (x, y) in things.items():
    x, y = x - start[0], y - start[1]
    along = x * east + y * north
    across = x * north - y * east          # to the right is positive
    print(name, "- along:", round(along, 1), " across:", round(across, 1))
```

1. The road reaches 3 metres to each side of the line. The sidewalks go from 3 to 6 metres. Which things stand on a sidewalk, and on which side?
2. One thing isn't on this street at all. How can you tell?
3. Change `end` to `(100, 0)`, a street that runs straight east. What do "along" and "across" become?

<details>
<summary>What you should see</summary>

```text
The street is 100.0 metres long
tree - along: 40.0  across: 5.0
hydrant - along: 10.0  across: -4.0
sign - along: 110.0  across: 0.0
```

1. The tree is on the right-hand sidewalk, and the hydrant is on the left-hand one.
2. The sign is 110 metres along, but the street ends at 100.
3. "Along" becomes the metres east. "Across" becomes the metres north with the sign turned round, because north is to your left when you face east. **On a straight street you don't notice the ruler. That's why our tools worked until a street was slanted.**

</details>

## To take away
- **Name the edges of what you want.**
- **When you add something new, leave the old way of working alone** if it still works.
- **Keep a list of your old mistakes.** The same one will come back in a new place.
- **Look at pictures, even when every test passes.**
- **Check a sentence before you write it down,** above all one that says nothing has changed.
- **"I couldn't find it" is not "it isn't there".** Ask where the search looked.
