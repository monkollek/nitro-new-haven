# Prompt library

*Claude collected this from the project's records, in my voice, and I approved it on 27 December 2026.*

These are my own prompts, sorted by what they were for. Each one shows my exact words, what happened next, and a blank version for you to fill in.

- **Typed** means I wrote it in the chat. **Pasted** means it was drafted somewhere else first. Where is not recorded.
- **Button** means that Claude wrote the words and I chose them.
- `[...]` shows where I left part of a long prompt out. The chapter has the rest.
- **The blank versions are new.** They're based on prompts that worked here, but nobody has tested them.

Before we began this guide, I had sent 63 messages in the building session: 20 typed, 4 pasted and 39 buttons. So most of my part was choosing, and that only works if the choices are clear.

## What the useful ones have in common
1. **They say what I saw,** not what I think is wrong in the code.
2. **They say where to stop.** 15 of the 39 buttons promise to stop.
3. **They say what must not change.**
4. **They ask what's guessed** before anything is built.
5. **They're allowed to be short.** "Can we do all three at once?" is a whole prompt.

## Starting

### Begin with the notes, not the work
**Typed**

```text
Read HANDOFF.md, CLAUDE.md and PASS_0_BRIEF.md. Don't start M2 yet. First:

1. Restore the version history from history.bundle using the steps in the handoff, without changing or losing any current files.
2. Install only what's needed to run and test the game. Skip the optional map tools, and tell me the size before downloading.
3. Run the tests, then open the game in the Browser pane and compare it with the M1 pictures in docs/images.
4. Tell me what works, what doesn't, and the fps.
5. Then take me through the eight open questions one at a time, with your recommendation for each.
```

**What it led to:** The game ran on the new computer, and eight open questions were settled before anything was built. See [chapter 4](04-changing-computers-and-eight-questions.md).

**Blank version:** *Read [your notes]. Don't start [the next job] yet. First get it running, tell me what works and what doesn't, and then take me through the open questions one at a time, with your recommendation for each.*

### Say what to look for, and what to do later
**Typed**

```text
Can we now do College street all the way to Congress and apply similar details as what we have done for the streets already built. On second pass we will put more details on any iconic buildings.
```

**What it led to:** The whole street first, and four well-known buildings afterwards. See [chapter 15](15-college-street-to-congress.md).

**Blank version:** *Can we now do [place], with the same details as [finished place]? On a second pass we'll do [the harder part].*

## Setting limits

### Ask for something nice, and name the cost
**Typed**

```text
Before we go on to the next steps. I like to work on thes block(s) a bit more and make it nicer. 

Can we try to use some of the relevant assets from surfaces and skies from this web site?
https://bikenyc.netlify.app/credits/

However, we will need to test it's impact on performance if we do this.
```

**What it led to:** Photo ground and sky, a switch between the old look and the new one, and a speed test of both. See [chapter 7](07-round-the-green.md).

**Blank version:** *I'd like [improvement]. But we need to test what it does to [speed / size / comfort].*

### Put the most important rule at the top
**Pasted, part of a longer prompt**

```text
We're at 969 MB of a 1 GB limit. Free up space safely, and don't delete anything until I approve.
[...]
If unsure, use (c).
```

**What it led to:** A list sorted by what can come back, and nothing deleted. The full prompt is in [chapter 16](16-space-sources-and-rebuilding.md). In it, (c) means "irreplaceable".

