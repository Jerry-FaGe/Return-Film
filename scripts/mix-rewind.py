"""Build the B-v2 rewind from the first two acts and the V14 frame clock.

generate-ui-audio.mjs supplies the cue sheet. stdout is interleaved 48 kHz PCM.
Each gesture ends at its mark and is placed backwards from that frame.
"""

import json
import sys
import wave
from math import pi
from pathlib import Path

import numpy as np

clock = json.loads(sys.argv[1])
T = clock["rewind"]
S = clock["rate"]
fps = clock["fps"]
Q = S // fps  # stereo sample frames per video frame
stop = T["impact"]
M = stop * Q  # first silent sample
N = (T["end"] + 1) * Q
if S != 48000 or fps != 60 or not T["march23"] < stop <= T["end"]:
    raise ValueError("The B-v2 cues require the 48 kHz / 60 fps rewind clock")

F = np.arange(M) / Q
t = F / fps
night = T["night"] + 2  # first glimpse of the moon
read = T["readFrom"]
leave = T["readThrough"] + 1
beginlight = T["hiking"] + 3


def read_wav(name):
    path = Path(__file__).resolve().parents[1] / "public" / "audio" / name / "mix.wav"
    with wave.open(str(path), "rb") as w:
        if (w.getframerate(), w.getnchannels(), w.getsampwidth()) != (S, 2, 2):
            raise ValueError(f"Unexpected master format in {path}")
        return (
            np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).astype(float)
            / 32768
        )


one = read_wav("act-one")
two = read_wav("act-two")


def norm(y):
    return y / (np.mean(y**2) ** 0.5 + 1e-15)


def db(x):
    return 10 ** (np.array(x) / 20)


def rms(x):
    return np.mean(x**2) ** 0.5


def ramp(a, b, x=F):
    w = np.clip((x - a) / (b - a), 0.0, 1.0)
    return w * w * (3.0 - 2.0 * w)


def env(pairs, x=F):
    at, v = zip(*pairs)
    pos = np.clip(np.searchsorted(at, x, side="right") - 1, 0, len(at) - 2)
    at, v = np.array(at), np.array(v)
    return v[pos] + (v[pos + 1] - v[pos]) * ramp(at[pos], at[pos + 1], x)


def colour(x, curve):
    freq = np.fft.rfftfreq(len(x), 1 / S)
    hz, vol = zip(*curve)
    flt = db(np.interp(np.log2(np.maximum(freq, 1)), np.log2(hz), vol))
    return np.fft.irfft(
        np.fft.rfft(x, axis=0) * flt.reshape((len(flt),) + (1,) * (x.ndim - 1)),
        n=len(x),
        axis=0,
    )


def gen(rng, profile, n=M):
    return norm(colour(rng.normal(size=n), profile))


def band(rng, lo, hi, n=M):
    return gen(
        rng,
        [
            (max(1, lo / 3), -76),
            (lo * 0.57, -34),
            (lo, -6),
            (lo**0.37 * hi**0.63, 0),
            (hi, -6),
            (hi * 1.65, -41),
            (hi * 2.5, -80),
        ],
        n,
    )


def column(x):
    return np.asarray(x)[:, None]


def stereo(mid, side):
    return np.stack((mid - side, mid + side), axis=-1)


def add(tape, y, finish, pan=0):
    end = round(finish * Q)
    start = end - len(y)
    a = max(0, start)
    b = min(end, len(tape))
    if b > a:
        v = y[a - start : b - start]
        if v.ndim == 1:
            v = column(v)
        tape[a:b] += v * np.sqrt([1 - pan, 1 + pan])


def moving(rng, cell):
    count = int(t[-1] / cell + 3)
    return np.interp(t, np.arange(count) * cell, rng.uniform(-1.0, 1.0, count))


