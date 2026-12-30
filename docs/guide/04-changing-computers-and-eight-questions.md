# 4. Changing computers, and eight questions

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** the project moved from a computer in the cloud to my own laptop, and to a new Claude session that remembered nothing. A written handoff carried it across. Then, before building the real street, we settled eight open questions one at a time. In one of them I found that an earlier decision of mine was wrong, and took it back.

## Words you need

| Word | Meaning |
|---|---|
| Handoff | A document written for someone who has seen none of the work so far |
| Session | One conversation with Claude. A new one starts with no memory of the last |
| Version history | Every saved version of the project, so that any change can be undone |
| Git | The program that keeps the version history |
| Overhang | The upper floors of a building sticking out over the sidewalk |
| Override | A small file where we correct the map by hand, with a reason |

## The goal
Carry on from the same place without losing anything, and build nothing new until the open questions were answered.

## The prompts
These are my exact words.

**Prompt 1. Typed.** It started the new session.

```text
Read HANDOFF.md, CLAUDE.md and PASS_0_BRIEF.md. Don't start M2 yet. First:

1. Restore the version history from history.bundle using the steps in the handoff, without changing or losing any current files.
2. Install only what's needed to run and test the game. Skip the optional map tools, and tell me the size before downloading.
3. Run the tests, then open the game in the Browser pane and compare it with the M1 pictures in docs/images.
4. Tell me what works, what doesn't, and the fps.
5. Then take me through the eight open questions one at a time, with your recommendation for each.
```

**Prompt 2. Typed,** in answer to question 2. The first part quotes what Claude had just written.

```text
"you've already ruled out riding under a building. If we build the outline exactly as mapped, though, a wall blocks the sidewalk. That would be a barrier we have no evidence for." 

I was mistaken and take it back now that I have full context. I think the building overhangs the side walk so it's okay that the wheelchair can go under it. My bad!
```

**The other seven were buttons.** Claude wrote the words, and I chose them.

| # | Question, shortened | The button I pressed | What it promised | Claude's suggestion? |
|---|---|---|---|---|
| 1 | When should M2, the real street, start? | **After the questions** | "Hold M2 until all eight are settled, then ask you for a final go" | Yes |
| 3 | Which building outlines should we use? | **Separate buildings** | "Use the file that splits neighbours, with the brief's file as a check" | Yes |
| 4 | Which real barriers should the game show? | **None for now** | "Build real kerbs and assumed ramps only; add barriers once confirmed" | Yes |
| 5 | Can anyone check the 24 ramps? | **Yes, but later** | "Start M2 with guessed ramps; I make a one-page checklist for the visit" | Yes |
| 6 | May we use a university group's street tree list? | **Build without it** | "M2 uses OpenStreetMap and lidar trees; I draft a request you can send" | Yes |
| 7 | How were the sound, the seated view and one-handed play? | **All good** | "I record all three as approved and leave M1 as it is" | No. Claude suggested a five-minute try first |
| 8 | How should M2 open on my computer? | **Double-click starter** | "I add a small file in M2 that runs npm run dev and opens the game" | Yes |

My reasons for these answers are **not recorded**, because a button has nowhere to write one.

## What happened

**Moving house.** Claude read the handoff, checked what was on my laptop and told me the size of the download: 35.6 MB. Then it ran all 55 tests and compared the game with the old pictures. It ran at 60 frames a second.

**Eight questions, one at a time.** Each came in the same shape: what we know, what Claude suggests, a reason for and a reason against. After the eighth, Claude put all the answers in one table and asked for a final go. Answering question 1 had not been a yes to start building.

**Question 2, the building over the sidewalk.** On the south side of Chapel Street, the map showed a sidewalk running underneath a building. I had already said no to that, and the handoff had my words: "Going under a building doesn't make any sense." So Claude suggested moving the wall back, out of the way.

But the question also explained the evidence. The building's outline reaches almost to the kerb. The laser found a roof about 10 m above the sidewalk. That sounds like upper floors hanging over a covered walkway. With that in front of me, I took my decision back.

**The new answer is closer to the evidence.** Moving the wall would have made a neat street that was wrong.

## What went wrong

1. **I had decided too early.** My first answer was reasonable, but I didn't have the full picture. What I had been shown the first time is **not recorded**.
2. **Claude suggested the wrong fix.** It treated my old decision as final and planned around it, although its own notes said that nobody had confirmed the plan. Laying out the evidence is what saved us.
3. **The handoff's instructions didn't work.** They used `git`, and my laptop didn't have a working copy. Claude restored the history another way, and installed `git` later, after I agreed.
4. **The disk was nearly full,** with about 3 GB free. Space kept coming up for the rest of the project.
5. **I approved the seated view in a plain yard.** The next day, in the detailed street, it made me feel sick. An early "all good" is only about what you have seen so far.

## How we checked it
- **Nothing lost.** Claude took a fingerprint of every file before restoring the history, and compared them all afterwards. None had changed.
- **All nine saved versions came back.**
- **Each answer was written down,** with its number and date, in the [decision list](../decisions.md). The old decision was not deleted. It is marked as replaced, so the change of mind can still be seen.

## What changed
- **The chair rides under the overhang.** The height of its underside, 4.5 m, is a guess, and so is the position of the wall below. We drew no columns, because no map shows any.
- **The game had no named real barriers,** only ordinary kerbs and guessed ramps.
- **A [one-page checklist](../ramp-checklist.html)** is ready for anyone who can visit the street. As far as the records show, nobody has used it yet.
- **I gave the final go,** and M2 began.

## Exercise: find the question you have already answered

You need paper, and a project of any kind. No code.

1. Write down five decisions you have already made.
2. Beside each one, write **what you knew** when you made it.
3. Mark each one: **checked**, **guessed**, or **someone told me**.
4. Choose the one that would cost most to undo. Turn it back into a question, like this:

   > What we know: ...
   > What I would do: ...
   > One reason for it: ...
   > One reason against it: ...
   > What would change my mind: ...

5. Show it to someone who knows the place, or ask an AI to argue against it.

**Look at your last line.** If nothing could change your mind, it isn't a question yet.

## To take away
- **Write the handoff for a stranger.** The next session is one.
- **Ask one question at a time,** and show the evidence as well as the options.
- **Changing your mind is a result, not a failure.** Record the old answer and the new one.
- **Answering questions is not the same as saying go.** Ask for the go separately.
