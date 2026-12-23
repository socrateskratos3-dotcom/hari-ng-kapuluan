import { BACK, DOT, DOTS, FIGURE, QUAD } from './shaders';

export interface BackSpec {
  readonly pic: string; readonly map: string; readonly relief: number; readonly blur?: number; readonly water?: number; readonly fire?: number;
  readonly clouds?: number; readonly rays?: number; readonly dim?: number; readonly aura?: readonly [number, number, number];
  /** Which height of the picture stays in view when it is cut: 0 = top, 1 = bottom. */
  readonly focus?: number;
  /** Width divided by height of the painting; 2:3 when not given. */
  readonly shape?: number;
}
/** `x` = centre and `h` = height, both as parts of the scene; `foot` = where the picture ends, from the bottom. */
export interface FigureSpec { readonly pic: string; readonly map: string; readonly x: number; readonly h: number; readonly foot: number; readonly rim?: readonly [number, number, number] }
export interface DotSpec { readonly kind: 'embers' | 'dust' | 'petals'; readonly n: number }
export interface SceneSpec { readonly back: BackSpec; readonly figures: readonly FigureSpec[]; readonly dots: readonly DotSpec[] }

type Program = { readonly p: WebGLProgram; readonly u: (name: string) => WebGLUniformLocation | null };
type Picture = ImageBitmap | HTMLImageElement;
/** The last pictures used, unpacked away from the main thread so that opening a scene never makes the game stutter. */
const PICTURES = new Map<string, Promise<Picture>>();
const KEEP = 8;
async function unpack(src: string): Promise<Picture> {
  try {
    const r = await fetch(src);
    if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  } catch { /* an older browser: use an ordinary image */ }
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
}
const picture = (src: string): Promise<Picture> => {
  const p = PICTURES.get(src) ?? unpack(src);
  PICTURES.delete(src);
  PICTURES.set(src, p); // the newest goes last
  p.catch(() => PICTURES.delete(src));
  for (const old of [...PICTURES.keys()].slice(0, Math.max(0, PICTURES.size - KEEP))) PICTURES.delete(old);
  return p;
};
const COLOURS = { embers: [[1, 0.35, 0.05], [1, 0.8, 0.35]], dust: [[1, 0.85, 0.55], [0.8, 0.9, 1]], petals: [[1, 0.97, 0.92], [1, 0.8, 0.82]] } as const;
const WARM = [1, 0.62, 0.28] as const;
const PIXELS = 1_500_000;

/** One canvas that draws a living scene. Throws if the browser has no WebGL; the still picture behind it then stays. */
export class Stage {
  readonly canvas = document.createElement('canvas');
  private readonly gl: WebGLRenderingContext;
  private readonly back: Program;
  private readonly figure: Program;
  private readonly dot: Program;
  private readonly quad: WebGLBuffer;
  private readonly seeds: WebGLBuffer;
  private readonly textures = new Map<string, WebGLTexture>();
  private spec: SceneSpec | null = null;
  private wanted: SceneSpec | null = null;
  private scale = 1;
  private slow = 0;
  private last = 0;
  private dead = false;

