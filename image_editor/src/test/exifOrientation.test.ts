/**
 * Host unit tests for leftover EXIF orientation mapping.
 * No Harmony device or ImageKit required.
 *
 *   node --experimental-strip-types --test image_editor/src/test/exifOrientation.test.ts
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseExif } from '../main/ets/components/util/exifOrientation.ts';

function assertTransform(
  orientation: string,
  expected: { degree: number; horizontal: boolean; vertical: boolean },
): void {
  const actual = parseExif(orientation);
  assert.deepEqual(
    {
      degree: actual.degree,
      horizontal: actual.horizontal,
      vertical: actual.vertical,
    },
    expected,
    orientation,
  );
}

describe('parseExif leftover EXIF flip mapping', () => {
  it('top-right is H-flip with degree 0, not rotate-only 0', () => {
    const result = parseExif('top-right');
    assert.equal(result.horizontal, true);
    assert.equal(result.vertical, false);
    assert.equal(result.degree, 0);
    assert.equal(result.isRotateOnly(), false);
  });

  it('bottom-left is V-flip', () => {
    const result = parseExif('bottom-left');
    assert.equal(result.vertical, true);
    assert.equal(result.horizontal, false);
    assert.equal(result.degree, 0);
    assert.equal(result.isRotateOnly(), false);
  });

  it('left-top includes a flip, not just 90', () => {
    const result = parseExif('left-top');
    assert.equal(result.horizontal, true);
    assert.equal(result.vertical, false);
    assert.equal(result.degree, 270);
    assert.equal(result.isRotateOnly(), false);
    assert.notEqual(result.degree === 90 && result.isRotateOnly(), true);
  });

  it('right-bottom includes a flip, not just 90', () => {
    const result = parseExif('right-bottom');
    assert.equal(result.horizontal, true);
    assert.equal(result.vertical, false);
    assert.equal(result.degree, 90);
    assert.equal(result.isRotateOnly(), false);
  });

  it('top-left / bottom-right / right-top / left-bottom stay rotate-only', () => {
    assertTransform('top-left', { degree: 0, horizontal: false, vertical: false });
    assertTransform('bottom-right', { degree: 180, horizontal: false, vertical: false });
    assertTransform('right-top', { degree: 90, horizontal: false, vertical: false });
    assertTransform('left-bottom', { degree: 270, horizontal: false, vertical: false });
    assert.equal(parseExif('top-left').isRotateOnly(), true);
    assert.equal(parseExif('bottom-right').isRotateOnly(), true);
    assert.equal(parseExif('right-top').isRotateOnly(), true);
    assert.equal(parseExif('left-bottom').isRotateOnly(), true);
  });

  it('accepts OpenHarmony capitalized Orientation strings', () => {
    assertTransform('Top-right', { degree: 0, horizontal: true, vertical: false });
    assertTransform('Left-top', { degree: 270, horizontal: true, vertical: false });
    assertTransform('Right-bottom', { degree: 90, horizontal: true, vertical: false });
    assertTransform('Bottom-left', { degree: 0, horizontal: false, vertical: true });
  });
});
