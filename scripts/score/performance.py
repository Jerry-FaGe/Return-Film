"""《明天见》· GPT. Original piano performance in 60 fps film time."""

import json
import sys
import wave
from pathlib import Path
from types import SimpleNamespace

import numpy as np
from instrument import F, Take, db, events, fade, filt, load_samples, sm, sr

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "out/score"
PARTS = ROOT / "public/audio/score"
load_samples(Path(sys.argv[1]))
c = SimpleNamespace(**json.loads((OUT / "cues.json").read_text()))
assert sr == 48000 and c.fps == 60 and F * c.fps == sr


def scene(s, t, seq, **kw):
    for at, n, dyn, dur in seq:
        s.add(t + at, n, dur, dyn, **kw)


# II. An open question. Until she says "I", the third note stays absent.
p = c.photo
cut = c.fold - p
first_person = c.I - p
rush = cut - 460
assert c.no + 10 == p + rush and c.last + 3 == c.fold
s = Take(cut)
# The photograph. The second note hangs until its body is gone.
s.pedal(8, True, -52, 2)
s.halo(24, "B3", 166, -39, 0.17)
s.add(21, "F#4", 120, -4.2, space=0.58, shade=0.88, pan=-0.12)
s.add(75, "D5", 154, -4.5, space=0.68, shade=0.96, pan=0.13)
s.halo(82, "A4", 152, -36, -0.28)
s.add(200, "A3", 91, -11.7, space=0.52, shade=1.2, pan=-0.14)
s.add(247, "F#4", 74, -8.5, space=0.47, shade=1, alt=-1)
s.pedal(305, False, -58, 2)

# Only fragments under the scan. Her name finds the second note of the pair.
name = c.name - p
s.halo(361, "D4", 185, -37, -0.2)
s.add(415.3, "E4", 124, -9.6, space=0.57, shade=1.26, pan=0.07)
s.add(469.2, "B3", 113, -11.9, space=0.51, shade=1.22, pan=-0.13)
s.pedal(name - 69, True, -56, 1)
s.add(name - 55.8, "F#4", 107, -7.9, space=0.53, shade=1.04, alt=1)
s.add(name + 5.4, "D5", 158, -4.3, space=0.59, shade=0.86, alt=-1, pan=0.11)
s.halo(name + 13, "B3", 220, -35, 0.24)
s.pedal(name + 130, False, -58, 1)

# "Found it." A quiet answer in a lower register, then a space to think.
s.add(777.3, "B3", 123, -9.7, space=0.44, shade=0.91, alt=1, pan=-0.08)
s.add(816.7, "D4", 120, -7.8, space=0.64, shade=0.96, alt=-1, pan=0.11)
s.halo(855, "F#4", 156, -38, -0.16)
s.add(990.4, "A3", 159, -11.6, shade=1.08, space=0.51, pan=-0.07)
s.add(1042.8, "E4", 101, -7.7, shade=1.0, space=0.56, alt=1)
s.halo(1088, "A4", 121, -39, 0.09)
s.pedal(1157, True, -54, 2)
s.add(1171.2, "F#4", 138, -5.7, space=0.57, shade=0.98, alt=-1)
s.add(1227.6, "D5", 154, -5.9, space=0.51, shade=0.79, pan=0.07)
s.halo(1272, "F#3", 210, -34, -0.21)
s.pedal(1390, False, -58, 2)

