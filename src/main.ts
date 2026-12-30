import { APP_TITLE } from './config/app';
import { Sound } from './audio/sound';
import { TUNING as T } from './config/tuning';
import { Controls, PadMenu } from './input/controls';
import { defaults, load, save, type Action } from './input/settings';
import { AutoRide, downloadedKB, heapMB, report } from './auto/autoRide';
import { loadCars } from './render/cars';
import { TurnRide } from './auto/turnRide';
import { useSky } from './render/haze';
import { loadPhotos, type LookName, type Photos } from './render/look';
import { LEVELS } from './render/quality';
import { GameScene, type Other } from './render/scene';
import { usePhotos } from './render/textures';
import type { DriveInput, Pose } from './sim/chair';
import { Pacer } from './sim/pacer';
import { Ride } from './sim/ride';
import { Ui, type Screen } from './ui/ui';
import type { Place } from './world/place';
import { loadStreet } from './world/street';
import { facing, latLon } from './world/whereabouts';
import { yardPlace } from './world/yardPlace';

document.title = APP_TITLE;
function stop(title: string, text: string) {
  document.querySelector('#ui')!.innerHTML = `<div class="screen"><div class="panel"><h2>${title}</h2><p>${text}</p></div></div>`;
}
const store = () => window.localStorage;
const settings = load(store, matchMedia('(prefers-reduced-motion: reduce)').matches);
const asked = new URLSearchParams(location.search);
const filming = import.meta.env.DEV && asked.has('trailer'); // see src/trailer/shots.ts. Left out of the finished game
const testing = asked.has('test') || filming;

const controls = new Controls(() => settings, act);
const sound = new Sound();
// The street, unless the address ends in ?yard. The double-click M1 file has no map tiles, so it stays in the yard.
const wantsYard = asked.has('yard') || location.protocol === 'file:';
// ?look=plain, surfaces, sky or photo overrides the setting, for comparing them
const webgpuAsked = asked.get('renderer') === 'webgpu';
const wanted = (asked.get('look') as LookName | null) ?? (settings.photos ? 'photo' : 'plain');
const pictures = location.protocol === 'file:' || webgpuAsked ? Promise.resolve<Photos>({}) : loadPhotos(`${import.meta.env.BASE_URL}looks/`, wanted);
let place: Place;
let cars = wantsYard || webgpuAsked || asked.get('cars') === 'none' ? undefined : loadCars(`${import.meta.env.BASE_URL}traffic/`); // ?cars=none is for comparing
if (import.meta.env.DEV && filming) { const { parkedAway } = await import('./trailer/film'); cars = cars?.then((c) => { if (c) c.streets.parked = c.streets.parked.filter(([x, z]) => !parkedAway(x, z)); return c; }); }
try {
  place = wantsYard ? yardPlace : await loadStreet(`${import.meta.env.BASE_URL}world/`, cars);
} catch (e) {
  stop('The street could not be loaded', 'Close this page and start the game again. If that does not help, run "node scripts/build-tiles.mjs" in the project folder.');
  throw e;
}
const photos = await pictures;
const look: LookName = photos.sky ? (photos.grass ? 'photo' : 'sky') : photos.grass ? 'surfaces' : 'plain';
const leafy = look === 'photo' && asked.get('trees') !== 'simple'; // ?trees=simple is for comparing
const fronts = look === 'photo' && asked.get('fronts') !== 'plain'; // so is ?fronts=plain
if (asked.get('walls') === 'plain') delete photos.walls; // and this: wall colours without the brick and stone photos
usePhotos(photos); useSky(photos.sky);
const ride = new Ride(place.world, place.start);
// ?wear=full, less or off overrides the setting, for comparing them
const askedWear = (['full', 'less', 'off'] as const).find((d) => d === asked.get('wear'));
const setWear = () => place.detail?.(askedWear ?? settings.surface);
const setTraffic = () => { if (place.traffic && place.traffic.moving !== settings.traffic) place.traffic.moving = settings.traffic; };
setTraffic();
// ?camera=comfort, fixed or old overrides the settings, for comparing them
const askedCamera = (['comfort', 'fixed', 'old'] as const).find((m) => m === asked.get('camera'));
function setCamera() {
  const o = view.chase.options, d = settings;
  view.chase.use(askedCamera ?? (!d.comfort ? 'old' : d.fixed ? 'fixed' : 'comfort'), ride.view.heading, ride.chair.ground);
  o.turn = d.camTurn; o.distance = d.camDistance; o.height = d.camHeight; o.view = d.camView;
  view.chase.seated = d.seated;
  const u = ride.chair.donut;
  u.readyAfter = d.donutHold; u.oneKey = d.oneKey; u.waits = d.seated;
  ride.chair.gentle = d.seated && view.chase.mode !== 'old' ? (d.seatTurn * Math.PI) / 180 : 0;
}
const padMenu = new PadMenu();
let riding = false;
let showStats = false;

