"""Step 11: car sounds. Cuts short loops from four recordings and writes them to public/traffic as small .m4a files (macOS only).

The recordings come from Freesound, which only lets signed-in people download, so they are fetched by hand (see README.md).
Each loop is evened out in loudness, because the game itself makes a car louder as it comes near.
"""
import subprocess
import tempfile
import warnings
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, resample_poly, sosfiltfilt

from common import RAW, ROOT, log

RATE, SPARE, BLEND = 32000, .2, .5         # SPARE seconds of the loop are repeated at both ends, so the loop has no gap wherever it is cut
# name: recording, from, seconds. The seconds are also in src/audio/sound.ts
LOOPS = {"car": ("425527__soundholder__cars-in-motion-random-car-passby-2-slow-mono-follow.wav", 3.7, 2.6), "van": ("425649__soundholder__renault-kangoo-16-16v-exterior-passby-slow-40kmph-mono-ntg3.wav", 9.3, 2.6),
         "bus": ("165281__rylius__bus-idle-1.wav", 2.0, 3.0), "street": ("319184__jjjeahh__traffic.wav", 1.0, 14.0)}


def loop(name):
    file, start, long = LOOPS[name]
    with warnings.catch_warnings(): warnings.simplefilter("ignore"); rate, x = wavfile.read(RAW / "sounds" / file)
    x = x.astype(float) / {"i": np.iinfo(x.dtype).max if x.dtype.kind == "i" else 1, "f": 1}[x.dtype.kind]; x = x if x.ndim == 1 else x.mean(1)
    n, b = round(long * RATE), round(BLEND * RATE); g = np.gcd(rate, RATE); x = resample_poly(x, RATE // g, rate // g)
    x = sosfiltfilt(butter(2, [55, 11000], "band", fs=RATE, output="sos"), x)[round(start * RATE) - b:round(start * RATE) + n]
    x /= np.sqrt(gaussian_filter1d(x * x, (.18 if name != "street" else 1.2) * RATE) + 1e-9)       # even loudness, 1 throughout
    out = x[b:].copy(); w = np.linspace(0, np.pi / 2, b); out[-b:] = out[-b:] * np.cos(w) + x[:b] * np.sin(w)       # the end melts into the start
    out *= .16 / np.sqrt((out ** 2).mean()); return np.tanh(out / .8) * .8


def main():
    total = 0
    for name in LOOPS:
        x = loop(name); s = round(SPARE * RATE); x = np.concatenate([x[-s:], x, x[:s]]); out = ROOT / f"public/traffic/{name}.m4a"
        with tempfile.TemporaryDirectory() as d:
            wav = Path(d) / "loop.wav"; wavfile.write(wav, RATE, (x * 32767).astype("<i2"))
            subprocess.run(["/usr/bin/afconvert", "-f", "m4af", "-d", "aac", "-b", "48000" if name != "street" else "40000", str(wav), str(out)], check=True)
        total += out.stat().st_size; log(f"  {name}: {LOOPS[name][2]} s, {out.stat().st_size / 1000:.0f} KB, loudest {abs(x).max():.2f}")
    log(f"  {total / 1000:.0f} KB in all")


if __name__ == "__main__":
    main()
