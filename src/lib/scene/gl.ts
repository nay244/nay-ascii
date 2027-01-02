import { GROUPS, SUNSET } from "./garden.ts";
import { BARK, CLAY, cross, HILL, LEAVES, LIGHT, MAPLE, SAND, SHADE, STONE, STRIDE, SUN, unit, type V3 } from "./mesh.ts";
import type { Shot } from "./shots.ts";

// How far apart the rake's teeth are, in metres, and how many rings it draws round each group of stones.
const RAKE = 0.44, RINGS = 5;

const SOLID_V = `#version 300 es
layout(location=0) in vec3 pos; layout(location=1) in vec3 nrm; layout(location=2) in float what;
uniform mat4 view; uniform mat4 proj;
flat out vec3 n; flat out float mat; out float far; out vec3 at;
void main() {
  n = nrm; mat = what; at = pos;
  vec4 p = view * vec4(pos, 1);
  far = -p.z; gl_Position = proj * p;
}`;

// Each face takes one of its material's flat inks by how it faces the light, with a dot screen between two of them.
const SOLID_F = `#version 300 es
precision highp float;
flat in vec3 n; flat in float mat; in float far; in vec3 at;
uniform float dot_; uniform float wake; uniform vec4 groups[${GROUPS.length}];
uniform vec3 go; uniform vec3 deep; uniform vec3 ink; uniform vec3 paper;
layout(location=0) out vec4 color; layout(location=1) out vec4 shape;
float screen(float amount) {
  vec2 p = mat2(.8, -.6, .6, .8) * gl_FragCoord.xy / dot_;
  return step(length(fract(p) - .5), amount);
}
// How much of a pixel w rows wide is filled by a stripe from a to b of every row, so that far rows blend and never shimmer.
float upTo(float x, float a, float b) { return floor(x) * (b - a) + clamp(fract(x) - a, 0., b - a); }
float stripe(float x, float w, float a, float b) { return (upTo(x + w * .5, a, b) - upTo(x - w * .5, a, b)) / w; }
// Sand raked in rings round the stones, and straight everywhere else. The rake is still at work until wake is 1.
vec3 raked(vec2 p, vec3 base, vec3 low, vec3 high) {
  float d = 1e4;
  for (int i = 0; i < ${GROUPS.length}; i++) { vec4 g = groups[i]; d = min(d, (length((p - g.xy) / g.zw) - 1.) * min(g.z, g.w)); }
  float ring = d / ${RAKE}, row = (p.x * .94 + p.y * .34) / ${RAKE}, wr = fwidth(ring), ws = fwidth(row);
  bool near = ring < ${RINGS}.;
  float x = near ? ring : row, w = max(near ? wr : ws, 1e-4);
  float line = fract(sin(floor(row) * 12.99) * 437.5);
  float done = near ? step(ring, wake * 1.6 * ${RINGS}.) : step(p.y, mix(-14., 14., clamp(wake * 1.7 - line * .7, 0., 1.)));
  float a = stripe(x, w, .0, .17) * done, b = stripe(x, w, .17, .3) * done;
  return base * (1. - a - b) + low * a + high * b;
}
void main() {
  float l = dot(n, vec3(${LIGHT.map((v) => v.toFixed(5))}));
  int m = int(mat + .5);
  vec3 c = ink;
  if (m == ${MAPLE}) c = go;
  if (m == ${CLAY}) c = deep;
  if (m == ${SUN}) c = paper;
  if (m == ${LEAVES}) c = l > .5 ? paper : l > .1 ? mix(paper, go, screen(.34)) : mix(go, ink, screen(.36));
  if (m == ${STONE}) c = l > .62 ? deep : l > .2 ? mix(deep, ink, screen(.46)) : ink;
  if (m == ${HILL}) c = mix(deep, ink, screen(.42));
  if (m == ${SAND}) c = raked(at.xz, go, ink, paper);
  if (m == ${SHADE}) c = raked(at.xz, ink, ink, deep);
  // Distance washes everything but the sun out toward the sky, in three steps rather than a smooth fog.
  float haze = m == ${SUN} ? 0. : floor(clamp((far - 45.) / 150., 0., .99) * 4.) / 4.;
  c = mix(c, go, haze);
  color = vec4(c, 1);
  float d = clamp(far / 400., 0., 1.) * 255.;
  shape = vec4(floor(d) / 255., fract(d), fract(dot(n, vec3(.317, .553, .841)) * .5 + .5), m == ${BARK} ? 0. : 1.);
}`;

