"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import * as THREE from "three";
import {
  buildAllPieces,
  PIECE_ORDER,
  PIECE_LABEL,
  type PieceKind,
} from "@/components/widgets/chess/pieces";
import { ChessSound } from "@/components/widgets/chess/sound";

function particleCount() {
  if (typeof window === "undefined") return 16000;
  const w = window.innerWidth;
  if (w < 640) return 10000;
  if (w < 1024) return 18000;
  return 26000;
}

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
    gl_PointSize = clamp(uSize * uPixelRatio / -mv.z, 1.0, 7.0);
  }
`;

const FRAG = /* glsl */ `
  uniform float uNear;
  uniform float uFar;
  varying float vH;
  varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    // Fade the far (back) side so the cloud reads as a solid 3D object.
    float fade = smoothstep(uFar, uNear, vDepth);
    float bright = 0.16 + 0.84 * fade;
    float t = clamp((vH + 0.9) / 1.8, 0.0, 1.0);
    vec3 cyan = vec3(0.0, 0.83, 1.0);
    vec3 mag = vec3(1.0, 0.0, 0.43);
    vec3 lime = vec3(0.0, 1.0, 0.25);
    vec3 col = mix(cyan, mag, smoothstep(0.0, 0.6, t));
    col = mix(col, lime, smoothstep(0.6, 1.0, t));
    gl_FragColor = vec4(col * bright, a * bright);
  }
