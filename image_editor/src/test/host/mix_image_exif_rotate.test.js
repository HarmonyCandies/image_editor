/**
 * Host tests for the MixImage leftover: overlay EXIF rotate must target
 * `targetPixelMap` (the mix overlay), not `pixelMap` (the base canvas).
 *
 * Harmony PixelMap cannot run here. These tests cover the leftover contract:
 *  - selectExifPixelMap(base, overlay) returns the overlay handle
 *  - rotating that handle for EXIF 6/3 leaves the base unchanged
 *  - MixImageOption.ets source applies rotate to the overlay handle
 *
 * Run: node --test image_editor/src/test/host/mix_image_exif_rotate.test.js
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectExifPixelMap } from './select_exif_pixel_map.js';

const mixImageOptionPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../main/ets/components/option/MixImageOption.ets',
);

describe('MixImage leftover: which PixelMap to rotate', () => {
  it('leftover: overlay EXIF rotate applies to overlay handle, not base', () => {
    const base = { id: 'base' };
    const overlay = { id: 'overlay' };
    assert.equal(selectExifPixelMap(base, overlay), overlay);
    assert.notEqual(selectExifPixelMap(base, overlay), base);
    assert.equal(selectExifPixelMap('base', 'overlay'), 'overlay');
  });

  it('leftover: base handle is unchanged when overlay orientation is 6/3', () => {
    // EXIF 6 = 90°, EXIF 3 = 180°. Only the overlay handle may be rotated.
    const orientationDegrees = { 6: 90, 3: 180 };
    for (const [orientation, degrees] of Object.entries(orientationDegrees)) {
      const base = { id: 'base', degrees: 0 };
      const overlay = { id: 'overlay', degrees: 0 };
      const rotateTarget = selectExifPixelMap(base, overlay);
      rotateTarget.degrees = (rotateTarget.degrees + degrees) % 360;
      assert.equal(
        base.degrees,
        0,
        `base must stay unrotated when overlay EXIF orientation is ${orientation}`,
      );
      assert.equal(overlay.degrees, degrees);
      assert.equal(rotateTarget, overlay);
    }
  });

  it('source: MixImageOption rotate call uses targetPixelMap via selectExifPixelMap', () => {
    const src = fs.readFileSync(mixImageOptionPath, 'utf8');

    assert.match(
      src,
      /static selectExifPixelMap\(\s*base:\s*image\.PixelMap,\s*overlay:\s*image\.PixelMap\s*\):\s*image\.PixelMap/,
      'MixImageOption must expose selectExifPixelMap(base, overlay) => overlay',
    );
    assert.match(src, /return overlay;/);
    assert.match(
      src,
      /selectExifPixelMap\(\s*pixelMap\s*,\s*targetPixelMap\s*\)\.rotate\(\s*exifRotate\s*%\s*360\s*\)/,
      'overlay EXIF rotate must use selectExifPixelMap(pixelMap, targetPixelMap), i.e. targetPixelMap',
    );
    assert.doesNotMatch(
      src,
      /await\s+pixelMap\.rotate\(\s*exifRotate\s*%\s*360\s*\)/,
      'leftover pixelMap.rotate(exifRotate) must not remain — that warps the base',
    );
    assert.match(src, /targetPixelMap\.release\(\)/);
    assert.match(src, /imageSource\.release\(\)/);
  });
});
