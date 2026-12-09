import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Original, deterministic sound design for the fictional interface. No music.
const output = fileURLToPath(
  new URL('../public/audio/act-one/', import.meta.url),
);
const sampleRate = 48000;
mkdirSync(output, { recursive: true });

const noiseSource = (initial) => {
  let seed = initial;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };
};

const sine = (frequency, time) => Math.sin(2 * Math.PI * frequency * time);
const fade = (time, duration, attack, release) =>
  Math.min(1, time / attack) *
  Math.min(1, Math.max(0, (duration - time) / release));

const writeWave = (name, seconds, signal) => {
  const count = Math.round(seconds * sampleRate);
  const dataSize = count * 2;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataSize, 40);
  for (let index = 0; index < count; index++) {
    const value = Math.min(0.96, Math.max(-0.96, signal(index / sampleRate)));
    wav.writeInt16LE(Math.round(value * 32767), 44 + index * 2);
  }
  writeFileSync(`${output}/${name}`, wav);
  process.stdout.write(`${name}: ${seconds}s, mono PCM 48 kHz\n`);
};

const frictionNoise = noiseSource(417);
let friction = 0;
writeWave('drag.wav', 1, (time) => {
  friction += (frictionNoise() - friction) * 0.15;
  return (
    friction * 0.44 * fade(time, 1, 0.025, 0.045) * (0.7 + 0.3 * sine(31, time))
  );
});

writeWave('refuse.wav', 0.32, (time) => {
  const second = time >= 0.13;
  const local = second ? time - 0.13 : time;
  const duration = second ? 0.19 : 0.13;
  return (
    (sine(second ? 284 : 392, local) + 0.25 * sine(second ? 568 : 784, local)) *
    0.17 *
    fade(local, duration, 0.007, 0.055)
  );
});

const breakNoise = noiseSource(9105);
writeWave('break.wav', 0.8, (time) => {
  const snap = breakNoise() * Math.exp(-time * 160) * 0.65;
  const body =
    (sine(94, time) * 0.28 + sine(47, time) * 0.2) * Math.exp(-time * 7);
  return (snap + body) * fade(time, 0.8, 0.001, 0.18);
});

// A dry spring contact: a short noisy edge and two damped metal resonances.
const detentNoise = noiseSource(640);
writeWave('detent.wav', 0.075, (time) => {
  const edge = detentNoise() * 0.23 * Math.exp(-time * 650);
  const contact =
    0.6 * sine(1580, time) * Math.exp(-time * 155) +
    0.22 * sine(2740, time) * Math.exp(-time * 220);
  return (edge + contact) * fade(time, 0.075, 0.0007, 0.012);
});

// A rising servo sweep follows the opening rail. The resonator catches when
// the panel reaches full width at 320 ms and rings down into the existing hum.
const ventNoise = noiseSource(4281);
let vent = 0;
writeWave('expand.wav', 0.85, (time) => {
  const travel = Math.min(time, 0.32);
  const phase = 260 * travel + 1050 * travel * travel;
  vent += (ventNoise() - vent) * 0.26;
  const sweep =
    (0.32 * sine(1, phase) + 0.12 * sine(1.63, phase) + vent * 0.52) *
    fade(time, 0.32, 0.055, 0.045);
  const latch = Math.max(0, time - 0.32);
  const ring =
    (0.32 * sine(1120, latch) + 0.13 * sine(1835, latch)) *
    Math.exp(-latch * 10) *
    fade(latch, 0.53, 0.005, 0.12);
  return sweep + ring;
});

const humNoise = noiseSource(2038);
let lowNoise = 0;
writeWave('hum.wav', 4.9, (time) => {
  lowNoise += (humNoise() - lowNoise) * 0.006;
  const machine =
    sine(46, time) * 0.18 + sine(69, time) * 0.08 + lowNoise * 0.3;
  return (
    machine * fade(time, 4.9, 0.18, 0.85) * (0.85 + 0.15 * sine(0.8, time))
  );
});
