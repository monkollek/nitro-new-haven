# 16. Space, sources and rebuilding

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 to 27 December 2026.*

**In short:** the project was filling its 1 GB limit. The easy answer was to delete things. The better question was: *could we get them back?* To answer it, we wrote down where every file came from, wrote a script that can fetch them again, and rebuilt the map in a clean copy. The rebuild looked perfect, and 12 buildings had the wrong height.

## Words you need

| Word | Meaning |
|---|---|
| Raw file | A file exactly as it was downloaded |
| Version history | Every saved version of the project, kept by a tool called git |
| SHA-256, or fingerprint | A short code worked out from a file. Change one letter, and the code is completely different |
| Manifest | A list, made for a program to read, of files and where they come from |
| Clean copy | The project in a new, empty place, so that nothing can lean on leftovers |

## The goal
Free up space safely, and be able to make everything again.

## The prompts

**The first clear-out,** two buttons:

| The button | What it promised |
|---|---|
| **Clear project space** | "I list what could go before step 2's map download, and delete nothing yet" |
| **Copies and surfaces** | "I move 97 MB: map archive, history copy, and original surface and sky files" |

**Typed,** because I was worried:

```text
At the moment how big is the downloadable game? I'm worried it's too big for people to download it.
```

**Pasted,** on 27 December, when the folder was nearly full again. Where I drafted it is not recorded:

```text
We're at 969 MB of a 1 GB limit. Free up space safely, and don't delete anything until I approve.

1. Show me what is using the space, largest first, including node_modules, Python environments, caches, intermediate files, screenshots and .git. Check whether large files were ever committed.
2. Sort everything into: (a) re-downloadable, (b) can be regenerated, (c) irreplaceable, such as my photos, overrides, barrier records and manual downloads. If unsure, use (c).
3. Extend data/SOURCES.md so every downloaded file has its URL or exact query, area, date, licence, size, SHA-256 checksum, what it is used for, and whether the game build needs it or it is only reference.
4. Write one download script that reads a machine-readable manifest, fetches only the clipped area, skips files already present, verifies checksums, and clearly reports changed or dead links. Let me fetch one area or layer at a time.
5. Keep the OpenStreetMap extract we used if it is small, since the live data changes.
6. Test the script on one small file per source, in a temporary folder, and compare it with our copy. Stay within the space limit.
7. Check that .gitignore covers raw and intermediate files. Tell me the size of public/world and whether it is sensible to commit it.
8. Give me a deletion list with the space each item frees, and flag anything the script could not re-fetch. Then wait for my approval.

From now on, work one area at a time: download, build, verify, then offer to remove the raw files. Add this rule to CLAUDE.md, and put the rebuild steps in README.md.
```

**Two lines in it do most of the work.** "If unsure, use (c)" means that a doubtful file counts as irreplaceable. And "don't delete anything until I approve" stands at the top, with "wait for my approval" at the end.

## What happened

### The small answer: the game is tiny
The project folder was 819 MB when I asked. The whole finished game was **7.5 MB**, and a player needed about 2.7 MB of it to start. The rest is the workshop: map data, tools, photos and history. Players never download that.

### The big answer: sort before you delete
On 27 December, the folder held 971 MB:

| What | Size | Can it come back? |
|---|---|---|
| Python tools | 259 MB | Yes |
| Photos and drawings of landmarks | 214 MB | Yes, except 3 MB |
| Game tools | 127 MB | Yes |
| Downloaded map data | 114 MB | Yes |
| **Version history** | 101 MB | **No** |
| **Car models and sounds** | 99 MB | **Only by hand.** They need a sign-in |
| **Pictures in our notes** | 23 MB | **No** |
| Files made on the way, and the last finished build | 20 MB | Yes, by building again |
| The game's own files | 9 MB | Yes, by building again |
| **My corrections, barrier records and the rest** | **about 5 MB** | **No** |

**Look at the last row.** The smallest part can't be replaced at all. The biggest parts are the easiest to get back.

### Three things that make it possible
1. **A list of every download:** 260 files, each with its address, date, licence, size and fingerprint.
2. **One script that reads the list.** It fetches one area or one layer at a time, skips what is there, and compares fingerprints. If a file has changed, it puts the new one aside and tells you. It never swaps it in by itself.
3. **Small packed copies** of the files that change over time, such as OpenStreetMap: 0.6 MB in all.

