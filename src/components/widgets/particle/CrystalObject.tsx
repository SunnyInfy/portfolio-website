"use client";

// Glass crystal renderer (React + Three.js), the "Shattering Crystal" mode.
// Flat-shaded transmissive gem with glowing objects inside. Pointer steers the
// key light; pressing on the gem pulls it apart into shards (vertex-shader explode).
// Load with next/dynamic({ ssr: false }).

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface Props {
  /** Lathe profile [radius, y] bottom->top. Low radial segments = facets. */
  profile?: [number, number][];
  facets?: number;
  tint?: string; // glass tint
  innerColors?: string[]; // emissive objects inside
  className?: string;
}

const DEFAULT_PROFILE: [number, number][] = [
  [0, -1.15],
  [0.36, -0.75],
  [0.52, -0.45],
  [0.52, 0.45],
  [0.48, 0.62],
  [0, 1.25],
];

export default function CrystalObject({
  profile = DEFAULT_PROFILE,
  facets = 6,
  tint = "#efe6d6",
  innerColors = ["#d9c3a0", "#c9998a", "#c8ccd2", "#a8865b"], // muted metals; neon multi-hue reads cheap
  className,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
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
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "none";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.2, 5.2);
    camera.lookAt(0, 0, 0);

    // Gem: faceted lathe -> non-indexed so every triangle can fly off as a shard.
    const lathe = new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      facets,
    ).toNonIndexed();
    const pos = lathe.attributes.position;
    const shardDir = new Float32Array(pos.count * 3);
    const shardSpin = new Float32Array(pos.count);
    const a = new THREE.Vector3(),
      b = new THREE.Vector3(),
      c = new THREE.Vector3();
    for (let t = 0; t < pos.count; t += 3) {
      a.fromBufferAttribute(pos, t);
      b.fromBufferAttribute(pos, t + 1);
      c.fromBufferAttribute(pos, t + 2);
      const centroid = a.add(b).add(c).divideScalar(3);
      const dir = centroid
        .clone()
        .setY(centroid.y * 0.4)
        .normalize()
        .multiplyScalar(0.6 + Math.random() * 0.6);
      const spin = (Math.random() - 0.5) * 2;
      for (let k = 0; k < 3; k++) {
        shardDir.set([dir.x, dir.y, dir.z], (t + k) * 3);
        shardSpin[t + k] = spin;
      }
    }
    lathe.setAttribute("aShardDir", new THREE.BufferAttribute(shardDir, 3));
    lathe.setAttribute("aShardSpin", new THREE.BufferAttribute(shardSpin, 1));
    lathe.computeVertexNormals();

    const glass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      metalness: 0,
      roughness: 0.02,
      transmission: 1,
      thickness: 0.55,
      ior: 1.55,
      attenuationColor: new THREE.Color(tint),
      attenuationDistance: 2.5,
      envMapIntensity: 1.8,
      specularIntensity: 1,
      iridescence: 0.3,
      clearcoat: 1,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    const explode = { value: 0 };
    glass.onBeforeCompile = (shader) => {
      shader.uniforms.uExplode = explode;
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          "#include <common>\nattribute vec3 aShardDir;\nattribute float aShardSpin;\nuniform float uExplode;",
        )
        .replace(
          "#include <begin_vertex>",
          [
            "#include <begin_vertex>",
            "float ang = aShardSpin * uExplode * 1.2;",
            "transformed.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * transformed.xz;",
            "transformed += aShardDir * uExplode;",
          ].join("\n"),
        );
    };
    const gem = new THREE.Mesh(lathe, glass);
    scene.add(gem);

    // Glowing "worlds" inside — opaque so transmission refracts them.
    const inner = new THREE.Group();
    const innerGeos = [
      new THREE.TorusGeometry(0.16, 0.06, 16, 32),
      new THREE.IcosahedronGeometry(0.14, 0),
      new THREE.OctahedronGeometry(0.15, 0),
      new THREE.TorusKnotGeometry(0.11, 0.035, 64, 8),
    ];
    const innerMats: THREE.Material[] = [];
    innerGeos.forEach((g, i) => {
      const m = new THREE.MeshStandardMaterial({
        color: innerColors[i % innerColors.length],
        emissive: innerColors[i % innerColors.length],
        emissiveIntensity: 1.4,
        roughness: 0.4,
      });
      innerMats.push(m);
      const mesh = new THREE.Mesh(g, m);
      const ang = (i / innerGeos.length) * Math.PI * 2;
      mesh.position.set(
        Math.cos(ang) * 0.2,
        -0.35 + i * 0.22,
        Math.sin(ang) * 0.2,
      );
      inner.add(mesh);
    });
    scene.add(inner);

    const key = new THREE.PointLight("#ffffff", 30, 12);
    key.position.set(1.6, 1.4, 2.2);
    scene.add(key);
    scene.add(new THREE.AmbientLight("#8a7fb0", 0.4));

    // Backlight halo: transmission refracts it, which is what makes glass glow.
    const hc = document.createElement("canvas");
    hc.width = hc.height = 256;
    const hg = hc.getContext("2d")!;
    const tc = new THREE.Color(tint);
    const rgb = `${Math.round(tc.r * 255)},${Math.round(tc.g * 255)},${Math.round(tc.b * 255)}`;
    const hgrad = hg.createRadialGradient(128, 128, 0, 128, 128, 128);
    hgrad.addColorStop(0, `rgba(${rgb},0.95)`);
    hgrad.addColorStop(0.35, `rgba(${rgb},0.35)`);
    hgrad.addColorStop(1, `rgba(${rgb},0)`);
    hg.fillStyle = hgrad;
    hg.fillRect(0, 0, 256, 256);
    const haloTex = new THREE.CanvasTexture(hc);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), haloMat);
    halo.position.set(0, 0.1, -1.6);
    scene.add(halo);

    // Grounding: soft contact shadow under the gem.
    const sc = document.createElement("canvas");
    sc.width = sc.height = 128;
    const sg = sc.getContext("2d")!;
    const grad = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,0.55)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(sc);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.35;
    scene.add(shadow);

    // Gestures: move steers the light; press on the gem pulls it apart.
    const ndc = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    let pulling = false;
    const el = renderer.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1),
      );
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      ray.setFromCamera(ndc, camera);
      if (ray.intersectObject(gem).length) {
        pulling = true;
        el.setPointerCapture?.(e.pointerId);
      }
    };
    const onUp = () => (pulling = false);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onUp);

    const ro = new ResizeObserver(() => {
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(container);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = performance.now() / 1000;
      explode.value +=
        ((pulling ? 1 : 0) - explode.value) * (reduced ? 1 : 0.08);
      key.position.x += (ndc.x * 2.4 - key.position.x) * 0.08;
      key.position.y += (ndc.y * 1.8 + 0.6 - key.position.y) * 0.08;
      halo.position.x = key.position.x * 0.35;
      halo.position.y = 0.1 + (key.position.y - 0.6) * 0.25;
      if (!reduced) {
        gem.rotation.y = t * 0.25;
        inner.rotation.y = -t * 0.4;
        inner.children.forEach((m, i) => (m.rotation.x = t * (0.6 + i * 0.2)));
        gem.position.y = Math.sin(t * 0.9) * 0.05;
      }
      inner.position.y = gem.position.y;
      shadow.scale.setScalar(1 + explode.value * 0.6);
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
      [
        lathe,
        glass,
        shadowTex,
        shadowMat,
        shadow.geometry,
        haloTex,
        haloMat,
        halo.geometry,
        envTex,
        ...innerGeos,
        ...innerMats,
      ].forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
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
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "60vh",
        minHeight: 360,
        cursor: "grab",
      }}
      role="img"
      aria-label="Glass crystal: move to steer the light, press the gem to pull it apart"
    />
  );
}
