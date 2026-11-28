"use client";

// Liquid chrome renderer (React + Three.js), the "Liquid Chrome" mode.
// One full-screen shader raymarches a signed-distance field: smooth-min metaballs
// that morph between SDF shapes, mirror-chrome with studio strip-light reflections,
// thin-film iridescence at grazing angles, and a soft contact shadow on the floor.
// Press-and-hold "magnetises": a metal drop flows to the pointer and merges.
// Load with next/dynamic({ ssr: false }). Heavy per-pixel: keep pixel ratio <= 1.25.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type SdfShape = "blob" | "torus" | "pill" | "box";
const SHAPE_ID: Record<SdfShape, number> = {
  blob: 0,
  torus: 1,
  pill: 2,
  box: 3,
};

interface Props {
  shapes?: SdfShape[];
  accent?: string; // warm rim tint in the reflections
  autoCycleMs?: number;
  className?: string;
}

const FOCAL = 3.2; // lens: higher = tighter framing; shared by shader and pointer mapping

const FRAG = /* glsl */ `
  precision highp float;
  #define FOCAL ${FOCAL.toFixed(2)}
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec3 uPointer;
  uniform float uMagnet;
  uniform float uFrom;
  uniform float uTo;
  uniform float uMorph;
  uniform vec3 uAccent;

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  float sdBlob(vec3 p) {
    float t = uTime * 0.6;
    float d = length(p - vec3(sin(t) * 0.45, cos(t * 1.3) * 0.25, 0.0)) - 0.55;
    d = smin(d, length(p - vec3(-0.55, sin(t * 0.8) * 0.35, cos(t) * 0.2)) - 0.42, 0.45);
    d = smin(d, length(p - vec3(0.6, -0.3 + cos(t * 0.7) * 0.2, sin(t * 1.1) * 0.25)) - 0.38, 0.45);
    d = smin(d, length(p - vec3(0.1, 0.55 + sin(t * 1.4) * 0.1, -0.2)) - 0.3, 0.4);
    return d;
  }
  // Each shape tilts toward the camera FIRST, then spins about its own axis, so
  // rings and slabs never turn edge-on (a world-Y spin would hide the torus hole).
  float spin() { return uTime * 0.35; }
  float sdTorus(vec3 p) {
    p.yz *= rot(1.15);
    p.xz *= rot(spin());
    vec2 q = vec2(length(p.xz) - 0.72, p.y);
    return length(q) - 0.28 - 0.03 * sin(atan(p.z, p.x) * 6.0 + uTime * 2.0);
  }
  float sdPill(vec3 p) {
    p.xz *= rot(spin());
    p.xy *= rot(0.5);
    p.y -= clamp(p.y, -0.6, 0.6);
    return length(p) - 0.42;
  }
  float sdBox(vec3 p) {
    p.xz *= rot(spin() + 0.6); p.xy *= rot(0.3);
    vec3 q = abs(p) - vec3(0.55);
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.18;
  }
  // Float ids + a single assigned result avoid ANGLE "uninitialized variable" warnings.
  float shape(float id, vec3 p) {
    float r;
    if (id < 0.5) r = sdBlob(p);
    else if (id < 1.5) r = sdTorus(p);
    else if (id < 2.5) r = sdPill(p);
    else r = sdBox(p);
    return r;
  }
  float map(vec3 p) {
    float d = shape(uFrom, p);
    if (uMorph > 0.001) d = mix(d, shape(uTo, p), uMorph);
    // Magnet drop in world space (unrotated), merged with a soft blend.
    float m = length(p - uPointer) - 0.28 * uMagnet;
    return uMagnet > 0.01 ? smin(d, m, 0.55 * uMagnet) : d;
  }
  vec3 normalAt(vec3 p) {
    const vec2 e = vec2(1.0, -1.0) * 0.0015;
    return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
                     e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
  }
  // Procedural studio: graded backdrop, broad overhead softbox, hot strips, warm side card.
  vec3 env(vec3 d) {
    vec3 col = mix(vec3(0.07, 0.07, 0.08), vec3(0.46, 0.46, 0.5), smoothstep(-0.5, 1.0, d.y));
    col += vec3(1.6) * smoothstep(0.32, 0.0, abs(d.y - 0.62)) * smoothstep(1.1, 0.35, abs(d.x));
    col += vec3(3.0) * smoothstep(0.05, 0.0, abs(d.y - 0.62)) * smoothstep(0.9, 0.25, abs(d.x));
    col += vec3(2.2) * smoothstep(0.07, 0.0, abs(d.x - 0.72)) * smoothstep(0.95, 0.15, abs(d.y));
    col += uAccent * 1.4 * smoothstep(0.45, 0.95, -d.x) * smoothstep(0.7, 0.0, abs(d.y));
    col += vec3(0.06) * smoothstep(0.0, -0.6, d.y); // floor bounce
    return col;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
    vec3 ro = vec3(0.0, 0.15, 4.0);
    vec3 rd = normalize(vec3(uv, -FOCAL));
    float t = 0.0;
    bool hit = false;
    for (int i = 0; i < 90; i++) {
      float d = map(ro + rd * t);
      if (d < 0.001) { hit = true; break; }
      t += d;
      if (t > 9.0) break;
    }
    if (hit) {
      vec3 p = ro + rd * t;
      vec3 n = normalAt(p);
      float fres = pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
      vec3 col = env(reflect(rd, n)) * mix(0.85, 1.0, fres);
      vec3 film = 0.5 + 0.5 * cos(6.2831 * (fres * 1.3 + vec3(0.0, 0.33, 0.67)));
      col += film * fres * 0.28;
      col = col / (col + 1.0); // tonemap
      gl_FragColor = vec4(pow(col, vec3(0.4545)), 1.0);
      return;
    }
    // Floor contact shadow: darkness where the field is near the floor plane.
    float floorY = -1.15;
    if (rd.y < 0.0) {
      vec3 fp = ro + rd * ((floorY - ro.y) / rd.y);
      float near = map(fp + vec3(0.0, 0.35, 0.0));
      float sh = 1.0 - smoothstep(0.0, 0.9, near);
      gl_FragColor = vec4(0.0, 0.0, 0.0, sh * 0.55);
      return;
    }
    gl_FragColor = vec4(0.0);
  }
`;