# III. The first bass string blooms while the old parameters load.
L = c.load - p
s.halo(L - 95, "A3", 176, -36, 0.1)
s.pedal(L - 13, True, -53, 0)
scene(
    s,
    L,
    [
        (2.8, "B2", -11.7, 144),
        (38.5, "F#3", -10.8, 119),
        (82.1, "A3", -9.4, 112),
        (103.8, "D4", -6.1, 136),
    ],
    space=0.48,
    shade=0.85,
    rel=0.21,
)
s.halo(L + 99, "D5", 180, -37, 0.18)
s.pedal(L + 179, False, -59, 0)
she = c.she - p
scene(
    s,
    she,
    [
        (0.5, "E3", -10.1, 104),
        (13.1, "B3", -11.5, 87),
        (23.9, "G4", -6.2, 86),
        (101.2, "F#3", -10.2, 106),
        (120.7, "A3", -10.9, 92),
    ],
    space=0.38,
    shade=0.80,
    rel=0.2,
)
s.add(she + 132.4, "F#4", 77, -4.9, shade=0.74, space=0.43, pan=-0.1, alt=1)
s.add(she + 173.3, "D5", 64, -5.3, shade=0.85, space=0.5, pan=0.14)
assert not any(n == "C#5" for t, n, *other in events)
# A first person. Voices meet on a ninth above B.
s.halo(first_person - 35, "F#3", 141, -38)
s.pedal(first_person - 13, True, -49, 3)
scene(
    s,
    first_person,
    [
        (-2.1, "B2", -8, 120),
        (13.6, "F#3", -10.3, 96),
        (42.8, "A3", -10.8, 81),
        (111.4, "G2", -8.8, 113),
        (129.9, "D3", -10, 86),
        (151, "F#3", -12, 66),
        (217.0, "E3", -8, 80),
        (232.6, "B3", -11, 73),
        (303, "F#2", -8.7, 81),
        (320.5, "C#3", -11, 67),
        (333, "E3", -12.2, 48),
    ],
    space=0.34,
    shade=0.77,
    rel=0.165,
)
scene(
    s,
    first_person,
    [
        (0, "F#4", -1.1, 66),
        (33.1, "D5", 0.25, 48),
        (77, "C#5", -0.7, 33),
        (101.7, "A4", -3.5, 47),
        (117.5, "B4", -1.45, 54),
        (166, "F#4", -3.6, 44),
        (197.4, "E4", -5.5, 49),
        (221.2, "G4", -2.3, 54),
        (253.6, "D5", -1.7, 41),
        (283.7, "C#5", -2.7, 49),
        (312, "A4", -3.4, 48),
        (343, "G4", -5.0, 30),
    ],
    space=0.31,
    shade=0.47,
    release=True,
    rel=0.118,
)

# The greetings. Let the left hand answer first. The right begins to crowd it.
s.pedal(first_person + 333, False, -57, 3)
s.pedal(first_person + 353, True, -52, 0)
scene(
    s,
    first_person,
    [
        (359.3, "B2", -8.5, 109),
        (377.5, "F#3", -9.7, 80),
        (405.8, "D4", -8.4, 61),
        (443.1, "G2", -8.6, 100),
        (459.8, "D3", -10, 94),
        (482.9, "B3", -10.8, 68),
        (544.8, "E3", -8.3, 70),
        (559.6, "B3", -9.1, 65),
        (601.2, "F#2", -7.9, 85),
        (612.3, "C#3", -8.9, 75),
        (637.7, "E3", -10.3, 50),
    ],
    space=0.35,
    shade=0.68,
    rel=0.154,
)
scene(
    s,
    first_person,
    [
        (363.7, "F#4", -2.7, 78),
        (417.2, "A4", -4.0, 35),
        (447.1, "B4", -1.6, 43),
        (485.5, "D5", -1.1, 52),
        (519.2, "A4", -3.5, 36),
        (545.6, "G4", -2.9, 48),
        (570.2, "B4", -2.4, 40),
        (604.4, "C#5", -2.1, 31),
        (627.3, "A4", -3.2, 37),
        (643.9, "G4", -5.1, 32),
    ],
    space=0.35,
    shade=0.53,
    rel=0.123,
    alt=-1,
)
s.halo(first_person + 492, "B3", 171, -35, -0.26)
# "No, no..." kicks off the exact final stretto of the approved miniature.
s.pedal(rush - 26, False, -58, 0)
s.pedal(rush - 9, True, -53, 2)
scene(
    s,
    rush,
    [
        (0, "B2", -7, 130),
        (13.9, "F#3", -8, 84),
        (48.1, "D4", -10, 72),
        (122, "G2", -7.3, 105),
        (135.5, "D3", -8.1, 86),
        (160, "B3", -10.6, 63),
        (221.9, "E2", -7, 90),
        (232, "B2", -7.9, 78),
        (241.3, "G3", -9, 86),
        (301.3, "G2", -6, 74),
        (310, "D3", -7, 81),
        (327, "B3", -9.4, 52),
        (372, "F#2", -5.1, 94),
        (378.1, "C#3", -6.9, 94),
        (397.9, "E3", -8, 85),
        (434, "G3", -8.6, 40),
    ],
    space=0.46,
    shade=0.43,
    rel=0.24,
)


