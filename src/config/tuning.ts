// Every driving and camera number in one place.
// Units: metres, seconds, radians, unless a comment says otherwise.
// Change a number, save, and the running game reloads with it.

const deg = Math.PI / 180;
const mph = 0.44704;

export const TUNING = {
  /** Simulation steps per second. Handling does not depend on the screen's frame rate. */
  stepsPerSecond: 120,

  chair: {
    width: 0.65,
    length: 1.1,
    /** Highest edge the chair can cross. Anything higher stops it, at any speed. */
    maxClimb: 0.04,
    eyeHeight: 1.15,
  },

  speed: {
    cruise: 15 * mph,
    nitro: 45 * mph,
    reverse: 4 * mph,
  },

  /** How quickly speed changes, in metres per second each second. */
  accel: {
    forward: 6.5,
    nitro: 16,
    reverse: 4,
    brake: 11,
    coast: 4.5,
    /** After nitro, gliding down to cruise speed: still going forward, and with nothing pressed. */
    glide: 1.8,
    glideFree: 2.6,
    /** Slowing on grass, or when the stick is eased back. */
    settle: 3.2,
  },

  steer: {
    /** Fastest turn, by speed: [speed, radians per second]. In between is blended. */
    turnRate: [
      [0, 170 * deg],
      [2, 145 * deg],
      [6.7, 92 * deg],
      [13.4, 62 * deg],
      [20.1, 46 * deg],
    ] as [number, number][],
    /** Delay before a turn bites. Smaller is snappier. */
    responseSlow: 0.06,
    responseFast: 0.13,
  },

  drift: {
    /** How fast sideways sliding dies away. Lower slides more. */
    gripSlow: 14,
    gripFast: 2.8,
    /** Speeds between which grip fades from slow to fast. */
    from: 2.5,
    to: 8.5,
    /** Share of the lost sideways speed that is turned into forward speed. */
    carry: 0.55,
    /** Slip angle and speed that count as a drift, for faster nitro recharge. */
    minAngle: 11 * deg,
    minSpeed: 4.2,
  },

  nitro: {
    seconds: 3,
    rechargeSeconds: 8,
    /** Recharge multipliers. */
    driftBonus: 2,
    smoothBonus: 1.5,
    /** Smooth riding means moving this long without a bump. */
    smoothAfter: 2.5,
    smoothMinSpeed: 3,
    /** Smallest charge that can light the rocket. */
    minStart: 0.12,
    /** The wheels leave marks only on nitro, from this share of its top speed. A little under 1, or a gentle hill would stop them. */
    marksFrom: 0.92,
  },

  /** Hold a turn while standing still, then hold nitro too. A scripted move, in src/sim/donut.ts. */
  donut: {
    /** The circle. Smaller radius: tighter. Fewer seconds: faster. Larger angle: more sideways. */
    radius: 1.8,
    loopSeconds: 2,
    noseIn: 40 * deg,
    /** Seconds from turning on the spot to the full circle. */
    blendIn: 0.4,
    /** No room for the circle: seconds for one turn on the spot. */
    spinSeconds: 0.9,

    /** Seconds of holding before it is ready: [least, most, step, at the start]. A slider in Settings. */
    readyAfter: [0.3, 2, 0.1, 1] as readonly [number, number, number, number],
    /** Only below this speed, with the turn pushed at least this far and the throttle no further than this. */
    stillBelow: 1,
    steerFrom: 0.6,
    throttleBelow: 0.12,
    /** Lifting a key for less than this is forgiven. */
    forgive: 0.3,
    /** With "One key at a time": seconds to press nitro after letting go of the turn. */
    oneKeyWindow: 2,

    /** Ending: slowing down (m/s each second), fastest turn while lining up, how gently that stops, the least gentle allowed, and the longest it may take. */
    slow: 9,
    finishTurn: 240 * deg,
    finishBrake: 10,
    finishBrakeMost: 20,
    finishMost: 3,
    /** Strength of the soft bump when something is in the way, as a speed in m/s. */
    bump: 1.6,

    /** Seated view: seconds to fade out, and again to fade in. */
    fade: 0.25,
    /** How quickly the camera moves over to the middle of the circle, and back. Smaller is gentler. */
    cameraPace: 3,
    /** Metres it stands further back while the chair circles, so the near side of the circle stays in the picture. */
    cameraBack: 1.1,

    /** Once both are held: seconds before the prompt fades, and how long that takes. */
    promptFor: 0.5,
    promptFade: 0.25,

    /** Smoke. More `going` or `dense`: thicker. More `lasts` or `to`: it spreads and hangs about longer. `most` must be at least going x lasts. */
    smoke: {
      /** Most puffs at once. */
      most: 340,
      /** Puffs a second when ready, and when going round. */
      ready: 34, going: 54,
      /** Seconds each lasts, and its size in metres at first and at the end. */
      lasts: 6, from: 0.65, to: 2.9,
      /** How solid one puff is, 0 to 1. */
      dense: 0.95,
      /** Metres a second: thrown out behind the wheels, and rising. */
      thrown: 1.6, rises: 0.5,
      /** Puffs closer to the camera than this, in metres, thin out, so the view is never blotted out. */
      clear: 2,
      /** How much of the smoke in front of the rider stays, 0 to 1. Lower: easier to see the rider. */
      infront: 0.12,
    },
    /** Tyre marks: rubber smeared on the road, not clean lines. */
    marks: {
      /** Most pieces at once, and the length and width of one in metres. */
      most: 1300, piece: 0.16, wide: 0.14,
      /** Seconds until worn away, and how dark at most (1 is solid black). */
      lasts: 24, dark: 0.86,
      /** How much the width changes along the way (0 to 1), and how far the line wanders to each side, in metres. */
      uneven: 0.28, wander: 0.035,
      /** How patchy the rubber is, 0 (even) to 1 (mostly bare). */
      patchy: 0.55,
      /** The faint smudge round each mark: how many times as wide, and how dark. */
      smudge: 1.9, haze: 0.2,
      /** Metres over which a mark fades in at the start and out at the end. */
      feather: 0.7,
      /** The small castor wheels scuff too: how wide in metres, and how strongly beside the big wheels. */
      castor: 0.05, scuff: 0.4,
      /** Grass takes no rubber: this much of the mark shows there, as scuffed turf. */
      grass: 0.3,
    },
    /** The rising whine: lowest and highest note in Hz, and how loud when ready. */
    whine: { low: 170, high: 620, loud: 0.05 },
  },

  slope: {
    /** Share of speed gained or lost for each unit of slope. An 8% ramp costs 0.08 x this. */
    effect: 1.6,
  },

  bump: {
    /** Bounce off a wall: 0 is a dead stop, 1 is a full bounce. */
    wallBounce: 0.18,
    kerbBounce: 0.04,
    /** Speed lost while sliding along something. */
    scrape: 0.35,
    /** How strongly a glancing hit turns the chair to run alongside. */
    align: 0.9,
  },

  camera: {
    distance: 4.3,
    height: 2.15,
    lookAhead: 1.6,
    lookHeight: 1.05,
    /** How fast the camera swings round behind the chair. */
    follow: 4.6,
    fieldOfView: 60,
    nitroFieldOfView: 72,
    nitroPullBack: 0.7,
    seatedFieldOfView: 72,
    /** Radians below level, so your knees and hand stay in sight. */
    seatedLookDown: 0.2,
    /** Never closer to a wall than this. */
    wallGap: 0.3,
    shake: 0.035,

    // The numbers above are the old camera's. The comfort and fixed cameras share its look height, look ahead and wall gap.
    comfort: {
      /** The chair can turn this far before the view follows. */
      slack: 15 * deg,
      /** Seconds are 1 / this: how soon the view reaches its fastest turn, and how soon it stops. */
      ease: 2.5,
      /** How early it slows down as it lines up. Smaller is gentler. */
      pace: 2.5,
      /** Lined up, near enough. */
      close: 0.5 * deg,
      /** Below this speed the view holds still, so a pivot does not spin it. It follows fully from the second speed. */
      holdBelow: 0.6,
      followAbove: 2.5,
      /** When circling, keep turning the same way while the shorter way back is more than this. */
      sameWay: 150 * deg,
      /** Turning faster than this counts as circling. */
      circling: 20 * deg,
      /** How quickly the camera follows rises and dips in the ground. Smaller is smoother. */
      bumpPace: 6,
      /** The ground under the camera can be this much higher than under the chair before the camera rises. */
      bankFree: 0.6,
      /** Coming closer when a wall is in the way, and going back out: fastest, in m/s, and how gently it starts. */
      wallIn: 6,
      wallOut: 1.5,
      wallPace: 4,
      wallEase: 16,
      /** Seconds to look ahead for walls, and how many steps between looks. */
      wallAhead: [0.2, 0.45, 0.75, 1.1],
      wallEvery: 2,
    },
    /** The seated view, when the comfort camera is on. It is meant to feel like sitting in a slow car. */
    seated: {
      /** How soon a turn builds up and dies away. Larger is quicker. At 8 it takes about half a second. */
      turnPace: 8,
      /** About as quick as the usual handling, for the moment of changing over. */
      turnPaceUsual: 24,
      /** Seconds for the turning to change over after switching between the seated view and the view from behind. */
      change: 0.8,
      /** Share of the push from a glancing hit that turns the chair. It is spread out, so the view never jerks. */
      wallTurn: 0.1,
      /** How quickly your eyes follow rises and dips in the ground. Smaller is smoother. */
      bumpPace: 5,
      /** Metres behind the middle of the chair, so the armrests, joystick and footplate are in sight. */
      eyeBack: 0.42,
      /** Radians below level, and the field of view in degrees. */
      lookDown: 0.27,
      fieldOfView: 72,
    },
    /** The sliders in Settings, for the comfort camera: [least, most, step, at the start]. */
    sliders: {
      /** Fastest turn of the view, degrees a second. */
      camTurn: [20, 150, 5, 60],
      camDistance: [3, 9, 0.1, 4.3],
      camHeight: [1.4, 5, 0.05, 2.15],
      camView: [45, 90, 1, 60],
      /** Fastest turn of the chair and the view together when seated, degrees a second. */
      seatTurn: [15, 90, 5, 45],
    },
  },

  /**
   * The worn road and sidewalk. Only a picture: the chair never feels it. Every mark is made up. Distances are in metres.
   */
  wear: {
    road: 0x6c6d71, concrete: 0x908d88, ramp: 0xaaa69f, kerbTop: 0xa6a39d, kerbFace: 0x7c7974,
    /** Metres of real road across the photo, and how strong its grain is. Kept low, because fine contrast flickers when you move. */
    roadAcross: 1.9, grain: 1.2, roadClouds: 0.13,
    /** Slabs: size, and how different they are. Their direction comes from public/looks/slabs.bin. */
    slab: 1.5, slabTone: 0.15, slabClouds: 0.09, kerbPiece: 2.4,
    /** Which way paving runs where no kerb is near: like Chapel Street, in radians from east towards south. */
    elsewhere: 0.5123,
    /** About how far apart things are along a street. */
    dampEvery: 9, blotchEvery: 34, repairEvery: 60, coverEvery: 42, valveEvery: 48, crackEvery: 13, slabCrackEvery: 26,
    /** Bands worn by car tyres: how dark, about how long a worn stretch or a gap is, how much of the rest is worn, and how many lengths there are from one certain gap to the next. */
    tyres: 0.14, tyresPatch: 16, tyresShare: 0.62, tyresGapEvery: 5,
    /** Leaves come from trees up to this far away. Some blow further: the least share anywhere. */
    leavesReach: 18, leavesLeast: 0.5,
    // Fallen leaves on the lawns: how far past a tree's height x this they reach, the chance of a leaf in each square of this many metres right below a tree, and the size of a leaf
    lawnReach: 0.62, lawnShare: 0.62, lawnEvery: 0.2, lawnLeaf: 0.15,
    /** Milliseconds a frame may spend on working out marks. */
    budget: 1.2,
  },

  /** Evening out the browser's clock, so the picture moves by equal steps. */
  pace: {
    /** Frames this close to the usual time count as the usual time. */
    within: 0.2,
    /** Share of any difference given back in each frame. */
    giveBack: 0.05,
  },

  /** The turning test (?ride=turns). Measuring only: nothing here changes how the game feels. */
  turnTest: {
    /** Times through the whole list. */
    rounds: 2,
    /** Seconds to wait at each new place before recording. */
    settle: 3,
    /** Full circles each way on the spot, and the rest after each. */
    turns: 2,
    rest: 1,
    /** Seconds of steering one way while moving, then the other. */
    bend: 2,
    straight: 12,
    /** Camera moves in one frame that count as a jump, in cm. */
    hop: 2,
    pull: 20,
  },
} as const;

export type Tuning = typeof TUNING;
