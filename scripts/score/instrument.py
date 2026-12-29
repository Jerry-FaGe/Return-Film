"""Tomorrow • performance desk. All time in film frames, stereo at 48 kHz."""

import functools
import hashlib
import json
import math
import re
import warnings
from fractions import Fraction
from pathlib import Path

import numpy as np
from scipy import signal as si
from scipy.io import wavfile as wav

warnings.filterwarnings("ignore", category=wav.WavFileWarning)
sr = 48000
F = 800
samples = {}


def load_samples(directory):
    """Select exactly the recorded takes, even if the entire library is installed."""
    manifest = json.loads(
        Path(__file__).with_name("samples.json").read_text(encoding="utf8")
    )
    files = {f.name: f for f in directory.rglob("Player_*.wav")}
    for row in manifest["samples"]:
        name = row["filename"]
        if name not in files:
            raise FileNotFoundError(f"Missing Knight sample {name} in {directory}")
        path = files[name]
        if hashlib.sha256(path.read_bytes()).hexdigest() != row["sha256"]:
            raise ValueError(f"Unexpected recording: {path}")
        samples[name] = path


events = []


def nkey(txt):
    if isinstance(txt, int):
        return txt
    p = re.fullmatch("([A-G])([#b]?)([0-9])", txt)
    return (
        (int(p.group(3)) + 1) * 12
        + {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[p.group(1)]
        + {"": 0, "#": 1, "b": -1}[p.group(2)]
    )


def tag(n):
    return ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][
        n % 12
    ] + str(n // 12 - 2)


def db(d):
    return 10 ** (d / 20)


def level(x):
    return 10 * np.log10(1.0e-17 + np.mean(x * x))


def sm(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def fade(x, i, j):
    return sm((x - i) / (j - i))


def filt(x, cut, kind="lowpass", order=2):
    return si.sosfilt(si.butter(order, cut, fs=sr, btype=kind, output="sos"), x, axis=0)


def resample(x, ratio):
    k = Fraction(float(ratio)).limit_denominator(640)
    return si.resample_poly(
        x, k.numerator, k.denominator, axis=0, window=("kaiser", 8.8)
    )


@functools.lru_cache(maxsize=64)
def source(name):
    f = samples[name + ".wav"]

    fs, s = wav.read(f)
    assert fs == 44100 and s.shape[1] == 2
    return s[: int(fs * 6.2)].astype("float32") / (2.0**31)


def find(key, v, shift):
    for n in sorted(range(key - 2, key + 3), key=lambda n: abs(key + shift * 0.34 - n)):
        if v + tag(n) + ".wav" in samples:
            return n
    raise KeyError(key)


@functools.lru_cache(maxsize=80)
def finger(key, vl, shift):
    which = f"Player_vl{vl}_rr1_"
    k = find(key, which, shift)
    s = resample(source(which + tag(k)), sr / 44100 * 2 ** ((k - key) / 12))
    s = filt(s, 44, "highpass", 2)
    # The player position is fairly wide. Keep centre energy intact in mono.
    m = s.mean(1, keepdims=True)
    s = m + 0.49 * (s - m)
    ref = level(s[int(0.009 * sr) : int(0.34 * sr)])
    s *= db(-20 - ref)
    return s.astype("float32")


def into(dest, clip, where):
    low = max(0, -where)
    n = min(len(dest) - where, len(clip))
    if n > low:
        dest[where + low : where + n] += clip[low:n]


class Take:
    """Schedule a stereo performance. Position, note length and release use film frames,
    except for rel, the exponential damping time in seconds. Dynamics are in dB."""

    def __init__(self, frames):
        self.n = frames * F
        self.s = np.zeros((self.n, 2))
        self.room = np.zeros_like(self.s)

    def pedal(self, t, down=True, amount=-49, index=0):
        name = "Player_Ped" + ("On" if down else "Off") + f"_{index:03d}"
        s = resample(source(name)[:44100], sr / 44100)
        s = filt(filt(s, 95, "highpass"), 3000)
        s = s.mean(1, keepdims=True) * 0.68 + 0.32 * s
        s *= db(amount - level(s[:12000]))
        s[-12000:] *= np.linspace(1, 0, 12000)[:, None]
        into(self.s, s, round(t * F))

    def add(
        self,
        t,
        n,
        length,
        dyn=0,
        *,
        shade=0.0,
        space=0.22,
        vel=1,
        alt=0,
        pan=0.0,
        rel=0.13,
        release=True,
    ):
        key = nkey(n)
        time = round(t * F)
        size = round((length / 60 + rel * 5) * sr)
        s = finger(key, vel, alt)[:size].astype(float)
        # Retain the original key surface and natural decay, soften hard edges.
        lp = 6900 * 2 ** (-shade)
        s = filt(s, lp, order=2)
        g = db(dyn - 3.2)
        u = np.arange(len(s)) / sr
        s *= (
            sm(u / 0.0012)
            * np.exp(-np.maximum(0, u - length / 60) / rel)
            * sm((u[-1] - u) / 0.09)
        )[:, None] * g
        s *= np.array([math.sqrt(1 - pan), math.sqrt(1 + pan)])
        into(self.s, s, time)
        into(self.room, s * space, time)
        if release and length >= 16 and t + length < self.n / F - 5 and key < 82:
            pref = "Player_rel_rr1_"
            k = find(key, pref, alt)
            damp = resample(
                source(pref + tag(k))[:24000], sr / 44100 * 2 ** ((k - key) / 12)
            )
            damp = filt(filt(damp, 115, "highpass"), 2600)
            damp *= db(-51 + min(1, dyn * 0.44) - level(damp[:6600]))
            damp *= (
                sm(np.arange(len(damp)) / 96)
                * np.exp(-np.arange(len(damp)) / (sr * 0.195))
                * sm((len(damp) - np.arange(len(damp))) / 3000)
            )[:, None]
            into(self.s, damp, round((t + length) * F))
        events.append([round(t, 3), n, round(length, 3), round(dyn, 2), vel])

    def halo(self, t, n, length, dyn, pan=0):
        # A distant reflection made strictly from the acoustic string decay.
        s = finger(nkey(n), 1, 0)
        s = filt(s, 1750)
        u = np.arange(len(s)) / sr
        s *= (sm(u / 0.28) * sm((length / 60 - u) / 0.55))[:, None]
        s *= db(dyn - level(s[:sr]))
        s *= np.array([math.sqrt(1 - pan), math.sqrt(1 + pan)])
        into(self.room, s, round(t * F))

    def print(self):
        a = self.s.copy()
        b = self.room
        L = len(b)
        # Two early-reflection patterns plus diffuse, frequency-dependent decay.
        for i in (0, 1):
            offsets = (
                [
                    (18.4, 0.38),
                    (31.3, 0.22),
                    (39.2, -0.14),
                    (54.6, 0.17),
                    (63.3, -0.095),
                    (78.2, 0.12),
                ]
                if i == 0
                else [
                    (21.9, 0.36),
                    (28.1, 0.17),
                    (43.1, -0.21),
                    (48.3, 0.15),
                    (68.5, 0.104),
                    (86.2, -0.096),
                ]
            )
            response = np.zeros(int(sr * 3.5))
            for ms, w in offsets:
                response[round(ms * sr / 1000)] = w
            h = np.arange(len(response)) / sr
            for lo, hi, T60, p in [
                (100, 620, 2.7, 0.63),
                (620, 2050, 2.25, 0.95),
                (2050, 7200, 1.43, 0.84),
            ]:
                impulse = filt(
                    filt(
                        np.random.default_rng(600 + i + hi).standard_normal(len(h)),
                        lo,
                        "highpass",
                    ),
                    hi,
                )
                impulse *= sm((h - 0.023) / 0.085) * np.exp(-6.91 * h / T60)
                response += (
                    impulse / np.linalg.norm(impulse) * p * np.sqrt((hi - lo) / 17000)
                )
            response = filt(response, 6000)
            a[:, i] += si.oaconvolve(0.67 * b[:, i] + 0.33 * b[:, 1 - i], response)[:L]
        return a