const ui = new Ui(document.querySelector('#ui')!, {
  settings, controls, place, resume, pause, goTo,
  changed: () => { save(store, settings); setTraffic(); setWear(); setCamera(); },
  action: act,
});

function resume() {
  sound.start();
  controls.clear(); ui.resetStick();
  pads(); padMenu.read(pads()); // so the button that closed the menu is not read as nitro
  ui.open(null);
  (document.activeElement as HTMLElement | null)?.blur?.();
  riding = true;
}

function goTo(n: number) { jump(place.starts![n]!); }

function jump(p: Pose) {
  place.traffic?.clearAround(p);
  ride.moveTo(p);
  controls.stop();
  view.chair.settle(ride.chair.ground);
  view.chase.snap(ride.view.heading, ride.chair.ground);
}

function pause(screen: Screen = 'pause') {
  riding = false;
  ride.chair.donut.stop();
  controls.clear(); ui.resetStick();
  ui.open(screen);
}

function act(a: Action) {
  sound.start();
  if (a === 'menu') { if (riding) pause(); else ui.back(); }
  if (a === 'mute') { settings.sound = !settings.sound; save(store, settings); ui.refresh(); }
  if (a === 'stats') { showStats = !showStats; if (!showStats) ui.showStats(null); }
  if (!riding) return;
  if (ride.chair.donut.moving && (a === 'camera' || a === 'behind' || a === 'comfort')) return; // the view holds still until it is over
  if (a === 'camera') { settings.seated = !settings.seated; setCamera(); ui.refresh(); view.chase.snap(ride.view.heading, ride.chair.ground); save(store, settings); }
  if (a === 'behind') view.chase.snap(ride.view.heading, ride.chair.ground);
  if (a === 'comfort') { settings.comfort = !settings.comfort; setCamera(); ui.refresh(); save(store, settings); ui.say(settings.comfort ? 'Comfort camera' : 'Old camera'); }
  if (a === 'reset') {
    ride.reset();
    controls.stop(); ui.resetStick();
    view.chair.settle(ride.chair.ground);
    view.chase.snap(ride.view.heading, ride.chair.ground);
  }
}

const pads = () => (navigator.getGamepads ? navigator.getGamepads() : []);

let view: GameScene, rendererName = 'WebGL 2';
try {
  const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
  let other: Other | undefined;
  if (import.meta.env.MODE !== 'single' && webgpuAsked) { // only for comparing the two
    const w = await (await import('./render/webgpu')).webgpu(canvas);
    other = w; rendererName = w.name;
  }
  const { road, slab, wear, guide } = photos;
  view = new GameScene(canvas, place, { leafy, fronts, marks: look === 'photo' && road && slab && wear && guide ? { road, slab, wear, guide } : undefined }, other);
  setWear();
} catch (e) {
  stop('This browser cannot draw 3D', 'Try a current version of Chrome, Edge, Firefox or Safari, with hardware acceleration switched on.');
  throw e;
}

window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; // leave browser shortcuts alone
  if (!riding) { if (ui.key(e.code)) e.preventDefault(); return; }
  if (controls.press(e.code)) e.preventDefault();
});
window.addEventListener('keyup', (e) => { controls.release(e.code); if (riding && controls.uses(e.code)) e.preventDefault(); }); // or some browsers would press a button
window.addEventListener('blur', () => { controls.clear(); ui.resetStick(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !riding || testing) return;
  pause();
  if (auto || drill) { if (auto) auto.done = true; if (drill) drill.done = true; stop('Automatic ride stopped', 'The window was hidden, so the numbers would be wrong. Reload the page and keep it in view.'); }
});
window.addEventListener('resize', () => view.resize());
window.addEventListener('contextmenu', (e) => { if (riding) e.preventDefault(); });

