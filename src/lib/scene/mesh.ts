// A growing list of flat-shaded triangles. Each vertex: position, normal, material, part.
export type V3 = readonly [number, number, number];

// The scene is drawn in five inks. LAMP is white that never falls into shade.
export const INK = 0, PAPER = 1, GO = 2, DEEP = 3, LAMP = 4;
export const STRIDE = 8;

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// Where the light comes from. gl.ts shades by it.
export const LIGHT = unit([0.42, 0.62, 0.8]);
// Round things borrow one of three normals, so they shade in flat zones and get an ink line only where two zones meet.
const ZONES: V3[] = [LIGHT, unit([0.9, -0.2, 0.05]), unit([-0.9, -0.3, -0.2])];
const zone = (n: V3): V3 => {
  const l = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  return ZONES[l > 0.42 ? 0 : l > -0.15 ? 1 : 2];
};

export class Mesh {
  data: number[] = [];
  // Which part of the scene the next faces belong to: 0 stays as it is, 1 is the chair, and 2 to 3 is a picture on a screen,
  // which comes on that far through the entrance.
  part = 0;

  // A flat polygon, its corners anticlockwise as seen from the front.
  face(points: V3[], mat: number, normal = unit(cross(add(points[1], points[0], -1), add(points[2], points[0], -1)))) {
    for (let i = 1; i < points.length - 1; i++) for (const p of [points[0], points[i], points[i + 1]]) this.data.push(...p, ...normal, mat, this.part);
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

  // A patch of colour facing the front, for pictures on a screen.
  tile(x: number, y: number, z: number, w: number, h: number, mat: number) {
    return this.face([[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]], mat);
  }

  // A straight stroke on a screen.
  stroke([ax, ay]: Point, [bx, by]: Point, z: number, width: number, mat: number) {
    const l = Math.hypot(bx - ax, by - ay) || 1, nx = ((ay - by) / l) * width / 2, ny = ((bx - ax) / l) * width / 2;
    return this.face([[ax - nx, ay - ny, z], [bx - nx, by - ny, z], [bx + nx, by + ny, z], [ax + nx, ay + ny, z]], mat);
  }

  // A disc on a screen, or a ring if it's given a hole.
  disc([x, y]: Point, z: number, r: number, mat: number, hole = 0) {
    const at = (i: number, d: number): V3 => [x + Math.cos((i / 24) * 6.2832) * d, y + Math.sin((i / 24) * 6.2832) * d, z];
    for (let i = 0; i < 24; i++) this.face(hole ? [at(i, hole), at(i, r), at(i + 1, r), at(i + 1, hole)] : [[x, y, z], at(i, r), at(i + 1, r)], mat, [0, 0, 1]);
    return this;
  }

  // Something turned on a lathe: a side view as [radius, height] pairs, bottom first, with an ink for each stretch.
  turned(x: number, z: number, side: Point[], mats: number[]) {
    const N = 44;
    for (let s = 0; s < side.length - 1; s++) {
      const [r0, y0] = side[s], [r1, y1] = side[s + 1];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * 6.2832, b = ((i + 1) / N) * 6.2832, m = (a + b) / 2;
        this.face(
          [[x + Math.sin(a) * r0, y0, z + Math.cos(a) * r0], [x + Math.sin(b) * r0, y0, z + Math.cos(b) * r0], [x + Math.sin(b) * r1, y1, z + Math.cos(b) * r1], [x + Math.sin(a) * r1, y1, z + Math.cos(a) * r1]],
          mats[s], zone(unit([Math.sin(m) * (y1 - y0), r0 - r1, Math.cos(m) * (y1 - y0)])),
        );
      }
    }
    return this;
  }

  // Sets another mesh down here, turned about its own upright and scaled.
  put(other: Mesh, [x, y, z]: V3, turn = 0, size = 1) {
    const c = Math.cos(turn), s = Math.sin(turn), d = other.data;
    for (let i = 0; i < d.length; i += STRIDE) {
      this.data.push((d[i] * c + d[i + 2] * s) * size + x, d[i + 1] * size + y, (d[i + 2] * c - d[i] * s) * size + z);
      this.data.push(d[i + 3] * c + d[i + 5] * s, d[i + 4], d[i + 5] * c - d[i + 3] * s, d[i + 6], d[i + 7]);
    }
    return this;
  }
}

export type Point = readonly [number, number];