def veil(rng, lo, hi, size=0.13):
    mid = band(rng, lo, hi)
    side = band(rng, lo * 1.17, hi * 1.14)
    a = moving(rng, size)
    b = moving(rng, size * 0.47)
    return stereo(mid * (1 + 0.18 * a + 0.12 * b), side * (0.4 + 0.16 * moving(rng, 0.29)))


# Drive both layers from the same V14 cues. Keep moving through the 4o hold.
speed = env(
    [
        (0, 0.025),
        (39, 0.25),
        (47, 0.055),
        (55, 0.19),
        (115, 0.46),
        (212, 0.74),
        (298, 0.94),
        (340, 0.88),
        (387, 1),
        (night, 0.94),
        (read, 0.19),
        (478, 0.15),
        (leave, 0.175),
        (566, 0.91),
        (585, 1),
        (607, 0.94),
        (640, 0.79),
        (676, 0.68),
        (704, 0.54),
        (stop, 0.48),
    ]
)
volume = env(
    [
        (0, -55),
        (13, -47),
        (37, -41),
        (46, -45),
        (62, -41),
        (96, -37.5),
        (157, -34.5),
        (233, -32),
        (289, -30.8),
        (333, -31.9),
        (383, -30.3),
        (night, -30.7),
        (read, -42.6),
        (484, -43.8),
        (leave, -42.7),
        (563, -32),
        (588, -30.4),
        (618, -30.8),
        (652, -32.2),
        (688, -33.6),
        (705, -33.3),
        (stop, -30.4),
    ]
)
light = ramp(beginlight, 589)
spread = env(
    [
        (0, 0.16),
        (75, 0.56),
        (252, 1.0),
        (night, 1.13),
        (read, 0.59),
        (leave, 0.6),
        (565, 1.25),
        (648, 0.95),
        (676, 0.84),
        (stop, 0.19),
    ]
)
# Short/mid bass swells without a stable fundamental or a revving pitch.
rng = np.random.default_rng(2147338)
base = veil(rng, 53, 99, 0.43) * column(0.77 + 0.43 * speed + 0.19 * moving(rng, 0.56))
base += veil(rng, 113, 381, 0.19) * column(0.47 - 0.18 * light + 0.08 * moving(rng, 0.27))
base += veil(rng, 250, 580, 0.17) * column(0.16 + 0.10 * speed)
core = veil(rng, 440, 1470) * column(0.19 + 0.078 * speed)
core += veil(rng, 1320, 4000, 0.08) * column(0.080 + 0.145 * speed + 0.063 * light)
core += veil(rng, 3480, 7650, 0.048) * column(0.026 + 0.079 * speed + 0.047 * light)


