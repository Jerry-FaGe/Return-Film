import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFilamentRenderer,
  loopWidth as width,
  loopHeight as height,
} from '../src/components/welcome-filaments.ts';
import { actOne, getActOneState as at } from '../src/content/act-one.ts';

const draw = createFilamentRenderer();
function picture(t) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  draw(t, pixels);
  return pixels;
}

function middleSection(pixels) {
  // Separate the two sides of the bundle on the horizontal centre line.
  const row = width * Math.floor(height / 2);
  const edge = (x, step) => {
    while (x >= 0 && x < width && pixels[4 * (row + x) + 1] < 14) x += step;
    assert.ok(x > 0 && x < width - 1);
    return x;
  };
  const half = Math.floor(width / 2);
  return {
    outer: edge(width - 1, -1) - edge(0, 1),
    opening: edge(half, 1) - edge(half, -1),
  };
}

test('the luminous strands and the central opening both move, without dependence on playback history', () => {
  const open = picture(1.6);
  const a = middleSection(open);
  const b = middleSection(picture(5.2));
  assert.ok(a.outer > b.outer);
  assert.ok(a.opening > b.opening);
  assert.notDeepEqual(open, picture(1.6 + 7.2));
  assert.deepEqual(open, picture(1.6));
});

test('the welcome art dims behind menus and fades out with the first keystroke', () => {
  const first = actOne.typing[0];
  assert.equal(at(0).welcome, 1);
  assert.ok(at(actOne.fast).welcome > 0 && at(actOne.fast).welcome < 1);
  assert.equal(at(first - 1).welcome, 1);
  for (let f = first; f <= first + 7; f++)
    assert.ok(at(f).welcome < at(f - 1).welcome);
  assert.equal(at(first + 7).welcome, 0);
  assert.equal(at(actOne.answer).welcome, 0);
});