Then the proof: could the map be built again in a clean copy, from the listed map files alone?

## What went wrong

**1. The rebuild that was nearly right.** Claude ran the whole rebuild in a clean copy. It finished without an error. Then it compared the result with the real map, file by file, and they differed: **12 building heights had changed.** Two buildings had gone from about 21 metres to 15.

Some steps measure heights at random sample points. The random numbers always start the same way, so each step gives the same answer every time. But the new command ran all the steps in one program, and they shared one stream of random numbers. The first step used some up, so the second got different ones.

**The fix was to run each step as its own program.** After that, the rebuilt map matched exactly.

**2. The same data in another order.** In the test, 18 of 20 files came back identical. One of the other two had the same 215 records in a different order. OpenStreetMap differed only in a version stamp. **A fingerprint tells you that something changed, not that it matters.**

**3. Advice with something missing.** In the first clear-out, Claude recommended throwing away the spare copy of the map data, and I agreed. Only afterwards did it tell me that our own notes advised keeping it. Nothing was lost, but the warning belonged *before* the choice.

**4. The folder that wasn't only photos.** Claude listed the photo folders before moving them, and found eight tiny notes inside. The credits are built from those, so they stayed.

**5. A hidden need.** The traffic step was reading the size of each car from the car packs, which the script can't fetch. The sizes now have a small file of their own.

**6. A history that only grows.** No raw download had ever been committed, which was good. But each rebuild of the map had saved the packed map again: 25 versions, 69 MB. We now save it only when an area is finished.

## How we checked it
- **One small file from each source** that needs no sign-in, fetched into a temporary folder.
- **A rebuild in a clean copy,** compared file by file.
- **A build with no raw files at all.** The game still builds and passes its tests.

**What we didn't check:** we never fetched everything again. Twelve older aerial photos have no fingerprint, because they were never on this computer.

## What changed
We now work on one area at a time: download, build, check, and then offer to remove the raw files. The choices are 141 and 180 to 183 in the [decision list](../decisions.md), and the steps are in the [README](../../README.md).

I wanted this guide written before anything went. Once it was, I approved the second list, and on 27 December 2026 its four groups moved to the Trash: about 284 MB. The game still built, passed its tests and ran.

## Exercise: when a fingerprint changes

You only need Terminal and Python 3, not the project.

1. Save this as `fingerprint.py`. It stands for one small file, downloaded twice:

   ```python
   import hashlib

   def fingerprint(text):
       return hashlib.sha256(text.encode()).hexdigest()[:12]

   first = 'Oak Street, 12\nElm Street, 7\nAsh Street, 3\n'
   again = 'Elm Street, 7\nOak Street, 12\nAsh Street, 3\n'

   print('same size:        ', len(first) == len(again))
   print('same fingerprint: ', fingerprint(first) == fingerprint(again), fingerprint(first), fingerprint(again))
   print('same once sorted: ', sorted(first.split('\n')) == sorted(again.split('\n')))
   ```

2. Before you run it, compare the two lists by eye. Are they the same?
3. Run it:

   ```bash
   python3 fingerprint.py
   ```

4. In the `again` line, change `Elm Street, 7` to `Elm Street, 8` and run it again.

<details>
<summary>What you should see</summary>

- **First run:** same size, `True`. Same fingerprint, `False`. Same once sorted, `True`. The records are the same, only shuffled. You could use this file.
- **Second run:** same size, `True`. Same fingerprint, `False`. Same once sorted, `False`. Now a fact has really changed, and you need to look at it.
- **The size never noticed.** Both files have the same number of letters each time.

The fingerprint raises the alarm, and you find out why. That's the reason our script puts a changed file aside, and doesn't replace or refuse it by itself.

</details>

## To take away
- **Sort files by whether they can come back,** not by size.
- **If unsure, call it irreplaceable.**
- **Write down the source when you download,** not when the disk is full.
- **"It finished without an error" isn't "it's the same".** Compare.
- **Look inside a folder before you throw it away.**
- **Your own notes are the small, precious part.** Back them up first.