**Blank version:** *We're at [number] of [limit]. Fix it safely, and don't [the step you can't undo] until I approve. If unsure, treat it as [the careful choice].*

### Stop in the middle
**Button**

> **Pause here**
> Everything stays as it is until you come back to it

**What it led to:** Nothing was half-finished, and I got a list of what was waiting for me.

**Blank version:** *Pause here. Leave everything as it is, and tell me what is waiting.*

## Asking for a plan

### Ask what will happen
**Typed**

```text
What will happen on Pass 1?
```

**What it led to:** An explanation first. Then a written plan in five steps, each with its size. See [chapter 7](07-round-the-green.md).

**Blank version:** *What will happen in [next stage]?*

### A plan, and nothing else
**Button**

> **Write the plan**
> I split Pass 1 into steps with sizes and questions; I build nothing yet

**What it led to:** The plan for the bigger map. I approved it before anything was built.

**Blank version:** *Split [job] into steps, with the size of each and the questions I need to answer. Build nothing yet.*

### Try it on one piece first
**Button**

> **Approve, try one block**
> I take my recommendations, get the ages, build south Chapel, then stop

**What it led to:** One block with windows, to ride before the rest was done. See [chapter 8](08-building-fronts.md).

**Blank version:** *Do [one small part], and then stop so I can look.*

## Asking for evidence

### Hope for a record, and say so
**Typed**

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

**What it led to:** City records for the meters and bus stops. Signs and light poles without a record were marked as guessed. See [chapter 9](09-street-fixtures-and-road-markings.md).

**Blank version:** *Can we add [things]? I'm hoping there is official information on where they are.*

### What would you have to guess?
**Button**

> **Trinity Church next**
> I look for free sources and tell you what I'd have to guess; no building yet

**What it led to:** A list of what was known, what was missing and how big the download was. We used the same question for the landmarks after it. See [chapter 11](11-landmarks.md).

**Blank version:** *Look for free sources for [thing], and tell me what you'd have to guess. No building yet.*

### Forbid invented reasons
**Pasted, part of a longer prompt**

```text
- Use only evidence. Quote my prompts exactly, apart from marked redactions. If a reason wasn't recorded, write "not recorded" and ask me. Never invent one.
- Include mistakes and dead ends.
```

**What it led to:** This guide.

**Blank version:** *Use only evidence. If something wasn't recorded, write "not recorded" and ask me. Never invent it. Include the mistakes.*

### Ask the simple question
**Typed**

```text
At the moment how big is the downloadable game? I'm worried it's too big for people to download it.
```

**What it led to:** The finished game was 7.5 MB. The big number I'd been hearing was the workshop, not the game. See [chapter 16](16-space-sources-and-rebuilding.md).

**Blank version:** *How big is [the thing people get]? I'm worried that [your worry].*

## Reporting a problem
You don't need technical words. Say what you saw, and where.

### What I saw, and where
**Typed**

```text
I noticed when I did the roll through the area that the footpath in front of the new Halls that you added were tilted and trees were planted in the footpaths themselves. Can you please fix that.
```

**What it led to:** Two real faults, both of them missed by the tests. See [chapter 12](12-what-the-rider-noticed.md).

**Blank version:** *When I [did this], I noticed that [what looked wrong] at [place]. Can you please fix that?*

### It isn't finished
**Typed**

```text
Still tilted at the grass between sidewalk and the Halls on College Street. Can you please check?
```

**What it led to:** A second look at the same place, and I was right. See [chapter 12](12-what-the-rider-noticed.md).

**Blank version:** *Still [wrong] at [exact place]. Can you please check?*

### Point out a gap
**Typed**

```text
We have done Phelps Hall but on that side of the block we still haven't done Bingham Hall, Welch Hall, Lawrance Hall and Farnam Hall.
```

**What it led to:** Four more halls, so that the row was complete. See [chapter 11](11-landmarks.md).

**Blank version:** *We have done [this one], but on that side we still haven't done [these].*

### Offer a clue you're not sure of
**Typed**

```text
"The stutter in the first automatic ride is still unexplained. If you see it, run `npm run measure` and keep the numbers." Note: for this I think I closed my laptop then reopened it. This may have contributed!
```

**What it led to:** A likely cause for a stutter that Claude couldn't explain. It was never proven. See [chapter 6](06-fast-and-clean.md).

**Blank version:** *About [the unexplained problem]: I think I [did something] at the time. That may have contributed.*

### Say when it happens, and when it doesn't
**Pasted, part of a longer prompt**

```text
- It happens when the third-person camera rotates. Going straight feels
  fine, even with nitro and full detail.
- It began as we added map detail. Plain boxes were fine.
[...]
Do the parts in order. STOP after each one, explain the results in plain
language, and wait for my go-ahead.
```

**What it led to:** Measurements first, which showed the camera turning at up to 170 degrees a second. The full prompt is in [chapter 13](13-motion-sickness-and-the-camera.md).

**Blank version:** *It happens when [this]. It doesn't happen when [that]. It began when [change]. Check first, and don't fix anything until I've seen the results.*

## Changing your mind, or saying no

### Take back your own decision
**Typed**

```text
"you've already ruled out riding under a building. If we build the outline exactly as mapped, though, a wall blocks the sidewalk. That would be a barrier we have no evidence for." 

I was mistaken and take it back now that I have full context. I think the building overhangs the side walk so it's okay that the wheelchair can go under it. My bad!
```

**What it led to:** The sidewalk stays open under the building. See [chapter 4](04-changing-computers-and-eight-questions.md).

**Blank version:** *I was mistaken about [decision], and I take it back now that I know [new fact].*

### Turn down a fix
**Typed**

```text
I don't like the fix. Let's just go back to what we had there before the fix and we can come back and fix in the future once I have someone look at this area in New Haven for me.
```

**What it led to:** The change was undone the same day, and kept in the history. A list of questions waits for someone to visit. See [chapter 12](12-what-the-rider-noticed.md).

**Blank version:** *I don't like this. Please go back to how it was before. We can come back to it once [what you'd need to know].*

### Good enough
**Typed**

```text
I think it's fine for now. We can always revisit this in the future
```

**What it led to:** The seated view was recorded as accepted "for now", and not as finished. See [chapter 13](13-motion-sickness-and-the-camera.md).

**Blank version:** *I think it's fine for now. We can revisit it later.*

### Keep it
**Button**

> **Keep it as it is**
> I mark the cars as approved in the notes, and build nothing new

**What it led to:** The cars were marked as approved, and nothing else was touched. See [chapter 10](10-cars-and-sounds.md).

**Blank version:** *Keep it as it is. Write down that I approved it, and build nothing new.*

## If you only keep one
> Tell me what you know, what you'd have to guess, and how big it is. Don't build anything yet.

That one is new too. It's the pattern behind most of the others.
