// A growing list of flat-shaded triangles. Each vertex: position, normal, material, group.
export type V3 = readonly [number, number, number];

// The scene is drawn in five inks. LAMP is white that never falls into shade.
export const INK = 0, PAPER = 1, GO = 2, DEEP = 3, LAMP = 4;
export const STRIDE = 8;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export class Mesh {
  data: number[] = [];
  // Things in group 1 ride with the train; everything else stays put.
  group: number;
  constructor(group = 0) {
    this.group = group;
  }

  // A flat polygon, its corners anticlockwise as seen from the front.
  face(points: V3[], mat: number) {
    const n = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
    for (let i = 1; i < points.length - 1; i++) for (const p of [points[0], points[i], points[i + 1]]) this.data.push(...p, ...n, mat, this.group);
    return this;
  }

  // A box by its middle and its size.
  box(x: number, y: number, z: number, w: number, h: number, d: number, mat: number) {
    const [a, b, c, e, f, g] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2];
    this.face([[a, c, g], [b, c, g], [b, e, g], [a, e, g]], mat);
    this.face([[b, c, f], [a, c, f], [a, e, f], [b, e, f]], mat);
    this.face([[b, c, g], [b, c, f], [b, e, f], [b, e, g]], mat);
    this.face([[a, c, f], [a, c, g], [a, e, g], [a, e, f]], mat);
    this.face([[a, e, g], [b, e, g], [b, e, f], [a, e, f]], mat);
    return this.face([[a, c, f], [b, c, f], [b, c, g], [a, c, g]], mat);
  }
}
