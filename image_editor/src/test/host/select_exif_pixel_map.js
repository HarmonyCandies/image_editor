/**
 * leftover: MixImage overlay EXIF rotate must apply to the overlay PixelMap, not the base.
 *
 * MixImageOption.handle(pixelMap) draws an overlay decoded as `targetPixelMap`.
 * The leftover bug called `pixelMap.rotate(exifRotate)`, which warps the base
 * canvas whenever the mix target has non-1 EXIF orientation (6 = 90°, 3 = 180°).
 *
 * Host stand-in for MixImageOption.selectExifPixelMap: given the base and overlay
 * ids, always return the overlay id. Too-thin `exifRotateTarget: 'base' | 'overlay'`
 * is avoided — callers pass the two handles and get the overlay handle back.
 *
 * @template T
 * @param {T} _base base canvas PixelMap id / handle
 * @param {T} overlay mix-target PixelMap id / handle
 * @returns {T} overlay handle — the only safe EXIF rotate target
 */
export function selectExifPixelMap(_base, overlay) {
  return overlay;
}
