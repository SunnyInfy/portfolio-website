// GPU particle-field engine (raw WebGL, no deps). Animation runs in the vertex
// shader so the CPU only updates a handful of uniforms per frame. Points flow
// through a simplex-noise field (the "math" theme) and scatter away from the
// pointer. Lazy-loaded and capability-gated by ParticleFieldHero.

export interface FieldParams {
  speed: number; // flow rate
  chaos: number; // turbulence amount
  pointer: number; // pointer repulsion strength
}

export interface FieldHandle {
  setParams: (p: Partial<FieldParams>) => void;
  setPointer: (xClip: number, yClip: number, active: boolean) => void;
  setActive: (on: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

const VERT = /* glsl */ `
precision highp float;
attribute vec2 a_seed;
uniform float u_time;
uniform float u_speed;
uniform float u_chaos;
uniform float u_pointerStrength;
uniform vec2 u_pointer;
uniform float u_pointerActive;
uniform float u_aspect;
uniform float u_dpr;
varying float u_shade;

// Ashima 3D simplex noise (public domain).
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+1.0*C.xxx;
  vec3 x2=x0-i2+2.0*C.xxx;
  vec3 x3=x0-1.0+3.0*C.xxx;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(
    i.z+vec4(0.0,i1.z,i2.z,1.0))
    +i.y+vec4(0.0,i1.y,i2.y,1.0))
    +i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

void main(){
  vec2 p = a_seed;
  float t = u_time * u_speed;
  vec3 q = vec3(p * (0.8 + u_chaos * 1.6), t);
  float nx = snoise(q);
  float ny = snoise(q + vec3(31.4, 12.7, 0.0));
  vec2 flow = vec2(nx, ny) * (0.12 + u_chaos * 0.35);
  vec2 pos = p + flow;

  // Pointer repulsion (aspect-corrected so the push is round).
  vec2 d = (pos - u_pointer) * vec2(u_aspect, 1.0);
  float dist2 = dot(d, d) + 0.015;
  float force = u_pointerActive * u_pointerStrength * 0.08 / dist2;
  pos += normalize(vec2(d.x / u_aspect, d.y) + 1e-5) * force;

  u_shade = 0.5 + 0.5 * nx;
  gl_Position = vec4(pos, 0.0, 1.0);
  gl_PointSize = (1.3 + 1.6 * (0.5 + 0.5 * ny)) * u_dpr;
}
`;

const FRAG = /* glsl */ `
precision highp float;
varying float u_shade;
// Warm editorial palette: ember -> amber -> bone, selected by noise shade.
vec3 palette(float s){
  vec3 ember = vec3(0.95, 0.31, 0.12);
  vec3 amber = vec3(0.95, 0.66, 0.31);
  vec3 bone  = vec3(0.93, 0.91, 0.87);
  vec3 c = mix(ember, amber, smoothstep(0.0, 0.6, s));
  c = mix(c, bone, smoothstep(0.6, 1.0, s));
  return c;
}
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float r = length(uv);
  float alpha = smoothstep(0.5, 0.0, r);
  if (alpha <= 0.01) discard;
  gl_FragColor = vec4(palette(u_shade) * (0.6 + 0.4 * alpha), alpha);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error("Shader compile failed: " + log);
  }
  return sh;
}

export function createParticleField(
  canvas: HTMLCanvasElement,
  count: number,
  initial: FieldParams,
): FieldHandle | null {
  const glOrNull = (canvas.getContext("webgl", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  }) ||
    canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
  if (!glOrNull) return null;
  const gl: WebGLRenderingContext = glOrNull;

  let program: WebGLProgram;
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "link failed");
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  } catch {
    return null;
  }

  // Seed positions: jittered grid across clip space [-1,1].
  const seeds = new Float32Array(count * 2);
  const side = Math.ceil(Math.sqrt(count));
  for (let i = 0; i < count; i++) {
    const gx = (i % side) / (side - 1);
    const gy = Math.floor(i / side) / (side - 1);
    const jx = (Math.random() - 0.5) * (2 / side);
    const jy = (Math.random() - 0.5) * (2 / side);
    seeds[i * 2] = gx * 2 - 1 + jx;
    seeds[i * 2 + 1] = gy * 2 - 1 + jy;
  }
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

  gl.useProgram(program);
  const aSeed = gl.getAttribLocation(program, "a_seed");
  gl.enableVertexAttribArray(aSeed);
  gl.vertexAttribPointer(aSeed, 2, gl.FLOAT, false, 0, 0);

  const u = {
    time: gl.getUniformLocation(program, "u_time"),
    speed: gl.getUniformLocation(program, "u_speed"),
    chaos: gl.getUniformLocation(program, "u_chaos"),
    pointerStrength: gl.getUniformLocation(program, "u_pointerStrength"),
    pointer: gl.getUniformLocation(program, "u_pointer"),
    pointerActive: gl.getUniformLocation(program, "u_pointerActive"),
    aspect: gl.getUniformLocation(program, "u_aspect"),
    dpr: gl.getUniformLocation(program, "u_dpr"),
  };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // additive glow
  gl.clearColor(0, 0, 0, 0);

  const params: FieldParams = { ...initial };
  const pointer = { x: 0, y: 0, target: 0, active: 0 };
  let dpr = 1;
  let raf = 0;
  let active = true;
  let disposed = false;
  const start = performance.now();

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function frame(now: number) {
    if (disposed) return;
    // Ease pointer activation for soft engage/release.
    pointer.active += (pointer.target - pointer.active) * 0.08;
    const t = (now - start) / 1000;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform1f(u.time, t);
    gl.uniform1f(u.speed, params.speed);
    gl.uniform1f(u.chaos, params.chaos);
    gl.uniform1f(u.pointerStrength, params.pointer);
    gl.uniform2f(u.pointer, pointer.x, pointer.y);
    gl.uniform1f(u.pointerActive, pointer.active);
    gl.uniform1f(
      u.aspect,
      canvas.clientWidth / Math.max(1, canvas.clientHeight),
    );
    gl.uniform1f(u.dpr, dpr);
    gl.drawArrays(gl.POINTS, 0, count);
    raf = requestAnimationFrame(frame);
  }

  resize();
  raf = requestAnimationFrame(frame);

  return {
    setParams(p) {
      Object.assign(params, p);
    },
    setPointer(xClip, yClip, active) {
      pointer.x = xClip;
      pointer.y = yClip;
      pointer.target = active ? 1 : 0;
    },
    setActive(on) {
      if (disposed || on === active) return;
      active = on;
      if (on) raf = requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    },
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      const lose = gl.getExtension("WEBGL_lose_context");
      lose?.loseContext();
    },
  };
}
