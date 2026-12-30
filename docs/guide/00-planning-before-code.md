# Chapter 0: Planning before code

**What you'll learn:** how to turn a vague idea into a brief that an AI coding tool can build from.
**What you need:** an AI chat and a place you know well. No coding.
**What it produced:** [`PASS_0_BRIEF.md`](../../PASS_0_BRIEF.md), the file that started the build.

I had never used Claude Code before this project, and I'm not a game developer. So I started in an ordinary Claude chat and wrote no code there. I sent ten messages, and the last one was a question about how to use the file it gave me.

This chapter shows those messages, what came back, and where we changed our minds. My prompts are quoted exactly, typos included. Claude's answers are summarized.

---

## The idea

I had been playing with bikeNYC ("Ride a bike through New York"), a browser game built from public map data. I wanted the same thing for New Haven, Connecticut. Its credits page listed its data sources and software, but I wanted to know how the pieces fit together, and how to do it myself.

That is also why this guide exists.

## The conversation

### 1. Start from something that already works

> I would like to do something like bikeNYC but for the city of New Haven, CT. I would like to use this chat to plan and learn every aspect before moving it to Claude code. For starters can you let me know how the following is used to help build the NYC city as 3D?

Below that, I pasted the game's credits, which list every data source.

**What I learned:** none of those sources is a 3D model. Each supplies one kind of fact, such as an outline, a height or a year. A script combines the facts, and code builds the shapes:

1. Take a building's **footprint**, its flat outline on a map.
2. Pull it upward to its recorded height. This is called **extruding**.
3. Set it on the ground at the right elevation, so hills work.
4. Add a style, a roof colour and a ground floor.

Claude then matched each New York source to a New Haven one, which also showed what was missing. We found no New Haven dataset for curbs. That gap shaped the rest of the project.

**Why this worked:** a credits page is close to a parts list. Asking "what does each part do, and what is my city's version?" gave me a research plan in one message.

### 2. Say what it is, and what it isn't

Claude asked whether I cared most about a faithful city, a fun game, or a guided tour.

> just something I can ride a scooter through a faithful New Haven. I have a few more questions for planning.

One sentence removed missions, scoring and story from the plan.

### 3. Make it yours

> I change my mind, I want a electric wheelchair as that's what I use! Also, I like to share so we need to be careful people don't sue our ass!

This was the most important message in the chat, for two reasons.

**The wheelchair gave the game a point of view.** Sidewalks, curb ramps and slopes went from background detail to the centre of the design.

**Raising sharing early changed the rules while that was still cheap.** We agreed to:

- stay away from Google Maps and Street View for tracing or modelling
- use invented shop names, and no logos or brands
- leave out modern public art and murals
- show no real people or licence plates
- say clearly that the game is not for navigation or accessibility planning

These were precautions, not legal advice. If you plan a wide release, ask a lawyer.

### 4. Understand the tools before choosing them

> Tell me more about these software and how they can be used to make bikeNYC load blazing fast and run so smooth!

I pasted the four libraries from the credits:

| Library | Its job |
|---|---|
| **earcut** | Fills map outlines with triangles, because graphics cards draw triangles |
| **meshoptimizer** | Makes 3D shapes smaller and quicker to draw |
| **fflate** | Unzips files in the browser |
| **three.js** | Draws the world |

**What I learned:** the libraries alone don't make a game fast. The speed comes from doing the heavy work before anyone plays, loading only what is nearby, and giving the graphics card a few large jobs instead of many small ones.

Claude hadn't seen bikeNYC's code, and said so. It was describing how these tools are normally used.

### 5. Start small

> I would like to do this iteratively. First of all pick downtown New Haven around the green so perhaps 4 blocks around it and check out if it works and looks okay, then build from there. Have generic facades on the building for the first pass then go back and put more details on the iconic buildings. Is this a good idea?

Claude agreed, and suggested starting smaller still, with a single street. Each pass got a test to meet before moving on:

| Pass | Build | Move on when |
|---|---|---|
| 0 | One street, plain buildings, working wheelchair | Driving feels right and the map data lines up |
| 1 | The Nine Squares (downtown), plain | You can find your way by shape alone |
| 2 | Generic building styles | It feels like New Haven and runs smoothly |
| 3 | Iconic buildings, one by one | You recognize them immediately |
| 4 | Lighting, signs, sound, seasons | I'd happily share it |
| 5 | More neighbourhoods | Each new area reuses the same process |

**Why this worked:** the "move on when" column guards against polishing one building while the basics are wrong.

### 6. Question the data

> Are we gonna use open street map and overture to do this?

Partly. This short question changed the plan. For New Haven, Connecticut's own 2023 survey looked better for building heights and the ground, because it was measured by laser. OpenStreetMap was still the best fit for streets and paths. Overture could wait until shop types mattered.

It also raised a trap: the state data and OpenStreetMap use **different coordinate systems**. If they aren't converted to match, buildings can end up in the road.

### 7. Make it fun

> So for the electric wheelchair I think I want to make it a little more fun and not as realistic as New Haven itself. I want it to go as fast as a bike and have a nitro turbo boost!

So the city is faithful and the chair is ridiculous: 15 mph cruising, 30 mph on nitro.

