/**
 * OH ImageKit returns EXIF Orientation as strings (e.g. "Top-right").
 * Official mapping (flip first, then clockwise rotate):
 *   1 Top-left      rotate-only 0
 *   2 Top-right     H-flip
 *   3 Bottom-right  rotate-only 180
 *   4 Bottom-left   V-flip
 *   5 Left-top      H-flip + 270
 *   6 Right-top     rotate-only 90
 *   7 Right-bottom  H-flip + 90
 *   8 Left-bottom   rotate-only 270
 *
 * Host-testable: no ImageKit / ArkUI imports.
 */
export class ExifTransform {
  degree: number = 0;
  horizontal: boolean = false;
  vertical: boolean = false;

  constructor(degree: number, horizontal: boolean, vertical: boolean) {
    this.degree = degree;
    this.horizontal = horizontal;
    this.vertical = vertical;
  }

  isRotateOnly(): boolean {
    return !this.horizontal && !this.vertical;
  }
}

export function parseExif(orientation: string): ExifTransform {
  switch (orientation.toLowerCase()) {
    case 'top-left':
      return new ExifTransform(0, false, false);
    case 'top-right':
      return new ExifTransform(0, true, false);
    case 'bottom-right':
      return new ExifTransform(180, false, false);
    case 'bottom-left':
      return new ExifTransform(0, false, true);
    case 'left-top':
      return new ExifTransform(270, true, false);
    case 'right-top':
      return new ExifTransform(90, false, false);
    case 'right-bottom':
      return new ExifTransform(90, true, false);
    case 'left-bottom':
      return new ExifTransform(270, false, false);
    default:
      return new ExifTransform(0, false, false);
  }
}
