// A growing list of flat-shaded triangles. Each vertex: position, normal, material.
export type V3 = readonly [number, number, number];
export type Point = readonly [number, number];

// What a face is made of, which gl.ts turns into the page's four colours. The first four are plain. LEAVES, STONE and HILL change with
// how the face is lit. SAND is raked, and SHADE is sand with a shadow on it.
export const BARK = 0, MAPLE = 1, CLAY = 2, SUN = 3, LEAVES = 4, STONE = 5, HILL = 6, SAND = 7, SHADE = 8;
export const STRIDE = 7;

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// Where the light comes from: the low sun, a little behind everything and to the right.
export const LIGHT = unit([0.42, 0.72, -0.34]);
// Round things borrow one of three normals, so they shade in flat zones and get an ink line only where two zones meet.
const ACROSS = unit(cross(LIGHT, [0, 0, 1])), zoned = (l: number) => unit(add([LIGHT[0] * l, LIGHT[1] * l, LIGHT[2] * l], ACROSS, Math.sqrt(1 - l * l)));
const ZONES = [LIGHT, zoned(0.3), zoned(-0.5)];
const zone = (n: V3): V3 => {
  const l = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  return ZONES[l > 0.5 ? 0 : l > 0 ? 1 : 2];
};

export class Mesh {
  data: number[] = [];

  // A flat polygon, its corners anticlockwise as seen from the front.
  face(points: V3[], mat: number, normal = unit(cross(add(points[1], points[0], -1), add(points[2], points[0], -1)))) {
    for (let i = 1; i < points.length - 1; i++) for (const p of [points[0], points[i], points[i + 1]]) this.data.push(...p, ...normal, mat);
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

  // A disc facing the front.
  disc(x: number, y: number, z: number, r: number, mat: number) {
    const at = (i: number): V3 => [x + Math.cos((i / 72) * 6.2832) * r, y + Math.sin((i / 72) * 6.2832) * r, z];
    for (let i = 0; i < 72; i++) this.face([[x, y, z], at(i), at(i + 1)], mat, [0, 0, 1]);
    return this;
  }

  // Stacked rings of `sides` corners, joined up: a side view as [radius, height] pairs, bottom first, with what each stretch is made of.
  stack(x: number, z: number, sides: number, turn: number, side: Point[], mats: number[]) {
    const at = (i: number, [r, y]: Point): V3 => [x + Math.sin(turn + (i / sides) * 6.2832) * r, y, z + Math.cos(turn + (i / sides) * 6.2832) * r];
    for (let s = 0; s < side.length - 1; s++) for (let i = 0; i < sides; i++) {
      const ring = [at(i, side[s]), at(i + 1, side[s]), at(i + 1, side[s + 1]), at(i, side[s + 1])];
      // Where a ring has shrunk to a point, two corners are the same one.
      this.face(side[s][0] ? side[s + 1][0] ? ring : ring.slice(0, 3) : [ring[0], ring[2], ring[3]], mats[s]);
    }
    return this;
  }

  // A rounded clump, such as a cloud of leaves.
  clump([x, y, z]: V3, [rx, ry, rz]: V3, mat: number) {
    const A = 40, B = 18;
    const on = (i: number, j: number): V3 => { const a = (i / A) * 6.2832, b = (j / B - 0.5) * Math.PI; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
    const at = (i: number, j: number): V3 => { const n = on(i, j); return [x + n[0] * rx, y + n[1] * ry, z + n[2] * rz]; };
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) {
      const n = on(i + 0.5, j + 0.5), normal = zone(unit([n[0] / rx, n[1] / ry, n[2] / rz]));
      this.face(j === 0 ? [at(i, 0), at(i + 1, 1), at(i, 1)] : j === B - 1 ? [at(i, j), at(i + 1, j), at(i, B)] : [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], mat, normal);
    }
    return this;
  }

  // A branch through some points, each with its thickness.
  branch(points: [V3, number][], mat: number) {
    const N = 7;
    for (let s = 0; s < points.length - 1; s++) {
      const [[p, r], [q, t]] = [points[s], points[s + 1]], way = unit(add(q, p, -1)), side = unit(cross([0, 0, 1], way)), up = cross(way, side);
      const at = (i: number, c: V3, w: number) => { const a = (i / N) * 6.2832; return add(add(c, side, Math.cos(a) * w), up, Math.sin(a) * w); };
      for (let i = 0; i < N; i++) this.face([at(i, p, r), at(i + 1, p, r), at(i + 1, q, t), at(i, q, t)], mat);
    }
    return this;
  }

  // Adds another mesh, and the shadow it throws on the sand.
  stand(other: Mesh) {
    const d = other.data, flat = (i: number): V3 => { const k = d[i + 1] / LIGHT[1]; return [d[i] - LIGHT[0] * k, 0.015, d[i + 2] - LIGHT[2] * k]; };
    for (let i = 0; i < d.length; i += STRIDE * 3) {
      const [a, b, c] = [flat(i), flat(i + STRIDE), flat(i + STRIDE * 2)];
      this.face(cross(add(b, a, -1), add(c, a, -1))[1] > 0 ? [a, b, c] : [a, c, b], SHADE, [0, 1, 0]);
    }
    for (let i = 0; i < d.length; i++) this.data.push(d[i]);
    return this;
  }
}
