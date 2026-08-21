/**
 * Host tests for the ColorOption leftover: the identity handle dropped the
 * 20-float 5×4 matrix that Dart ColorOption sends (type=color).
 *
 * Harmony PixelMap / ImageKit cannot run here. applyColorMatrix(rgba, matrix[20])
 * is the leftover extract so these tests run on the host.
 *
 * Run: node --experimental-strip-types --test image_editor/src/test/host/color_option.test.ts
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  applyColorMatrix,
  canIgnoreColorMatrix,
  GRAYSCALE_COLOR_MATRIX,
  IDENTITY_COLOR_MATRIX,
} from '../../main/ets/components/util/colorMatrix.ts';

const colorOptionPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../main/ets/components/option/ColorOption.ets',
);

describe('ColorOption leftover: apply 5×4 color matrix', () => {
  it('leftover: identity matrix leaves pixels unchanged', () => {
    const rgba = [200, 50, 10, 255];
    const out = applyColorMatrix(rgba, IDENTITY_COLOR_MATRIX);
    assert.deepEqual(out, rgba);
    assert.equal(canIgnoreColorMatrix(IDENTITY_COLOR_MATRIX), true);
  });

  it('leftover: grayscale {0.299,0.587,0.114,...} changes RGB (current handle would not)', () => {
    const rgba = [200, 50, 10, 255];
    const out = applyColorMatrix(rgba, GRAYSCALE_COLOR_MATRIX);
    const gray = Math.round(0.299 * 200 + 0.587 * 50 + 0.114 * 10);
    assert.notDeepEqual(out, rgba, 'leftover identity handle would leave RGB unchanged');
    assert.notEqual(out[0], rgba[0]);
    assert.notEqual(out[1], rgba[1]);
    assert.notEqual(out[2], rgba[2]);
    assert.deepEqual(out, [gray, gray, gray, 255]);
    assert.equal(canIgnoreColorMatrix(GRAYSCALE_COLOR_MATRIX), false);
  });

  it('leftover: missing/empty matrix canIgnore true', () => {
    assert.equal(canIgnoreColorMatrix([]), true);
    assert.equal(canIgnoreColorMatrix(undefined as unknown as Array<number>), true);
    assert.equal(canIgnoreColorMatrix(null as unknown as Array<number>), true);
  });

  it('source: ColorOption applies drawing.ColorFilter.createMatrix, not leftover identity handle', () => {
    const src = fs.readFileSync(colorOptionPath, 'utf8');

    assert.match(src, /matrix:\s*Array<number>/, 'store the 20-float matrix, not an undefined ColorFilter type');
    assert.doesNotMatch(src, /new ColorFilter\(/, 'leftover ColorFilter wrapper is not defined/imported');
    assert.match(
      src,
      /canIgnoreColorMatrix\(\s*this\.matrix\s*\)/,
      'canIgnore must use the extracted leftover helper',
    );
    assert.match(
      src,
      /drawing\.ColorFilter\.createMatrix\(\s*this\.matrix\s*\)/,
      'device path must apply drawing.ColorFilter.createMatrix(matrix)',
    );
    assert.match(src, /new drawing\.Canvas\(\s*pixelMap\s*\)/);
    assert.match(src, /brush\.setColorFilter\(\s*colorFilter\s*\)/);
    assert.doesNotMatch(
      src,
      /async handle\(pixelMap: image\.PixelMap\): Promise<image\.PixelMap> \{\s*return pixelMap;\s*\}/,
      'leftover identity handle must not remain',
    );
  });
});