// ---- Performance numbers
const drawCalls = () => { const r = view.renderer.info.render as { calls: number; drawCalls?: number }; return r.drawCalls ?? r.calls; };
const times = new Float32Array(120);
let ti = 0, statsClock = 0;
function stats(ms: number) {
  times[ti++ % times.length] = ms;
  statsClock += ms;
  if (riding && !testing) view.adapt(ms);
  if (!showStats || statsClock < 250) return;
  statsClock = 0;
  const n = Math.min(ti, times.length);
  let sum = 0, worst = 0;
  for (let i = 0; i < n; i++) { sum += times[i]!; worst = Math.max(worst, times[i]!); }
  const mem = heapMB(), s = place.stream, c = ride.chair, ll = place.map && latLon(c.x, c.z);
  ui.showStats([
    `place     x ${c.x.toFixed(1)}, z ${c.z.toFixed(1)}`, `facing    ${facing(c.heading)}`, ...(ll ? [`lat, lon  ${ll[0].toFixed(5)}, ${ll[1].toFixed(5)}`] : []), '',
    `frame     ${(sum / n).toFixed(1)} ms (${Math.round((1000 * n) / sum)} fps)`, `worst     ${worst.toFixed(1)} ms of last ${n}`,
    `draws     ${drawCalls()}`, `triangles ${view.renderer.info.render.triangles.toLocaleString('en')}`,
    `memory    ${mem ? `${mem} MB` : 'not available'}`,
    `renderer  ${rendererName}`, `picture   ${Math.round(LEVELS[view.quality.level]! * 100)}%`, `surface   ${ride.chair.surface}`,
    s ? `tiles     ${s.have(0)} near, ${s.have(1)} far` : 'tiles     none in the test yard', ...(s ? [`          ${s.count.added} added, ${s.count.removed} removed`] : []),
  ].join('\n'));
}

const slow: DriveInput = { throttle: 0, steer: 0, nitro: false };
let auto: AutoRide | null = null, drill: TurnRide | null = null, script: DriveInput | null = null;

function frame(dt: number, draw = true) {
  const c = ride.chair;
  place.stream?.update(c.x, c.z, c.vx, c.vz, 3);
  if (riding) {
    let input = import.meta.env.DEV && script ? script : drill ? drill.steer(c, dt) : auto ? auto.steer(c, dt) : controls.read(pads(), c.charge <= 0, c.donut.phase !== 'idle');
    // The ground is always there. If its picture is late, go gently until it arrives.
    if (place.stream && !c.donut.moving && !place.stream.drawnAt(c.x + c.vx * 2, c.z + c.vz * 2)) { slow.throttle = input.throttle * 0.3; slow.steer = input.steer; input = slow; }
    ride.advance(dt, input);
    if (c.bump > 0.7) {
      sound.bump(c.bump, c.bumpKind === 'kerb');
      view.chase.bump(Math.min(1, c.bump / 7));
    }
    c.bump = 0;
    if (!c.donut.moving) view.skids.update(c); // a donut leaves marks of its own
    ui.update(Math.hypot(c.vx, c.vz) / 0.44704, c.charge, c.nitro);
    ui.donut(c.donut); ui.fade(view.chase.fade);
  } else {
    const b = padMenu.read(pads());
    if (b) ui.padPress(b);
  }
  const moving = riding ? dt : 0;
  view.fx.update(c, moving, view.chase.inside, place.world);
  view.chair.head.visible = !view.chase.inside;
  view.chair.update(c, ride.view, place.world, moving, settings.flashes, view.chase.cockpit ? view.chase.rig.seat.at(ride.mix) : null);
  view.chair.group.updateMatrixWorld();
  view.chase.update(c, ride.view, view.chair, place.world, moving, { shake: settings.shake, wide: settings.wideView }, ride.mix);
  // The map and the direction of sounds go with the picture
  const faces = !c.donut.moving && (view.chase.mode === 'old' || settings.seated) ? ride.view.heading : view.chase.facing;
  ui.at(ride.view.x, ride.view.z, ride.view.heading, faces);
  place.tick?.(ride.time, ride.mix, view.chase.camera);
  sound.update(c, moving, settings.sound ? settings.volume : 0, riding);
  if (place.traffic) sound.cars(place.traffic, `${import.meta.env.BASE_URL}traffic/`, c.x, c.z, faces);
  if (draw) view.render(ride.view.x, view.chair.y, ride.view.z);
}