const VERT = /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export default function ChromeObject({
  shapes = ["blob", "torus", "pill", "box"],
  accent = "#F24E1E",
  autoCycleMs = 6000,
  className,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pickRef = useRef<((s: SdfShape) => void) | null>(null);
  const [active, setActive] = useState<SdfShape>(shapes[0]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }
    let pr = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(pr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "none";

    const uniforms = {
      uRes: { value: new THREE.Vector2() },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uMagnet: { value: 0 },
      uFrom: { value: SHAPE_ID[shapes[0]] },
      uTo: { value: SHAPE_ID[shapes[0]] },
      uMorph: { value: 0 },
      uAccent: { value: new THREE.Color(accent) },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    const scene = new THREE.Scene();
    scene.add(quad);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const size = () => {
      renderer.setSize(container.clientWidth, container.clientHeight);
      const v = new THREE.Vector2();
      renderer.getDrawingBufferSize(v);
      uniforms.uRes.value.copy(v);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(container);

    let current: SdfShape = shapes[0];
    let morphT0 = -1;
    let lastInteract = performance.now();
    const pick = (s: SdfShape) => {
      if (s === current) return;
      uniforms.uFrom.value = SHAPE_ID[current];
      uniforms.uTo.value = SHAPE_ID[s];
      uniforms.uMorph.value = reduced ? 1 : 0;
      morphT0 = reduced ? -1 : performance.now();
      current = s;
      setActive(s);
      lastInteract = performance.now();
    };
    pickRef.current = pick;

    // Pointer -> world point on the z=0 plane (matches the shader camera).
    let magnetTarget = 0;
    const el = renderer.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const aspect = r.width / r.height;
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      uniforms.uPointer.value.set(
        (nx * aspect * 4.0) / FOCAL,
        (ny * 4.0) / FOCAL + 0.15,
        0,
      );
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      magnetTarget = 1;
      lastInteract = performance.now();
      el.setPointerCapture?.(e.pointerId);
    };
    const onUp = () => (magnetTarget = 0);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onUp);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(container);

    // Adaptive: raymarching is fill-rate bound — drop resolution if frames run slow.
    let frames = 0,
      sum = 0,
      last = performance.now();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (++frames > 40) {
        sum += dt;
        if (frames > 100) {
          if (sum / 60 > 22 && pr > 0.6) {
            pr = Math.max(0.6, pr - 0.25);
            renderer.setPixelRatio(pr);
            size();
          }
          frames = 0;
          sum = 0;
        }
      }
      if (!reduced) uniforms.uTime.value = now / 1000;
      uniforms.uMagnet.value +=
        (magnetTarget - uniforms.uMagnet.value) * (reduced ? 1 : 0.08);
      if (morphT0 >= 0) {
        const p = Math.min(1, (now - morphT0) / 1100);
        uniforms.uMorph.value =
          p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        if (p >= 1) {
          uniforms.uFrom.value = uniforms.uTo.value;
          uniforms.uMorph.value = 0;
          morphT0 = -1;
        }
      }
      if (
        !reduced &&
        autoCycleMs > 0 &&
        shapes.length > 1 &&
        magnetTarget === 0 &&
        now - lastInteract > autoCycleMs
      ) {
        pick(shapes[(shapes.indexOf(current) + 1) % shapes.length]);
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onUp);
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
      pickRef.current = null;
      if (el.parentElement === container) container.removeChild(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed)
    return (
      <div className={className}>
        3D view unavailable — WebGL is not supported in this browser.
      </div>
    );

  return (
    <div className={className}>
      <div
        ref={containerRef}
        style={{
          position: "relative",
          width: "100%",
          height: "60vh",
          minHeight: 360,
          cursor: "grab",
        }}
        role="img"
        aria-label="Liquid chrome: press and hold to magnetise the metal"
      />
      {shapes.length > 1 && (
        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}
        >
          {shapes.map((s) => (
            <button
              key={s}
              onClick={() => pickRef.current?.(s)}
              aria-pressed={active === s}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
