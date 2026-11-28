"use client";

// Interactive particle-object renderer v2 (React + Three.js).
// shapes: key -> builder returning exactly N points (morph is per-index).
// Staging: contact shadow + floor reflection + ambient dust ground the object.
// Morph: staggered scatter-and-reform, not a flat lerp.
// Gestures: hover repels, drag spins, press-and-hold attracts.
// Quality: device-picked tier, auto-downgrades if frames run slow.
// Load with next/dynamic({ ssr: false }) so three stays out of the initial bundle.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type ShapeBuilder = (n: number) => Float32Array;

interface Props {
  shapes: Record<string, ShapeBuilder>;
  labels?: Record<string, string>;
  flatKeys?: string[];
  palette?: [string, string, string]; // bottom -> mid -> top
  autoCycleMs?: number; // 0 disables idle cycling
  ground?: boolean; // contact shadow + reflection
  dust?: boolean; // ambient drifting motes
  className?: string;
}

const TIERS = [
  { count: 26000, dpr: 2 },
  { count: 16000, dpr: 1.5 },
  { count: 9000, dpr: 1 },
];

function initialTier() {
  if (typeof window === "undefined") return 1;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const w = window.innerWidth;
  if (
    w < 640 ||
    (nav.deviceMemory ?? 8) <= 4 ||
    (navigator.hardwareConcurrency ?? 8) <= 4
  )
    return 2;
  return w < 1024 ? 1 : 0;
}

const FLOOR_Y = -0.92;
const MORPH_DUR = 0.9; // seconds per particle
const MAX_DELAY = 0.45; // stagger spread

const VERT = /* glsl */ `
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vH;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    vH = position.y;
    gl_Position = projectionMatrix * mv;
    // Clamp is essential: unclamped perspective sizing makes huge blobs.
    gl_PointSize = clamp(uSize * uPixelRatio / -mv.z, 1.0, 7.0);
  }
`;

