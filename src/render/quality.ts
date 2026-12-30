// Lowers the number of pixels drawn when the frame rate drops, and raises it again when there is room.
// If fewer pixels do not help, something else is slow, so the sharper picture comes back.

export const LEVELS = [1, 0.85, 0.7, 0.55];
const SLOW = 1000 / 50, FAST = 1000 / 57; // milliseconds a frame

export class Quality {
  level = 0;
  private time = 0; private frames = 0; private good = 0;
  private before = 0; // frame time that made us step down
  private patience = 8; // seconds of smooth riding before trying a sharper picture
  private rest = 0;

  /** Call with every frame's time. Returns true when the picture size should change. */
  add(ms: number): boolean {
    if (ms > 250) { this.time = this.frames = 0; return false; } // the window was hidden, or the computer slept
    this.time += ms; this.frames++;
    if (this.time < 1000) return false;
    const mean = this.time / this.frames;
    this.time = this.frames = 0;
    if (this.rest > 0) { this.rest--; return false; }
    const was = this.level;
    if (mean > SLOW) {
      this.good = 0;
      if (this.before && mean > this.before * 0.93) { this.level = 0; this.before = 0; this.rest = 30; } // it did not help
      else if (this.level < LEVELS.length - 1) { if (this.level === 0 && this.patience < 60) this.patience *= 1.5; this.level++; this.before = mean; }
    } else {
      this.before = 0;
      this.good = mean < FAST ? this.good + 1 : 0;
      if (this.level > 0 && this.good >= this.patience) { this.level--; this.good = 0; }
    }
    return this.level !== was;
  }
}
