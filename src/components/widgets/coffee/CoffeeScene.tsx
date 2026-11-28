"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
} from "@react-three/drei";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from "react";
import * as THREE from "three";
import {
  BLOBS,
  CUP_VOLUME,
  FLOOR_Y,
  G,
  G_U,
  LIFT,
  MUG,
  P_EMPTY,
  P_SPILL,
  POUR_DIR,
  UNIT,
  YAW,
  blobRadius,
  fallTime,
  levelFor,
  lipWorld,
  poseAt,
  sloshOmega,
  smoothstep,
  streamRadius,
  weirExitSpeed,
  type V3,
} from "./coffeePhysics";
import { drawContactShadow, drawFloorPool, drawLatte } from "./latteTexture";

const BG = "#0f0d0b";
const Q_MIN = 2.5e-6; // m³/s below this the pour breaks into drips
const Q_REF = 3e-5;
const Q_MAX = 2.5e-4;
const RINGS = 48;
const SEG = 12;
const SPLASH = 32;
const DRIPS = 6;
const RIPPLES = 3;
const RIPPLE_LIFE = 0.55; // s

export interface CoffeeSceneProps {
  progress: MutableRefObject<number>;
  reducedMotion?: boolean;
  text?: string;
  hostRef?: RefObject<HTMLElement>;
  onReady?: () => void;
}

export default function CoffeeScene(props: CoffeeSceneProps) {
  const [dpr, setDpr] = useState(1.75);
  return (
    <Canvas
      shadows
      dpr={[1, dpr]}
      camera={{ fov: 35, near: 0.1, far: 60, position: [0, 3.3, 2.5] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 9, 24]} />
      <Studio />
      <Story {...props} />
    </Canvas>
  );
}