This broke an earlier assumption. Claude had said a slow wheelchair would leave plenty of time to load the city. Now the game had to load at least 300 metres ahead, which is about 22 seconds at top speed.

### 8. Protect the point of the game

Claude had just suggested that nitro could jump curbs. Then I wrote:

> Regarding high curbs and other accessibility issues. I like to leave that in as a way to subtlely educate people that this is shared with.

Claude withdrew its suggestion. If a rocket gets you over every barrier, there is nothing to learn. The rule became the heart of the game:

> **You have a 30 mph rocket wheelchair, and a six-inch curb still stops you.**

Two more rules followed. The game never explains itself, so there are no pop-ups or lectures. And it never invents a barrier at a real place: every record is marked `confirmed`, `mapped` or `guessed`.

### 9. Ask for the brief

Claude asked which real barriers to include.

> I'm actually not sure. Can we figure it out later. Let's start on Pass 0. Can you give me a very detailed prompt so I can use in Claude Code for it to build stuff for me and any additional instructions I should be aware. Include all the details we have discussed so far and not forget the js libraries I like to use as I want something as efficient as bikeNYC.

"Figure it out later" is a fine answer if the plan has somewhere to put it. Ours was a **test yard**, a made-up place where every kind of barrier could be tried without claiming anything about a real street.

### 10. Ask the beginner question

> how do I pass PASS_0_BRIEF.md to it? just in the chat promt with the text? Sorry this is my first time :o(

You put the file in the project folder and mention its name. This was the suggested first message to Claude Code:

> Read PASS_0_BRIEF.md in full. Give me a short plan and any questions that truly block you. Then do milestone M0 only, and stop for my review.

---

## What makes the brief work

Read the [full brief](../../PASS_0_BRIEF.md) alongside this list.

- **It ranks the principles.** When two goals conflict, the tool knows which one wins.
- **It says what not to build.** The out-of-scope list is as useful as the feature list.
- **It checks the data first.** Milestone M0 contains no game, only a report on what data exists and whether it lines up.
- **Each milestone has a "Done when" and a stop.** I review before anything is built on top.
- **It asks for honesty.** Missing data must be reported, never quietly replaced with something made up.
- **It says who I am.** "I am not a professional game developer" gets plainer explanations.

## Where we changed our minds

| First idea | Changed to | Why |
|---|---|---|
| Scooter | Electric wheelchair | It's what I use |
| Realistic speed | Bike speed plus nitro | More fun |
| Nitro jumps curbs | Nothing jumps curbs | It would erase the message |
| OpenStreetMap and Overture for buildings | Connecticut's 2023 data first | Heights measured by laser |
| Choose real barriers now | Test yard first | I wasn't sure which to pick |

Two of these reversed Claude's own suggestions: realistic speed, and jumping curbs. Treat what an AI proposes as a draft. You know what your project is for.

## What planning missed

- **My laptop.** Nobody asked about disk space. Claude Code's local workspace needed 17 GB that I didn't have, so the first milestones were built in the cloud.
- **Old software.** My Mac had version 16 of Node.js, the program that runs the project's tools. The project needed 22.12 or newer.
- **Motion sickness.** We planned to let players turn off camera shake, but didn't think about the camera *rotating*. Once the game had more detail, it made me feel ill. That gets [its own chapter](13-motion-sickness-and-the-camera.md).

If I did it again, I'd add this to the first message: *"Here is my computer, its free disk space, and anything that makes games hard for me to play."*

---

## Try it yourself

Pick a place you know well, small enough to walk across in five minutes. Send these one at a time, and answer the questions that come back before moving on.

1. *"I want to build a small 3D browser game set in [place]. I want to plan before writing any code. Here is the credits page of a similar project: [paste]. What does each source do, and what is the equivalent for my area? Tell me what's missing."*
2. *"My computer is [model, free disk space]. My experience is [level]. I plan to [share it / keep it private]. What does that change?"*
3. *"What is the smallest version that would tell us whether this works? Give each stage a test for moving on."*
4. *"What are we assuming that could turn out to be wrong? How would we check each one cheaply?"*
5. *"Write a detailed brief for an AI coding tool. Include ranked principles, what is out of scope, data sources with licences, milestones with a 'Done when', and a stop for my review after each one."*

Then read the brief and find **one thing you disagree with**. If you can't find anything, look harder.

**Expect a different result from mine.** The same prompts won't give the same answers twice. The habits are what carry over: start from something that works, begin small, question the data, and keep hold of the point.

## Data sources to start from

Links and licences change, so check them yourself before relying on them.

- [OpenStreetMap](https://www.openstreetmap.org/copyright): streets and paths worldwide. Credit is required, and shared databases built from it must stay open.
- [Overture Maps](https://overturemaps.org/): buildings and places worldwide.
- [Connecticut building footprints](https://geodata.ct.gov/datasets/ctmaps::2d-building-footprints): outlines only. Our heights came mostly from the state's 2023 laser survey, and a few from its 3D building model.
- [Connecticut 2023 aerial photos and elevation](https://maps.cteco.uconn.edu/data/flight2023).
- Elsewhere, search for your state, county or city name plus "GIS open data", "lidar" or "building footprints".
