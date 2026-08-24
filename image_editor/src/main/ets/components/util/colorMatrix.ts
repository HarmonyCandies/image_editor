/**
 * leftover: 5×4 (20-float) Android ColorMatrix, same contract as Dart ColorOption.
 *
 * Host-testable: no ImageKit / ArkGraphics2D imports.
 *
 * R' = m[0]*R + m[1]*G + m[2]*B + m[3]*A + m[4]
 * G' = m[5]*R + m[6]*G + m[7]*B + m[8]*A + m[9]
 * B' = m[10]*R + m[11]*G + m[12]*B + m[13]*A + m[14]
 * A' = m[15]*R + m[16]*G + m[17]*B + m[18]*A + m[19]
 *
 * Channels and the translation column (m[4], m[9], m[14], m[19]) are 0–255.
 */

export const IDENTITY_COLOR_MATRIX: Array<number> = [
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 1, 0,
];

export const GRAYSCALE_COLOR_MATRIX: Array<number> = [
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0.299, 0.587, 0.114, 0, 0,
  0, 0, 0, 1, 0,
];

function matrixAt(matrix: Array<number>, index: number): number {
  if (index < 0 || index >= matrix.length) {
    return 0;
  }
  return matrix[index];
}

function clampChannel(value: number): number {
  if (value < 0) {
    return 0;
  }
  if (value > 255) {
    return 255;
  }
  return Math.round(value);
}

/**
 * leftover: canIgnore when the matrix is missing, empty, or identity.
 * Dart ColorOption.canIgnore is true for the default identity matrix.
 */
export function canIgnoreColorMatrix(matrix: Array<number>): boolean {
  if (matrix === undefined || matrix === null || matrix.length === 0) {
    return true;
  }
  if (matrix.length !== IDENTITY_COLOR_MATRIX.length) {
    return false;
  }
  for (let i = 0; i < IDENTITY_COLOR_MATRIX.length; i++) {
    if (matrix[i] !== IDENTITY_COLOR_MATRIX[i]) {
      return false;
    }
  }
  return true;
}

/**
 * leftover: applyColorMatrix(rgba, matrix[20]) — software 5×4 color matrix.
 * Used by host tests (no ImageKit). Device ColorOption.handle uses
 * drawing.ColorFilter.createMatrix on a PixelMap canvas.
 */
export function applyColorMatrix(rgba: Array<number>, matrix: Array<number>): Array<number> {
  if (matrix === undefined || matrix === null || matrix.length === 0) {
    return rgba.slice();
  }
  const out: Array<number> = [];
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const a = rgba[i + 3];
    out.push(clampChannel(
      matrixAt(matrix, 0) * r +
      matrixAt(matrix, 1) * g +
      matrixAt(matrix, 2) * b +
      matrixAt(matrix, 3) * a +
      matrixAt(matrix, 4)));
    out.push(clampChannel(
      matrixAt(matrix, 5) * r +
      matrixAt(matrix, 6) * g +
      matrixAt(matrix, 7) * b +
      matrixAt(matrix, 8) * a +
      matrixAt(matrix, 9)));
    out.push(clampChannel(
      matrixAt(matrix, 10) * r +
      matrixAt(matrix, 11) * g +
      matrixAt(matrix, 12) * b +
      matrixAt(matrix, 13) * a +
      matrixAt(matrix, 14)));
    out.push(clampChannel(
      matrixAt(matrix, 15) * r +
      matrixAt(matrix, 16) * g +
      matrixAt(matrix, 17) * b +
      matrixAt(matrix, 18) * a +
      matrixAt(matrix, 19)));
  }
  return out;
}