/** The automatic ride is over: show the numbers, and save them if this is the project's own server. */
async function finish(a: AutoRide) {
  pause();
  const gl = view.renderer.getContext?.() as WebGL2RenderingContext | undefined, info = gl?.getExtension?.('WEBGL_debug_renderer_info');
  const machine = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'not told by WebGPU';
  const s = place.stream?.count, canvas = view.renderer.domElement;
  const r = {
    ...a.results(), date: new Date().toLocaleDateString('sv-SE'), machine, renderer: rendererName, look: [look, leafy && 'leafy trees', fronts && 'fronts', fronts && photos.walls && 'wall photos', place.traffic && 'cars', asked.get('ride') === 'college' && 'College Street ride', asked.get('ride') === 'medical' && 'medical school ride', asked.get('ride') === 'anlyan' && 'Anlyan block ride', asked.get('ride') === 'york' && 'York Street ride'].filter(Boolean).join(', '), build: import.meta.env.DEV ? 'while developing' : 'finished',
    browser: /(Edg|Firefox|Chrome|Version)\/\d+/.exec(navigator.userAgent)?.[0]?.replace('/', ' ') ?? 'unknown', pixels: `${canvas.width} x ${canvas.height}`,
    firstView: Math.round(opened.at), firstKB: opened.kb, totalKB: downloadedKB(), added: s?.added ?? 0, removed: s?.removed ?? 0, failed: s?.failed ?? 0, slowestAdd: +(s?.slowestAdd ?? 0).toFixed(1),
  };
  const saved = await report(r);
  Object.assign(window, { rideResults: r, rideSlow: a.slow });
  stop('Automatic ride', `${r.finished ? 'Finished' : 'Got stuck'} in ${r.seconds} s. ${r.fps} fps, worst frame ${r.worst} ms, ${r.over50} over 50 ms. Most draw calls: ${r.draws}. Tiles: ${r.added} added, ${r.removed} removed, ${r.failed} failed. First view after ${r.firstView} ms. ${saved ? 'Saved in docs/performance.md.' : 'Not saved: this server cannot write to the project.'}`);
}

const machineName = () => {
  const gl = view.renderer.getContext?.() as WebGL2RenderingContext | undefined, info = gl?.getExtension?.('WEBGL_debug_renderer_info');
  return gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'not told';
};

/** The turning test is over: show a table, and save it if this is the project's own server. */
async function finishTurns(t: TurnRide, flat: boolean) {
  pause();
  const c = view.renderer.domElement, moves = t.results(), r = {
    kind: 'turns', way: flat ? 'as fast as it can' : 'in real time', date: new Date().toLocaleString('sv-SE'), machine: machineName(), renderer: rendererName, pixels: `${c.width} x ${c.height}`,
    browser: /(Edg|Firefox|Chrome|Version)\/\d+/.exec(navigator.userAgent)?.[0]?.replace('/', ' ') ?? 'unknown', build: import.meta.env.DEV ? 'while developing' : 'finished', camera: view.chase.mode, view: settings.seated ? 'seated' : 'behind the chair', look, moves,
  };
  const saved = await report(r);
  Object.assign(window, { rideResults: r });
  const rows: [string, (m: (typeof moves)[number]) => string | number][] = [
    ['Average frame (ms)', (m) => m.average], ['95% of frames within (ms)', (m) => m.p95], ['Worst frame (ms)', (m) => m.worst], ['Frames over 25 ms', (m) => `${m.late} of ${m.frames}`],
    ['Camera turning, average (° a second)', (m) => m.cameraTurn], ['Camera turning, fastest', (m) => m.cameraTurnMost], ['Biggest camera hop, one frame (cm)', (m) => m.hop], ['Biggest camera pull, one frame (cm)', (m) => m.pull],
  ];
  stop(settings.seated ? 'Turning test, seated view' : 'Turning test', `${r.machine}<br>${r.renderer}, ${r.pixels}, ${r.browser}</p><table><tr><th></th>${moves.map((m) => `<th scope="col">${m.name}</th>`).join('')}</tr>${rows.map(([n, f]) => `<tr><th scope="row">${n}</th>${moves.map((m) => `<td>${f(m)}</td>`).join('')}</tr>`).join('')}</table><p>${saved ? 'Saved in docs/turn-test.json.' : 'Not saved: this server cannot write to the project.'}`);
}