  constructor() {
    const gl = this.canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('no WebGL');
    this.gl = gl;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.back = this.program(QUAD, BACK);
    this.figure = this.program(QUAD, FIGURE);
    this.dot = this.program(DOTS, DOT);
    this.quad = this.buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    let s = 7;
    const next = (): number => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    this.seeds = this.buffer(Float32Array.from({ length: 480 }, next));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; this.canvas.classList.remove('on'); });
  }

  async show(spec: SceneSpec): Promise<void> {
    this.wanted = spec;
    const all = [spec.back, ...spec.figures].flatMap((x) => [x.pic, x.map]);
    const pics = await Promise.all(all.map(picture));
    if (this.dead || this.wanted !== spec) return;
    all.forEach((src, i) => { if (!this.textures.has(src)) this.textures.set(src, this.texture(pics[i]!)); });
    for (const [src, t] of this.textures) if (!all.includes(src)) { this.gl.deleteTexture(t); this.textures.delete(src); }
    this.spec = spec;
    this.canvas.classList.add('on');
  }

  draw(now: number, tilt: readonly [number, number], alive: boolean): void {
    const { gl, canvas, spec } = this;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!spec || this.dead || w === 0 || h === 0) return;
    if (alive) this.pace(now);
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(PIXELS / (w * h))) * this.scale;
    const [W, H] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H);
    const t = alive ? now / 1000 : 1;

    const b = spec.back;
    const at = this.start(this.back, this.quad, 'at', 2, t, tilt);
    const shape = w / h / (b.shape ?? 2 / 3);
    const cut = 1 / 1.07;
    const cw = cut * Math.min(1, shape);
    const ch = cut * Math.min(1, 1 / shape);
    gl.uniform4f(at('box'), 0, 0, 1, 1);
    gl.uniform4f(at('crop'), (1 - cw) / 2, (1 - ch) * (b.focus ?? 0.5), cw, ch);
    this.bind(b.pic, 0, at('pic'));
    this.bind(b.map, 1, at('map'));
    for (const [k, v] of Object.entries({ relief: b.relief, blur: b.blur ?? 0, water: b.water ?? 0, fire: b.fire ?? 0, clouds: b.clouds ?? 0, rays: b.rays ?? 0, dim: b.dim ?? 1 })) gl.uniform1f(at(k), v);
    gl.uniform3fv(at('aura'), b.aura ?? [0, 0, 0]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    spec.figures.forEach((f, i) => {
      const u = this.start(this.figure, this.quad, 'at', 2, t, tilt);
      const fw = (f.h * h * 2) / 3 / w;
      gl.uniform4f(u('box'), f.x - fw / 2, f.foot, fw, f.h);
      gl.uniform1f(u('seed'), 1.3 + i * 2.1);
      gl.uniform1f(u('alive'), alive ? 1 : 0);
      gl.uniform1f(u('glow'), 1);
      gl.uniform3fv(u('rim'), f.rim ?? WARM);
      this.bind(f.pic, 0, u('pic'));
      this.bind(f.map, 1, u('map'));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    if (alive) for (const d of spec.dots) {
      const u = this.start(this.dot, this.seeds, 'seed', 4, t, tilt);
      const kind = d.kind === 'embers' ? 0 : d.kind === 'dust' ? 1 : 2;
      gl.uniform1f(u('kind'), kind);
      gl.uniform1f(u('size'), (kind === 0 ? 11 : kind === 1 ? 8 : 15) * dpr);
      gl.uniform3fv(u('one'), COLOURS[d.kind][0]);
      gl.uniform3fv(u('two'), COLOURS[d.kind][1]);
      gl.drawArrays(gl.POINTS, kind * 20, Math.min(d.n, 120 - kind * 20));
    }
  }

  /** Leaves the page but stays ready. False if it can no longer be used. */
  rest(): boolean {
    this.wanted = this.spec = null;
    this.canvas.remove();
    this.canvas.classList.remove('on');
    return !this.dead;
  }
  destroy(): void {
    this.dead = true;
    this.canvas.remove();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  /** Draws fewer pixels on a device that cannot keep up. */
  private pace(now: number): void {
    const ms = now - this.last;
    this.last = now;
    if (ms > 200) return; // it was paused
    this.slow = this.slow * 0.95 + (ms > 30 ? 1 : 0) * 0.05;
    if (this.slow > 0.6 && this.scale > 0.45) { this.scale *= 0.8; this.slow = 0; }
  }
  private start(p: Program, buffer: WebGLBuffer, name: string, size: number, time: number, tilt: readonly [number, number]): Program['u'] {
    const { gl } = this;
    gl.useProgram(p.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const a = gl.getAttribLocation(p.p, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, size, gl.FLOAT, false, 0, 0);
    gl.uniform1f(p.u('time'), time);
    gl.uniform2f(p.u('tilt'), tilt[0], tilt[1]);
    return p.u;
  }
  private bind(src: string, unit: number, at: WebGLUniformLocation | null): void {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, this.textures.get(src) ?? null);
    gl.uniform1i(at, unit);
  }
  private texture(i: Picture): WebGLTexture {
    const { gl } = this;
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  private buffer(data: Float32Array): WebGLBuffer {
    const { gl } = this;
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  }
  private program(vertex: string, fragment: string): Program {
    const { gl } = this;
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
    const at = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n) ?? null; } };
  }
}