`;

export default function ParticleChess() {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const soundRef = useRef<ChessSound | null>(null);
  if (!soundRef.current && typeof window !== "undefined")
    soundRef.current = new ChessSound();

  // Shared between the imperative scene and the React controls.
  const cacheRef = useRef<Record<PieceKind, Float32Array> | null>(null);
  const targetRef = useRef<Float32Array | null>(null);
  const lastInteractRef = useRef(0);
  const reducedRef = useRef(!!reduce);
  reducedRef.current = !!reduce;

  const [kind, setKind] = useState<PieceKind>("N");
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);

  const kindRef = useRef<PieceKind>("N");

  const selectPiece = (next: PieceKind, user: boolean) => {
    if (!cacheRef.current) return;
    kindRef.current = next;
    setKind(next);
    targetRef.current = cacheRef.current[next];
    lastInteractRef.current = performance.now();
    soundRef.current?.resume();
    soundRef.current?.whoosh();
    if (user) soundRef.current?.chime();
  };

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    soundRef.current?.setMuted(m);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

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

    const N = particleCount();
    const cache = buildAllPieces(N);
    cacheRef.current = cache;
    targetRef.current = cache[kindRef.current];

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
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
    camera.position.set(0, 0.25, 3.3);
    camera.lookAt(0, 0, 0);

    // Start scattered, then form into the first piece.
    const current = new Float32Array(N * 3);
    const disp = new Float32Array(N * 3);
    const render = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 1.6 + Math.random() * 1.2;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(Math.random() * 2 - 1);
      current[i * 3] = r * Math.sin(b) * Math.cos(a);
      current[i * 3 + 1] = r * Math.cos(b);
      current[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
    }
    render.set(current);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(render, 3));
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uSize: { value: 9.0 },
        uPixelRatio: { value: dpr },
        uNear: { value: 2.3 },
        uFar: { value: 4.1 },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    if (reducedRef.current) current.set(cache[kindRef.current]); // no form animation
    soundRef.current?.chime();
    lastInteractRef.current = performance.now();

    // Interaction state.
    const pointerNDC = new THREE.Vector2();
    let hasPointer = false;
    let dragging = false;
    let lastX = 0,
      lastY = 0;
    let rotX = 0,
      rotY = 0;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const raycaster = new THREE.Raycaster();
    const worldPt = new THREE.Vector3();
    const localPt = new THREE.Vector3();

    const el = renderer.domElement;
    const setNDC = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointerNDC.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1),
      );
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      lastInteractRef.current = performance.now();
      soundRef.current?.resume();
      el.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      hasPointer = true;
      setNDC(e);
      if (dragging) {
        rotY += (e.clientX - lastX) * 0.006;
        rotX = Math.max(
          -0.6,
          Math.min(0.6, rotX + (e.clientY - lastY) * 0.006),
        );
        lastX = e.clientX;
        lastY = e.clientY;
        lastInteractRef.current = performance.now();
      }
    };
    const onUp = () => {
      dragging = false;
    };
    const onLeave = () => {
      hasPointer = false;
      dragging = false;
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth,
        h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);

    let raf = 0;
    const RADIUS = 0.6;
    const loop = () => {
      const reduced = reducedRef.current;
      const target = targetRef.current!;
      const morphK = reduced ? 1 : 0.06;

      // Idle auto-cycle through pieces.
      if (!reduced && performance.now() - lastInteractRef.current > 7000) {
        const idx = PIECE_ORDER.indexOf(kindRef.current);
        selectPiece(PIECE_ORDER[(idx + 1) % PIECE_ORDER.length], false);
      }

      // Local-space pointer for repulsion.
      let repel = false;
      if (hasPointer && !reduced && !dragging) {
        points.updateMatrixWorld();
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(plane, worldPt)) {
          localPt.copy(worldPt);
          points.worldToLocal(localPt);
          repel = true;
        }
      }

      for (let i = 0; i < N; i++) {
        const o = i * 3;
        current[o] += (target[o] - current[o]) * morphK;
        current[o + 1] += (target[o + 1] - current[o + 1]) * morphK;
        current[o + 2] += (target[o + 2] - current[o + 2]) * morphK;

        disp[o] *= 0.9;
        disp[o + 1] *= 0.9;
        disp[o + 2] *= 0.9;

        if (repel) {
          const dx = current[o] - localPt.x;
          const dy = current[o + 1] - localPt.y;
          const dz = current[o + 2] - localPt.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < RADIUS * RADIUS) {
            const d = Math.sqrt(d2) || 0.0001;
            const f = (1 - d / RADIUS) * 0.35;
            disp[o] += (dx / d) * f;
            disp[o + 1] += (dy / d) * f;
            disp[o + 2] += (dz / d) * f;
          }
        }

        render[o] = current[o] + disp[o];
        render[o + 1] = current[o + 1] + disp[o + 1];
        render[o + 2] = current[o + 2] + disp[o + 2];
      }
      geometry.attributes.position.needsUpdate = true;

      // The knight is a flat silhouette — sway it to stay readable; spin the
      // radially-symmetric pieces freely.
      if (!dragging && !reduced) {
        if (kindRef.current === "N") {
          const sway = Math.sin(performance.now() * 0.0006) * 0.5;
          rotY += (sway - rotY) * 0.04;
        } else {
          rotY += 0.0035;
        }
      }
      points.rotation.set(rotX, rotY, 0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (el.parentElement === container) container.removeChild(el);
    };
    // Scene is built once; piece changes flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-black/40 p-8 text-center">
        <div className="font-mono text-5xl text-neon-cyan">
          {PIECE_ORDER.map((k) => PIECE_LABEL[k]).join(" ")}
        </div>
        <p className="max-w-md text-dark-secondary">
          A holographic particle chess set lives here — your browser didn&apos;t
          provide WebGL, so here are the pieces in spirit.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={containerRef}
        className="relative h-[60vh] max-h-[620px] min-h-[380px] w-full cursor-grab overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(60%_60%_at_50%_40%,rgba(0,212,255,0.06),transparent_70%)] active:cursor-grabbing"
      />
      <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
        <span className="mr-1 text-dark-secondary">piece</span>
        {PIECE_ORDER.map((k) => (
          <button
            key={k}
            onClick={() => selectPiece(k, true)}
            aria-pressed={kind === k}
            aria-label={`Show ${k}`}
            className={`h-9 w-9 rounded-md border text-lg transition-colors ${
              kind === k
                ? "border-neon-cyan text-neon-cyan"
                : "border-white/10 text-dark-fg hover:border-white/30"
            }`}
          >
            {PIECE_LABEL[k]}
          </button>
        ))}
        <button
          onClick={toggleMute}
          aria-pressed={muted}
          className="ml-auto rounded-md border border-white/10 px-3 py-2 text-dark-fg transition-colors hover:border-neon-cyan hover:text-neon-cyan"
        >
          {muted ? "\u266a off" : "\u266a on"}
        </button>
        <button
          onClick={() => selectPiece(kindRef.current, true)}
          aria-label="Reform particles"
          className="inline-flex items-center justify-center rounded-md border border-white/10 px-3 py-2 text-dark-fg transition-colors hover:border-neon-cyan hover:text-neon-cyan"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
      <p className="font-mono text-[11px] text-dark-secondary/70">
        drag to spin · move your cursor to disturb the cloud · pick a piece to
        morph
      </p>
    </div>
  );
}
