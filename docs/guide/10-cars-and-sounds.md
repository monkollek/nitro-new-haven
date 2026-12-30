# 10. Cars and sounds

*Claude wrote this in my voice, from the project's records, and I approved it. The work was done on 25 December 2026.*

**In short:** I asked for parked and moving cars, with real sounds. For the first time we used other people's work inside the game, so licences and credit mattered. All the traffic is made up, and the game says so. The most useful lesson was about testing: Claude broke its own rules on purpose, and found a hole in the test.

## Words you need

| Word | Meaning |
|---|---|
| Model | A 3D shape somebody has made, such as a car |
| CC BY | A licence: use it freely, but name the person who made it |
| CC0 | A licence: use it freely, with no conditions |
| Loop | A short sound that repeats without a gap |
| Give way | Let another car go first |

## The goal
Make the streets feel alive, and never make them dangerous or unfair for the rider. My first brief had ruled out both traffic and downloaded sounds. I changed my mind, and [the decision list](../decisions.md) says so.

## The prompts

**Typed:**

```text
Can you now add parked cars and moving cars. Use the models that are listed in the assets here. Also, take the car sounds from here.

https://bikenyc.netlify.app/credits/
```

| The button | What it promised |
|---|---|
| **I've signed in to both** | "I download 2 car packs and 4 sounds, build the traffic, measure, then stop" |
| **Keep it as it is** | "I mark the cars as approved in the notes, and build nothing new" |

**The first button waited for something only I could do.** The [car models](https://sketchfab.com/) and the [sounds](https://freesound.org/) can only be downloaded with an account. I signed in myself, in the app's own browser. Claude never asked for my passwords, and told me not to send them.

## What happened

**1. Follow the credits.** As in [chapter 7](07-round-the-green.md), the page I had found led to the people who made the work. We took nothing from the other game.

**2. Clean the models.** We used eight cars and a bus. Two more were left out: one looked like a real make, and one had lettering. All other lettering was removed, and there are no number plates.

**3. Fill the spaces.** Parked cars stand only in the painted spaces from [chapter 9](09-street-fixtures-and-road-markings.md): 108 of 176, chosen at random but always the same. Loading zones and spaces reserved for disabled drivers stay empty.

**4. Make them drive.** 24 cars and 2 buses kept to our painted lanes and arrows, stopped at red and gave way.

**5. Put the rider first:**
- Cars brake for the chair, and for where it will be in the next second and a half.
- As a last check, a car that would touch the chair doesn't move at all.
- If you ride into a car, it stops you like a wall. Nobody gets hurt.
- There are no horns. Claude left them out so that cars wouldn't honk at the chair.
- You can switch the moving cars off.

![Left: a car stopped in its lane, facing the wheelchair. Right: a car at the stop line of a junction, seen from above.](images/cars.jpg)

*Left: a car waits in its lane for the chair. Right: a car waits at the red light at Elm and College.*

## What went wrong

**1. The test that passed too easily.** Claude wrote a test with ten minutes of traffic: no car may touch another, run a red light or drive into the chair. It passed first time, and Claude didn't trust that.

So it broke the rules on purpose, one at a time:

| Rule removed | Did the test notice? |
|---|---|
| Stop at red | Yes |
| Look out for the chair | Yes |
| Give way at junctions | **No** |

There was so little traffic that cars hardly ever met. With three times as many, the test did notice. **It also failed with every rule switched back on.** There was a real fault, and the easy test had hidden it.

**2. Two cars could go at the same instant.** Each looked, each saw an empty junction, and both went. The fix is one more look at the moment of crossing the line. After that, 75 minutes of heavy traffic passed without a touch.

**3. The models fought back.**
- Cars took their neighbours' wheels, because of a wrong average.
- The bus was back to front.
- The simple versions for the distance had black and green patches.

**4. Nobody listened.** Claude can't hear. It measured whether the sounds repeat without a click, and how loud they are beside the chair's motor. That isn't the same as listening, and it told me so.

**5. A stutter that wasn't the cars.** One frame at the start took 67 ms, over our limit of 50. It would have been easy to blame the cars. But it happened without them too: the light from the rocket's flame needed some extra preparation. The first fix didn't work, and the second one did.

**6. Claude left my setting switched off.** While testing the new switch, a click missed. It noticed and put it back.

## How we checked it

| | Before | With cars |
|---|---|---|
| Time to draw one frame | 4.14 ms | 4.38 ms |
| Worst frame in the ride | 17.8 ms | 18.8 ms |
| First view, on an imitated home connection | 1.1 s | **1.5 s** |

The limit was 1 ms more per frame, and the cars cost about a quarter of that. The slower opening was the real price.

In a simulation, eight out of eight rides got right round the loop, over every crossing, without the rider ever looking.

## What changed
The streets had life in them. I kept the cars as they were, and they were the first piece of this stage that I approved. What I thought of the sounds is **not recorded**. The choices are 100 to 109 in the [decision list](../decisions.md).

**It's still all invented.** No record says who drives where. The buses don't follow real routes, and the credits say that the cars are made up.

## Exercise: two cars, one junction

You only need Terminal and Python 3, not the project.

Two cars reach an empty junction in the same second.

1. Save this as `race.py`:

   ```python
   def cross(look_again):
       a = {'at_line': 3, 'inside': False}
       b = {'at_line': 3, 'inside': False}
       for second in range(1, 6):
           # Both cars look first
           a_sees_free, b_sees_free = not b['inside'], not a['inside']
           # Then both cars act
           for me, other, free in ((a, b, a_sees_free), (b, a, b_sees_free)):
               if second < me['at_line'] or me['inside']:
                   continue
               if look_again:
                   free = not other['inside']
               if free:
                   me['inside'] = True
           if a['inside'] and b['inside']:
               return 'CRASH in second ' + str(second)
       return 'no crash'

   print('look once: ', cross(False))
   print('look again:', cross(True))
   ```

2. Before you run it: each car looks before it goes. Why might they still crash?
3. Run it:

   ```bash
   python3 race.py
   ```

4. Now change one `'at_line': 3` to `'at_line': 4`, so that one car is a second later. Run it again.

<details>
<summary>What you should see</summary>

- **Both at second 3:** `look once` crashes, and `look again` doesn't. When both looked, the junction really was empty. The mistake was trusting an answer that had gone out of date.
- **One car later:** no crash either way.

**That second result is the trap.** The fault is still there, and the test can't see it, because the cars never arrive together. This is what happened to our first test. More traffic made the rare moment common.

</details>

## To take away
- **Name the people whose work you use,** and read their licence first.
- **Break your own rules on purpose,** to see if the test notices.
- **Make rare things common** when you test.
- **Say what is invented.**
- **Measure before you blame the newest thing.**
