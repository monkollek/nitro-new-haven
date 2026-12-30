// The browser's clock wobbles by about a thousandth of a second, though the screen shows pictures at an even pace.
// Copying the wobble makes a turning view tremble a little. This evens it out, and gives any difference back slowly,
// so the ride keeps true time. A frame that really was late is passed on as it is.

import { TUNING as T } from '../config/tuning';

export class Pacer {
  private usual = 0; private owed = 0; private odd = 0;
  next(ms: number): number {
    if (!this.usual || Math.abs(ms - this.usual) > this.usual * T.pace.within) {
      if (!this.usual || ++this.odd > 4) { this.usual = ms; this.owed = 0; this.odd = 0; } // a new pace, such as another screen
      return ms;
    }
    this.odd = 0;
    this.usual += (ms - this.usual) * T.pace.giveBack;
    const even = this.usual + this.owed * T.pace.giveBack;
    this.owed += ms - even;
    return even;
  }
}