const FULL_V = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;

// Draws the ink lines where depth or facing jumps, and the sky, whose rays spread from the sun.
const INK_F = `#version 300 es
precision highp float;
uniform sampler2D color; uniform sampler2D shape; uniform vec2 out_; uniform vec2 vanish; uniform float px; uniform float phase; uniform vec3 go; uniform vec3 deep; uniform vec3 ink;
out vec4 o;
float depth(vec4 s) { return (s.x * 255. + s.y) / 255. * 400.; }
vec3 at(vec2 uv) {
  vec4 s = texture(shape, uv); float d = depth(s);
  if (s.w == 0. && s.x == 0. && s.y == 0. && s.z == 0.) {
    vec2 v = uv * out_ - vanish; float a = atan(v.y, v.x) * 22.;
    float h = fract(sin(floor(a) * 91.7 + phase) * 4375.5), w = abs(fract(a) - .5) * 2.;
    return mix(go, deep, step(w, h * .75) * step(out_.y * (.16 + h * .3), length(v)));
  }
  vec3 c = texture(color, uv).rgb;
  float r = px * clamp(14. / d, .55, 2.); vec2 e = r / out_;
  vec4 a = texture(shape, uv + vec2(e.x, 0)), b = texture(shape, uv - vec2(e.x, 0)), f = texture(shape, uv + vec2(0, e.y)), g = texture(shape, uv - vec2(0, e.y));
  float da = depth(a), db = depth(b), df = depth(f), dg = depth(g);
  float jump = max(abs(da + db - 2. * d), abs(df + dg - 2. * d)) / d;
  float turn = max(max(abs(a.z - s.z), abs(b.z - s.z)), max(abs(f.z - s.z), abs(g.z - s.z)));
  bool line = d < 150. && (jump > .05 || (turn > .02 && d < 70.));
  return line ? (s.w < .5 ? mix(c, go, .55) : ink) : c;
}
void main() {
  // Four samples a pixel, since the lines are drawn here, after any smoothing of the shapes.
  vec2 uv = gl_FragCoord.xy / out_, q = .25 / out_;
  o = vec4((at(uv + q) + at(uv - q) + at(uv + vec2(q.x, -q.y)) + at(uv + vec2(-q.x, q.y))) / 4., 1);
}`;

function program(gl: WebGL2RenderingContext, v: string, f: string): WebGLProgram | null {
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p;
  if (process.env.NODE_ENV !== "production") for (const s of gl.getAttachedShaders(p) ?? []) console.error(gl.getShaderInfoLog(s));
  return null;
}

// A view matrix, column by column, for a camera at `eye` looking at `at`, tilted by `roll` degrees.
export function viewMatrix({ eye, at, roll }: Shot): Float32Array {
  const back = unit([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]);
  const r = (roll * Math.PI) / 180, side0 = unit(cross([0, 1, 0], back)), up0 = cross(back, side0);
  const mix = (a: V3, b: V3, s: number, t: number): V3 => [a[0] * s + b[0] * t, a[1] * s + b[1] * t, a[2] * s + b[2] * t];
  const side = mix(side0, up0, Math.cos(r), Math.sin(r)), up = mix(up0, side0, Math.cos(r), -Math.sin(r));
  const move = (a: V3) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
  return new Float32Array([side[0], up[0], back[0], 0, side[1], up[1], back[1], 0, side[2], up[2], back[2], 0, move(side), move(up), move(back), 1]);
}

// An upright screen sees more above and below, so the stones still fit across it.
export function projMatrix(fov: number, aspect: number, [sx, sy]: [number, number]): Float32Array {
  const f = 1 / Math.tan((fov * Math.PI) / 360) / (aspect < 1.2 ? Math.pow(1.2 / aspect, 0.55) : 1), near = 0.1, far = 420;
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
}

export type Inks = Record<"go" | "deep" | "ink" | "paper", V3>;
export type Painter = { draw(shot: Shot, wake: number, phase: number): void; destroy(): void };