def head(at, d, register, db_, vel=1, alt=0, pan=0):
    for j, (r, n, adj, hold) in enumerate(
        [
            (0, "F#", 0, 0.49),
            (0.238, "D", 1.2, 0.41),
            (0.592, "C#", -0.65, 0.39),
            (0.799, "A", -3.8, 0.34),
        ]
    ):
        t = rush + at + r * d
        if t >= cut - 3:
            break
        s.add(
            t,
            n + str(register + (1 if j in [1, 2] else 0)),
            d * hold,
            db_ + adj - (1.75 if vel == 2 else 0),
            space=0.40,
            shade=0.97 if vel == 2 else 0.51,
            vel=vel if j != 3 else 1,
            alt=alt,
            pan=pan,
            rel=0.165,
            release=False,
        )


head(2, 124, 4, -1.4)
head(64, 117, 3, -6.8, 1, -1, -0.37)
head(126, 98, 4, -1.9, 1, 1, 0.08)
head(176, 94, 3, -5.7, 1, 1, -0.26)
head(223, 81, 4, -2.3, 2, -1, 0.14)
head(256, 73, 3, -5, 1, 1, -0.2)
head(302, 66, 4, -2.6, 1, 1, 0.16)
head(323, 65, 3, -4.1, 1, -1, -0.21)
head(368, 55, 4, -1.2, 2, 1, 0.19)
head(383, 51, 3, -3.5, 2, 1, -0.3)
head(420, 45, 4, -1.3, 1, -1, 0.17)
head(427, 42, 3, -3.4, 1, -1, -0.28)
head(444, 35, 4, -2.9, 1, 1, 0.23)
s.halo(rush + 216, "A4", 247, -31, -0.30)
s.halo(rush + 298, "F#5", 192, -27, 0.12)
s.halo(rush + 389, "D5", 130, -29, 0.3)
one = s.print()
first_count = len(events)
t = np.arange(len(one)) / F
# No room, damper or reverb tails survive the door.
level_curve = (
    -3.55
    - 0.45 * fade(t, first_person - 30, first_person + 100)
    - 1.45 * fade(t, rush + 200, rush + 342)
)
one *= (sm((cut - t) / 0.33) * db(level_curve))[:, None]
one = filt(one, 39, "highpass")
one[-220:] *= np.linspace(1, 0, 220)[:, None]

# IV. Keep the joke completely dry. The upper D arrives with 好必应.
resume = c.but
end = c.grey
h = c.good - c.but - 35.3
resolve = c.love - c.but
# The very same top line is now held by D major rather than B minor.
q = Take(end - resume)
q.pedal(0, True, -50, 1)


def home(notes, **kw):
    for at, n, dyn, dur in notes:
        # Leave a real breath at 对了……, then open an extra bar for the counter.
        offset = h if at < 225 else h + 53.5 if at < 396 else resolve - 625
        q.add(offset + at, n, dur, dyn, **kw)


