# Outline for the guide: how this city was made

**Approved by the owner on 27 December 2026.** Written so far: [chapter 0](00-planning-before-code.md), by the owner, and the sample, [chapter 13](13-motion-sickness-and-the-camera.md), approved on 27 December 2026. Also approved that day: the [front page](README.md), [how the pipeline works](how-the-pipeline-works.md) and [build your own city](build-your-own-city.md), and chapters [2](02-check-the-map-first.md), [3](03-the-chair-in-a-test-yard.md), [4](04-changing-computers-and-eight-questions.md), [5](05-one-real-street.md), [6](06-fast-and-clean.md), [7](07-round-the-green.md), [8](08-building-fronts.md), [9](09-street-fixtures-and-road-markings.md), [10](10-cars-and-sounds.md), [11](11-landmarks.md), [12](12-what-the-rider-noticed.md), [14](14-old-campus.md), [15](15-college-street-to-congress.md) and [16](16-space-sources-and-rebuilding.md), and the [prompt library](prompt-library.md), the [decision log](decision-log.md) and the [glossary](glossary.md). Approved on 28 December 2026: chapters [17](17-the-medical-school-block.md), [18](18-york-street.md) and [19](19-worn-ground.md). Waiting for review: chapter [20](20-a-donut.md).

For a beginner who wants to build their own city. The chapters say "I" for the owner, who asked for the game, and "Claude" for the AI that wrote the code. A chapter that Claude drafted says so at the top. This outline says "the owner".

## Rules for every page
- Only what the evidence shows. A missing reason is written "not recorded", and the owner is asked.
- The owner's prompts are quoted exactly, spelling included. Anything taken out is marked `[removed: what kind of thing]`.
- Each prompt is labelled: **typed**, **pasted**, or **button**. Claude wrote the words on the buttons, and the owner chose them.
- Mistakes and dead ends stay in.
- Plain words. Every technical word is explained the first time and listed in the glossary.
- Other people's material is linked, not copied.
- At most two pictures a chapter, under 100 KB each, reused from `docs/images/` where possible.

## The evidence

| Evidence | Covers | State |
|---|---|---|
| Session transcript | 25 to 27 December 2026: from the handoff, before M2, to now | Here, kept privately outside the project. 63 messages from the owner: 20 typed, 4 pasted, 39 buttons |
| Version history | 57 saved versions, from M0 to now | Complete |
| `PASS_0_BRIEF.md` | The idea, the rules and milestones M0 to M3 | Complete |
| The handoff notes | What M0 and M1 delivered, and choices turned down | Complete, but written afterwards. Kept privately |
| `docs/decisions.md` | 217 numbered decisions, most with reasons | Complete |
| `docs/coverage.md`, `performance.md`, `comfort.md`, two plans | Measurements | Complete |
| `docs/images/` | 96 pictures, M0 to College Street | Good. No picture shows the comfort camera |
| Usage record in the transcript | Tokens, time and list-price cost | Here |

**Missing**
1. **The transcript of M0 and M1.** They were made in an earlier session on another computer. Without it, those two chapters can say what was built and decided, but not quote the prompts or show most dead ends.
2. **The planning chat.** The owner's chapter 0 says the brief came from ten messages in an ordinary Claude chat, and quotes them. The chat itself is not here, so nobody has checked those quotes against it.
3. **Where the four pasted prompts were drafted.**
4. **Some of the owner's reasons,** mostly behind button answers. They will be marked "not recorded".
5. Nobody has checked the ramps, or ridden the game on a phone. The guide will say so.

## Part 1: the story, one chapter per milestone

Every chapter has the same parts: goal, the actual prompts, what happened, what went wrong, how it was checked, what changed, and one exercise.