function Studio() {
  const small = useThree((s) => s.size.width < 768);
  const map = small ? 1024 : 2048;
  const floorTex = useMemo(() => {
    const t = new THREE.CanvasTexture(drawFloorPool());
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => floorTex.dispose(), [floorTex]);
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fff3e2"
          position={[0, 6, 0.5]}
          rotation-x={Math.PI / 2}
          scale={[9, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#ffe6cc"
          position={[-6, 2.5, 2]}
          rotation-y={Math.PI / 2}
          scale={[4, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#f2e2cf"
          position={[6, 2.5, -2]}
          rotation-y={-Math.PI / 2}
          scale={[2.5, 6, 1]}
        />
        {/* Low backdrop: what a flat puddle seen from the front actually mirrors. */}
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#f4e3cc"
          position={[0, 4.2, -9]}
          scale={[14, 1.4, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.2}
          color="#fff8ee"
          position={[0, 2.5, 7]}
          scale={1.6}
        />
      </Environment>
      <directionalLight
        position={[-3.5, 7, 4.5]}
        intensity={1.7}
        color="#fff1e0"
        castShadow
        shadow-mapSize={[map, map]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-4, 4, 4, -4, 0.5, 20]}
        />
      </directionalLight>
      <hemisphereLight args={["#f6e9da", "#2a211b", 0.25]} />
      <mesh rotation-x={-Math.PI / 2} position={[0.2, 0, 0.6]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={0.82}
          envMapIntensity={0.6}
        />
      </mesh>
    </>
  );
}

function buildMug() {
  const prof: [number, number][] = [
    [0.001, 0.02],
    [0.33, 0.02],
    [0.36, 0.012],
    [0.39, 0.002],
    [0.43, 0],
    [0.452, 0.008],
    [0.462, 0.03],
    [0.466, 0.08],
    [0.47, 0.3],
    [0.472, 0.6],
    [0.471, 0.9],
    [0.469, 0.955],
  ];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    prof.push([0.4475 + 0.0215 * Math.cos(a), 0.968 + 0.022 * Math.sin(a)]);
  }
  prof.push(
    [0.425, 0.94],
    [0.423, 0.7],
    [0.421, 0.3],
    [0.419, 0.13],
    [0.412, 0.1],
    [0.395, 0.084],
    [0.37, 0.076],
    [0.001, 0.075],
  );
  const body = new THREE.LatheGeometry(
    prof.map(([x, y]) => new THREE.Vector2(x, y)),
    128,
  );
  const curve = new THREE.CatmullRomCurve3(
    [
      [-0.45, 0.8],
      [-0.6, 0.845],
      [-0.76, 0.78],
      [-0.815, 0.58],
      [-0.75, 0.36],
      [-0.6, 0.245],
      [-0.45, 0.235],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
  );
  const handle = new THREE.TubeGeometry(curve, 80, 0.05, 20, false);
  return { body, handle };
}

function buildStreamGeometry() {
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(RINGS * SEG * 3), 3),
  );
  g.setAttribute(
    "normal",
    new THREE.BufferAttribute(new Float32Array(RINGS * SEG * 3), 3),
  );
  const idx: number[] = [];
  for (let i = 0; i < RINGS - 1; i++) {
    for (let j = 0; j < SEG; j++) {
      const a = i * SEG + j;
      const b = i * SEG + ((j + 1) % SEG);
      const c = (i + 1) * SEG + j;
      const d = (i + 1) * SEG + ((j + 1) % SEG);
      idx.push(a, b, c, b, d, c);
    }
  }
  g.setIndex(idx);
  return g;
}

function buildBlob(k: number) {
  const g = new THREE.CircleGeometry(1, 72);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const p1 = k * 1.7;
  const p2 = k * 2.9 + 1;
  const p3 = k * 0.6 + 2;
  for (let i = 1; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const a = Math.atan2(y, x);
    const f =
      1 +
      0.1 * Math.sin(3 * a + p1) +
      0.06 * Math.sin(5 * a + p2) +
      0.035 * Math.sin(9 * a + p3);
    pos.setXY(i, x * f, y * f);
  }
  g.rotateX(-Math.PI / 2);
  return g;
}

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Story({
  progress,
  reducedMotion = false,
  text = "My Code Story",
  hostRef,
  onReady,
}: CoffeeSceneProps) {
  const { camera, size, gl } = useThree();
  const aspect = size.width / size.height;
  const narrow = aspect < 0.85;
  const wide = aspect > 1.2;

  const rig = useRef<THREE.Group>(null!);
  const tilt = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const cap = useRef<THREE.Mesh>(null!);
  const contact = useRef<THREE.Mesh>(null!);
  const stream = useRef<THREE.Mesh>(null!);
  const splash = useRef<THREE.InstancedMesh>(null!);
  const drips = useRef<THREE.InstancedMesh>(null!);
  const blobs = useRef<(THREE.Mesh | null)[]>([]);
  const ripples = useRef<(THREE.Mesh | null)[]>([]);
  const scene = useThree((s) => s.scene);

  // Portrait: cup in the top half, copy below. Landscape: copy left, cup right.
  const layout = useMemo(
    () =>
      narrow
        ? {
            xEnd: 0.5,
            cam0: [0, 4.6, 3.4],
            cam1: [-0.4, 3.4, 9.8],
            tgt0: [0, -0.15, 0],
            tgt1: [-0.2, 0.15, 0],
          }
        : {
            xEnd: 1.15,
            cam0: [0, 3.3, 2.5],
            cam1: [0.6, 3.0, 7.4],
            tgt0: [wide ? -0.85 : 0, wide ? 0.55 : 0.2, 0],
            tgt1: [wide ? -0.1 : 0.3, 1.05, 0],
          },
    [narrow, wide],
  );

  const geo = useMemo(buildMug, []);
  const capGeo = useMemo(
    () => new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2),
    [],
  );
  const streamGeo = useMemo(buildStreamGeometry, []);
  const blobGeos = useMemo(
    () => Array.from({ length: BLOBS }, (_, k) => buildBlob(k)),
    [],
  );
  const dropGeo = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const ringGeo = useMemo(
    () => new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2),
    [],
  );
  const contactTex = useMemo(
    () => new THREE.CanvasTexture(drawContactShadow()),
    [],
  );

  const planes = useMemo(
    () => ({
      bottomLocal: new THREE.Plane(new THREE.Vector3(0, 1, 0), -MUG.yb),
      topLocal: new THREE.Plane(new THREE.Vector3(0, -1, 0), MUG.yr + 0.004),
      bottom: new THREE.Plane(),
      top: new THREE.Plane(),
    }),
    [],
  );

  const mats = useMemo(() => {
    const ceramic = new THREE.MeshPhysicalMaterial({
      color: "#efe8dd",
      roughness: 0.38,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
    });
    const surface = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.6,
      envMapIntensity: 0.7,
      clippingPlanes: [planes.bottom, planes.top],
    });
    const liquid = new THREE.MeshPhysicalMaterial({
      color: "#2a1408",
      roughness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.2,
    });
    const stream = liquid.clone();
    stream.side = THREE.DoubleSide;
    // Droplets are mostly highlight: lighter body, hot env.
    const drop = liquid.clone();
    drop.color.set("#5a2e14");
    drop.envMapIntensity = 2.2;
    const puddle = liquid.clone();
    puddle.color.set("#24110a");
    puddle.roughness = 0.04;
    puddle.envMapIntensity = 1;
    puddle.polygonOffset = true;
    puddle.polygonOffsetFactor = -1;
    puddle.polygonOffsetUnits = -1;
    const contactMat = new THREE.MeshBasicMaterial({
      color: "#000000",
      map: contactTex,
      transparent: true,
      depthWrite: false,
    });
    const ripple = new THREE.MeshStandardMaterial({
      color: "#8a5a36",
      roughness: 0.15,
      envMapIntensity: 1.6,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const ripples = Array.from({ length: RIPPLES }, (_, i) =>
      i === 0 ? ripple : ripple.clone(),
    );
    return {
      ceramic,
      surface,
      liquid,
      stream,
      drop,
      puddle,
      contactMat,
      ripples,
    };
  }, [planes, contactTex]);

  // Latte art: draw now with whatever font is ready, redraw once Fraunces loads.
  useEffect(() => {
    let alive = true;
    const family =
      getComputedStyle(document.body)
        .getPropertyValue("--font-fraunces")
        .trim() || "Georgia, serif";
    const apply = () => {
      const tex = new THREE.CanvasTexture(drawLatte(text, family));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      tex.matrixAutoUpdate = false;
      const old = mats.surface.map;
      mats.surface.map = tex;
      mats.surface.emissiveMap = tex;
      mats.surface.emissive.set("#ffffff");
      mats.surface.needsUpdate = true;
      old?.dispose();
    };
    apply();
    document.fonts
      ?.load(`italic 500 70px ${family}`)
      .then(() => alive && apply())
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [text, gl, mats]);

  const blobCenters = useMemo(() => {
    const v0 = weirExitSpeed(2.5e-5);
    const out: V3[] = [];
    const rand = mulberry(11);
    for (let k = 0; k < BLOBS; k++) {
      const pose = poseAt(P_SPILL + ((k + 0.5) / BLOBS) * (P_EMPTY - P_SPILL));
      const lip = lipWorld(pose.theta, pose.lift, pose.slide * layout.xEnd, {
        x: 0,
        y: 0,
        z: 0,
      });
      const t = fallTime(lip.y);
      out.push({
        x: lip.x + POUR_DIR.x * (v0 / UNIT) * t + (rand() - 0.5) * 0.25,
        y: FLOOR_Y - 0.002 + k * 0.0004,
        z: lip.z + POUR_DIR.z * (v0 / UNIT) * t + (rand() - 0.5) * 0.25,
      });
    }
    return out;
  }, [layout]);

  const splashSeeds = useMemo(() => {
    const rand = mulberry(5);
    return Array.from({ length: SPLASH }, () => ({
      a: rand() * Math.PI * 2,
      spd: 0.15 + rand() * 0.3,
      elev: 0.6 + rand() * 0.75,
      size: 0.6 + rand() * 0.8,
      off: rand(),
    }));
  }, []);

  const st = useRef({
    init: false,
    p: 0,
    fill: 0,
    q: 0,
    phase: 0,
    dripClock: 0,
    psi: 0,
    psiVel: 0,
    prevTheta: 0,
    prevThetaVel: 0,
    prevX: 0,
    prevXVel: 0,
    frames: 0,
    dbg: "",
  });
  const tmp = useMemo(
    () => ({
      lip: { x: 0, y: 0, z: 0 } as V3,
      m: new THREE.Matrix4(),
      v: new THREE.Vector3(),
      tgt: new THREE.Vector3(),
      T: new THREE.Vector3(),
      S: new THREE.Vector3(-POUR_DIR.z, 0, POUR_DIR.x),
      B: new THREE.Vector3(),
    }),
    [],
  );

  useEffect(
    () => () => {
      geo.body.dispose();
      geo.handle.dispose();
      capGeo.dispose();
      streamGeo.dispose();
      dropGeo.dispose();
      ringGeo.dispose();
      blobGeos.forEach((g) => g.dispose());
      contactTex.dispose();
      mats.surface.map?.dispose();
      Object.values(mats)
        .flat()
        .forEach((m) => m.dispose());
    },
    [geo, capGeo, streamGeo, dropGeo, ringGeo, blobGeos, contactTex, mats],
  );

  useFrame((_, rawDt) => {
    const s = st.current;
    const dt = Math.min(Math.max(rawDt, 1e-4), 1 / 20);
    if (!s.init) {
      s.p = progress.current;
      s.fill = poseAt(s.p).fill;
      s.init = true;
    }
    s.p +=
      (progress.current - s.p) * (reducedMotion ? 1 : 1 - Math.exp(-14 * dt));
    const pose = poseAt(s.p);
    const rigX = pose.slide * layout.xEnd;

    rig.current.position.x = rigX;
    tilt.current.position.y = pose.lift + MUG.pivotY;
    tilt.current.rotation.z = -pose.theta;

    // Flow out of the cup is the rate the pose drains it; negative = rewinding.
    const qRaw = ((s.fill - pose.fill) / dt) * CUP_VOLUME;
    s.fill = pose.fill;
    s.q += (qRaw - s.q) * (1 - Math.exp(-10 * dt));
    const qa = Math.min(Math.abs(s.q), Q_MAX);
    if (!reducedMotion) s.phase += dt * (s.q >= 0 ? 1 : -1);

    // Slosh: first cylinder mode, driven by tilt and sideways acceleration.
    const thetaVel = (pose.theta - s.prevTheta) / dt;
    const thetaAcc = THREE.MathUtils.clamp(
      (thetaVel - s.prevThetaVel) / dt,
      -60,
      60,
    );
    const xVel = (rigX - s.prevX) / dt;
    const xAcc = THREE.MathUtils.clamp((xVel - s.prevXVel) / dt, -30, 30);
    s.prevTheta = pose.theta;
    s.prevThetaVel = thetaVel;
    s.prevX = rigX;
    s.prevXVel = xVel;
    if (reducedMotion || pose.fill <= 0) {
      s.psi = 0;
      s.psiVel = 0;
    } else {
      const w = sloshOmega(pose.fill);
      const zeta = 0.06;
      const psiEq = -Math.atan((xAcc * POUR_DIR.x * UNIT) / G);
      const steps = Math.ceil(dt / 0.004);
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const acc =
          -w * w * (s.psi - psiEq) - 2 * zeta * w * s.psiVel - 0.35 * thetaAcc;
        s.psiVel += acc * h;
        s.psi = THREE.MathUtils.clamp(s.psi + s.psiVel * h, -0.14, 0.14);
      }
    }

    // Liquid surface: world-horizontal ellipse, clipped to the cup.
    const surf = cap.current;
    surf.visible = pose.fill > 0.003;
    if (surf.visible) {
      const ang = pose.theta + s.psi;
      const k = 1 / Math.max(Math.cos(ang), 0.03);
      surf.position.y = MUG.yb + levelFor(pose.theta, pose.fill);
      surf.rotation.z = ang;
      surf.scale.set(MUG.rCap * k, 1, MUG.rCap);
      inner.current.updateWorldMatrix(true, false);
      planes.bottom
        .copy(planes.bottomLocal)
        .applyMatrix4(inner.current.matrixWorld);
      planes.top.copy(planes.topLocal).applyMatrix4(inner.current.matrixWorld);

      const foam = 1 - smoothstep(0, 0.55, pose.spilled);
      const mat = mats.surface;
      mat.roughness = 0.12 + 0.46 * foam;
      mat.clearcoat = 0.35 * (1 - foam);
      mat.envMapIntensity = 0.45 + 0.25 * foam;
      mat.color.setRGB(
        0.42 + 0.58 * foam,
        0.3 + 0.7 * foam,
        0.26 + 0.74 * foam,
      );
      // Microfoam scatters light; lift it out of the rim's shadow.
      mat.emissiveIntensity = 0.22 * foam;
      const tex = mat.map;
      if (tex) {
        // Foam floats: keep the art round in world space and let it drift out over the lip.
        const drift = pose.spilled * 1.4;
        const cy = Math.cos(YAW);
        const sy = Math.sin(YAW);
        const ox = -0.5 * k - drift;
        tex.matrix.set(
          k * cy,
          -sy,
          0.5 + ox * cy + 0.5 * sy,
          k * sy,
          cy,
          0.5 + ox * sy - 0.5 * cy,
          0,
          0,
          1,
        );
      }
    }

    contact.current.position.x = rigX;
    (contact.current.material as THREE.MeshBasicMaterial).opacity =
      0.6 * (1 - Math.min(1, pose.lift / (LIFT * 0.35)));

    // Camera: top-down hero shot to a low three-quarter view of the pour.
    const c = pose.cam;
    const L = layout;
    camera.position.set(
      L.cam0[0] + (L.cam1[0] - L.cam0[0]) * c,
      L.cam0[1] + (L.cam1[1] - L.cam0[1]) * c,
      L.cam0[2] + (L.cam1[2] - L.cam0[2]) * c,
    );
    tmp.tgt.set(
      L.tgt0[0] + (L.tgt1[0] - L.tgt0[0]) * c,
      L.tgt0[1] + (L.tgt1[1] - L.tgt0[1]) * c,
      L.tgt0[2] + (L.tgt1[2] - L.tgt0[2]) * c,
    );
    camera.lookAt(tmp.tgt);

    // Stream: ballistic jet from the lip, radius from continuity A·v = Q.
    const lip = lipWorld(pose.theta, pose.lift, rigX, tmp.lip);
    const tHit = fallTime(lip.y);
    const v0 = weirExitSpeed(Math.max(qa, Q_MIN));
    const vh = v0 / UNIT;
    const showStream = qa > Q_MIN;
    stream.current.visible = showStream;
    if (showStream) {
      const pos = streamGeo.attributes.position as THREE.BufferAttribute;
      const nor = streamGeo.attributes.normal as THREE.BufferAttribute;
      const S = tmp.S;
      for (let i = 0; i < RINGS; i++) {
        const t = (tHit * 1.03 * i) / (RINGS - 1);
        const px = lip.x + POUR_DIR.x * vh * t;
        const py = lip.y - 0.5 * G_U * t * t;
        const pz = lip.z + POUR_DIR.z * vh * t;
        const fall = lip.y - py;
        const wob =
          1 +
          0.16 * smoothstep(0, 1.6, fall) * Math.sin(fall * 26 - s.phase * 38) +
          0.05 * Math.sin(fall * 61 + s.phase * 17);
        const r =
          Math.min(streamRadius(qa, Math.hypot(v0, G * t)), 0.075) * wob;
        tmp.T.set(POUR_DIR.x * vh, -G_U * t, POUR_DIR.z * vh).normalize();
        tmp.B.crossVectors(tmp.T, S).normalize();
        for (let j = 0; j < SEG; j++) {
          const ph = (j / SEG) * Math.PI * 2;
          const cs = Math.cos(ph);
          const sn = Math.sin(ph);
          const nx = cs * S.x + sn * tmp.B.x;
          const ny = cs * S.y + sn * tmp.B.y;
          const nz = cs * S.z + sn * tmp.B.z;
          const id = i * SEG + j;
          pos.setXYZ(id, px + nx * r, py + ny * r, pz + nz * r);
          nor.setXYZ(id, nx, ny, nz);
        }
      }
      pos.needsUpdate = true;
      nor.needsUpdate = true;
    }

    // Splash crown at the impact point; plays backwards when rewinding.
    const intensity = reducedMotion ? 0 : smoothstep(Q_MIN, Q_REF, qa);
    const sp = splash.current;
    sp.visible = intensity > 0.01;
    if (sp.visible) {
      const ix = lip.x + POUR_DIR.x * vh * tHit;
      const iz = lip.z + POUR_DIR.z * vh * tHit;
      const vImp = Math.hypot(v0, G * tHit);
      const rDrop = THREE.MathUtils.clamp(
        streamRadius(qa, vImp) * 0.6,
        0.006,
        0.02,
      );
      for (let i = 0; i < SPLASH; i++) {
        const d = splashSeeds[i];
        const vH = vImp * d.spd * Math.cos(d.elev);
        const vV = vImp * d.spd * Math.sin(d.elev);
        const life = (2 * vV) / G;
        const age = (((s.phase + d.off * life) % life) + life) % life;
        const sc = d.size * rDrop * intensity;
        tmp.m
          .makeScale(sc, sc, sc)
          .setPosition(
            ix + ((Math.cos(d.a) + POUR_DIR.x * 0.35) * vH * age) / UNIT,
            FLOOR_Y + (vV * age - 0.5 * G * age * age) / UNIT,
            iz + ((Math.sin(d.a) + POUR_DIR.z * 0.35) * vH * age) / UNIT,
          );
        sp.setMatrixAt(i, tmp.m);
      }
      sp.instanceMatrix.needsUpdate = true;
    }

    // Ripples spread from the impact once there is a puddle to disturb.
    const rippleI = intensity * smoothstep(0.01, 0.06, pose.spilled);
    for (let i = 0; i < RIPPLES; i++) {
      const rm = ripples.current[i];
      if (!rm) continue;
      rm.visible = rippleI > 0.01;
      if (!rm.visible) continue;
      const age = (((s.phase / RIPPLE_LIFE + i / RIPPLES) % 1) + 1) % 1;
      const rr = 0.06 + age * 0.42;
      rm.position.set(
        lip.x + POUR_DIR.x * vh * tHit,
        FLOOR_Y + 0.006,
        lip.z + POUR_DIR.z * vh * tHit,
      );
      rm.scale.set(rr, 1, rr);
      (rm.material as THREE.MeshStandardMaterial).opacity =
        rippleI * (1 - age) * 0.55;
    }

    // Drips: last drops off the lip after empty, or a pour too slow to hold a jet.
    const dripI = reducedMotion
      ? 0
      : Math.max(pose.drip, qa > Q_MIN * 0.1 && qa <= Q_MIN ? 1 : 0);
    const dr = drips.current;
    dr.visible = dripI > 0.01;
    if (dr.visible) {
      s.dripClock += dt;
      for (let i = 0; i < DRIPS; i++) {
        const age = (s.dripClock + (i / DRIPS) * tHit * 3) % (tHit * 3);
        const sc = age < tHit ? 0.022 * dripI : 0;
        tmp.m
          .makeScale(sc, sc * 1.25, sc)
          .setPosition(lip.x, lip.y - 0.5 * G_U * age * age, lip.z);
        dr.setMatrixAt(i, tmp.m);
      }
      dr.instanceMatrix.needsUpdate = true;
    }

    for (let k = 0; k < BLOBS; k++) {
      const b = blobs.current[k];
      if (!b) continue;
      const r = blobRadius(k, pose.spilled);
      b.visible = r > 0.003;
      b.scale.set(r, 1, r);
    }

    const host = hostRef?.current;
    if (host) {
      const dbg = `${s.p.toFixed(3)}|${pose.fill.toFixed(3)}|${((pose.theta * 180) / Math.PI).toFixed(1)}|${(s.q * 1e6).toFixed(1)}`;
      if (dbg !== s.dbg) {
        s.dbg = dbg;
        const [p, f, th, q] = dbg.split("|");
        host.dataset.progress = p;
        host.dataset.fill = f;
        host.dataset.tilt = th;
        host.dataset.flow = q;
      }
    }

    if (s.frames === 0) {
      // Draw everything once behind the poster. gl.compile alone is not enough:
      // with parallel shader compile the driver links on first draw, mid-pour (237 ms).
      scene.traverse((o) => {
        o.visible = true;
      });
    }
    if (s.frames < 3 && ++s.frames === 3) onReady?.();
  });

  return (
    <>
      <mesh
        ref={contact}
        rotation-x={-Math.PI / 2}
        position-y={0.001}
        scale={1.3}
        material={mats.contactMat}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>

      <group ref={rig} rotation-y={YAW}>
        <group ref={tilt}>
          <group ref={inner} position-y={-MUG.pivotY}>
            <mesh
              geometry={geo.body}
              material={mats.ceramic}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={geo.handle}
              material={mats.ceramic}
              scale-z={0.72}
              castShadow
              receiveShadow
            />
            <mesh
              ref={cap}
              geometry={capGeo}
              material={mats.surface}
              receiveShadow
            />
          </group>
        </group>
      </group>

      <mesh
        ref={stream}
        geometry={streamGeo}
        material={mats.stream}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={splash}
        args={[dropGeo, mats.drop, SPLASH]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={drips}
        args={[dropGeo, mats.drop, DRIPS]}
        frustumCulled={false}
      />

      {Array.from({ length: RIPPLES }, (_, i) => (
        <mesh
          key={`r${i}`}
          ref={(m) => {
            ripples.current[i] = m;
          }}
          geometry={ringGeo}
          material={mats.ripples[i]}
          visible={false}
        />
      ))}

      {blobCenters.map((c, k) => (
        <mesh
          key={k}
          ref={(m) => {
            blobs.current[k] = m;
          }}
          geometry={blobGeos[k]}
          material={mats.puddle}
          position={[c.x, c.y + 0.003, c.z]}
          receiveShadow
          visible={false}
        />
      ))}
    </>
  );
}