home(
    [
        (-1.6, "D3", -7.2, 126),
        (13.6, "A3", -10.7, 100),
        (37.6, "E4", -11.8, 82),
        (124, "G2", -9.7, 99),
        (136.7, "D3", -10, 96),
        (161.4, "G3", -11, 68),
        (231.2, "F#2", -9.3, 90),
        (247, "D3", -10, 72),
        (261.3, "A3", -11, 52),
        (313.7, "B2", -9, 78),
        (328.2, "F#3", -12, 70),
        (397.2, "E3", -9.1, 102),
        (416.6, "B3", -10, 81),
        (433.8, "D4", -10, 75),
        (506, "A2", -9.3, 92),
        (525, "E3", -11.2, 74),
        (548.1, "G3", -13.3, 54),
        (617.4, "D3", -9.3, 140),
        (630.2, "A3", -11.1, 113),
        (648.8, "E4", -14.5, 108),
    ],
    space=0.22,
    shade=0.82,
    rel=0.16,
)
home(
    [
        (0, "F#4", -0.8, 69),
        (35.3, "D5", 0.47, 48),
        (83.4, "C#5", -1.7, 36),
        (105.8, "A4", -3.8, 40),
        (129, "B4", -1.5, 65),
        (176.7, "F#4", -4.1, 44),
        (211.6, "E4", -4.5, 41),
        (239, "A4", -0.8, 67),
        (290.5, "E5", -0.85, 35),
        (318, "D5", -2.8, 45),
        (347, "A4", -4.7, 44),
        (373.7, "F#4", -4.3, 64),
        (403.3, "G4", -2.4, 76),
        (447, "B4", -1.4, 53),
        (482.2, "A4", -3, 55),
        (514.8, "E4", -5.5, 53),
        (554.7, "F#4", -3, 68),
        (595.7, "E4", -5.3, 33),
        (625, "D4", -3.3, 143),
    ],
    space=0.35,
    shade=0.56,
    rel=0.134,
)
q.add(resolve - 137.3, "F#4", 55, -10.3, space=0.25, shade=0.7, alt=-1)
q.add(resolve + 1, "F#4", 131, -9.1, space=0.31, shade=0.8, alt=1)
q.pedal(246, False, -59, 1)
q.pedal(279, True, -56, 3)

# The number appears as if nothing were wrong. Echo the photograph at the bottom.
scene(
    q,
    467.5,
    [
        (0, "G2", -10.4, 122),
        (17.9, "D3", -12.5, 102),
        (35.9, "B3", -10.1, 90),
        (115.3, "F#2", -11.1, 98),
        (127.6, "D3", -11.9, 83),
        (149.7, "A3", -11.8, 74),
    ],
    space=0.28,
    shade=0.85,
    rel=0.183,
)
scene(
    q,
    467.5,
    [
        (4.5, "E4", -4.3, 61),
        (48.8, "B4", -3.1, 59),
        (80.6, "A4", -5.0, 40),
        (114.0, "F#4", -4.1, 72),
        (168.0, "D5", -3.3, 72),
    ],
    space=0.44,
    shade=0.74,
    rel=0.173,
    alt=1,
)
q.halo(589, "A3", 124, -39, -0.15)
q.pedal(662, False, -60, 3)
q.pedal(690, True, -55, 1)
q.pedal(resolve + 123, False, -62, 1)
tail = q.print()
u = np.arange(len(tail)) / F
tail *= (
    sm((len(tail) / F - u) / 53)
    * db(-3.65 - 1.15 * fade(u, 187, 268) + 1.15 * fade(u, 520, 731))
)[:, None]
tail = filt(tail, 39, "highpass")
tail[-F:] *= np.linspace(1, 0, F)[:, None]
for i, row in enumerate(events):
    row[0] = round(row[0] + (p if i < first_count else resume), 3)
notes = sorted(events)
assert [n for t, n, *_ in notes if t == c.I] == ["F#4"]
assert [n for t, n, *_ in notes if t == c.good] == ["D5"]
assert [n for t, n, *_ in notes if t == c.love] == ["D4"]
assert min(t for t, n, *_ in notes if n == "C#5") == c.I + 77
(OUT / "performance.json").write_text(
    json.dumps(
        {
            "rate": sr,
            "fps": c.fps,
            "cut": c.fold,
            "resume": c.but,
            "stop": c.grey,
            "fields": [
                "onset_frame",
                "note",
                "hold_frames",
                "touch_db",
                "sample_layer",
            ],
            "notes": notes,
        },
        indent=1,
    )
)


def write_part(name, stereo):
    # Match the audition print: float32 bus, round to nearest signed 24-bit.
    pcm = np.rint(stereo.astype(np.float32) * 8388608).astype("<i4")
    if pcm.min() < -8388608 or pcm.max() >= 8388608:
        raise ValueError(f"{name} exceeds 24-bit full scale")
    with wave.open(str(PARTS / (name + ".wav")), "wb") as file:
        file.setparams((2, 3, sr, 0, "NONE", "NONE"))
        file.writeframes(pcm.ravel().view(np.uint8).reshape(-1, 4)[:, :3].tobytes())


PARTS.mkdir(parents=True, exist_ok=True)
write_part("memory", one)
write_part("return", tail)
print(len(notes), "notes recorded in", PARTS)