const FRAG = /* glsl */ `
  uniform float uNear;
  uniform float uFar;
  uniform float uAlpha;
  uniform float uReflect;
  uniform vec3 uC0;
  uniform vec3 uC1;
  uniform vec3 uC2;
  varying float vH;
  varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    // Dim the back side so the cloud reads as a solid object.
    float bright = 0.16 + 0.84 * smoothstep(uFar, uNear, vDepth);
    float t = clamp((vH + 0.9) / 1.8, 0.0, 1.0);
    vec3 col = mix(uC0, uC1, smoothstep(0.0, 0.6, t));
    col = mix(col, uC2, smoothstep(0.6, 1.0, t));
    // Reflection fades with distance from the floor (high points reflect faintest).
    float rf = mix(1.0, 1.0 - t * 0.9, uReflect);
    gl_FragColor = vec4(col * bright, a * bright * uAlpha * rf);
  }
`;

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.6)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.25)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export default function ParticleObject({
  shapes,
  labels,
  flatKeys = [],
  palette = ["#F24E1E", "#F2A84E", "#EDE8DF"],
  autoCycleMs = 7000,
  ground = true,
  dust = true,
  className,
}: Props) {
  const keys = Object.keys(shapes);
  const containerRef = useRef<HTMLDivElement>(null);
  const cacheRef = useRef<Record<string, Float32Array> | null>(null);
  const morphToRef = useRef<((t: Float32Array) => void) | null>(null);
  const keyRef = useRef(keys[0]);
  const lastInteractRef = useRef(0);
  const [active, setActive] = useState(keys[0]);
  const [failed, setFailed] = useState(false);

  const select = (k: string) => {
    if (!cacheRef.current || k === keyRef.current) return;
    keyRef.current = k;
    setActive(k);
    morphToRef.current?.(cacheRef.current[k]);
    lastInteractRef.current = performance.now();
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }

    let tier = initialTier();
    const N = TIERS[tier].count;
    const cache: Record<string, Float32Array> = {};
    for (const k of keys) {
      const pts = shapes[k](N);
      if (pts.length !== N * 3)
        throw new Error(
          `Shape "${k}" returned ${pts.length / 3} points, expected ${N}`,
        );
      cache[k] = pts;
    }
    cacheRef.current = cache;
    container.dataset.tier = String(tier);

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, TIERS[tier].dpr),
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "none";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.3, 3.4);
    camera.lookAt(0, -0.05, 0);

    // Buffers: current (morph result), from (morph start), disp (gesture offset), render (drawn).
    const current = new Float32Array(N * 3);
    const from = new Float32Array(N * 3);
    const disp = new Float32Array(N * 3);
    const render = new Float32Array(N * 3);
    const delays = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      delays[i] = Math.random() * MAX_DELAY;
      const r = 1.6 + Math.random() * 1.2;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(Math.random() * 2 - 1);
      current[i * 3] = r * Math.sin(b) * Math.cos(a);
      current[i * 3 + 1] = r * Math.cos(b);
      current[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
    }
    let target = cache[keyRef.current];
    let morphT0 = -1;

    const morphTo = (next: Float32Array) => {
      target = next;
      if (reduced) {
        current.set(next);
        morphT0 = -1;
        return;
      }
      from.set(current);
      morphT0 = performance.now() / 1000;
    };
    morphToRef.current = morphTo;
    morphTo(target); // form from dust on load
    render.set(current);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(render, 3));
    const col = (h: string) => new THREE.Color(h);
    const makeMaterial = (alpha: number, reflect: number) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uSize: { value: 9.0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uNear: { value: 2.4 },
          uFar: { value: 4.2 },
          uAlpha: { value: alpha },
          uReflect: { value: reflect },
          uC0: { value: col(palette[0]) },
          uC1: { value: col(palette[1]) },
          uC2: { value: col(palette[2]) },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    const material = makeMaterial(1, 0);
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const disposables: { dispose(): void }[] = [geometry, material];

    let reflection: THREE.Points | null = null;
    if (ground) {
      const shadowTex = shadowTexture();
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      });
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 1.9),
        shadowMat,
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = FLOOR_Y;
      shadow.renderOrder = -1;
      scene.add(shadow);
      const reflMat = makeMaterial(0.13, 1);
      reflection = new THREE.Points(geometry, reflMat);
      reflection.scale.y = -1;
      reflection.position.y = FLOOR_Y * 2;
      scene.add(reflection);
      disposables.push(shadowTex, shadowMat, shadow.geometry, reflMat);
    }

    let dustPts: THREE.Points | null = null;
    let dustPos: Float32Array | null = null;
    if (dust && !reduced) {
      const DN = 360;
      dustPos = new Float32Array(DN * 3);
      for (let i = 0; i < DN; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 6;
        dustPos[i * 3 + 1] = (Math.random() - 0.5) * 4;
        dustPos[i * 3 + 2] = -Math.random() * 4 + 1;
      }
      const dg = new THREE.BufferGeometry();
      dg.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      const dm = new THREE.PointsMaterial({
        color: col(palette[2]),
        size: 0.014,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      });
      dustPts = new THREE.Points(dg, dm);
      scene.add(dustPts);
      disposables.push(dg, dm);
    }

    lastInteractRef.current = performance.now();

    // Gestures: pending -> drag (moved) or attract (held still).
    const ndc = new THREE.Vector2();
    let hasPointer = false;
    let mode: "none" | "pending" | "drag" | "attract" = "none";
    let holdTimer = 0;
    let downX = 0,
      downY = 0,
      lastX = 0,
      lastY = 0,
      rotX = 0,
      rotY = 0;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const ray = new THREE.Raycaster();
    const world = new THREE.Vector3();
    const local = new THREE.Vector3();
    const el = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      mode = "pending";
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      lastInteractRef.current = performance.now();
      el.setPointerCapture?.(e.pointerId);
      holdTimer = window.setTimeout(() => {
        if (mode === "pending") mode = "attract";
      }, 220);
    };
    const onMove = (e: PointerEvent) => {
      hasPointer = true;
      const r = el.getBoundingClientRect();
      ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
      );
      if (
        mode === "pending" &&
        Math.hypot(e.clientX - downX, e.clientY - downY) > 6
      ) {
        mode = "drag";
        clearTimeout(holdTimer);
      }
      if (mode === "drag") {
        rotY += (e.clientX - lastX) * 0.006;
        rotX = Math.max(
          -0.5,
          Math.min(0.5, rotX + (e.clientY - lastY) * 0.006),
        );
        lastInteractRef.current = performance.now();
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      mode = "none";
      clearTimeout(holdTimer);
    };
    const onLeave = () => {
      hasPointer = false;
      onUp();
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => {
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(container);

    // Adaptive quality: sample frame time after warm-up, step down a tier if slow.
    let frames = 0,
      sampleSum = 0,
      lastFrame = performance.now();
    const adapt = (now: number) => {
      const dt = now - lastFrame;
      lastFrame = now;
      if (++frames < 40 || tier >= TIERS.length - 1) return;
      sampleSum += dt;
      if (frames < 100) return;
      if (sampleSum / 60 > 22) {
        tier++;
        geometry.setDrawRange(0, Math.min(N, TIERS[tier].count));
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, TIERS[tier].dpr),
        );
        material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
        container.dataset.tier = String(tier);
      }
      frames = 0;
      sampleSum = 0;
    };

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const nowMs = performance.now();
      const now = nowMs / 1000;
      adapt(nowMs);

      if (
        !reduced &&
        autoCycleMs > 0 &&
        keys.length > 1 &&
        mode === "none" &&
        nowMs - lastInteractRef.current > autoCycleMs
      ) {
        const next = keys[(keys.indexOf(keyRef.current) + 1) % keys.length];
        keyRef.current = next;
        setActive(next);
        morphTo(cache[next]);
        lastInteractRef.current = nowMs;
      }

      let gesture: "none" | "repel" | "attract" = "none";
      if (hasPointer && !reduced && mode !== "drag") {
        points.updateMatrixWorld();
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(plane, world)) {
          local.copy(world);
          points.worldToLocal(local);
          gesture = mode === "attract" ? "attract" : "repel";
        }
      }

      const morphing = morphT0 >= 0;
      const elapsed = morphing ? now - morphT0 : 0;
      if (morphing && elapsed > MAX_DELAY + MORPH_DUR) {
        current.set(target);
        morphT0 = -1;
      }

      for (let i = 0; i < N; i++) {
        const o = i * 3;
        if (morphT0 >= 0) {
          const p = Math.min(1, Math.max(0, (elapsed - delays[i]) / MORPH_DUR));
          const e = easeInOut(p);
          const tx = target[o],
            ty = target[o + 1],
            tz = target[o + 2];
          const fx = from[o],
            fy = from[o + 1],
            fz = from[o + 2];
          // Mid-flight bulge outward from the axis: the "scatter" in scatter-and-reform.
          const mx = (fx + tx) * 0.5,
            mz = (fz + tz) * 0.5;
          const ml = Math.hypot(mx, mz) || 1;
          const bulge = Math.sin(Math.PI * e) * 0.32;
          current[o] = fx + (tx - fx) * e + (mx / ml) * bulge;
          current[o + 1] = fy + (ty - fy) * e + bulge * 0.25;
          current[o + 2] = fz + (tz - fz) * e + (mz / ml) * bulge;
        }

        disp[o] *= 0.9;
        disp[o + 1] *= 0.9;
        disp[o + 2] *= 0.9;
        if (gesture !== "none") {
          const dx = current[o] - local.x,
            dy = current[o + 1] - local.y,
            dz = current[o + 2] - local.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          const R = gesture === "attract" ? 1.35 : 0.6;
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1e-4;
            const f = 1 - d / R;
            if (gesture === "repel") {
              disp[o] += (dx / d) * f * 0.35;
              disp[o + 1] += (dy / d) * f * 0.35;
              disp[o + 2] += (dz / d) * f * 0.35;
            } else {
              // Pull toward the pointer with a swirl; with 0.9 decay this settles ~85% of the way in.
              disp[o] += (-dx * 0.085 - dy * 0.04) * f;
              disp[o + 1] += (-dy * 0.085 + dx * 0.04) * f;
              disp[o + 2] += -dz * 0.085 * f;
            }
          }
        }

        const breathe = reduced
          ? 0
          : Math.sin(now * 1.4 + delays[i] * 40) * 0.0035;
        render[o] = current[o] + disp[o];
        render[o + 1] = current[o + 1] + disp[o + 1] + breathe;
        render[o + 2] = current[o + 2] + disp[o + 2];
      }
      geometry.attributes.position.needsUpdate = true;

      if (mode !== "drag" && !reduced) {
        if (flatKeys.includes(keyRef.current)) {
          rotY += (Math.sin(now * 0.6) * 0.5 - rotY) * 0.04;
        } else {
          rotY += 0.0035;
        }
        camera.position.x = Math.sin(now * 0.12) * 0.12; // slow director drift
        camera.lookAt(0, -0.05, 0);
      }
      points.rotation.set(rotX, rotY, 0);
      if (reflection) reflection.rotation.set(-rotX, rotY, 0);

      if (dustPts && dustPos) {
        for (let i = 1; i < dustPos.length; i += 3) {
          dustPos[i] += 0.0007;
          if (dustPos[i] > 2) dustPos[i] = -2;
        }
        dustPts.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(holdTimer);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      morphToRef.current = null;
      if (el.parentElement === container) container.removeChild(el);
    };
    // Scene is built once; shape changes flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) {
    return (
      <div className={className}>
        3D view unavailable — WebGL is not supported in this browser.
      </div>
    );
  }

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
        aria-label="Interactive particle object: drag to spin, press and hold to attract"
        role="img"
      />
      {keys.length > 1 && (
        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}
        >
          {keys.map((k) => (
            <button
              key={k}
              onClick={() => select(k)}
              aria-pressed={active === k}
              aria-label={`Show ${k}`}
            >
              {labels?.[k] ?? k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
