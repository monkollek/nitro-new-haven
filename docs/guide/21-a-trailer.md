# 21. A trailer

*Draft. Claude wrote this in my voice, from the project's records. I have not reviewed it yet. The work was done on 28 December 2026.*

**In short:** I asked for a short film of the game, made only from the game. The work stopped twice before anything was rendered: once to check that the places were good enough, and once at a storyboard. Most problems were found and fixed on still pictures, which take seconds to make.

## Words you need

| Word | Meaning |
|---|---|
| Storyboard | A few still pictures from each shot, to agree on before filming |
| Render | Draw every picture of the film, one by one |
| Palette | The short list of colours that a GIF is allowed to use |
| Dithering | Mixing dots of two colours to suggest a third |

## The goal
About 20 seconds that make sense without sound, are calm to watch, and show nothing the game can't do.

## The prompts

**Pasted.** Parts of the first one, word for word. The gaps are marked.

```text
Make a trailer for Nitro New Haven as a looping GIF, using only the real
game: the real map, buildings, chair, nitro and donut. No mock-ups, stock
footage or AI images. Commit the working version before changing anything.
[...]
- Take a screenshot of each. If something is missing or too plain, tell me
  what it would take to add from our usual map sources. Don't fake it or
  swap in another place.
[...]
- Advance the game by a fixed step per frame and save each frame, instead
  of recording the screen, so there is no stutter.
```

**Pasted.** Part of the second one, after the storyboard:

```text
The joke builds to the last line: a 30 mph rocket wheelchair still can't get
over a curb. That's also the point of the game, so the last line should land
as a joke, not a lecture. The rider is always cool and in control, and the
joke is never on them.
```

## What happened
1. **Check.** Claude took a picture of each place and measured the routes. One tank of nitro goes about 50 metres. Sterling Hall to the Anlyan Center is about 180. So that shot needed a cut, which my prompt had allowed for.
2. **Storyboard.** Every camera position, time and key went into one file. The keys drive the same chair as in the game.
3. **Words.** I asked for short lines of text, and the storyboard was made again.
4. **Render.** 1,182 pictures in 87 seconds, then a video and a GIF from the same pictures.

## What went wrong
- **The first opening flew through the leaves.** Claude wrote a small search that tried thousands of paths and measured the distance to every treetop. The best one comes down over the lawn and passes under the branches.
- **The chair was too small on College Street,** so the camera moved closer.
- **My own words were out of date.** I wrote "30 MPH.", but I had raised nitro to 45 the same day. Claude asked instead of quietly changing it, and I chose 45.
- **Three lines touched something:** the front of the chair, the top of a doorway, and the chair again. Measuring found two of them, and looking found the third.
- **The GIF was too big.** At 128 colours it was 19 MB, and my limit was 15. With 64 colours, and with dots left alone when they hardly change, it is 14.3.
- **Then the chair lost its colour.** With only 64 colours, its teal turned grey, because the chair is a small part of the picture. Its colours now count for more when the palette is chosen. That in turn made a green dome grey, which Claude noticed only after giving me the file. The shots where the camera stands still now get twice as many colours, which costs almost nothing there.

## How we checked it
A test drives every shot with the real chair. It fails if the chair touches anything, climbs a kerb, passes 45 mph or uses more than its tank, or if the camera turns fast or enters a treetop. Pictures from every shot were looked at, and a search for sudden jumps found only the planned one. How it feels to someone who gets motion sick can't be tested this way.

## What changed
Decisions 291 to 293 in [the list](../decisions.md), and [the storyboard](../images/trailer/storyboard.jpg).

## Exercise: change a line
1. Open `src/trailer/shots.ts` and find `LINES`.
2. Change some words, and save.
3. Run `npx vitest run tests/trailer.test.ts`. It tells you if a line is too short to read or runs past its shot.
4. Follow "The trailer" in the main `README.md` to render it.

## To take away
Agree on stills before you make a film. Changing a number and drawing three pictures takes seconds, and nobody has to throw away finished work.
