// The one canvas behind every page. Things are drawn small on two layers, one pixel per dot, and a shader
// turns each pixel into a round dot whose size follows its strength. `type` sits over `layer`.

export type Look = { time: number; water: number; bg: number[]; wet: number[] };
export type Surface = {
  cell: number;
  cols: number;
  rows: number;
  layer: CanvasRenderingContext2D;
  type: CanvasRenderingContext2D;
  resize(): void;
  clear(): void;
  ripple(px: number, py: number, power: number): void;
  present(look: Look, dt: number): void;
  destroy(): void;
};

const MAX_RIPPLES = 10, RIPPLE_SECONDS = 1.9;

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision highp float;
uniform vec2 res, grid; uniform float cell, time, water;
uniform sampler2D tex, txt;
uniform vec3 bg, wet;
uniform vec4 rip[${MAX_RIPPLES}];
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y)/cell;
  vec2 c = floor(p)+.5, f = p-c;
  float aa = 1./cell;
  vec2 push = vec2(0.); float crest = 0.;
  for(int i=0;i<${MAX_RIPPLES};i++){
    vec4 r = rip[i]; if(r.w<=0.) continue;
    vec2 d = c-r.xy; float L = length(d)+.001;
    float ring = exp(-pow((L-r.z*26.)/2.6,2.))*r.w*max(0.,1.-r.z/${RIPPLE_SECONDS});
    push += d/L*ring*2.6; crest += ring;
  }
  // Slow bands of light on still water, calmer low down, where the words are.
  vec2 q = c*.085;
  float v = sin(q.x+sin(q.y*1.3+time*.25)*1.6)+sin(q.y*1.15-time*.18+sin(q.x*.7+time*.1)*1.3);
  float a = smoothstep(1.25,2.2,v)*water*(1.-.8*smoothstep(.5,.66,c.y/grid.y));
  a += crest*.55;
  vec3 colour = wet;
  vec2 uv = (c+push)/grid;
  vec4 k = texture2D(tex, uv);
  if(k.a>a*.6 && k.a>.04){ colour = k.rgb/k.a; a = max(k.a, a*.6); }
  vec4 t = texture2D(txt, uv);
  // A ring of still water round the letters, so a white koi never swallows the name.
  float near = 0.; vec2 o = 1./grid;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) near = max(near, texture2D(txt, uv+vec2(float(i),float(j))*o).a);
  near = max(near, max(max(texture2D(txt,uv+vec2(2.*o.x,0.)).a, texture2D(txt,uv-vec2(2.*o.x,0.)).a), max(texture2D(txt,uv+vec2(0.,2.*o.y)).a, texture2D(txt,uv-vec2(0.,2.*o.y)).a)));
  if(near>.3 && t.a<=.25) a *= k.a>.04 ? .06 : 1.;
  if(t.a>.25){ colour = t.rgb/t.a; a = max(t.a, a); }
  float r = .47*sqrt(clamp(a,0.,1.));
  float ink = r<.03 ? 0. : 1.-smoothstep(r-aa,r+aa,length(f));
  gl_FragColor = vec4(mix(bg,colour,ink),1.);
}`;

function build(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (!program || !shader) return null;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program!);
  return gl.getProgramParameter(program!, gl.LINK_STATUS) ? program : null;
}

const context2d = () => document.createElement("canvas").getContext("2d", { willReadFrequently: true });

// Null when the browser can't draw it: no WebGL, or a graphics driver that won't take the shader.
export function createSurface(canvas: HTMLCanvasElement): Surface | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false }), layer = context2d(), type = context2d();
  if (!gl || gl.isContextLost() || !layer || !type) return null;
  const program = build(gl);
  if (!program) return null;

  gl.useProgram(program);
  // One triangle that covers the window.
  const corners = gl.createBuffer(), place = gl.getAttribLocation(program, "p");
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(place); gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
  const textures = [0, 1].map((unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    return texture;
  });
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const U = { res: uniform("res"), grid: uniform("grid"), cell: uniform("cell"), time: uniform("time"), water: uniform("water"), bg: uniform("bg"), wet: uniform("wet"), rip: uniform("rip") };
  gl.uniform1i(uniform("tex"), 0); gl.uniform1i(uniform("txt"), 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  let ripples: { x: number; y: number; age: number; power: number }[] = [], ratio = 1;
  const surface: Surface = {
    cell: 6, cols: 0, rows: 0, layer, type,
    resize() {
      const w = innerWidth, h = innerHeight;
      ratio = Math.min(devicePixelRatio || 1, 2);
      surface.cell = w < 700 ? 4 : w < 1800 ? 6 : 7;
      surface.cols = Math.ceil(w / surface.cell); surface.rows = Math.ceil(h / surface.cell);
      for (const { canvas: c } of [layer, type]) { c.width = surface.cols; c.height = surface.rows; }
      canvas.width = w * ratio; canvas.height = h * ratio;
    },
    clear() {
      for (const c of [layer, type]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, surface.cols, surface.rows); }
    },
    ripple(px, py, power) {
      ripples = [...ripples, { x: px / surface.cell, y: py / surface.cell, age: 0, power }].slice(-MAX_RIPPLES);
    },
    present({ time, water, bg, wet }, dt) {
      ripples = ripples.map((r) => ({ ...r, age: r.age + dt })).filter((r) => r.age < RIPPLE_SECONDS);
      gl.viewport(0, 0, canvas.width, canvas.height);
      for (const [unit, { canvas: source }] of [layer, type].entries()) {
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      }
      gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform2f(U.grid, surface.cols, surface.rows); gl.uniform1f(U.cell, surface.cell * ratio);
      gl.uniform1f(U.time, time); gl.uniform1f(U.water, water);
      gl.uniform3fv(U.bg, bg); gl.uniform3fv(U.wet, wet);
      const rings = new Float32Array(MAX_RIPPLES * 4);
      ripples.forEach((r, i) => rings.set([r.x, r.y, r.age, r.power], i * 4));
      gl.uniform4fv(U.rip, rings);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteBuffer(corners); gl.deleteProgram(program);
    },
  };
  surface.resize();
  return surface;
}
