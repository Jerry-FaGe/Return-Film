// The same twisted, elliptical bundle as the 2038 still. The camera and
// exposure are fixed, so changes in the silhouette never recenter the artwork.
const { sin, cos, PI } = Math;
const tau = PI * 2;
export const loopWidth = 864;
export const loopHeight = 720;
const strands = 394;
const steps = 2160;
const radius = (313.784 * loopHeight) / 1000;
const originX = (585.752 * loopHeight) / 1000;
const originY = (428.995 * loopHeight) / 1000;
const tilt = 0.52;
const roll = -0.16;
const zToX = sin(tilt) * sin(roll);
const zToY = -sin(tilt) * cos(roll);
const exposure = (1.5 * radius ** 2 * 6.4) / (strands * steps);

// Store illumination at rest in strand coordinates. Silver, blue and warm
// reflections stay attached to the material as the bundle flexes.
function makeStrands() {
  let seed = 814;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const across = new Float32Array(strands * 2);
  const light = new Float32Array(steps * strands * 3);
  for (let j = 0; j < strands; j++) {
    const a = ((j + random() * 0.65) / (strands - 1) - 0.5) * tau;
    const gain = (0.42 + 1.06 * random()) * (j % 14 === 0 ? 3.35 : 0.84);
    across[2 * j] = cos(a);
    across[2 * j + 1] = sin(a);
    for (let i = 0; i < steps; i++) {
      const t = (i * tau) / steps;
      const twist = 1.5 * t + 0.37;
      const r =
        1 +
        0.05 * cos(3 * t + 0.4) +
        0.56 * cos(twist) * cos(a) +
        0.17 * sin(twist) * sin(a);
      const z =
        0.36 * cos(2 * t) +
        0.56 * sin(twist) * cos(a) -
        0.17 * cos(twist) * sin(a);
      const depth = r * sin(t) * sin(tilt) + z * cos(tilt);
      const sheen =
        0.2 +
        1.1 * (0.5 + 0.5 * cos(3 * a + 0.13 + sin(2 * t + 0.4))) ** 3 +
        0.42 * (0.5 + 0.5 * sin(8 * t + 3 * a)) ** 8;
      const rim =
        0.23 + 0.8 * (0.5 + 0.5 * cos(3 * t + 0.4 + 0.5 * sin(a))) ** 2;
      const energy = sheen * rim * 1.54 ** (depth * 1.55) * gain * exposure;
      const blue = 0.79 * (0.45 + 0.48 * sin(a + 1.45 * t));
      const amber = 0.79 * (0.5 + 0.5 * sin(a - 2 * t + 0.4)) ** 5;
      const index = (i * strands + j) * 3;
      light[index] = energy * (0.7 - blue * 0.49 + amber * 0.52);
      light[index + 1] = energy * (0.83 - blue * 0.26 + amber * 0.09);
      light[index + 2] = energy * (0.98 + blue * 0.28 - amber * 0.46);
    }
  }
  return { across, light };
}

const tone = Uint8ClampedArray.from(
  { length: 8192 },
  (_, i) => 255 * (1 - Math.exp(-i / 1024)),
);

export function createFilamentRenderer() {
  const { across, light } = makeStrands();
  const pixels = new Float32Array(loopWidth * loopHeight * 3);

  return function draw(seconds: number, rgba: Uint8ClampedArray) {
    pixels.fill(0);
    const cycle = (tau * seconds) / 7.2;
    // The inhale is a little shorter than the exhale. Light travels on
    // its own clock, so successive breaths do not repeat the same pose.
    const breath = sin(cycle + 0.18 * (1 - cos(cycle)));
    const wave = (tau * seconds) / 9.6;
    const drift = (tau * seconds) / 6.8;
    let rgb = 0;
    for (let i = 0; i < steps; i++) {
      const t = (i * tau) / steps;
      const fold = sin(t - wave) - sin(t);
      const twist = 1.5 * t + 0.37 + 0.095 * fold;
      const flow = 0.14 * (sin(2 * t - drift) - sin(2 * t));
      const r = 1 + 0.05 * cos(3 * t + 0.4) + 0.031 * breath;
      const z = 0.36 * cos(2 * t) + 0.018 * fold;
      const illumination =
        1 +
        0.07 * breath +
        0.22 * (sin(3 * t - drift) - sin(3 * t)) +
        0.09 * fold;

      // Project the two axes of each cross section, then rotate the
      // filaments within it. The folds have different depths and speeds.
      const rx = cos(t) * cos(roll) - sin(t) * cos(tilt) * sin(roll);
      const ry = cos(t) * sin(roll) + sin(t) * cos(tilt) * cos(roll);
      const x0 = originX + radius * (r * rx + z * zToX);
      const y0 = originY + radius * (r * ry + z * zToY);
      const major = radius * 0.56 * (1 + 0.025 * breath);
      const minor = radius * 0.17;
      const uX = major * (rx * cos(twist) + zToX * sin(twist));
      const uY = major * (ry * cos(twist) + zToY * sin(twist));
      const vX = minor * (rx * sin(twist) - zToX * cos(twist));
      const vY = minor * (ry * sin(twist) - zToY * cos(twist));
      const ax = uX * cos(flow) + vX * sin(flow);
      const ay = uY * cos(flow) + vY * sin(flow);
      const bx = vX * cos(flow) - uX * sin(flow);
      const by = vY * cos(flow) - uY * sin(flow);

      // Accumulate light at subpixel positions before tone mapping.
      for (let j = 0; j < across.length; j += 2) {
        const x = x0 + ax * across[j] + bx * across[j + 1];
        const y = y0 + ay * across[j] + by * across[j + 1];
        const ix = Math.floor(x),
          iy = Math.floor(y);
        const dx = x - ix,
          dy = y - iy;
        const p = 3 * (iy * loopWidth + ix);
        const q = p + 3 * loopWidth;
        const a = (1 - dx) * (1 - dy) * illumination,
          b = dx * (1 - dy) * illumination;
        const c = (1 - dx) * dy * illumination,
          d = dx * dy * illumination;
        for (let k = 0; k < 3; k++) {
          const value = light[rgb++];
          pixels[p + k] += a * value;
          pixels[p + 3 + k] += b * value;
          pixels[q + k] += c * value;
          pixels[q + 3 + k] += d * value;
        }
      }
    }
    let n = 0;
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = tone[Math.min(8191, Math.round(pixels[n++] * 1024))];
      rgba[i + 1] = tone[Math.min(8191, Math.round(pixels[n++] * 1024))];
      rgba[i + 2] = tone[Math.min(8191, Math.round(pixels[n++] * 1024))];
      rgba[i + 3] = 255;
    }
  };
}