# Fold the sound forward into its own leading edges. Uneven clusters, no metronome.
def airgrains(seed):
    rng = np.random.default_rng(seed)
    a = np.zeros((M, 2))
    # Broadband eddies, mostly low and mid. Each runs from a soft ramp to a tiny lip.
    for at, lenf, power, az in [
        (15, 15, 0.38, -0.13),
        (39, 27, 0.58, 0.12),
        (55, 8, 0.35, 0.05),
        (82, 25, 0.64, -0.44),
        (112, 32, 0.65, 0.29),
        (144, 39, 0.78, -0.34),
        (191, 36, 0.7, 0.29),
        (229, 41, 0.77, 0.43),
        (271, 58, 0.87, -0.38),
        (313, 38, 0.72, 0.45),
        (362, 45, 0.86, -0.48),
        (396, 34, 0.58, 0.29),
        (424, 31, 0.41, 0.17),
        (474, 32, 0.22, -0.15),
        (512, 48, 0.17, 0.14),
        (558, 32, 0.7, -0.36),
        (586, 42, 1, 0.27),
        (626, 42, 0.73, -0.21),
        (665, 29, 0.63, 0.39),
        (688, 28, 0.61, -0.25),
        (719, 31, 0.99, -0.1),
    ]:
        n = round(lenf * Q)
        x = np.arange(n) / n
        y = band(rng, rng.uniform(140, 315), rng.uniform(610, 1120), n)
        edge = band(rng, 1150, 3800, n)
        z = y + 0.32 * edge * x**3 + 0.51 * band(rng, 69, 210, n)
        add(a, z * power * ramp(0, 0.98, x) ** 1.45 * (1 - ramp(0.84, 1, x)), at, az)
    for bandno in range(3):
        # Decreasing grain size, rising density. The last few decelerate but still overlap.
        at = 0.0
        while at < stop + 3:
            v = float(speed[min(int(Q * at), M - 1)])
            rate = (8 + v**1.8 * 104) * [0.6, 1.13, 1.77][bandno]
            at += fps / rate * rng.uniform(0.23, 1.77)
            if 41 < at < 52:
                continue
            length = rng.uniform(0.54, 1.5) * [0.142, 0.073, 0.036][bandno] * (1.12 - 0.64 * v)
            n = int(length * S)
            u = np.arange(n) / n
            tone = [(240, 760), (710, 2320), (2600, 6300)][bandno]
            g = band(
                rng, tone[0] * rng.uniform(0.52, 1.25), tone[1] * rng.uniform(0.91, 1.25), n
            )
            e = u ** rng.uniform(1.35, 3.8) * (1 - ramp(0.87, 1.0, u))
            scale = rng.uniform(0.43, 1.14) * [0.71, 0.53, 0.23][bandno]
            add(a, g * e * scale, at, rng.uniform(-0.83, 0.83))
    return colour(
        a, [(40, -80), (90, -20), (180, -9), (900, -1), (1900, -1), (5500, 0), (11500, -12)]
    )


air_grains = airgrains(598233)


# Local film sounds. Remove the bed from the sources and retain a little of each key's body.
def source(take, frame, length, cutoff):
    i = round(frame * Q)
    n = round(length * S)
    raw = take[i : i + n].mean(axis=1)
    filt = colour(
        raw,
        [
            (8, -90),
            (cutoff * 0.6, -56),
            (cutoff, -6),
            (cutoff * 1.7, 0),
            (5000, -1),
            (11000, -12),
            (17000, -45),
        ],
    )
    fade = int(0.00034 * S)
    filt[:fade] *= np.linspace(0, 1, fade)
    filt[-fade * 5 :] *= np.linspace(1, 0, fade * 5)
    return norm(filt)


keys = [
    source(master, frame, 0.109, 182)
    for master, frames in zip([one, two], clock["keys"])
    for frame in frames
]
mouse = [source(one, frame, 0.078, 200) for pair in clock["presses"][:4] for frame in pair]
pulls = [
    source(one, x["from"], (x["to"] - x["from"] - 0.5) / fps, 215)
    for x in clock["resistance"][-3:]
]


def backwards(raw, length):
    idx = np.linspace(len(raw) - 1, 0, max(2, round(length * S)))
    return np.interp(idx, np.arange(len(raw)), raw)


