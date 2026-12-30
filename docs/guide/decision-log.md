# Decision log

*Claude collected this from the project's records, in my voice, and I approved it on 27 December 2026.*

These are the choices that shaped the game: what we chose, who chose it, why, and what we turned down. The numbers belong to [the full list](../decisions.md), which has nearly 200.

**How to read "Who":**
- **I asked,** **I chose** or **I decided:** it was my call. Often I chose from options that Claude had written.
- **Claude suggested it, I agreed:** I approved it before it was built.
- **Claude:** Claude decided while building, and wrote it down. I haven't ruled on those one by one.

An empty last column means that nothing else was recorded. It doesn't mean that there was no other way.

## The map and the truth
| No. | The choice | Who | Why | Turned down, or changed later |
|---|---|---|---|---|
| 2 | Move OpenStreetMap by 0.94 m south and 0.09 m east, once, in one place | Claude | Two versions of latitude and longitude differ by about a metre | Removing the last 0.2 m as well. It is smaller than the drawing errors |
| 4 | Take building heights from lidar | Claude | The outline file named in my brief has no heights | That file, for heights |
| 5, 20 | Use the outlines that keep neighbours apart | Claude suggested it, I agreed | The other file joins touching buildings into one block | The file in my brief. It stays as a check |
| 10, 22 | Assume a ramp at every crossing, and mark it `guessed` | I chose it | No source records a single ramp. My own reason is not recorded | Holding up the street until somebody had checked them |
| 21 | No real barrier until it is confirmed | I chose it | We never invent a barrier at a real place | Fixed stairs on the map were let in later (46) |
| 23 | Leave out a local tree list | I chose it | Its owners haven't agreed to reuse | It can come back with written permission |
| 178 | Follow the heights when they disagree with an outline | Claude | The 2023 heights show the wall 4 to 5 m closer to the street | The state's outline, for that building |

## Riding
| No. | The choice | Who | Why | Turned down, or changed later |
|---|---|---|---|---|
| 11 | Our own driving rules | My brief | Speed must never carry the chair over a kerb | A ready-made physics engine |
| 12 | Two sets of keys, one for each hand, and never two keys at once | My brief asked for it, Claude designed it | It has to be playable with either hand |  |
| 9, 18 | You can ride under the building on Chapel Street | I decided | I had said no, and took it back once I had the full picture | **Reversed.** At first, nobody was to ride under a building |
| 85 | A recorded pole stops the chair. A guessed one doesn't | Claude | A guess must never narrow a real sidewalk |  |
| 103 | Cars are solid, brake for the chair, and never drive into it | Claude proposed it, I approved the result | No injuries or falls in this game | Car horns |
| 146 | Keep the gentle lawn by the College Street halls | I decided | Why I disliked the other one is not recorded | **Undone.** A steeper bank that matched the heights better |

## How it looks
| No. | The choice | Who | Why | Turned down, or changed later |
|---|---|---|---|---|
| 55, 59 | Photo ground and sky, with the plain look kept | I asked for it | To make it nicer. The plain look stays for comparing, and in case a picture doesn't arrive |  |
| 56, 73 | Give walls their recorded materials | I asked for nicer walls | A 1984 record describes them. Before that, brick would have been a claim we couldn't support | **Reversed.** Walls were plain at first |
| 62 | Try windows on one block first | Claude suggested it, I agreed | To look and measure before doing the rest |  |
| 64, 69 | No doors unless a source shows them | Claude | A drawn door says "you can get in here" | **Changed.** Ten were planned, but all ten face a courtyard |
| 99 | Leave out the street mural | My brief's rule | No modern public art, logos or real shop names |  |
| 100, 101 | Cars, all made up, and the credits say so | I asked for them | No record says who drives where | **Reversed.** My brief had ruled out traffic and downloaded sounds |
| 110 | Model landmarks early, best evidence first | I asked, Claude suggested the order | Three of them had free measured drawings | My brief had kept landmarks for later |
| 160, 164 | Rebuild Connecticut Hall from its drawings | I chose it | The first version used photos and copied its own front | **Replaced** the first version |

## How far it goes
| No. | The choice | Who | Why | Turned down, or changed later |
|---|---|---|---|---|
| 43 | Build the bigger map in five steps, and stop after each | Claude suggested it, I agreed | So that each one can be ridden before the next |  |
| 45, 157 | No courtyards, and later: ride into Old Campus | I agreed to both | We didn't know if the gates were open. Then a public page described accessible entrances | **Changed** for Old Campus only |
| 166 | One more street, before the rest of its area | I asked for it | My reason is not recorded |  |

## Speed
| No. | The choice | Who | Why | Turned down, or changed later |
|---|---|---|---|---|
| 35 | Save each map tile twice, near and far. Keep the ground you ride on separate | Claude | What you can ride on must never depend on what has loaded |  |
| 39 | Stay with WebGL 2 | Claude | WebGPU was quicker for each frame, but stuttered at the start and was a bigger download | WebGPU. It can still be tried |
| 172 | More cars when the street got longer | Claude | To keep the loop as busy as it was |  |

## Comfort and the screen
| No. | The choice | Who | Why | Turned down, or changed later |
|---|---|---|---|---|
| 150 | Comfort before new streets, and measuring before fixing | I asked for it | The game was making me feel sick |  |
| 151 | The comfort camera is on by default. The old one stays | I asked for both | So that I could compare them |  |
| 154 | In the seated view the chair itself turns slowly, not only the picture | I asked for it | I'm fine in car games, and cars turn slowly | **Changed.** It used to turn as fast as the outside view |
| 147, 148, 149 | Coordinates, a corner map and one small menu key | I asked for them | To know where I am, to report problems, and to clear the screen | Five buttons at the top right |

## Making it again
| No. | The choice | Who | Why | Turned down, or changed later |
|---|---|---|---|---|
| 181 | Keep small packed copies of files that change | I asked for it with the map, Claude added the others | The live data changes |  |
| 182 | Run each building step as its own program | Claude | Sharing random numbers changed 12 building heights | **Corrected.** One program for all the steps |
| 183 | Save the packed map only when an area is finished | Claude | Each save adds about 6 MB to the history for good | **Changed.** It used to be saved after every change |

## What the log shows
- **Several of these were reversed, replaced or undone,** and the old answer is still written down. That's how you can tell a changed mind from a mistake.
- **New facts did most of the reversing.** A fuller picture of a building, a 1984 record, a page about entrances, some better drawings.
- **One was reversed only because I didn't like it.** That's allowed too.

## Keep your own
One line for each choice is enough, on the day you make it:

> **[Number]. [What we chose].** [Who, and the date.] [Why.] [What we turned down.] [How to undo it.]

If you don't know why, write that. "Not recorded" is more useful in a year than a good story.