| # | Chapter | What the reader learns | Mistakes and dead ends to show | Main evidence |
|---|---|---|---|---|
| – | Start here (an unnumbered front page) | What was made, what it took, what you need, how to read this | | Usage record, README |
| 0 | **Planning before code (written by the owner)** | Turning a vague idea into a brief | Laptop space, old software and motion sickness, all missed in planning | The owner's file, brief |
| 1 | Not used | Its subject, the idea and the brief, is now chapter 0. The other numbers stay as they are | | |
| 2 | M0: check the map first | Finding open data and testing whether layers line up | OpenStreetMap was a metre off. No source records a single kerb ramp | Coverage report, decisions 1 to 10 |
| 3 | M1: the chair in a test yard | Making it fun to drive before building a city | Little recorded. Transcript missing | Handoff, decisions 11 to 17 |
| 4 | Changing computers, and eight questions | Handing work over, and settling questions before building | A decision made without full context, then reversed | Transcript, decisions 18 to 25 |
| 5 | M2: one real street | Turning map data into ground, kerbs and buildings | Drawing faults found by looking at pictures | Transcript, decisions 26 to 34 |
| 6 | M3: fast and clean | Loading a city in pieces, and measuring speed honestly | A stutter with an uncertain cause. WebGPU tried and not chosen | Performance report, decisions 35 to 42 |
| 7 | Round the Green | Planning a bigger area in steps, then photo ground and trees | A road strip missing from the state's data | Pass 1 plan, decisions 43 to 61 |
| 8 | Building fronts | General styles by age and use, and recorded or guessed walls | Ten doors planned from the map, then dropped: all ten faced a courtyard | Fronts plan, decisions 62 to 82 |
| 9 | Street fixtures and road markings | Using city records and aerial photos | Meters with no room for a space | Decisions 83 to 99 |
| 10 | Cars and sounds | Using other people's work with credit. Made-up traffic, labelled as such | Models left out for looking real or carrying lettering | Decisions 100 to 109 |
| 11 | Landmarks | Measuring a building from old drawings and photos | The builder silently lost 15,000 square metres of ground. A test caught it | Decisions 110 to 140 |
| 12 | What the rider noticed | Riding finds what tests miss | Tilted sidewalk. Trees in the paving. A fix the owner disliked, then undone | Decisions 142 to 149 |
| 13 | **Motion sickness and the camera (the sample chapter)** | Measuring before fixing | The seated view still caused sickness after the first fix | Comfort notes, decisions 150 to 156 |
| 14 | Old Campus | Opening a closed area, and redoing a building with better evidence | A slow ride that turned out not to be the game | Decisions 157 to 165 |
| 15 | College Street to Congress | Extending the city with less downloading | Wrong outlines and floor counts | Decisions 166 to 179 |
| 16 | Space, sources and rebuilding | Being able to make it all again | A rebuild command that quietly changed 12 building heights | Decisions 141 and 180 to 183 |
| 17 | The medical school block | Streets off the grid, and riding under buildings | A garage that stopped short of the street. The tilted sidewalk, again. Buildings that changed far away | Decisions 198 to 226 |
| 18 | York Street, and closing the loop | Taking a suggestion, and asking whether you can get from one end to the other | Walls as thin as a book. A walk that the map called a road | Decisions 230 to 236 |
| 19 | A worn road and sidewalk | Trying a look on a small piece, then turning places into rules | Far streets darkened twice, seen only from above. Leaves across a ramp | Decisions 250 to 262 |
| 20 | A donut | Asking for a move so clearly that every line can be tested | Dust nobody could see. A test run that saved its own settings | Decisions 279 to 290 |
| 21 | A trailer | Agreeing on still pictures before making a film | A camera that flew through leaves. A chair that lost its colour | Decisions 291 to 293 |

## Part 2: reference

- **Prompt library.** The owner's prompts by purpose: starting, setting limits, asking for a plan, reporting a problem, turning down a fix, asking for evidence. Each has the exact words, its label, what it led to, and a blank version to reuse.
- **Decision log.** About 30 decisions that shaped the game: the choice, who made it, why, what was turned down, and whether it was reversed. It links to `docs/decisions.md` for the rest.
- **How the pipeline works.** From a map download to a street you can ride, one step at a time, with a drawing of the flow.
- **Build your own city.** Choose one street, find open data, check its licence, line up the layers, build, ride, measure. It lists what is tied to New Haven: coordinates, the state's data, street names and hand corrections. **This has not been tried on a second city, and the page will say so.**
- **Glossary**, and **credits and links**.

## Order of writing
1. Chapter 13, as the sample. Stop for review.
2. The front page, the pipeline page and "build your own city", because they help a beginner most.
3. The other chapters in order, a few at a time.
4. The prompt library and decision log, collected from the finished chapters.

From now on, each new milestone's chapter is drafted when the milestone ends.
