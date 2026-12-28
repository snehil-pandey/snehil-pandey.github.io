// Single shared WebGL watercolor bloom renderer.
// Uses ONE offscreen WebGL context for the entire portfolio so we never hit
// the browser's concurrent WebGL context limit (~8–16), then blits each frame
// onto lightweight 2D canvases that stop animating once their bloom completes.
// Handles webglcontextlost / webglcontextrestored cleanly and falls back to
// static <img> artwork when WebGL is missing or lost.

const VERT = `
attribute vec2 a;
varying vec2 vUv;
void main() {
  vUv = vec2(a.x * 0.5 + 0.5, 0.5 - a.y * 0.5);
  gl_Position = vec4(a, 0.0, 1.0);
}
`;

// Exact wet-edge watercolor fBM bloom shader from watercolor-bloom.zip
const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform float uT;
uniform float uSeed;
uniform float uSpread;
uniform float uEdgeSign;

float h(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h(i), h(i + vec2(1.0, 0.0)), f.x),
    mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * n(p);
    p *= 2.07;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 q = vUv;
  vec4 x = texture2D(uTex, q);
  if (x.a <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float d = length((q - 0.5) * vec2(1.0, 0.8))
          + (fbm(q * 5.0 + uSeed) - 0.5) * 0.5
          + (fbm(q * 19.0 + uSeed) - 0.5) * 0.12;
  float age = uT - max(d, 0.0) * uSpread;
  float body = smoothstep(0.0, 0.9, age);
  float front = smoothstep(0.0, 0.08, age) * (1.0 - smoothstep(0.12, 0.75, age));
  float a = clamp(x.a * (body + front * 0.9), 0.0, 1.0);
  // Darken wet edge on light paper (uEdgeSign = -1.0); softly lighten on dark plum (uEdgeSign = +0.55)
  vec3 c = clamp(x.rgb * (1.0 + uEdgeSign * 0.22 * front), 0.0, 1.0);
  gl_FragColor = vec4(c * a, a);
}
`;

export type WatercolorContextEvent = 'lost' | 'restored';

interface EngineState {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  uTex: WebGLUniformLocation | null;
  uT: WebGLUniformLocation | null;
  uSeed: WebGLUniformLocation | null;
  uSpread: WebGLUniformLocation | null;
  uEdgeSign: WebGLUniformLocation | null;
  textures: Map<string, WebGLTexture>;
  contextLost: boolean;
}

let engine: EngineState | null | undefined;
let listenersBound = false;
const contextListeners = new Set<(event: WatercolorContextEvent) => void>();

function notifyContext(event: WatercolorContextEvent): void {
  contextListeners.forEach((cb) => {
    try {
      cb(event);
    } catch {
      // keep notifying other listeners
    }
  });
}

function initGLResources(gl: WebGLRenderingContext): Omit<EngineState, 'canvas' | 'gl' | 'contextLost'> | null {
  const compile = (type: number, source: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(prog));
    return null;
  }

  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);

  return {
    prog,
    uTex: gl.getUniformLocation(prog, 'uTex'),
    uT: gl.getUniformLocation(prog, 'uT'),
    uSeed: gl.getUniformLocation(prog, 'uSeed'),
    uSpread: gl.getUniformLocation(prog, 'uSpread'),
    uEdgeSign: gl.getUniformLocation(prog, 'uEdgeSign'),
    textures: new Map(),
  };
}

function getEngine(): EngineState | null {
  if (engine !== undefined) return engine;
  if (typeof document === 'undefined') {
    engine = null;
    return null;
  }
  const canvas = document.createElement('canvas');
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true });
  } catch {
    gl = null;
  }
  if (!gl) {
    engine = null;
    return null;
  }

  const res = initGLResources(gl);
  if (!res) {
    engine = null;
    return null;
  }

  engine = {
    canvas,
    gl,
    ...res,
    contextLost: false,
  };

  if (!listenersBound) {
    listenersBound = true;
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        if (!engine) return;
        engine.contextLost = true;
        engine.textures.clear();
        notifyContext('lost');
      },
      false,
    );
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        if (!engine) return;
        const rebuilt = initGLResources(engine.gl);
        if (!rebuilt) {
          engine.contextLost = true;
          notifyContext('lost');
          return;
        }
        engine.prog = rebuilt.prog;
        engine.uTex = rebuilt.uTex;
        engine.uT = rebuilt.uT;
        engine.uSeed = rebuilt.uSeed;
        engine.uSpread = rebuilt.uSpread;
        engine.uEdgeSign = rebuilt.uEdgeSign;
        engine.textures = rebuilt.textures;
        engine.contextLost = false;
        notifyContext('restored');
      },
      false,
    );
  }

  return engine;
}

const MAX_TEXTURES = 48;

function getTexture(eng: EngineState, src: string, img: HTMLImageElement): WebGLTexture | null {
  const existing = eng.textures.get(src);
  if (existing) {
    // Refresh insertion order for LRU eviction
    eng.textures.delete(src);
    eng.textures.set(src, existing);
    return existing;
  }

  const { gl } = eng;
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  eng.textures.set(src, tex);

  while (eng.textures.size > MAX_TEXTURES) {
    const oldest = eng.textures.entries().next().value;
    if (!oldest || oldest[0] === src) break;
    gl.deleteTexture(oldest[1]);
    eng.textures.delete(oldest[0]);
  }
  return tex;
}

export function isWatercolorSupported(): boolean {
  const eng = getEngine();
  return eng !== null && !eng.contextLost && !eng.gl.isContextLost();
}

export function isWatercolorContextLost(): boolean {
  if (!engine) return false;
  return engine.contextLost || engine.gl.isContextLost();
}

export function subscribeWatercolorContext(cb: (event: WatercolorContextEvent) => void): () => void {
  contextListeners.add(cb);
  return () => {
    contextListeners.delete(cb);
  };
}

export function renderWatercolorFrame(
  targetCtx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  src: string,
  img: HTMLImageElement,
  elapsed: number,
  seed: number,
  spread: number,
  edgeSign: number = -1.0,
): boolean {
  const eng = getEngine();
  if (!eng || eng.contextLost || eng.gl.isContextLost() || targetW <= 0 || targetH <= 0) return false;

  const tex = getTexture(eng, src, img);
  if (!tex) return false;

  const { gl, canvas } = eng;
  // Grow-only offscreen WebGL backing store so alternating wash aspect ratios never reallocate during scroll
  if (canvas.width < targetW) canvas.width = targetW;
  if (canvas.height < targetH) canvas.height = targetH;

  // Map viewport at top-left of WebGL canvas (gl origin is bottom-left)
  gl.viewport(0, canvas.height - targetH, targetW, targetH);
  gl.scissor(0, canvas.height - targetH, targetW, targetH);
  gl.enable(gl.SCISSOR_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(eng.prog);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.uniform1i(eng.uTex, 0);
  gl.uniform1f(eng.uT, elapsed);
  gl.uniform1f(eng.uSeed, seed);
  gl.uniform1f(eng.uSpread, spread);
  gl.uniform1f(eng.uEdgeSign, edgeSign);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST);

  targetCtx.clearRect(0, 0, targetW, targetH);
  targetCtx.drawImage(canvas, 0, 0, targetW, targetH, 0, 0, targetW, targetH);
  return true;
}

// Lightweight inspection / deterministic test hook for WebGL context loss & restore
if (typeof window !== 'undefined') {
  let loseExt: WEBGL_lose_context | null = null;
  (window as unknown as Record<string, unknown>).__watercolorEngine = {
    getStatus: () => ({
      initialized: engine !== undefined,
      hasEngine: !!engine,
      contextLost: engine ? engine.contextLost || engine.gl.isContextLost() : false,
      textureCount: engine ? engine.textures.size : 0,
      supported: isWatercolorSupported(),
    }),
    loseContext: () => {
      const eng = getEngine();
      if (!eng) return false;
      if (!loseExt) loseExt = eng.gl.getExtension('WEBGL_lose_context');
      if (loseExt) {
        loseExt.loseContext();
        return true;
      }
      eng.canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
      return true;
    },
    restoreContext: () => {
      if (!engine) return false;
      if (loseExt) {
        loseExt.restoreContext();
        return true;
      }
      engine.canvas.dispatchEvent(new Event('webglcontextrestored'));
      return true;
    },
  };
}
