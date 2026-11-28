"use client";

// Scroll-scrubbed exploded glass object ("story mode"), plain React + Three.js.
// Motion model (why it feels physical without a physics engine):
//   1. Scroll progress is smoothed with inertia before use.
//   2. Every part's TARGET pose is a pure function of progress (deterministic,
//      scrubbable both ways); the part chases it with frame-rate independent
//      exponential damping: k = 1 - exp(-rate * dt).
//   3. Drag "pull" is a real damped spring (underdamped, zeta ~0.6) so release
//      overshoots and settles.
// Load with next/dynamic({ ssr: false }).

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export interface StorySection {
  id: string;
  title: string;
  body: string;
  color: string; // inner object + wedge tint
}

interface Props {
  sections: StorySection[]; // one wedge per section (>= 3 recommended)
  intro?: { title: string; body: string };
  outro?: { title: string; body: string };
  /** Crystal radius / height (lathe profile is derived). */
  radius?: number;
  height?: number;
  splinters?: number;
  /** Spring stiffness and damping for the drag pull. zeta = damping / (2*sqrt(stiffness)). */
  stiffness?: number;
  damping?: number;
  debug?: boolean; // writes data-progress / data-pull / data-dpr on the wrapper for verification
  /** Lighting mood: "gallery" (warm champagne, default) or "noir" (cool platinum), or a custom theme. */
  theme?: ThemeName | StoryTheme;
  /** Applied to intro/section/outro titles, e.g. the site's display serif class. */
  titleClassName?: string;
  className?: string;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

// Lighting moods. Low-saturation, single-temperature palettes read as premium;
// mixed saturated hues (violet + neon) read as cheap.
export interface StoryTheme {
  background: string; // void + fog
  floor: string;
  tint: string; // backdrop glow
  halo: string; // hot core behind the glass
  bars: string; // studio light strips
  ambient: string;
  key: string;
}
export const STORY_THEMES = {
  // Warm graphite studio, champagne light: jewellery / gallery shot.
  gallery: {
    background: "#0c0b0a",
    floor: "#4a3f33",
    tint: "#c9b48f",
    halo: "#f4ebdc",
    bars: "#f6efe3",
    ambient: "#8a7a63",
    key: "#fff4e4",
  },
  // Cool graphite, platinum light: editorial / watch shot.
  noir: {
    background: "#0a0b0d",
    floor: "#383d46",
    tint: "#9aa5b5",
    halo: "#e9eef5",
    bars: "#eef2f8",
    ambient: "#6b7380",
    key: "#f3f6fb",
  },
} satisfies Record<string, StoryTheme>;
export type ThemeName = keyof typeof STORY_THEMES;
/** Muted metal colours that pair with both themes. */
export const METALS = {
  champagne: "#d9c3a0",
  rose: "#c9998a",
  platinum: "#c8ccd2",
  bronze: "#a8865b",
};

// Seeded RNG so splinter layout is identical every load (deterministic scrubbing).
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function crystalProfile(r: number, h: number) {
  const half = h / 2;
  return [
    new THREE.Vector2(0, -half - 0.85 * r),
    new THREE.Vector2(r, -half),
    new THREE.Vector2(0.86 * r, half),
    new THREE.Vector2(0, half + 1.35 * r),
  ];
}

// One wedge of the lathe, closed with two side caps so it reads as solid glass.
function wedgeGeometry(
  profile: THREE.Vector2[],
  phiStart: number,
  phiLength: number,
  segs: number,
) {
  const side = new THREE.LatheGeometry(
    profile,
    segs,
    phiStart,
    phiLength,
  ).toNonIndexed();
  const shape = new THREE.Shape(
    profile.map((p) => new THREE.Vector2(p.x, p.y)),
  );
  // Lathe places radius along (sin phi, cos phi); a shape in XY maps x to that axis after rotateY(phi - PI/2).
  const cap = (phi: number) =>
    new THREE.ShapeGeometry(shape).toNonIndexed().rotateY(phi - Math.PI / 2);
  const merged = mergeGeometries([
    side,
    cap(phiStart),
    cap(phiStart + phiLength),
  ])!;
  merged.computeVertexNormals();
  side.dispose();
  return merged;
}

// Backdrop: soft radial gradient + a hot halo placed (in uv) behind the gem.
// Transmission can only bend what is behind the glass; this is that light.
const BACK_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const BACK_FRAG = /* glsl */ `
  uniform vec2 uHalo; uniform vec3 uTint; uniform vec3 uFloor; uniform vec3 uHaloCore; uniform float uHorizon;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - vec2(0.5, 0.55);
    float r = length(p * vec2(1.0, 1.35));
    vec3 col = mix(uTint * 0.16, uFloor, smoothstep(0.0, 0.5, r));
    vec2 h = (vUv - uHalo) * vec2(1.7, 1.0);
    float d = dot(h, h);
    col += uTint * 0.5 * exp(-d * 40.0) + uHaloCore * 0.45 * exp(-d * 300.0);
    col = mix(uFloor, col, smoothstep(uHorizon - 0.06, uHorizon + 0.32, vUv.y)); // wide melt at the floor line, no hard horizon
    gl_FragColor = vec4(col, 1.0);
  }
`;

const INNER_VERT = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying vec3 vP;
  void main() {
    vN = normalize(normalMatrix * normal);
    vP = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;
// Precious-metal heart: diffuse + fresnel rim + a soft studio highlight and a slow
// light sweep. Tone-mapped, so highlights roll off instead of clipping to neon.
const INNER_FRAG = /* glsl */ `
  uniform vec3 uColor; uniform float uTime; uniform float uGlow;
  varying vec3 vN; varying vec3 vV; varying vec3 vP;
  void main() {
    vec3 n = normalize(vN); vec3 v = normalize(vV);
    vec3 l = normalize(vec3(0.6, 0.8, 0.5));
    float diff = max(dot(n, l), 0.0);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    float spec = pow(max(dot(reflect(-l, n), v), 0.0), 28.0);
    float sweep = smoothstep(0.86, 1.0, 0.5 + 0.5 * sin(vP.y * 3.0 - uTime * 0.8));
    vec3 col = uColor * (0.16 + 0.6 * diff) + uColor * fres * 0.9 + vec3(1.0, 0.97, 0.92) * (spec * 0.9 + sweep * 0.22);
    gl_FragColor = vec4(col * (0.5 + 0.8 * uGlow), 1.0);
  }
`;

function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function lowTier() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (
    (nav.deviceMemory ?? 8) <= 4 ||
    (navigator.hardwareConcurrency ?? 8) <= 4 ||
    window.innerWidth < 640
  );
}

export default function ExplodedView({
  sections,
  intro = { title: "One object.", body: "Scroll to break it open." },
  outro = { title: "Whole again.", body: "" },
  radius = 1.05,
  height = 3.3,
  splinters = 10,
  stiffness = 70,
  damping = 10,
  debug = false,
  theme = "gallery",
  titleClassName,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [failed, setFailed] = useState(false);
  const N = sections.length;
  const T: StoryTheme = typeof theme === "string" ? STORY_THEMES[theme] : theme;

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;

    // Build only when the story is about to scroll into view. React StrictMode's
    // dev double-mount unmounts before this fires, so the scene is built once.
    let teardown: (() => void) | void;
    const nearby = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || teardown) return;
        nearby.disconnect();
        teardown = build(wrap, stage);
      },
      { rootMargin: "100% 0px" },
    );
    nearby.observe(wrap);
    return () => {
      nearby.disconnect();
      teardown?.();
    };
    // Scene is built once; props are read at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function build(
    wrap: HTMLDivElement,
    stage: HTMLDivElement,
  ): (() => void) | void {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const low = lowTier();
    let alive = true;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }
    let pixelRatio = Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    const el = renderer.domElement;
    el.style.touchAction = "pan-y";
    // Hidden until shaders are compiled, so the first visible frame is the final one.
    el.style.opacity = "0";
    el.style.transition = "opacity 0.7s ease";
    stage.appendChild(el);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(T.background);
    scene.fog = new THREE.Fog(T.background, 22, 60);
    const pmrem = new THREE.PMREMGenerator(renderer);
    let envTex: THREE.Texture | null = null;

    const camera = new THREE.PerspectiveCamera(
      35,
      stage.clientWidth / stage.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 1.2, 14);

    const disposables: { dispose(): void }[] = [];

    // --- Glass -----------------------------------------------------------------
    const glass = low
      ? new THREE.MeshPhysicalMaterial({
          color: "#f2eee8",
          transparent: true,
          opacity: 0.38,
          roughness: 0.04,
          metalness: 0.1,
          envMapIntensity: 2.6,
          clearcoat: 1,
          side: THREE.DoubleSide,
        })
      : new THREE.MeshPhysicalMaterial({
          color: "#ffffff",
          transmission: 1,
          thickness: 0.5,
          roughness: 0.02,
          ior: 1.65,
          iridescence: 0.12,
          iridescenceIOR: 1.3,
          envMapIntensity: 2.0,
          clearcoat: 1,
          specularIntensity: 1,
          side: THREE.DoubleSide,
          flatShading: true,
        });
    disposables.push(glass);

    const profile = crystalProfile(radius, height);
    const segsPerWedge = Math.max(2, Math.round(8 / N));
    const wedgeLen = (Math.PI * 2) / N;
    const whole = new THREE.Mesh(
      new THREE.LatheGeometry(profile, segsPerWedge * N).toNonIndexed(),
      glass,
    );
    whole.geometry.computeVertexNormals();
    disposables.push(whole.geometry);

    const root = new THREE.Group(); // moves/rotates the whole sculpture
    scene.add(root);
    root.add(whole);

    // --- Parts: wedges (one per section) + splinters ---------------------------
    interface Part {
      group: THREE.Group;
      mesh: THREE.Mesh;
      home: THREE.Vector3;
      exploded: THREE.Vector3;
      tilt: THREE.Euler;
      spin: number;
      section: number | null;
      glow?: { value: number };
      halo?: THREE.Sprite;
    }
    const parts: Part[] = [];
    const haloTex = haloTexture();
    disposables.push(haloTex);
    const innerLevels = [-0.7, 0.35, 0.95, -0.15, 0.6, -0.45, 0.15];
    const innerGeos = [
      () => new THREE.TorusGeometry(0.22, 0.07, 16, 48),
      () => new THREE.IcosahedronGeometry(0.24, 0),
      () => new THREE.OctahedronGeometry(0.27, 0),
      () => new THREE.TorusKnotGeometry(0.18, 0.06, 96, 12),
      () => new THREE.BoxGeometry(0.32, 0.32, 0.32),
    ];

    sections.forEach((s, i) => {
      const phiStart = i * wedgeLen;
      const mid = phiStart + wedgeLen / 2;
      const dir = new THREE.Vector3(Math.sin(mid), 0, Math.cos(mid));
      const geo = wedgeGeometry(profile, phiStart, wedgeLen, segsPerWedge);
      const mat = glass.clone();
      if (!low) {
        mat.attenuationColor = new THREE.Color(s.color).lerp(
          new THREE.Color("#ffffff"),
          0.82,
        );
        mat.attenuationDistance = 4.5;
      }
      const mesh = new THREE.Mesh(geo, mat);
      const group = new THREE.Group();
      group.add(mesh);

      const glow = { value: 0.25 };
      const innerMat = new THREE.ShaderMaterial({
        vertexShader: INNER_VERT,
        fragmentShader: INNER_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(s.color) },
          uTime: { value: 0 },
          uGlow: glow,
        },
      });
      const innerGeo = innerGeos[i % innerGeos.length]();
      const inner = new THREE.Mesh(innerGeo, innerMat);
      inner.position
        .copy(dir.clone().multiplyScalar(radius * 0.42))
        .setY(innerLevels[i % innerLevels.length]);
      group.add(inner);
      // Cheap bloom: an additive sprite sized by glow (no post-processing pass).
      const haloMat = new THREE.SpriteMaterial({
        map: haloTex,
        color: new THREE.Color(s.color),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.16,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.copy(inner.position);
      group.add(halo);

      root.add(group);
      disposables.push(geo, mat, innerGeo, innerMat, haloMat);
      parts.push({
        group,
        mesh,
        home: new THREE.Vector3(),
        exploded: new THREE.Vector3(
          1.65 * dir.x,
          i % 2 ? 0.22 : -0.18,
          1.65 * dir.z,
        ),
        tilt: new THREE.Euler(),
        spin: (i % 2 ? 1 : -1) * 0.35,
        section: i,
        glow,
        halo,
      });
    });

    const rand = rng(4242);
    for (let k = 0; k < splinters; k++) {
      const a = rand() * Math.PI * 2;
      const r = 0.07 + 0.09 * rand();
      const h = 0.35 + 0.7 * rand();
      const geo = new THREE.LatheGeometry(
        crystalProfile(r, h),
        6,
      ).toNonIndexed();
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, glass);
      const group = new THREE.Group();
      group.add(mesh);
      const home = new THREE.Vector3(
        0.4 * Math.cos(a),
        -1.2 + 2.4 * rand(),
        0.4 * Math.sin(a),
      );
      const out = new THREE.Vector3(
        Math.cos(a),
        (rand() - 0.5) * 0.8,
        Math.sin(a),
      ).normalize();
      group.position.copy(home);
      group.scale.setScalar(0);
      root.add(group);
      disposables.push(geo);
      parts.push({
        group,
        mesh,
        home,
        exploded: home.clone().addScaledVector(out, 2.4 + 1.6 * rand()),
        tilt: new THREE.Euler(
          (rand() - 0.5) * 0.8,
          rand() * Math.PI,
          (rand() - 0.5) * 0.8,
        ),
        spin: (rand() - 0.5) * 4,
        section: null,
      });
    }

    // --- Staging: backdrop with tracking halo, light bars, floor, steerable key ---
    const BACK_Z = -12,
      BACK_W = 64,
      BACK_H = 40,
      BACK_Y = 2,
      FLOOR_Y = -3.6;
    const backMat = new THREE.ShaderMaterial({
      vertexShader: BACK_VERT,
      fragmentShader: BACK_FRAG,
      uniforms: {
        uHalo: { value: new THREE.Vector2(0.5, 0.5) },
        uTint: { value: new THREE.Color(T.tint) },
        uFloor: { value: new THREE.Color(T.floor) }, // the glass's lower half refracts this band
        uHaloCore: { value: new THREE.Color(T.halo) },
        uHorizon: { value: (FLOOR_Y - BACK_Y) / BACK_H + 0.5 }, // uv.y where the floor meets the backdrop
      },
      depthWrite: false,
      fog: false,
    });
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(BACK_W, BACK_H),
      backMat,
    );
    backdrop.position.set(0, BACK_Y, BACK_Z);
    scene.add(backdrop);
    disposables.push(backMat, backdrop.geometry);
    const gemWorld = new THREE.Vector3();

    const barMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(T.bars).multiplyScalar(0.45),
      toneMapped: false,
    });
    const barGeo = new THREE.BoxGeometry(0.03, 11, 0.03);
    [-2.8, 3.1].forEach((x, i) => {
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(x, 1, -7 - 0.6 * i);
      scene.add(bar);
    });
    disposables.push(barMat, barGeo);

    // Matte, mid-tone floor: the lower half of the glass refracts it, so it must stay warm, not black.
    const floorMat = new THREE.MeshStandardMaterial({
      color: T.floor,
      roughness: 0.85,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    scene.add(floor);
    disposables.push(floorMat, floor.geometry);

    const key = new THREE.PointLight(T.key, 26, 16);
    key.position.set(1.5, 4, 2);
    scene.add(key);
    scene.add(new THREE.AmbientLight(T.ambient, 0.35));

    // --- Input -------------------------------------------------------------------
    const pointer = new THREE.Vector2();
    const ndc = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const drag = { active: false, startX: 0, startY: 0 };
    const spring = { pull: 0, vel: 0, target: 0 };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
      );
      if (drag.active) {
        spring.target = Math.min(
          1.15,
          Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) / 260,
        );
      }
    };
    const onDown = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
      );
      ray.setFromCamera(ndc, camera);
      if (ray.intersectObject(root, true).length) {
        drag.active = true;
        drag.startX = e.clientX;
        drag.startY = e.clientY;
        el.setPointerCapture?.(e.pointerId);
        el.style.cursor = "grabbing";
      }
    };
    const onUp = () => {
      drag.active = false;
      spring.target = 0;
      el.style.cursor = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    // Scroll metrics are cached, so the render loop never forces a layout read.
    let wrapTop = 0,
      span = 1;
    const measure = () => {
      const r = wrap.getBoundingClientRect();
      wrapTop = r.top + window.scrollY;
      span = Math.max(1, r.height - window.innerHeight);
    };
    measure();
    const ro = new ResizeObserver(() => {
      renderer.setSize(stage.clientWidth, stage.clientHeight);
      camera.aspect = stage.clientWidth / stage.clientHeight;
      camera.updateProjectionMatrix();
      measure();
    });
    ro.observe(stage);
    ro.observe(wrap);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    // --- Timeline: [intro | section 0 .. N-1 | outro], equal lengths -------------
    const K = N + 2;
    const L = 1 / K;
    const introEnd = L;
    const outroStart = (N + 1) * L;
    const explodeAmount = (t: number) =>
      smooth(introEnd * 0.5, introEnd, t) *
      (1 - smooth(outroStart + 0.2 * L, outroStart + 0.7 * L, t));
    const focusAmount = (i: number, t: number) => {
      const start = (i + 1) * L;
      return (
        smooth(start, start + 0.3 * L, t) *
        (1 - smooth(start + 0.85 * L, start + L, t))
      );
    };

    const rawProgress = () =>
      Math.min(1, Math.max(0, (window.scrollY - wrapTop) / span));
    let progress = rawProgress();
    const focusWorld = new THREE.Vector3();
    const focusLocal = new THREE.Vector3();
    const targetPos = new THREE.Vector3();
    const targetQuat = new THREE.Quaternion();
    const euler = new THREE.Euler();
    let rotY = 0;
    const clock = new THREE.Clock();

    // Adaptive resolution: full quality by default; steps down only if frames run slow.
    let frames = 0,
      slow = 0;
    const adapt = (rawDt: number) => {
      if (++frames < 45 || pixelRatio <= 1) return;
      if (rawDt > 1 / 45) slow++;
      if (frames % 90 === 0) {
        if (slow > 25) {
          pixelRatio = Math.max(1, pixelRatio - 0.25);
          renderer.setPixelRatio(pixelRatio);
          renderer.setSize(stage.clientWidth, stage.clientHeight);
        }
        slow = 0;
      }
    };

    // Caption writes are skipped when the value hasn't changed, so idle frames touch no DOM.
    const shown = new WeakMap<HTMLElement, number>();
    const fade = (node: HTMLElement | null, v: number, lift: number) => {
      if (!node) return;
      const q = Math.round(v * 500) / 500;
      if (shown.get(node) === q) return;
      shown.set(node, q);
      node.style.opacity = String(q);
      if (lift) node.style.transform = `translateY(${(1 - q) * lift}px)`;
      node.style.pointerEvents = q > 0.5 ? "auto" : "none";
    };

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 1 / 30); // clamp: tab-switch spikes would explode the spring
      const time = clock.elapsedTime;
      adapt(rawDt);

      // Layer 1: inertial progress (rate 14: still glides, but tracks the scroll closely).
      progress = reduced
        ? rawProgress()
        : progress + (rawProgress() - progress) * damp(14, dt);

      // Layer 3: real damped spring for the drag pull.
      if (reduced) {
        spring.pull = spring.target;
      } else {
        spring.vel +=
          ((spring.target - spring.pull) * stiffness - damping * spring.vel) *
          dt;
        spring.pull = Math.min(
          1.15,
          Math.max(-0.1, spring.pull + spring.vel * dt),
        );
      }

      const wide = stage.clientWidth / Math.max(1, stage.clientHeight) > 1.1;
      const kRoot = reduced ? 1 : damp(3, dt);
      root.position.x += ((wide ? 2.4 : 0) - root.position.x) * kRoot;
      root.position.y += ((wide ? -0.3 : 0.5) - root.position.y) * kRoot;
      const targetRot =
        (reduced ? 0 : time * 0.1) +
        progress * Math.PI * 1.5 +
        (reduced ? 0 : pointer.x * 0.3);
      rotY += (targetRot - rotY) * kRoot;
      root.rotation.y = rotY;
      root.updateMatrixWorld();

      // The focused wedge flies to a fixed world point in front of the camera.
      focusWorld.set(wide ? 1.0 : 0, wide ? 0.2 : 0.9, 2.2);
      focusLocal.copy(focusWorld);
      root.worldToLocal(focusLocal);

      // Layer 2: pure pose from progress, chased with exponential damping.
      const s = Math.max(
        explodeAmount(progress),
        Math.min(1, Math.max(0, spring.pull)),
      );
      const kPose = reduced ? 1 : damp(9, dt);
      let maxOffset = 0;
      for (const p of parts) {
        targetPos.copy(p.home).lerp(p.exploded, s);
        euler.set(
          p.tilt.x + s * p.spin * 0.4,
          p.tilt.y + s * p.spin,
          p.tilt.z + s * p.spin * 0.3,
        );
        let scale = p.section === null ? s : 1;
        let glow = 0.25;
        if (p.section !== null) {
          const f = focusAmount(p.section, progress);
          targetPos.lerp(focusLocal, f);
          euler.set(euler.x * (1 - f), euler.y * (1 - f), euler.z * (1 - f));
          scale = 1 + 0.3 * f;
          glow = Math.max(
            0.25 + 0.75 * f,
            smooth(outroStart, outroStart + 0.6 * L, progress),
          );
        }
        targetQuat.setFromEuler(euler);
        p.group.position.lerp(targetPos, kPose);
        p.group.quaternion.slerp(targetQuat, kPose);
        p.group.scale.setScalar(
          p.group.scale.x + (scale - p.group.scale.x) * kPose,
        );
        if (p.section !== null)
          maxOffset = Math.max(maxOffset, p.group.position.length());
        if (p.glow) p.glow.value = glow;
        if (p.halo) p.halo.scale.setScalar(0.4 + glow * 0.9);
      }
      // Show the seamless whole gem only once every wedge has physically arrived home.
      const isWhole = maxOffset < 0.003;
      whole.visible = isWhole;
      for (const p of parts) if (p.section !== null) p.mesh.visible = !isWhole;

      for (const p of parts) {
        const inner = p.group.children[1] as THREE.Mesh | undefined;
        if (inner && p.section !== null) {
          (inner.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
          if (!reduced) inner.rotation.set(time * 0.6, time * 0.4, 0);
        }
      }

      // Steerable key light; the backdrop halo sits on the camera->gem line so the glass always has light to bend.
      const kLight = reduced ? 1 : damp(6, dt);
      key.position.x += (5.5 * pointer.x - key.position.x) * kLight;
      key.position.y += (3.2 + 2.2 * pointer.y - key.position.y) * kLight;
      root.getWorldPosition(gemWorld);
      gemWorld.y += 0.4;
      const tLine =
        (BACK_Z - camera.position.z) /
        Math.min(-0.001, gemWorld.z - camera.position.z);
      const hx =
        camera.position.x +
        (gemWorld.x - camera.position.x) * tLine +
        key.position.x * 0.25;
      const hy = camera.position.y + (gemWorld.y - camera.position.y) * tLine;
      backMat.uniforms.uHalo.value.set(
        hx / BACK_W + 0.5,
        (hy - BACK_Y) / BACK_H + 0.5,
      );

      // HTML captions ride the same progress value as the 3D (single source of truth).
      fade(introRef.current, 1 - smooth(0, introEnd * 0.6, progress), 0);
      fade(
        outroRef.current,
        smooth(outroStart + 0.3 * L, 1 - 0.05 * L, progress),
        0,
      );
      captionRefs.current.forEach((c, i) =>
        fade(c, focusAmount(i, progress), 18),
      );
      if (debug) {
        wrap.dataset.progress = progress.toFixed(3);
        wrap.dataset.pull = spring.pull.toFixed(3);
        wrap.dataset.dpr = pixelRatio.toFixed(2);
      }

      renderer.render(scene, camera);
    };

    // Heavy GPU prep runs in separate frames so no single main-thread task blocks
    // scrolling: the environment map first, then every shader program (with all
    // parts visible) via compileAsync, which uses parallel compilation if available.
    const nextFrame = () =>
      new Promise<void>((r) => requestAnimationFrame(() => r()));
    (async () => {
      await nextFrame();
      if (!alive) return;
      envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      await nextFrame();
      if (!alive) return;
      for (const p of parts) p.mesh.visible = true;
      whole.visible = true;
      try {
        await renderer.compileAsync(scene, camera);
      } catch {
        // Falls back to compiling on first draw.
      }
      if (!alive) return;
      clock.getDelta(); // keep the compile wait out of the first frame's dt
      raf = requestAnimationFrame(loop);
      el.style.opacity = "1";
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      disposables.forEach((d) => d.dispose());
      envTex?.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (el.parentElement === stage) stage.removeChild(el);
    };
  }

  // Matches the 3D backdrop, so the stage looks finished before the canvas fades in.
  const poster = `radial-gradient(55% 50% at 62% 45%, ${T.tint}2e, ${T.background} 72%)`;

  const caption: React.CSSProperties = {
    position: "absolute",
    left: "clamp(20px, 5vw, 64px)",
    bottom: "clamp(32px, 9vh, 96px)",
    maxWidth: 420,
    opacity: 0,
    transition: "none",
  };

  if (failed) {
    return (
      <div className={className}>
        {sections.map((s) => (
          <section key={s.id} style={{ padding: "24px 0" }}>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ position: "relative", height: `${(N + 2) * 100}vh` }}
    >
      <div
        ref={stageRef}
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          background: poster,
        }}
      >
        <div ref={introRef} style={{ ...caption, opacity: 1 }}>
          <h2
            className={titleClassName}
            style={{
              fontSize: "clamp(2rem, 5vw, 3.6rem)",
              lineHeight: 1,
              margin: 0,
            }}
          >
            {intro.title}
          </h2>
          <p style={{ opacity: 0.7, marginTop: 12 }}>{intro.body}</p>
        </div>
        {sections.map((s, i) => (
          <div
            key={s.id}
            ref={(el) => {
              captionRefs.current[i] = el;
            }}
            style={caption}
          >
            <p
              style={{
                fontFamily: "monospace",
                fontSize: 12,
                letterSpacing: "0.14em",
                opacity: 0.6,
                margin: 0,
              }}
            >
              {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
            </p>
            <span
              style={{
                display: "block",
                width: 28,
                height: 1,
                background: s.color,
                margin: "14px 0 12px",
              }}
            />
            <h3
              className={titleClassName}
              style={{
                fontSize: "clamp(1.8rem, 4vw, 3rem)",
                margin: 0,
                lineHeight: 1.05,
              }}
            >
              {s.title}
            </h3>
            <p style={{ opacity: 0.72, marginTop: 10 }}>{s.body}</p>
          </div>
        ))}
        <div ref={outroRef} style={caption}>
          <h2
            className={titleClassName}
            style={{
              fontSize: "clamp(2rem, 5vw, 3.6rem)",
              lineHeight: 1,
              margin: 0,
            }}
          >
            {outro.title}
          </h2>
          {outro.body && (
            <p style={{ opacity: 0.7, marginTop: 12 }}>{outro.body}</p>
          )}
        </div>
      </div>
    </div>
  );
}