def keygrains(seed):
    rng = np.random.default_rng(seed)
    out = np.zeros((M, 2))

    # Turn the timbre of a stroke into a continuous ribbon by exciting it with
    # a diffuse reflection before the played-back impulse. Very little pitch drift.
    def halo(sample, d, ratio, crisp):
        z = backwards(sample, 0.001 + len(sample) / S / ratio)
        z = np.tanh(0.64 * z)
        dur = round(S * d)
        u = np.linspace(0, 1, dur)
        ir = rng.normal(size=dur) * (u**2) * (0.84 + 0.16 * np.sin(u * pi * 7.15))
        size = 2 ** (dur + len(z) - 2).bit_length()
        a = np.fft.irfft(np.fft.rfft(z, size) * np.fft.rfft(ir, size), size)[
            len(z) - 1 : len(z) + dur - 1
        ]
        b = norm(a) * ramp(0, 0.83, u) * (1 - ramp(0.91, 1, u))
        if crisp:
            x = z[-min(len(z), len(b)) :]
            b[-len(x) :] += x * crisp * (1 - ramp(0.99, 1, np.linspace(0, 1, len(x))))
        return b

    bank = keys + mouse + pulls
    for k, (at, clip, vol) in enumerate(
        [
            (35, 2, 0.74),
            (78, 0, 0.63),
            (110, 1, 0.42),
            (276, 2, 0.3),
            (372, 1, 0.17),
            (565, 0, 0.18),
            (716, 2, 0.37),
        ]
    ):
        x = backwards(pulls[clip], 0.34 + rng.random() * 0.05)
        u = np.linspace(0, 1, len(x))
        add(
            out,
            np.tanh(x * 0.83) * ramp(0, 0.22, u) * (1 - ramp(0.94, 1, u)) * vol,
            at,
            (-1) ** k * 0.24,
        )
    # Extract the gestures from the masters in reverse. Recover the space
    # between individual fingertips as the unravelling accelerates.
    for i, (at, level) in enumerate(
        [
            (7, 0.99),
            (17, 0.84),
            (26, 0.82),
            (32, 1.1),
            (36, 0.91),
            (41, 0.97),
            (54, 0.67),
            (60, 0.48),
            (69, 0.6),
            (84, 0.67),
            (96, 0.58),
            (112, 0.65),
            (129, 0.64),
            (171, 0.33),
            (224, 0.36),
            (277, 0.34),
            (305, 0.41),
            (371, 0.35),
            (412, 0.36),
            (429, 0.25),
            (525, 0.21),
            (550, 0.29),
            (627, 0.42),
            (648, 0.32),
            (702, 0.53),
            (715, 0.56),
        ]
    ):
        raw = mouse[(i + 1) % len(mouse)] if i % 3 == 0 else keys[-(i % len(keys)) - 1]
        length = rng.uniform(0.83, 1.18)
        z = backwards(raw, len(raw) / S * length)
        add(out, np.tanh(z * 1.1) * level * 6.1, at, (-1) ** i * rng.uniform(0.11, 0.35))
    # A fast cloud of soft-edged tails. No overlapping unfiltered spikes.
    at = 6
    while at < stop + 14:
        k = min(int(at * Q), M - 1)
        v = float(speed[k])
        rate = 5 + 104 * v**1.45
        at += fps / rate * rng.uniform(0.15, 1.85)
        if 41.5 < at < 52:
            continue
        raw = bank[rng.integers(len(bank))]
        h = halo(
            raw,
            rng.uniform(0.065, 0.198),
            rng.uniform(0.84, 1.17),
            (1.0 + 0.5 * rng.random()) * v * v,
        )
        add(out, h * rng.uniform(0.125, 0.33), at, rng.uniform(-0.72, 0.72))
    return colour(
        out,
        [
            (60, -85),
            (300, -30),
            (550, -23),
            (890, -19),
            (1450, -17),
            (1800, -10),
            (3500, -6),
            (6600, -8),
            (10750, -14),
            (15500, -45),
        ],
    )


key_grains = keygrains(20260213)


