"""Render the approved slider contacts and pressure layer on the film's sample clock."""

import json
import sys
from math import pi

import numpy as np


def shaped_noise(rng, count, rate, frequencies, levels):
    hz = np.fft.rfftfreq(count, 1 / rate)
    db = np.interp(np.log2(np.maximum(hz, 0.5)), np.log2(frequencies), levels)
    spectrum = np.fft.rfft(rng.standard_normal(count)) * 10 ** (db / 20)
    x = np.fft.irfft(spectrum, n=count)
    return x / np.sqrt(np.mean(x * x))


def contacts(mix, dry, rate, positions):
    rng = np.random.default_rng(1717)
    t = np.arange(round(0.065 * rate)) / rate
    # One housing, three slightly different rebounds as the slider moves right.
    for at, pitch, delay, db in zip(
        positions, [1.006, 0.983, 1.012], [0.0083, 0.0072, 0.0094],
        [-34.8, -34.2, -33.6], strict=True,
    ):
        grain = shaped_noise(
            rng, len(t), rate,
            [40, 180, 350, 870, 1400, 3000, 7500, 17000, 23000],
            [-70, -29, -9, -2, 0, -5, -11, -36, -70],
        )

        def hit(time, ratio):
            u = np.maximum(time, 0)

            def ring(hz, decay):
                return np.exp(-u / decay) * np.sin(2 * pi * hz * ratio * u)

            return (1 - np.exp(-u / 0.00012)) * (
                0.58 * grain * np.exp(-u / 0.00132)
                + 0.54 * ring(408, 0.0043) + 0.35 * ring(815, 0.0022)
                + 0.53 * ring(2040, 0.00135) + 0.25 * ring(3150, 0.0013)
            )

        tap = hit(t, pitch) + 0.29 * hit(t - delay, 0.81)
        tap *= 10 ** (db / 20) / np.sqrt(np.mean(tap * tap))
        region = slice(at, at + len(t))
        mix[region] = np.rint((dry[region] + tap[:, None] * [0.9, 1.1]) * 32768)


def ramp(t, start, end):
    u = np.clip((t - start) / (end - start), 0, 1)
    return u * u * (3 - 2 * u)


def pressure(mix, rate, start, second, third, stop):
    rng = np.random.default_rng(20230214)
    count = stop - start
    step = rate * 4
    window = np.sin(np.arange(step * 2) * pi / (step * 2))
    hz = [20, 65, 100, 138, 178, 216, 275, 360, 510, 800, 1300, 2200, 4100, 9200, 24000]

    def layer(levels):
        # Overlap fresh 8-second windows at constant power across both act cuts.
        y = np.zeros(count)
        for k in range(-step, count, step):
            part = shaped_noise(rng, len(window), rate, hz, levels) * window
            lo, hi = max(k, 0), min(k + len(window), count)
            y[lo:hi] += part[lo - k:hi - k]
        return y

    mid = layer([-95, -66, -40, -13, -4, 0, -1, -5, -11, -17, -23, -31, -46, -71, -95])
    side = 0.105 * layer([-95, -74, -64, -34, -18, -9, -3, 0, -5, -11, -20, -27, -46, -70, -95])
    for pos in range(0, count, rate):
        block = slice(pos, min(pos + rate, count))
        i = np.arange(block.start, block.stop)
        t = (i + start) / rate
        b, c = t - second / rate, t - third / rate
        db = (
            -58.2 + ramp(b, 1, 15) - 0.5 * ramp(b, 18, 26)
            + 0.9 * ramp(c, 0.85, 13.85) + 3.2 * ramp(c, 14.85, 28.45)
            + 0.42 * np.sin(2 * pi * 0.18 * i / rate)
            + 0.24 * np.sin(2 * pi * 0.077 * t + 1.4)
        )
        # The 100-sample de-click sits entirely before the drawer starts folding.
        amp = 32768 * 10 ** (db / 20) * ramp(i, 0, 0.68 * rate) * ramp(count - i, 0, 100)
        dest = mix[start + block.start:start + block.stop]
        dest[:, 0] += np.rint(amp * (mid[block] - side[block])).astype(np.int32)
        dest[:, 1] += np.rint(amp * (mid[block] + side[block])).astype(np.int32)


def main():
    timing = json.loads(sys.argv[1])
    dry = np.frombuffer(sys.stdin.buffer.read(), dtype="<f4").reshape(2, -1).T
    if not np.isfinite(dry).all() or np.max(np.abs(dry)) >= 1:
        raise ValueError("Invalid input level")
    # Preserve the original 16-bit mix under the new air layer, as auditioned.
    mix = np.floor(dry.astype(np.float64) * 32767 + 0.5).astype(np.int32)
    contacts(mix, dry, timing["rate"], timing.pop("detents"))
    pressure(mix, **timing)
    if np.max(np.abs(mix)) >= 32768:
        raise ValueError("Clipped mix")
    sys.stdout.buffer.write(mix.astype("<i2").tobytes())


if __name__ == "__main__":
    main()
