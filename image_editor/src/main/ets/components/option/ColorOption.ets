import image from '@ohos.multimedia.image';
import { drawing } from '@kit.ArkGraphics2D';
import { MapUtils } from '../util/MapUtils';
import { EditOption } from './Option';
import { applyColorMatrix, canIgnoreColorMatrix } from '../util/colorMatrix';

export { applyColorMatrix, canIgnoreColorMatrix };

export class ColorOption implements EditOption {
  static readonly key: string = 'color';

  /**
   * leftover: store the 20-float 5×4 matrix from Dart ColorOption (type=color).
   * The leftover wrapped this in an undefined ColorFilter type and then dropped it.
   */
  matrix: Array<number>;

  constructor(data: Map<string, ESObject>) {
    this.matrix = MapUtils.get<Array<number>>(data, 'matrix', []);
  }

  static fromMap(data: Map<string, ESObject>): ColorOption {
    return new ColorOption(data);
  }

  canIgnore(): boolean {
    return canIgnoreColorMatrix(this.matrix);
  }

  async handle(pixelMap: image.PixelMap): Promise<image.PixelMap> {
    // leftover identity handle (`return pixelMap`) dropped the matrix. Apply it.
    if (this.canIgnore()) {
      return pixelMap;
    }
    const canvas = new drawing.Canvas(pixelMap);
    const brush = new drawing.Brush();
    const colorFilter = drawing.ColorFilter.createMatrix(this.matrix);
    brush.setColorFilter(colorFilter);
    canvas.attachBrush(brush);
    canvas.drawImage(pixelMap, 0, 0);
    canvas.detachBrush();
    return pixelMap;
  }
}