/** The turning test without waiting for the screen: the true cost of each frame, even when it is far below 1/60 s. */
async function flatOut(t: TurnRide) {
  const gl = view.renderer.getContext(), px = new Uint8Array(4), turn = new MessageChannel(), dt = 1 / 60;
  const breathe = () => new Promise<void>((go) => { turn.port1.onmessage = () => go(); turn.port2.postMessage(0); });
  while (!t.done) {
    const from = performance.now();
    frame(dt);
    const ours = performance.now() - from;
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // waits for the graphics chip to finish
    t.record(performance.now() - from, dt, ours, ride.chair, ride.view, view.chase.camera);
    // Between places, wait in real time so the map can load
    do await breathe(); while (!t.recording && performance.now() - from < 16);
  }
  await finishTurns(t, true);
}

const opened = { at: 0, kb: 0 };
const pacer = new Pacer();
let last = 0, ours = 0, draws = 0, triangles = 0;
function loop(now: number) {
  const ms = last ? now - last : 16;
  last = now;
  // The time between two frames goes with the work done in the first of them
  if (auto?.record(ms, ours, draws, triangles, place.stream?.count.added ?? 0)) void finish(auto);
  const from = performance.now();
  const dt = (view.chase.mode === 'old' ? ms : pacer.next(ms)) / 1000;
  frame(dt);
  ours = performance.now() - from;
  draws = drawCalls(); triangles = view.renderer.info.render.triangles; // read now: WebGPU clears them before the next frame
  if (drill && riding) { drill.record(ms, dt, ours, ride.chair, ride.view, view.chase.camera); if (drill.done) { void finishTurns(drill, false); drill = null; } }
  stats(ms);
  requestAnimationFrame(loop);
}

ride.onStep = (dt) => view.chase.step(ride.chair, place.world, dt);
setCamera();
view.chair.settle(ride.chair.ground);
view.chase.snap(ride.view.heading, ride.chair.ground);
if (place.stream) {
  // Wait for the first tiles only. The rest arrive while you read the first screen, or while you ride.
  const pump = setInterval(() => place.stream!.update(ride.chair.x, ride.chair.z, 0, 0, 20), 4);
  await place.stream.first(25, 120);
  clearInterval(pump);
}
view.chase.camera.updateMatrixWorld();
place.tick?.(0, 1, view.chase.camera); // so every kind of car is ready too
await view.warmUp();
frame(0);
opened.at = performance.now(); opened.kb = downloadedKB();
if (testing) {
  // For automatic checks: the clock only moves when told to.
  ui.open('start');
  Object.assign(window, { game: { ride, view, place, controls, settings, ui, frame, resume, act, get riding() { return riding; } } });
  if (import.meta.env.DEV && filming) {
    const { Trailer } = await import('./trailer/trailer');
    const trailer = new Trailer({ ride, view, place, settings, fresh: defaults(false), frame, ready: () => { setTraffic(); setWear(); setCamera(); resume(); } });
    script = trailer.keys; Object.assign(window, { trailer });
  }
} else {
  if (asked.get('ride') === 'turns' && place.turns) {
    settings.sound = false; settings.seated = asked.get('view') === 'seated'; Object.assign(settings, Object.fromEntries(Object.entries(T.camera.sliders).map(([n, v]) => [n, v[3]]))); setCamera(); ride.chair.donut.on = false; resume(); drill = new TurnRide(place.turns, jump);
    if (asked.has('flatout')) { await flatOut(drill); drill = null; }
  } else if (asked.has('ride') && place.tour) { const down = asked.get('ride') === 'college' ? place.college : asked.get('ride') === 'anlyan' ? place.anlyan : asked.get('ride') === 'york' ? place.york : asked.get('ride') === 'medical' && place.medical; if (down) jump({ ...down[0]!, heading: Math.atan2(down[1]!.x - down[0]!.x, down[0]!.z - down[1]!.z) }); ride.chair.donut.on = false; auto = new AutoRide(down || place.tour); settings.sound = false; resume(); } else ui.open('start');
  requestAnimationFrame(loop);
}
