# How this city was made

*Claude wrote this in my voice, from the project's records, and I approved it on 27 December 2026.*

This is the story of a small browser game where you ride a rocket wheelchair through the real streets of New Haven, Connecticut. I use an electric wheelchair, and I'm not a game developer. I described what I wanted, and Claude, an AI, wrote the code. This guide shows how, mistakes included, so you can try it with a place you know.

![The game: a rider in a teal wheelchair on a sidewalk beside a brick building, with parked cars and a parking meter on the right.](images/the-game.jpg)

## Where to start

| If you want to | Read |
|---|---|
| Turn an idea into a plan | [Chapter 0: Planning before code](00-planning-before-code.md) |
| Find out what a map doesn't know | [Chapter 2: Check the map first](02-check-the-map-first.md) |
| Make something fun before making it pretty | [Chapter 3: The chair in a test yard](03-the-chair-in-a-test-yard.md) |
| Settle questions, and change your mind well | [Chapter 4: Changing computers, and eight questions](04-changing-computers-and-eight-questions.md) |
| Turn maps into a street, and find the faults | [Chapter 5: One real street](05-one-real-street.md) |
| Measure speed honestly | [Chapter 6: Fast and clean](06-fast-and-clean.md) |
| Grow in steps, and make it nicer | [Chapter 7: Round the Green](07-round-the-green.md) |
| Make buildings from thin records | [Chapter 8: Building fronts](08-building-fronts.md) |
| Use city records, and decide what a guess may do | [Chapter 9: Street fixtures and road markings](09-street-fixtures-and-road-markings.md) |
| Use other people's work, and test your tests | [Chapter 10: Cars and sounds](10-cars-and-sounds.md) |
| Model well-known buildings from drawings and photos | [Chapter 11: Landmarks](11-landmarks.md) |
| Report a problem, and turn down a fix | [Chapter 12: What the rider noticed](12-what-the-rider-noticed.md) |
| Reopen a decision, and find out what is really slow | [Chapter 14: Old Campus](14-old-campus.md) |
| Extend your city, and choose between sources | [Chapter 15: College Street to Congress](15-college-street-to-congress.md) |
| Free up space, and make it all again | [Chapter 16: Space, sources and rebuilding](16-space-sources-and-rebuilding.md) |
| Leave the grid, and ride under buildings | [Chapter 17: The medical school block](17-the-medical-school-block.md) |
| Close a loop, and find walls that aren't there | [Chapter 18: York Street](18-york-street.md) |
| Change a look: a small piece first, then everywhere | [Chapter 19: A worn road and sidewalk](19-worn-ground.md) |
| Ask for a new move, with its tests | [Chapter 20: A donut](20-a-donut.md) (draft) |
| Film your game, and agree on it first | [Chapter 21: A trailer](21-a-trailer.md) (draft) |
| See how maps become streets | [How the pipeline works](how-the-pipeline-works.md) |
| Make your own | [Build your own city](build-your-own-city.md) |
| See a problem found, measured and fixed | [Chapter 13: Motion sickness and the camera](13-motion-sickness-and-the-camera.md) |

**To look things up:** the [prompt library](prompt-library.md), the [decision log](decision-log.md) and the [glossary](glossary.md).

## What was made
- About 650 m of College Street, two blocks round the medical school, York Street up to Elm Street, a full loop round the New Haven Green, and a university courtyard, all built from public maps
- 33 landmark buildings, modelled one by one
- Parked and moving cars, all invented
- A chair that does 45 mph and is still stopped by a kerb

The finished game is small: a player downloads about 3.6 MB before the first street appears.

## What it took
- **Planning:** ten messages in an ordinary Claude chat.
- **Building:** 25 to 28 December 2026, with Claude Code, an AI tool that can write and run programs.
- **My part:** more than 60 messages in the main building session. About two thirds were a button press, choosing between options that Claude had written.
- **Checks:** more than 200 automatic tests, run again and again.
- **My computer:** a laptop with an Apple M1 chip and 16 GB of memory.
- **Money:** AI tools cost money. I haven't included how much.

**Four days sounds quick, so be careful with that number.** It doesn't count the planning chat, and the finished parts aren't all reviewed.

## What isn't finished
- Nobody has checked the kerb ramps in person. Every one we added is marked as a guess.
- Nobody has tried it on a real phone.
- I haven't reviewed every part yet.
- It covers only part of downtown.

## How to read this
- **"I"** is me, the owner of the project. **"Claude"** is the AI. **"We"** is both.
- A page that Claude drafted says so at the top. I wrote Chapter 0.
- My prompts are quoted exactly, spelling mistakes included. Anything taken out is marked `[removed: ...]`.
- **"Not recorded"** means we don't know, and we didn't make up a reason.
- Every other page ends with something to try.
- Chapter 0 says "curb" and the other pages say "kerb". They are the same thing.

## Please note
This is not for navigation or for planning an accessible route. Records may be out of date, and some details are guessed. It is not connected to or endorsed by the City of New Haven, or anyone else named here.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), and the State of Connecticut. The full list is in [SOURCES.md](../../data/SOURCES.md).