export function createPainter(canvas: HTMLCanvasElement, data: Float32Array, inks: Inks): Painter | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const solid = program(gl, SOLID_V, SOLID_F), ink = program(gl, FULL_V, INK_F);
  if (!solid || !ink) return null;

  const vao = gl.createVertexArray(), empty = gl.createVertexArray(), buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [i, size, from] of [[0, 3, 0], [1, 3, 3], [2, 1, 6]]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, from * 4);
  }

  const frame = gl.createFramebuffer(), depth = gl.createRenderbuffer(), textures = [gl.createTexture(), gl.createTexture()];
  let w = 0, h = 0;
  function size() {
    const scale = Math.min(devicePixelRatio || 1, 2), cw = Math.max(1, Math.round(canvas.clientWidth * scale)), ch = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width === cw && canvas.height === ch && w) return;
    canvas.width = cw;
    canvas.height = ch;
    // The shapes are drawn at twice the size on an ordinary screen, as long as that isn't an enormous picture.
    const k = scale < 1.5 && cw * ch * 4 < 9e6 ? 2 : 1;
    w = cw * k;
    h = ch * k;
    textures.forEach((t, i) => {
      gl!.bindTexture(gl!.TEXTURE_2D, t);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, w, h, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
      // Shape packs depth into two bytes, which can't be blended.
      const filter = i ? gl!.NEAREST : gl!.LINEAR;
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, filter);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    });
    gl!.bindRenderbuffer(gl!.RENDERBUFFER, depth);
    gl!.renderbufferStorage(gl!.RENDERBUFFER, gl!.DEPTH_COMPONENT24, w, h);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame);
    textures.forEach((t, i) => gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0 + i, gl!.TEXTURE_2D, t, 0));
    gl!.framebufferRenderbuffer(gl!.FRAMEBUFFER, gl!.DEPTH_ATTACHMENT, gl!.RENDERBUFFER, depth);
    gl!.drawBuffers([gl!.COLOR_ATTACHMENT0, gl!.COLOR_ATTACHMENT1]);
  }

  const u = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name);
  const S = Object.fromEntries(["view", "proj", "wake", "groups", "dot_", "go", "deep", "ink", "paper"].map((n) => [n, u(solid, n)]));
  const I = Object.fromEntries(["color", "shape", "out_", "vanish", "px", "phase", "go", "deep", "ink"].map((n) => [n, u(ink, n)]));

  return {
    draw(shot, wake, phase) {
      if (gl.isContextLost()) return;
      size();
      const css = canvas.width / Math.max(1, canvas.clientWidth), aspect = w / h, shift = aspect < 1 && shot.tall ? shot.tall : shot.shift;
      const view = viewMatrix(shot), proj = projMatrix(shot.fov, aspect, shift);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(solid);
      gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(S.view, false, view);
      gl.uniformMatrix4fv(S.proj, false, proj);
      gl.uniform1f(S.wake, wake);
      gl.uniform4fv(S.groups, GROUPS.flat());
      gl.uniform1f(S.dot_, (w / canvas.width) * css * 5);
      for (const name of ["go", "deep", "ink", "paper"] as const) gl.uniform3fv(S[name], inks[name]);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / STRIDE);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(ink);
      gl.bindVertexArray(empty);
      textures.forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
      });
      gl.uniform1i(I.color, 0);
      gl.uniform1i(I.shape, 1);
      gl.uniform2f(I.out_, canvas.width, canvas.height);
      const [x, y, z] = [0, 1, 2].map((r) => view[r] * SUNSET[0] + view[4 + r] * SUNSET[1] + view[8 + r] * SUNSET[2] + view[12 + r]);
      gl.uniform2f(I.vanish, (((proj[0] * x + proj[8] * z) / -z + 1) / 2) * canvas.width, (((proj[5] * y + proj[9] * z) / -z + 1) / 2) * canvas.height);
      gl.uniform1f(I.px, css * 1.1);
      gl.uniform1f(I.phase, phase);
      for (const name of ["go", "deep", "ink"] as const) gl.uniform3fv(I[name], inks[name]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      for (const t of textures) gl.deleteTexture(t);
      gl.deleteBuffer(buffer);
      gl.deleteFramebuffer(frame);
      gl.deleteRenderbuffer(depth);
      gl.deleteProgram(solid);
      gl.deleteProgram(ink);
    },
  };
}
