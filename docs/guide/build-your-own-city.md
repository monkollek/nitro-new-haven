# Build your own city

*Claude wrote this in my voice, from the project's records, and I approved it on 27 December 2026.*

> **Nobody has tried this on a second city yet.** These steps come from what worked in New Haven. Where I describe another city, it is advice, not something we have proved.

## What you can reuse
Claude searched the code for New Haven street and place names, to see what is tied to this city.

| Part | Tied to New Haven? |
|---|---|
| Driving, kerbs, nitro, cameras, controls, sound | No street or place names found |
| Drawing and loading tiles | Hardly at all |
| Menus, starting places, credits | Yes, but only names and text to replace |
| The method: get, check, shape, pack, ride | No |
| Downloads | Yes. Three state, university and city services, each with its own format |
| Coordinates | Yes. Connecticut's own grid, measured in feet |
| Shaping the ground and streets | **Yes, deeply.** It measures along Chapel Street and expects a straight grid |
| Hand corrections and landmark models | Completely |

So the game carries over better than the map does. Expect to rebuild most of stages 1 to 3 in [the pipeline](how-the-pipeline-works.md).

**One small test.** Claude gave the program that finds our study area four different New Haven streets. It worked, but only when they were listed in order round the block. In any other order it stopped, because streets that are side by side in the list must meet. It has not been tried on streets outside New Haven, or on ones that curve.

## Before you start
- **Pick one street you know well.** Ours was one stretch of Chapel Street, with two sidewalks and three junctions. You need to be able to say "that's wrong" without looking it up.
- **Check your computer.** Ours is a laptop with an Apple M1 chip and 16 GB of memory. The project folder, with all its tools and pictures, grew to nearly 1 GB.
- **Know that AI tools cost money.** I haven't included what this project cost.

## The steps

Do them in order, and stop to look after each one. The prompts are **new suggestions**, based on ones that worked here. Nobody has tested these exact words.

### 1. Write the brief
[Chapter 0](00-planning-before-code.md) shows how. Say what you want, what you don't want, and what comes first when two goals clash.

### 2. Find the maps
You need three things. Everything else can wait.

| You need | Look for | If you can't find it |
|---|---|---|
| Streets and sidewalks | [OpenStreetMap](https://www.openstreetmap.org/copyright), which covers the world | Trace them from an aerial photo whose licence allows it |
| Building outlines | Your state, county or city's open data | OpenStreetMap, or [Overture Maps](https://overturemaps.org/) |
| Ground height | Your state or country's lidar, or "elevation model" | A flat street, clearly labelled as flat |

If a building has no measured height, count its floors. We use 3.2 m a floor and mark it as a guess.

> Here is my street: [name, city]. Find open data for streets, building outlines and ground height. For each one, tell me who made it, its date, its licence and its size. Don't download anything yet. Tell me what is missing.

### 3. Check the licences
Read each licence yourself. Three questions matter:
- May I change it and share the result?
- Must I give credit, and in what words?
- Must anything I make from it stay open? For databases made from OpenStreetMap, yes. We keep that data in separate files.

If you can't find any terms, don't use it. **We used nothing from Google Maps, Google Earth or Street View.** This is what we did, not legal advice.

### 4. See if the layers line up
This is the step beginners skip. Maps can use different grids, and even different versions of latitude and longitude. You can look up your area's grid at [epsg.io](https://epsg.io/).

![Two pictures of one crossing from above. Before the correction, the map lines sit about a metre off the real edges. After it, they fit.](images/alignment-before-after.jpg)

*Chapel and Temple Streets. The coloured lines are maps, drawn over the state's 2023 aerial photo. Map lines: State of Connecticut and © OpenStreetMap contributors.*

> Before building anything, draw every layer over an aerial photo of my street. Measure how far apart they are. If they don't match, explain why in plain language, and fix it in one place only.

**Move on when** the outlines sit on the real edges, and you have a list of what is missing.

### 5. Make it fun with no map at all
Build your vehicle in an empty yard with a few boxes and kerbs. If it isn't fun there, a city won't help.

> Build a flat test yard with kerbs, ramps, a slope and a narrow gap. No real map yet. Put every driving number in one file, each with a note, so I can change them.

### 6. Build one street
Plain boxes for buildings. No windows, signs or cars.

> Turn the checked layers into one street I can ride, with plain buildings. Mark everything that is guessed. Look at it yourself, from the street and from above, before you tell me it works.

**Move on when** you recognize the street by its shape alone.

### 7. Ride it, and write down what's wrong
Tests find broken rules. Only you know the place. We added a coordinates display to our game so I could say exactly where a problem was.

> At [coordinates], the sidewalk tilts, and it doesn't in real life. Find out why before you change anything. Then check whether the same mistake happens anywhere else.

### 8. Then grow, one area at a time
Download, build, check, and only then start the next. Measure the speed before and after everything you add. Details come last: we added windows, signs, cars and landmarks after the streets worked.

## Be careful with
- **Other people's privacy.** Property records often include owners' names. We asked only for each building's outline, year and use.
- **Barriers.** If you show steps, kerbs or missing ramps at a real place, someone may believe you. Mark every guess, and never invent one.
- **Free map servers.** They are shared. Ask for a small area, once, and keep the file. OpenStreetMap has [rules for this](https://operations.osmfoundation.org/policies/api/).
- **Logos, real shop names and modern art.** We left them out.
- **Your disk.** Ask for the size before every download.

## Exercise: one crossing, no code

1. Choose a crossing you can visit safely.
2. Find it on [OpenStreetMap](https://www.openstreetmap.org/) and write down what the map says about it.
3. Go and look. Is there a ramp at each corner? Where are the trees and signs? Write the date next to each answer.
4. Sort your notes into three lists: **the map is right, the map is wrong, the map doesn't say.**

Your third list is the most useful. In New Haven, kerb ramps were on it.