# Diffuse reverse swipes. Sweep the colour of short noise windows, not the pitch of a tone.
def spool():
    rng = np.random.default_rng(142041)
    stereo_field = np.zeros((M, 2))
    for at, length, strength, pan in [
        (43, 42, 0.43, 0.07),
        (141, 120, 0.48, -0.42),
        (264, 176, 0.58, 0.25),
        (335, 175, 0.35, -0.25),
        (411, 139, 0.49, 0.28),
        (469, 80, 0.14, -0.35),
        (575, 55, 0.29, -0.18),
        (624, 104, 0.58, 0.44),
        (721, 101, 0.61, -0.2),
    ]:
        n = length * Q
        u = np.linspace(0, 1, n)
        w = np.zeros(n)
        size = 1440
        for left_ in range(-size // 2, n, size // 2):
            up = (left_ + size / 2) / n
            cen = (540 + 2200 * up**1.45) * (0.9 + pan * 0.77)
            band_ = band(rng, 0.42 * cen, 1.48 * cen, size)
            wind = np.sin(pi * np.arange(size) / size)
            lo = max(left_, 0)
            hi = min(n, left_ + size)
            w[lo:hi] += (band_ * wind)[lo - left_ : hi - left_]
        cut = ramp(0, 0.69, u) * (0.62 + 0.47 * u) * (1 - ramp(0.73, 1, u))
        add(stereo_field, w * strength * cut, at, pan)
    return stereo_field


spooled = spool()


# A very fine trace of digital scan. Each cell is a new cloud of broad-band attacks.
# The dry layer uses key contacts. The air left at the cut uses a noise grain.
def threads(seed, taps=False, sparse=False):
    rng = np.random.default_rng(seed)
    a = np.zeros((M, 2))
    bank = keys + mouse
    last_contact = -1
    at = 9
    while at < stop + 5:
        k = min(int(at * Q), M - 1)
        v = speed[k]
        rate = 18 + v * v * 423
        at += fps / rate * rng.uniform(0.17, 1.83)
        if 41 < at < 52:
            continue
        if read + 1 < at < leave and rng.random() < 0.63:
            continue
        n = int(S * rng.uniform(0.009, 0.043) * (0.98 - 0.32 * v))
        if taps:
            raw = bank[rng.integers(len(bank))]
            # Preserve the dry contact from the original source. Stop before its long decay.
            y = backwards(raw[: round(S * 0.031)], n / S)
            y = norm(np.tanh(y * 0.63))
            d = rng.uniform(0.2, 0.5)
            y = d * y + (1 - d) * np.roll(y, rng.integers(3, n // 3))
        else:
            y = rng.standard_normal(n)
        u = np.arange(n) / n
        g = y * (0.45 + 0.55 * u) * ramp(0, 0.86, u) * (1 - ramp(0.965, 1.0, u))
        amp, pan = rng.uniform(0.25, 0.79), rng.uniform(-0.93, 0.93)
        # Same random sequence and positions. Thin only the closest, overlapping ticks.
        omit = sparse and (at - last_contact) * Q < 48 and v > 0.68
        if not omit:
            add(a, g * amp, at, pan)
            last_contact = at
    return colour(
        a,
        [
            (80, -85),
            (300, -40),
            (620, -26),
            (1450, -10),
            (2800, 0),
            (3900, -2),
            (6400, -3),
            (8800, -9),
            (12500, -22),
            (16500, -60),
        ],
    )


contacts = threads(60291, True)


# Common gain landmarks. Match perceived levels broadly, leave individual attacks intact.
def flicks(seed):
    rng = np.random.default_rng(seed)
    sp = np.zeros((M, 2))
    gain = np.ones(M)
    at = 4
    while at < stop + 8:
        k = min(M - 1, round(at * Q))
        v = speed[k]
        step = 1 / (3.7 + 35 * v**2.25) * rng.uniform(0.60, 1.40)
        at += step * fps
        if (40.5 < at < 53) or (read - 9 < at < leave):
            continue
        n = round(S * (step * rng.uniform(1.18, 1.43)))
        h = np.linspace(0, 1, n)
        u = h**1.44 * (1 - ramp(0.91, 1, h))
        # short folds in the passing texture
        dark = band(rng, 280, 950, n)
        edge = band(rng, 970, 3500, n)
        a = (dark * (1 - 0.68 * h) + edge * h) * u
        add(sp, a * 0.97, at, 0.52 * np.sin(at * 0.1))
        hi = round(at * Q)
        st = hi - len(a)
        b = max(0, st)
        e = min(M, hi)
        if b < e:
            gain[b:e] += (0.35 - 0.15 * v) * u[b - st : e - st]
    return sp, column(gain)


streaks, pulse = flicks(1523)


def project_stereo(x):
    return stereo((x[:, 1] + x[:, 0]) * 0.5, (x[:, 1] - x[:, 0]) * 0.5 * spread)


def gain_curve(x, loudness):
    y = project_stereo(x)
    # Follow medium-term energy only. The high-pass is for metering, not applied to the mix.
    weighted = colour(
        y,
        [
            (10, -64),
            (32, -22),
            (75, -12),
            (160, -5),
            (350, -1.5),
            (1200, 0),
            (3600, 2),
            (16000, 2),
        ],
    )
    ref = 20 * np.log10(
        [rms(weighted[max(0, start - 13000) : start + 13000]) for start in range(0, M, Q * 5)]
    )
    ref = np.convolve(np.pad(ref, (3, 3), mode="edge"), np.hanning(7) / 3, "valid")
    comp = np.interp(F, np.arange(len(ref)) * 5, ref)
    gain = db(volume - comp + loudness)
    return column(gain * ramp(0, 3.5) * (1 - ramp(stop - 0.135, stop)))


# Use the pre-EQ gain envelope so reducing the air at 4o doesn't pull keys forward.
flow = base * 0.65 + core * 0.79 + 0.29 * spooled + 0.41 * air_grains
spaced_contacts = threads(60291, True, True)
air = 0.96 * flow * pulse + column(0.37 - 0.14 * speed) * streaks
keysound = (0.21 * contacts + 0.99 * key_grains) * pulse
level = gain_curve(air + keysound, -6.3)
air = project_stereo(air) * level
hand = project_stereo(keysound) * level
thinned = project_stereo((0.21 * spaced_contacts + 0.99 * key_grains) * pulse) * level

# Leave the first reversed contacts dry. The first nine frames ease in only the air.
onset = 1 - 0.74 * (1 - ramp(0, 9))
night_bed = db(-1.5 * ramp(night + 4, read) * (1 - ramp(leave, leave + 18)))
# Warm the air as density builds. Let the turn to white still sound relatively bright.
rush = env(
    [
        (0, 0),
        (130, 0),
        (216, 0.87),
        (277, 1),
        (308, 1),
        (343, 0.63),
        (388, 0.82),
        (408, 0.66),
        (438, 0),
        (538, 0),
        (570, 0.87),
        (592, 1),
        (629, 0.88),
        (648, 0.53),
        (T["march23"], 0),
        (stop, 0),
    ]
)
warm = colour(
    air,
    [
        (20, 0),
        (550, 0),
        (950, -0.33),
        (1700, -1.40),
        (2850, -2.35),
        (4700, -2.55),
        (11000, -2.55),
        (24000, -2.55),
    ],
)
# Thin only the short top layer, keep the original salients. A broad shelf leaves
# the midrange finger motion and the timing of the surviving events undisturbed.
clean = colour(
    thinned,
    [
        (20, 0),
        (2000, 0),
        (3400, -0.23),
        (4800, -0.92),
        (7100, -1.65),
        (11600, -1.75),
        (24000, -1.75),
    ],
)
key_blend = rush * ramp(0.57, 0.88, speed)
new_air = (air + column(rush) * (warm - air)) * column(onset * night_bed)
new_keys = hand + column(key_blend) * (clean - hand)

# In the last two frames the keys give way to the original air, completing the
# crossfade just before f717. This preserves the abrupt f718 cut after AAC encoding.
ticks = threads(41017)
tail = (flow + 0.4 * ticks + 0.23 * spooled) * pulse + column(0.49 - 0.23 * speed) * streaks
air_end = project_stereo(tail)[-2 * Q :] * gain_curve(tail, -6.36)[-2 * Q :]
cross = column(ramp(0, 0.94 * Q, np.arange(2 * Q)))
mix = np.zeros((N, 2))
mix[:M] = new_air + new_keys
mix[M - 2 * Q : M] = mix[M - 2 * Q : M] * (1 - cross) + air_end * cross
if not np.isfinite(mix).all() or np.max(np.abs(mix)) >= 1:
    raise ValueError("Invalid level in rewind mix")
sys.stdout.buffer.write(np.rint(mix * 32768).astype("<i2").tobytes())
