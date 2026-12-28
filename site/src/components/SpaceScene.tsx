import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { getTheme, type ThemeMode } from "../utils/theme";

interface DockMetrics {
  index: number;
  name: string;
  wave: boolean;
  x: number;
  y: number;
  scale: number;
  yaw: number;
  gazeYaw: number;
  gazePitch: number;
  gazeTilt: number;
  centerY: number;
  onScreen: boolean;
}

interface AstroRigUniforms {
  uTime: { value: number };
  uHeadYaw: { value: number };
  uHeadPitch: { value: number };
  uHeadTilt: { value: number };
  uWaveAmp: { value: number };
  uBreathAmp: { value: number };
  uLegAmp: { value: number };
  uBoundsCenter: { value: THREE.Vector3 };
  uBoundsHalf: { value: THREE.Vector3 };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createStarSpriteTexture(): THREE.CanvasTexture | null {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.28, "rgba(244, 244, 245, 0.78)");
  grad.addColorStop(0.62, "rgba(244, 244, 245, 0.14)");
  grad.addColorStop(1, "rgba(244, 244, 245, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createMoonTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null {
  const w = 512;
  const h = 256;
  const colCanvas = document.createElement("canvas");
  colCanvas.width = w;
  colCanvas.height = h;
  const cCtx = colCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  if (!cCtx || !bCtx) return null;

  const rand = mulberry32(42071);

  cCtx.fillStyle = "#b8bfc9";
  cCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 16; i++) {
    const cx = rand() * w;
    const cy = 24 + rand() * (h - 48);
    const rx = 26 + rand() * 68;
    const ry = rx * (0.45 + rand() * 0.4);
    const grad = cCtx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx);
    grad.addColorStop(0, "rgba(74, 84, 98, 0.42)");
    grad.addColorStop(0.65, "rgba(92, 102, 118, 0.18)");
    grad.addColorStop(1, "rgba(92, 102, 118, 0)");
    cCtx.save();
    cCtx.translate(cx, cy);
    cCtx.scale(1, ry / rx);
    cCtx.beginPath();
    cCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cCtx.fillStyle = grad;
    cCtx.fill();
    cCtx.restore();
  }

  for (let i = 0; i < 900; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.6 + rand() * 2.2;
    const shade = Math.floor(150 + rand() * 75);
    cCtx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 6}, 0.16)`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  for (let i = 0; i < 68; i++) {
    const cx = rand() * w;
    const cy = 14 + rand() * (h - 28);
    const r = 2.5 + Math.pow(rand(), 2.2) * 20;

    const rimGrad = cCtx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.25);
    rimGrad.addColorStop(0, "rgba(235, 240, 248, 0.34)");
    rimGrad.addColorStop(1, "rgba(235, 240, 248, 0)");
    cCtx.fillStyle = rimGrad;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
    cCtx.fill();

    const floorGrad = cCtx.createRadialGradient(
      cx - r * 0.18,
      cy - r * 0.18,
      r * 0.08,
      cx,
      cy,
      r
    );
    floorGrad.addColorStop(0, "rgba(96, 106, 120, 0.55)");
    floorGrad.addColorStop(0.75, "rgba(130, 140, 152, 0.3)");
    floorGrad.addColorStop(1, "rgba(218, 224, 232, 0.25)");
    cCtx.fillStyle = floorGrad;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.fill();

    const bGrad = bCtx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.2);
    bGrad.addColorStop(0, "rgba(28, 28, 28, 0.85)");
    bGrad.addColorStop(0.72, "rgba(75, 75, 75, 0.65)");
    bGrad.addColorStop(0.9, "rgba(220, 220, 220, 0.75)");
    bGrad.addColorStop(1, "rgba(128, 128, 128, 0)");
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r * 1.2, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createGasPlanetTexture(): THREE.CanvasTexture | null {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#334155");
  grad.addColorStop(0.18, "#64748b");
  grad.addColorStop(0.32, "#94a3b8");
  grad.addColorStop(0.44, "#c9965b");
  grad.addColorStop(0.54, "#e2c39d");
  grad.addColorStop(0.66, "#9e7346");
  grad.addColorStop(0.82, "#475569");
  grad.addColorStop(1.0, "#1e293b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const rand = mulberry32(91823);
  for (let i = 0; i < 42; i++) {
    const y = rand() * h;
    const bandH = 2 + rand() * 8;
    const warm = rand() > 0.45;
    ctx.fillStyle = warm
      ? `rgba(229, 154, 60, ${(0.06 + rand() * 0.14).toFixed(2)})`
      : `rgba(241, 245, 249, ${(0.05 + rand() * 0.12).toFixed(2)})`;
    ctx.fillRect(0, y, w, bandH);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function createPlanetRingTexture(): THREE.CanvasTexture | null {
  const w = 512;
  const h = 16;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(w, h);
  for (let x = 0; x < w; x++) {
    const u = x / (w - 1);
    let alpha = 0;
    let r = 203;
    let g = 186;
    let b = 162;

    if (u > 0.04 && u < 0.96) {
      const edgeFade = Math.min((u - 0.04) / 0.1, (0.96 - u) / 0.12, 1);
      const fine = 0.65 + 0.35 * Math.sin(u * 130) * Math.cos(u * 37);
      const cassiniGap = u > 0.59 && u < 0.665 ? 0.12 : 1.0;
      const innerGap = u > 0.28 && u < 0.31 ? 0.35 : 1.0;
      alpha = Math.min(1, edgeFade * fine * cassiniGap * innerGap * 0.82);

      const warmMix = Math.max(0, 1 - u * 1.15);
      r = Math.round(148 + warmMix * 84);
      g = Math.round(163 + warmMix * 16);
      b = Math.round(184 - warmMix * 96);
    }

    const aByte = Math.round(alpha * 255);
    for (let y = 0; y < h; y++) {
      const idx = (y * w + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = aByte;
    }
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createDegreeTicksGeometry(
  radius: number,
  segments: number,
  minorLen: number,
  majorLen: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const len = isMajor ? majorLen : minorLen;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    positions.push(c * radius, s * radius, 0);
    positions.push(c * (radius + len), s * (radius + len), 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

function createCrosshairsGeometry(count: number): THREE.BufferGeometry {
  const rand = mulberry32(77319);
  const positions: number[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rand() - 0.5) * 24;
    const y = (rand() - 0.5) * 22;
    const z = -12 - rand() * 10;
    const s = 0.08 + rand() * 0.08;
    positions.push(x - s, y, z, x + s, y, z);
    positions.push(x, y - s, z, x, y + s, z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

function attachProceduralAstroRig(
  mat: THREE.MeshStandardMaterial,
  uniforms: AstroRigUniforms
): void {
  mat.customProgramCacheKey = () => "akm-astro-soft-rig-v1";
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uHeadYaw = uniforms.uHeadYaw;
    shader.uniforms.uHeadPitch = uniforms.uHeadPitch;
    shader.uniforms.uHeadTilt = uniforms.uHeadTilt;
    shader.uniforms.uWaveAmp = uniforms.uWaveAmp;
    shader.uniforms.uBreathAmp = uniforms.uBreathAmp;
    shader.uniforms.uLegAmp = uniforms.uLegAmp;
    shader.uniforms.uBoundsCenter = uniforms.uBoundsCenter;
    shader.uniforms.uBoundsHalf = uniforms.uBoundsHalf;

    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      `#include <common>
      uniform float uTime;
      uniform float uHeadYaw;
      uniform float uHeadPitch;
      uniform float uHeadTilt;
      uniform float uWaveAmp;
      uniform float uBreathAmp;
      uniform float uLegAmp;
      uniform vec3 uBoundsCenter;
      uniform vec3 uBoundsHalf;

      mat2 akmRot2(float a) {
        float c = cos(a);
        float s = sin(a);
        return mat2(c, -s, s, c);
      }

      vec3 akmDeformAstro(vec3 pos) {
        vec3 safeHalf = max(uBoundsHalf, vec3(0.0001));
        vec3 n = (pos - uBoundsCenter) / safeHalf;
        vec3 p = pos;

        // 1. Subtle zero-G chest breathing in mid-torso
        float wTorso = smoothstep(-0.42, -0.05, n.y) * smoothstep(0.28, -0.02, n.y);
        float breath = sin(uTime * 1.95) * 0.016 * uBreathAmp * wTorso;
        p.x += (p.x - uBoundsCenter.x) * breath;
        p.z += (p.z - uBoundsCenter.z) * breath;

        // 2. Weightless alternating zero-G boot/leg swim (lower body)
        float wLeg = smoothstep(-0.22, -0.68, n.y);
        if (wLeg > 0.001 && uLegAmp > 0.001) {
          float side = clamp(n.z * 2.6, -1.0, 1.0);
          float phase = uTime * 1.85 + side * 1.45;
          p.x += sin(phase) * 0.055 * wLeg * uLegAmp * safeHalf.x;
          p.y += cos(phase) * 0.024 * wLeg * uLegAmp * safeHalf.y;
          p.z += sin(phase * 0.7) * 0.015 * wLeg * uLegAmp * safeHalf.z;
        }

        // 3. Raised right arm friendly micro-wave (+Z in model space = viewer left)
        float wWave = smoothstep(0.42, 0.72, n.z) * smoothstep(-0.18, 0.14, n.y);
        if (wWave > 0.001 && uWaveAmp > 0.001) {
          vec3 shPivot = uBoundsCenter + vec3(0.0, -0.06, 0.36) * safeHalf;
          vec3 relArm = p - shPivot;
          float waveAng = sin(uTime * 3.8) * 0.115 * uWaveAmp * wWave;
          relArm.yz = akmRot2(waveAng) * relArm.yz;
          relArm.xz = akmRot2(cos(uTime * 3.8) * 0.045 * uWaveAmp * wWave) * relArm.xz;
          p = shPivot + relArm;
        }

        // 4. Independent helmet / head look-at (isolated cleanly from outstretched waving arm)
        float wHead = smoothstep(0.06, 0.30, n.y)
          * smoothstep(0.76, 0.44, n.z)
          * smoothstep(-0.82, -0.48, n.z);
        if (wHead > 0.001) {
          vec3 neckPivot = uBoundsCenter + vec3(0.02, 0.10, 0.0) * safeHalf;
          vec3 rel = p - neckPivot;

          // Pitch (nod down/up: model visor faces +X, so rotate XY)
          rel.xy = akmRot2(-uHeadPitch * wHead) * rel.xy;
          // Inquisitive tilt (roll around visor axis +X, so rotate YZ)
          rel.yz = akmRot2(uHeadTilt * wHead) * rel.yz;
          // Yaw (turn left/right around +Y)
          float cy = cos(uHeadYaw * wHead);
          float sy = sin(uHeadYaw * wHead);
          rel = vec3(
            rel.x * cy + rel.z * sy,
            rel.y,
            -rel.x * sy + rel.z * cy
          );

          p = neckPivot + rel;
        }

        return p;
      }
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <beginnormal_vertex>",
      `#include <beginnormal_vertex>
      {
        vec3 nNorm = (position - uBoundsCenter) / max(uBoundsHalf, vec3(0.0001));
        float wHeadN = smoothstep(0.06, 0.30, nNorm.y)
          * smoothstep(0.76, 0.44, nNorm.z)
          * smoothstep(-0.82, -0.48, nNorm.z);
        if (wHeadN > 0.001) {
          objectNormal.xy = akmRot2(-uHeadPitch * wHeadN) * objectNormal.xy;
          objectNormal.yz = akmRot2(uHeadTilt * wHeadN) * objectNormal.yz;
          float cyN = cos(uHeadYaw * wHeadN);
          float syN = sin(uHeadYaw * wHeadN);
          objectNormal = normalize(vec3(
            objectNormal.x * cyN + objectNormal.z * syN,
            objectNormal.y,
            -objectNormal.x * syN + objectNormal.z * cyN
          ));
        }
      }
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `vec3 transformed = akmDeformAstro(position);`
    );
  };
  mat.needsUpdate = true;
}

function getSectionGazeIntent(
  name: string,
  fallbackYaw: number
): { yaw: number; pitch: number; tilt: number } {
  switch (name) {
    case "hero":
      // Docked top-right above HeroWorkbench: glance toward headline left & slightly down
      return { yaw: -0.34, pitch: 0.07, tilt: 0.05 };
    case "systems":
      // Docked left beside 01 Shipped software: look rightward toward heading & flagship cards
      return { yaw: 0.56, pitch: 0.11, tilt: -0.06 };
    case "stack":
      // Docked right beside 02 Engineering stack: look leftward toward stack heading & matrix
      return { yaw: -0.56, pitch: 0.11, tilt: 0.06 };
    case "experience":
      // Docked left beside 03 Experience: look rightward toward Infosys/SIT timeline
      return { yaw: 0.56, pitch: 0.1, tilt: -0.05 };
    case "footer":
      // Centered below CTA: face visitor warmly, subtle upward glance toward CTA
      return { yaw: 0.0, pitch: -0.05, tilt: 0.04 };
    default:
      return { yaw: fallbackYaw * 2.2, pitch: 0.06, tilt: 0 };
  }
}

function disposeMaterial(material: THREE.Material): void {
  const std = material as THREE.MeshStandardMaterial;
  std.map?.dispose();
  std.normalMap?.dispose();
  std.roughnessMap?.dispose();
  std.metalnessMap?.dispose();
  std.emissiveMap?.dispose();
  std.aoMap?.dispose();
  std.bumpMap?.dispose();
  material.dispose();
}

export default function SpaceScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileInit = window.innerWidth < 768;
    let currentTheme: ThemeMode = getTheme();
    let targetThemeMix = currentTheme === "light" ? 1 : 0;
    let themeMix = targetThemeMix;
    let themeSpin = 0;

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = currentTheme === "light" ? 0.98 : 1.08;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      120
    );
    camera.position.set(0, 0, 6.2);

    const keyDarkColor = new THREE.Color(0xffffff);
    const keyLightColor = new THREE.Color(0xfffbeb);
    const fillDarkColor = new THREE.Color(0xdbeafe);
    const fillLightColor = new THREE.Color(0x94a3b8);
    const rimDarkColor = new THREE.Color(0xe59a3c);
    const rimLightColor = new THREE.Color(0xa84b08);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
    keyLight.position.set(4.8, 5.4, 6.6);

    const softFill = new THREE.DirectionalLight(0xdbeafe, 0.65);
    softFill.position.set(-4.6, -2.0, 4.5);

    const warmRim = new THREE.DirectionalLight(0xe59a3c, 1.45);
    warmRim.position.set(-4.5, 3.2, -3.5);

    scene.add(keyLight, softFill, warmRim);

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];
    const disposableTextures: THREE.Texture[] = [];

    // =========================================================================
    // LAYER 1: 3-Layer Starfield + Shooting Star (Deep Space) <-> Celestial Chart (Stratosphere)
    // =========================================================================
    const starTexture = createStarSpriteTexture();
    if (starTexture) disposableTextures.push(starTexture);

    const starRand = mulberry32(13379);
    const starConfigs = [
      {
        count: isMobileInit ? 420 : 980,
        size: 0.055,
        darkColor: new THREE.Color(0xa1a1aa),
        lightColor: new THREE.Color(0x64748b),
        darkOpacity: 0.48,
        lightOpacity: 0.34,
        spreadZ: [-30, -15] as const,
        speed: 1.9,
        twinkleRate: 1.4,
      },
      {
        count: isMobileInit ? 280 : 660,
        size: 0.088,
        darkColor: new THREE.Color(0xf4f4f5),
        lightColor: new THREE.Color(0x334155),
        darkOpacity: 0.78,
        lightOpacity: 0.42,
        spreadZ: [-16, -7] as const,
        speed: 4.2,
        twinkleRate: 2.1,
      },
      {
        count: isMobileInit ? 130 : 260,
        size: 0.12,
        darkColor: new THREE.Color(0xe59a3c),
        lightColor: new THREE.Color(0xa84b08),
        darkOpacity: 0.64,
        lightOpacity: 0.48,
        spreadZ: [-10, -4] as const,
        speed: 7.0,
        twinkleRate: 2.8,
      },
    ];

    const starLayers: {
      points: THREE.Points;
      mat: THREE.PointsMaterial;
      speed: number;
      darkColor: THREE.Color;
      lightColor: THREE.Color;
      darkOpacity: number;
      lightOpacity: number;
      twinkleRate: number;
    }[] = [];

    for (const cfg of starConfigs) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(cfg.count * 3);
      for (let i = 0; i < cfg.count; i++) {
        positions[i * 3] = (starRand() - 0.5) * 34;
        positions[i * 3 + 1] = (starRand() - 0.5) * 30;
        positions[i * 3 + 2] =
          cfg.spreadZ[0] + starRand() * (cfg.spreadZ[1] - cfg.spreadZ[0]);
      }
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const mat = new THREE.PointsMaterial({
        size: cfg.size,
        color: currentTheme === "light" ? cfg.lightColor.clone() : cfg.darkColor.clone(),
        map: starTexture ?? undefined,
        transparent: true,
        opacity: currentTheme === "light" ? cfg.lightOpacity : cfg.darkOpacity,
        depthWrite: false,
        blending: currentTheme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);
      starLayers.push({
        points,
        mat,
        speed: cfg.speed,
        darkColor: cfg.darkColor,
        lightColor: cfg.lightColor,
        darkOpacity: cfg.darkOpacity,
        lightOpacity: cfg.lightOpacity,
        twinkleRate: cfg.twinkleRate,
      });
      disposableGeometries.push(geo);
      disposableMaterials.push(mat);
    }

    const meteorGeo = new THREE.BufferGeometry();
    meteorGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([0, 0, 0, -1.6, 0.55, 0], 3)
    );
    const meteorMat = new THREE.LineBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const meteorLine = new THREE.Line(meteorGeo, meteorMat);
    meteorLine.position.set(0, 0, -14);
    scene.add(meteorLine);
    disposableGeometries.push(meteorGeo);
    disposableMaterials.push(meteorMat);

    const meteorState = {
      active: false,
      age: 0,
      duration: 0.85,
      cooldown: 4.5,
      startX: 6,
      startY: 5,
      vx: -11,
      vy: -3.8,
    };

    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0, -5.8);

    const outerRingDark = new THREE.Color(0xf4f4f5);
    const outerRingLight = new THREE.Color(0x0f172a);
    const innerRingDark = new THREE.Color(0xe59a3c);
    const innerRingLight = new THREE.Color(0xa84b08);

    const outerRingGeo = new THREE.TorusGeometry(4.8, 0.007, 8, 128);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: currentTheme === "light" ? outerRingLight.clone() : outerRingDark.clone(),
      transparent: true,
      opacity: currentTheme === "light" ? 0.14 : 0.08,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(1.2, 0.3, 0.12);

    const innerRingGeo = new THREE.TorusGeometry(3.4, 0.008, 8, 128);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: currentTheme === "light" ? innerRingLight.clone() : innerRingDark.clone(),
      transparent: true,
      opacity: currentTheme === "light" ? 0.28 : 0.15,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.set(1.38, -0.4, 0.35);

    const ticksGeo = createDegreeTicksGeometry(4.86, 72, 0.1, 0.24);
    const ticksMat = new THREE.LineBasicMaterial({
      color: currentTheme === "light" ? 0x334155 : 0xf4f4f5,
      transparent: true,
      opacity: currentTheme === "light" ? 0.24 : 0.07,
      depthWrite: false,
    });
    const degreeTicks = new THREE.LineSegments(ticksGeo, ticksMat);
    degreeTicks.rotation.copy(outerRing.rotation);

    ringGroup.add(outerRing, innerRing, degreeTicks);
    scene.add(ringGroup);
    disposableGeometries.push(outerRingGeo, innerRingGeo, ticksGeo);
    disposableMaterials.push(outerRingMat, innerRingMat, ticksMat);

    const crosshairsGeo = createCrosshairsGeometry(isMobileInit ? 14 : 28);
    const crosshairsMat = new THREE.LineBasicMaterial({
      color: currentTheme === "light" ? 0x475569 : 0x94a3b8,
      transparent: true,
      opacity: currentTheme === "light" ? 0.26 : 0.05,
      depthWrite: false,
    });
    const crosshairs = new THREE.LineSegments(crosshairsGeo, crosshairsMat);
    scene.add(crosshairs);
    disposableGeometries.push(crosshairsGeo);
    disposableMaterials.push(crosshairsMat);

    // =========================================================================
    // LAYER 2: Hero Curved Planetary Horizon (Custom GLSL Fresnel Atmosphere)
    // =========================================================================
    const horizonGroup = new THREE.Group();
    const horizonRadius = 9.0;
    const horizonGeo = new THREE.SphereGeometry(horizonRadius, 72, 48);

    const horizonUniforms = {
      uLightDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
      uMix: { value: themeMix },
      uTime: { value: 0 },
      uOpacity: { value: 1.0 },
    };

    const horizonMat = new THREE.ShaderMaterial({
      uniforms: horizonUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vNormalView = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uLightDir;
        uniform float uMix;
        uniform float uTime;
        uniform float uOpacity;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec2 vUv;

        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(uLightDir);

          float ndotl = dot(N, L);
          float daySide = smoothstep(-0.22, 0.72, ndotl);
          float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.1);
          float rimTight = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 6.0);

          float cloud1 = sin(vUv.y * 28.0 + sin(vUv.x * 10.0 + uTime * 0.04) * 1.4) * 0.5 + 0.5;
          float cloud2 = sin(vUv.y * 54.0 - vUv.x * 16.0 - uTime * 0.025) * 0.5 + 0.5;
          float clouds = smoothstep(0.48, 0.85, cloud1 * 0.65 + cloud2 * 0.35);

          vec3 darkShadow = vec3(0.024, 0.032, 0.055);
          vec3 darkLit = vec3(0.085, 0.135, 0.22);
          vec3 darkBody = mix(darkShadow, darkLit, daySide);
          darkBody += vec3(0.16, 0.22, 0.32) * clouds * daySide * 0.26;
          vec3 darkRimCol = mix(vec3(0.22, 0.58, 0.92), vec3(0.90, 0.60, 0.24), clamp(daySide * 1.1, 0.0, 1.0));
          vec3 darkFinal = darkBody + darkRimCol * (fresnel * 0.95 + rimTight * 0.65);
          float darkAlpha = clamp(0.84 + fresnel * 0.16, 0.0, 0.96);

          vec3 lightShadow = vec3(0.54, 0.64, 0.78);
          vec3 lightLit = vec3(0.76, 0.84, 0.93);
          vec3 lightBody = mix(lightShadow, lightLit, daySide);
          lightBody += vec3(0.98, 0.99, 1.0) * clouds * daySide * 0.34;
          vec3 lightRimCol = mix(vec3(0.18, 0.42, 0.78), vec3(0.66, 0.30, 0.04), rimTight * 0.55);
          vec3 lightFinal = mix(lightBody, lightRimCol, fresnel * 0.72);
          float lightAlpha = clamp(0.26 + fresnel * 0.56 + rimTight * 0.16, 0.0, 0.88);

          vec3 col = mix(darkFinal, lightFinal, uMix);
          float alpha = mix(darkAlpha, lightAlpha, uMix) * uOpacity;

          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
    horizonGroup.add(horizonMesh);

    const atmoGeo = new THREE.SphereGeometry(horizonRadius * 1.022, 64, 40);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uMix: horizonUniforms.uMix,
        uOpacity: horizonUniforms.uOpacity,
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vNormalView = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uMix;
        uniform float uOpacity;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 4.2);
          vec3 darkGlow = vec3(0.32, 0.68, 0.98);
          vec3 lightGlow = vec3(0.20, 0.46, 0.82);
          vec3 col = mix(darkGlow, lightGlow, uMix);
          float alpha = rim * mix(0.55, 0.38, uMix) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    horizonGroup.add(atmoMesh);

    horizonGroup.position.set(-2.4, -11.9, -12.5);
    scene.add(horizonGroup);
    disposableGeometries.push(horizonGeo, atmoGeo);
    disposableMaterials.push(horizonMat, atmoMat);

    // =========================================================================
    // LAYER 3: Mid-Scroll Procedural Cratered Moon + Orbiting Micro-Satellite
    // =========================================================================
    const moonGroup = new THREE.Group();
    const moonTextures = createMoonTextures();
    if (moonTextures) {
      disposableTextures.push(moonTextures.map, moonTextures.bumpMap);
    }

    const moonGeo = new THREE.SphereGeometry(1.12, 48, 48);
    const moonMat = new THREE.MeshStandardMaterial({
      map: moonTextures?.map ?? null,
      bumpMap: moonTextures?.bumpMap ?? null,
      bumpScale: 0.038,
      color: 0xd8dee9,
      roughness: 0.92,
      metalness: 0.04,
      envMapIntensity: currentTheme === "light" ? 0.32 : 0.42,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonGroup.add(moonMesh);

    const satOrbitPts: THREE.Vector3[] = [];
    const satOrbitR = 1.62;
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      satOrbitPts.push(new THREE.Vector3(Math.cos(a) * satOrbitR, 0, Math.sin(a) * satOrbitR));
    }
    const satOrbitGeo = new THREE.BufferGeometry().setFromPoints(satOrbitPts);
    const satOrbitMat = new THREE.LineBasicMaterial({
      color: currentTheme === "light" ? 0x475569 : 0xe59a3c,
      transparent: true,
      opacity: currentTheme === "light" ? 0.34 : 0.28,
      depthWrite: false,
    });
    const satOrbitLoop = new THREE.LineLoop(satOrbitGeo, satOrbitMat);

    const satTiltGroup = new THREE.Group();
    satTiltGroup.rotation.set(0.46, 0.25, -0.28);
    satTiltGroup.add(satOrbitLoop);

    const satCraft = new THREE.Group();
    const satBodyGeo = new THREE.BoxGeometry(0.11, 0.08, 0.11);
    const satBodyMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.72,
      roughness: 0.28,
    });
    const satBody = new THREE.Mesh(satBodyGeo, satBodyMat);

    const satPanelGeo = new THREE.BoxGeometry(0.36, 0.012, 0.1);
    const satPanelMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.45,
      roughness: 0.25,
    });
    const satLeftPanel = new THREE.Mesh(satPanelGeo, satPanelMat);
    satLeftPanel.position.x = -0.26;
    const satRightPanel = new THREE.Mesh(satPanelGeo, satPanelMat);
    satRightPanel.position.x = 0.26;

    const satBeaconGeo = new THREE.SphereGeometry(0.026, 10, 10);
    const satBeaconMat = new THREE.MeshBasicMaterial({ color: 0xe59a3c });
    const satBeacon = new THREE.Mesh(satBeaconGeo, satBeaconMat);
    satBeacon.position.y = 0.068;

    satCraft.add(satBody, satLeftPanel, satRightPanel, satBeacon);
    satTiltGroup.add(satCraft);
    moonGroup.add(satTiltGroup);

    moonGroup.position.set(5.2, -9.0, -8.0);
    scene.add(moonGroup);
    disposableGeometries.push(moonGeo, satOrbitGeo, satBodyGeo, satPanelGeo, satBeaconGeo);
    disposableMaterials.push(moonMat, satOrbitMat, satBodyMat, satPanelMat, satBeaconMat);

    // =========================================================================
    // LAYER 4: Lower-Scroll Tilted Ringed Planet
    // =========================================================================
    const saturnGroup = new THREE.Group();
    const gasTex = createGasPlanetTexture();
    const ringTex = createPlanetRingTexture();
    if (gasTex) disposableTextures.push(gasTex);
    if (ringTex) disposableTextures.push(ringTex);

    const saturnGeo = new THREE.SphereGeometry(1.22, 48, 48);
    const saturnMat = new THREE.MeshStandardMaterial({
      map: gasTex ?? null,
      roughness: 0.86,
      metalness: 0.05,
      envMapIntensity: currentTheme === "light" ? 0.34 : 0.44,
    });
    const saturnMesh = new THREE.Mesh(saturnGeo, saturnMat);

    const ringInner = 1.62;
    const ringOuter = 2.88;
    const saturnRingGeo = new THREE.RingGeometry(ringInner, ringOuter, 96, 1);
    const rPos = saturnRingGeo.attributes.position;
    const rUv = saturnRingGeo.attributes.uv;
    const tmpVec = new THREE.Vector3();
    for (let i = 0; i < rPos.count; i++) {
      tmpVec.fromBufferAttribute(rPos, i);
      const u = (tmpVec.length() - ringInner) / (ringOuter - ringInner);
      rUv.setXY(i, u, 0.5);
    }
    rUv.needsUpdate = true;

    const saturnRingMat = new THREE.MeshBasicMaterial({
      map: ringTex ?? null,
      transparent: true,
      opacity: currentTheme === "light" ? 0.88 : 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const saturnRingMesh = new THREE.Mesh(saturnRingGeo, saturnRingMat);
    saturnRingMesh.rotation.x = Math.PI / 2;

    saturnGroup.add(saturnMesh, saturnRingMesh);
    saturnGroup.rotation.set(0.38, 0.18, -0.32);
    saturnGroup.position.set(-5.6, -12.0, -9.5);
    scene.add(saturnGroup);
    disposableGeometries.push(saturnGeo, saturnRingGeo);
    disposableMaterials.push(saturnMat, saturnRingMat);

    // =========================================================================
    // LAYER 5: Cold-Gas RCS Backpack Thruster Puffs (Fires on Transit & Spin)
    // =========================================================================
    const RCS_COUNT = 32;
    const rcsPositions = new Float32Array(RCS_COUNT * 3);
    const rcsPool: {
      active: boolean;
      age: number;
      life: number;
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
    }[] = [];

    for (let i = 0; i < RCS_COUNT; i++) {
      rcsPositions[i * 3 + 2] = -999;
      rcsPool.push({ active: false, age: 0, life: 0.6, x: 0, y: 0, z: -999, vx: 0, vy: 0, vz: 0 });
    }

    const rcsGeo = new THREE.BufferGeometry();
    const rcsAttr = new THREE.BufferAttribute(rcsPositions, 3);
    rcsGeo.setAttribute("position", rcsAttr);

    const rcsDarkCol = new THREE.Color(0xe2e8f0);
    const rcsLightCol = new THREE.Color(0x64748b);
    const rcsMat = new THREE.PointsMaterial({
      size: 0.15,
      color: currentTheme === "light" ? rcsLightCol.clone() : rcsDarkCol.clone(),
      map: starTexture ?? undefined,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: currentTheme === "light" ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    const rcsPoints = new THREE.Points(rcsGeo, rcsMat);
    rcsPoints.frustumCulled = false;
    scene.add(rcsPoints);
    disposableGeometries.push(rcsGeo);
    disposableMaterials.push(rcsMat);

    let rcsCursor = 0;
    let rcsEmitCooldown = 0;
    const spawnRcsPuff = (ox: number, oy: number, oz: number, vx: number, vy: number) => {
      const p = rcsPool[rcsCursor];
      rcsCursor = (rcsCursor + 1) % RCS_COUNT;
      p.active = true;
      p.age = 0;
      p.life = 0.42 + Math.random() * 0.28;
      p.x = ox + (Math.random() - 0.5) * 0.14;
      p.y = oy + (Math.random() - 0.5) * 0.12;
      p.z = oz - 0.26;
      p.vx = vx + (Math.random() - 0.5) * 0.42;
      p.vy = vy + (Math.random() - 0.5) * 0.35;
      p.vz = -0.35 - Math.random() * 0.3;
    };

    // =========================================================================
    // LAYER 6: DOM-Docked Articulated 3D Astronaut (Soft-Rig + Section Gaze)
    // =========================================================================
    const astroPivot = new THREE.Group();
    astroPivot.scale.setScalar(0.001);
    scene.add(astroPivot);

    const astroRigUniforms: AstroRigUniforms = {
      uTime: { value: 0 },
      uHeadYaw: { value: 0 },
      uHeadPitch: { value: 0 },
      uHeadTilt: { value: 0 },
      uWaveAmp: { value: prefersReduced ? 0 : 1 },
      uBreathAmp: { value: prefersReduced ? 0 : 1 },
      uLegAmp: { value: prefersReduced ? 0 : 1 },
      uBoundsCenter: { value: new THREE.Vector3(0, 0, 0) },
      uBoundsHalf: { value: new THREE.Vector3(0.5, 0.5, 0.5) },
    };

    let disposed = false;
    let modelReady = false;
    let entryScale = 0.001;
    let entrySpin = prefersReduced ? 0 : -Math.PI * 1.5;
    let loadedRoot: THREE.Object3D | null = null;
    const astroStdMaterials: THREE.MeshStandardMaterial[] = [];
    let mixer: THREE.AnimationMixer | null = null;
    let headBone: THREE.Bone | null = null;

    const ticksDarkCol = new THREE.Color(0xf4f4f5);
    const ticksLightCol = new THREE.Color(0x334155);
    const crossDarkCol = new THREE.Color(0x94a3b8);
    const crossLightCol = new THREE.Color(0x475569);
    const satOrbitDarkCol = new THREE.Color(0xe59a3c);
    const satOrbitLightCol = new THREE.Color(0x475569);

    const applySceneTheme = (mix: number, isLightBlend: boolean) => {
      renderer.toneMappingExposure = 1.08 + (0.98 - 1.08) * mix;

      keyLight.color.lerpColors(keyDarkColor, keyLightColor, mix);
      keyLight.intensity = 1.65 + (1.9 - 1.65) * mix;

      softFill.color.lerpColors(fillDarkColor, fillLightColor, mix);
      softFill.intensity = 0.65 + (0.34 - 0.65) * mix;

      warmRim.color.lerpColors(rimDarkColor, rimLightColor, mix);
      warmRim.intensity = 1.45 + (1.18 - 1.45) * mix;

      const envInt = 0.95 + (0.62 - 0.95) * mix;
      for (const m of astroStdMaterials) {
        m.envMapIntensity = envInt;
      }

      moonMat.envMapIntensity = 0.42 + (0.28 - 0.42) * mix;
      saturnMat.envMapIntensity = 0.44 + (0.32 - 0.44) * mix;
      saturnRingMat.opacity = 0.78 + (0.88 - 0.78) * mix;
      horizonUniforms.uMix.value = mix;

      const targetBlend = isLightBlend ? THREE.NormalBlending : THREE.AdditiveBlending;
      for (const layer of starLayers) {
        layer.mat.color.lerpColors(layer.darkColor, layer.lightColor, mix);
        layer.mat.opacity =
          layer.darkOpacity + (layer.lightOpacity - layer.darkOpacity) * mix;
        if (layer.mat.blending !== targetBlend) {
          layer.mat.blending = targetBlend;
          layer.mat.needsUpdate = true;
        }
      }

      rcsMat.color.lerpColors(rcsDarkCol, rcsLightCol, mix);
      if (rcsMat.blending !== targetBlend) {
        rcsMat.blending = targetBlend;
        rcsMat.needsUpdate = true;
      }

      outerRingMat.color.lerpColors(outerRingDark, outerRingLight, mix);
      outerRingMat.opacity = 0.08 + (0.14 - 0.08) * mix;

      innerRingMat.color.lerpColors(innerRingDark, innerRingLight, mix);
      innerRingMat.opacity = 0.15 + (0.28 - 0.15) * mix;

      ticksMat.color.lerpColors(ticksDarkCol, ticksLightCol, mix);
      ticksMat.opacity = 0.07 + (0.24 - 0.07) * mix;

      crosshairsMat.color.lerpColors(crossDarkCol, crossLightCol, mix);
      crosshairsMat.opacity = 0.05 + (0.26 - 0.05) * mix;

      satOrbitMat.color.lerpColors(satOrbitDarkCol, satOrbitLightCol, mix);
      satOrbitMat.opacity = 0.28 + (0.36 - 0.28) * mix;
    };

    applySceneTheme(themeMix, currentTheme === "light");

    let dockElements: HTMLElement[] = [];
    const refreshDocks = () => {
      dockElements = Array.from(document.querySelectorAll<HTMLElement>("[data-astro-dock]"));
    };
    refreshDocks();

    const getVisibleWorldBounds = (zPlane = 0) => {
      const dist = Math.max(1, camera.position.z - zPlane);
      const worldH = 2 * Math.tan((camera.fov * Math.PI) / 360) * dist;
      const worldW = worldH * camera.aspect;
      return { worldW, worldH };
    };

    const measureDock = (
      el: HTMLElement,
      index: number,
      worldW: number,
      worldH: number
    ): DockMetrics => {
      const rect = el.getBoundingClientRect();
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const x = ((cx / vw) * 2 - 1) * (worldW / 2);
      const y = -(((cy / vh) * 2 - 1) * (worldH / 2));

      const dockWorldW = (rect.width / vw) * worldW;
      const dockWorldH = (rect.height / vh) * worldH;
      const fitScale = Math.min(Math.max(Math.min(dockWorldW, dockWorldH) * 0.5, 0.44), 1.08);

      const name = el.dataset.astroDock || `dock-${index}`;
      const wave = el.dataset.astroWave === "true";
      const yaw = Number.parseFloat(el.dataset.astroYaw || "0") || 0;
      const intent = getSectionGazeIntent(name, yaw);
      const onScreen = rect.bottom > 48 && rect.top < vh - 48;

      return {
        index,
        name,
        wave,
        x,
        y,
        scale: fitScale,
        yaw,
        gazeYaw: intent.yaw,
        gazePitch: intent.pitch,
        gazeTilt: intent.tilt,
        centerY: cy,
        onScreen,
      };
    };

    const resolveTargetPose = () => {
      if (dockElements.length === 0) refreshDocks();
      const { worldW, worldH } = getVisibleWorldBounds(0);
      const vh = Math.max(1, window.innerHeight);
      const vpCenterY = vh * 0.48;

      if (dockElements.length === 0) {
        return {
          x: 0,
          y: 0,
          z: 0,
          scale: 0.72,
          baseYaw: 0,
          bodyGazeYaw: 0,
          headGazeYaw: 0,
          headGazePitch: 0,
          headGazeTilt: 0,
          wave: 0.6,
          roll: 0,
          pitch: 0,
          dockName: "default",
          inTransit: false,
        };
      }

      const measured = dockElements.map((el, idx) => measureDock(el, idx, worldW, worldH));
      const visible = measured.filter((m) => m.onScreen);

      if (visible.length === 1) {
        const d = visible[0];
        return {
          x: d.x,
          y: d.y,
          z: 0,
          scale: d.scale,
          baseYaw: d.index * Math.PI * 2,
          bodyGazeYaw: d.gazeYaw * 0.52,
          headGazeYaw: d.gazeYaw * 0.48,
          headGazePitch: d.gazePitch,
          headGazeTilt: d.gazeTilt,
          wave: d.wave ? 1.0 : 0.0,
          roll: -d.gazeYaw * 0.05,
          pitch: d.gazePitch * 0.45,
          dockName: d.name,
          inTransit: false,
        };
      }

      if (visible.length > 1) {
        let totalW = 0;
        let bx = 0;
        let by = 0;
        let bScale = 0;
        let bBaseYaw = 0;
        let bGazeYaw = 0;
        let bGazePitch = 0;
        let bGazeTilt = 0;
        let bWave = 0;
        let primary = visible[0];
        let bestDist = Infinity;

        for (const d of visible) {
          const dist = Math.abs(d.centerY - vpCenterY);
          if (dist < bestDist) {
            bestDist = dist;
            primary = d;
          }
          const w = 1 / Math.max(40, dist);
          totalW += w;
          bx += d.x * w;
          by += d.y * w;
          bScale += d.scale * w;
          bBaseYaw += d.index * Math.PI * 2 * w;
          bGazeYaw += d.gazeYaw * w;
          bGazePitch += d.gazePitch * w;
          bGazeTilt += d.gazeTilt * w;
          bWave += (d.wave ? 1 : 0) * w;
        }
        const gYaw = bGazeYaw / totalW;
        const gPitch = bGazePitch / totalW;
        return {
          x: bx / totalW,
          y: by / totalW,
          z: 0,
          scale: bScale / totalW,
          baseYaw: bBaseYaw / totalW,
          bodyGazeYaw: gYaw * 0.52,
          headGazeYaw: gYaw * 0.48,
          headGazePitch: gPitch,
          headGazeTilt: bGazeTilt / totalW,
          wave: bWave / totalW,
          roll: -gYaw * 0.05,
          pitch: gPitch * 0.45,
          dockName: primary.name,
          inTransit: false,
        };
      }

      let prev = measured[0];
      let next = measured[measured.length - 1];
      for (let i = 0; i < measured.length - 1; i++) {
        if (measured[i].centerY <= vpCenterY && measured[i + 1].centerY >= vpCenterY) {
          prev = measured[i];
          next = measured[i + 1];
          break;
        }
      }
      if (vpCenterY < measured[0].centerY) {
        const d = measured[0];
        return {
          x: d.x,
          y: d.y,
          z: 0,
          scale: d.scale,
          baseYaw: 0,
          bodyGazeYaw: d.gazeYaw * 0.52,
          headGazeYaw: d.gazeYaw * 0.48,
          headGazePitch: d.gazePitch,
          headGazeTilt: d.gazeTilt,
          wave: d.wave ? 1 : 0,
          roll: -d.gazeYaw * 0.05,
          pitch: d.gazePitch * 0.45,
          dockName: d.name,
          inTransit: false,
        };
      }
      if (vpCenterY > measured[measured.length - 1].centerY) {
        const d = measured[measured.length - 1];
        return {
          x: d.x,
          y: d.y,
          z: 0,
          scale: d.scale,
          baseYaw: d.index * Math.PI * 2,
          bodyGazeYaw: d.gazeYaw * 0.52,
          headGazeYaw: d.gazeYaw * 0.48,
          headGazePitch: d.gazePitch,
          headGazeTilt: d.gazeTilt,
          wave: d.wave ? 1 : 0,
          roll: -d.gazeYaw * 0.05,
          pitch: d.gazePitch * 0.45,
          dockName: d.name,
          inTransit: false,
        };
      }

      const span = Math.max(1, next.centerY - prev.centerY);
      const u = Math.min(1, Math.max(0, (vpCenterY - prev.centerY) / span));
      const s = u * u * (3 - 2 * u);
      const arc = Math.sin(s * Math.PI);
      const dx = next.x - prev.x;

      const prevBase = prev.index * Math.PI * 2;
      const nextBase = next.index * Math.PI * 2;
      const gYaw = prev.gazeYaw + (next.gazeYaw - prev.gazeYaw) * s;
      const gPitch = prev.gazePitch + (next.gazePitch - prev.gazePitch) * s;
      const gTilt = prev.gazeTilt + (next.gazeTilt - prev.gazeTilt) * s;

      return {
        x: prev.x + dx * s,
        y: (0.16 - u * 0.32) * (worldH * 0.18),
        z: -1.55 * arc,
        scale: (prev.scale + (next.scale - prev.scale) * s) * (1 - 0.14 * arc),
        baseYaw: prevBase + (nextBase - prevBase) * s,
        bodyGazeYaw: gYaw * 0.45,
        headGazeYaw: gYaw * 0.42 + Math.sign(dx) * 0.14 * arc,
        headGazePitch: gPitch + 0.08 * arc,
        headGazeTilt: gTilt,
        wave: 0,
        roll: -Math.sign(dx) * 0.19 * arc,
        pitch: 0.12 * arc,
        dockName: "transit",
        inTransit: true,
      };
    };

    const updateCelestialBodies = (scrollP: number, time: number, px: number, py: number) => {
      const mobile = window.innerWidth < 768;

      const hBounds = getVisibleWorldBounds(-12.5);
      const horizonFade = 1 - Math.min(1, Math.max(0, (scrollP - 0.06) / 0.28));
      horizonUniforms.uTime.value = time;
      horizonUniforms.uOpacity.value = horizonFade;
      horizonGroup.visible = horizonFade > 0.01;
      horizonGroup.position.set(
        -Math.min(hBounds.worldW * 0.22, 3.8) - px * 0.28,
        -11.75 - scrollP * 7.5 + py * 0.16,
        -12.5
      );
      horizonMesh.rotation.y = time * 0.022;

      const mBounds = getVisibleWorldBounds(-8.0);
      const moonX = mobile
        ? mBounds.worldW * 0.28
        : Math.min(mBounds.worldW * 0.36, 6.2);
      const moonY = (scrollP - 0.37) * 19.5;
      moonGroup.scale.setScalar(mobile ? 0.68 : 1.0);
      moonGroup.position.set(moonX - px * 0.22, moonY + py * 0.14, -8.0);
      moonMesh.rotation.y = time * 0.065;

      const satAngle = time * 0.55 + scrollP * 4.5;
      satCraft.position.set(
        Math.cos(satAngle) * satOrbitR,
        0,
        Math.sin(satAngle) * satOrbitR
      );
      satCraft.rotation.y = -satAngle;

      const sBounds = getVisibleWorldBounds(-9.5);
      const saturnX = mobile
        ? -sBounds.worldW * 0.26
        : -Math.min(sBounds.worldW * 0.35, 6.5);
      const saturnY = (scrollP - 0.78) * 18.5;
      saturnGroup.scale.setScalar(mobile ? 0.66 : 1.0);
      saturnGroup.position.set(saturnX - px * 0.26, saturnY + py * 0.14, -9.5);
      saturnMesh.rotation.y = time * 0.045;
      saturnRingMesh.rotation.z = time * 0.015;
    };

    const initial = resolveTargetPose();
    const state = {
      x: initial.x,
      y: initial.y,
      z: initial.z,
      scale: initial.scale,
      baseYaw: initial.baseYaw,
      bodyGazeYaw: initial.bodyGazeYaw,
      headYaw: initial.headGazeYaw,
      headPitch: initial.headGazePitch,
      headTilt: initial.headGazeTilt,
      waveAmp: initial.wave,
      roll: initial.roll,
      pitch: initial.pitch,
      settleImpulse: 0,
      lastDock: initial.dockName,
    };
    astroPivot.position.set(state.x, state.y, state.z);
    astroPivot.rotation.set(state.pitch, state.baseYaw + state.bodyGazeYaw + entrySpin, state.roll);
    updateCelestialBodies(0, 0, 0, 0);

    const loader = new GLTFLoader();
    loader.load(
      "/models/astronaut.glb",
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const normalizeScale = 1.95 / maxDim;
        model.scale.setScalar(normalizeScale);
        model.position.set(
          -center.x * normalizeScale,
          -center.y * normalizeScale,
          -center.z * normalizeScale
        );

        let hasRiggedSkeleton = false;
        model.traverse((obj) => {
          const bone = obj as THREE.Bone;
          if (bone.isBone) {
            hasRiggedSkeleton = true;
            if (!headBone && /head|neck/i.test(bone.name)) {
              headBone = bone;
            }
          }

          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          if (mesh.geometry) {
            mesh.geometry.computeBoundingBox();
            if (mesh.geometry.boundingBox) {
              const gCenter = new THREE.Vector3();
              const gSize = new THREE.Vector3();
              mesh.geometry.boundingBox.getCenter(gCenter);
              mesh.geometry.boundingBox.getSize(gSize);
              astroRigUniforms.uBoundsCenter.value.copy(gCenter);
              astroRigUniforms.uBoundsHalf.value.copy(gSize).multiplyScalar(0.5);
            }
          }

          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const std = mat as THREE.MeshStandardMaterial;
            if (std && "envMapIntensity" in std) {
              std.envMapIntensity = currentTheme === "light" ? 0.62 : 0.95;
              astroStdMaterials.push(std);
            }
          }
        });

        // Apply zero-dependency procedural vertex soft-rig when using unrigged GLB
        if (!hasRiggedSkeleton && !prefersReduced) {
          for (const std of astroStdMaterials) {
            attachProceduralAstroRig(std, astroRigUniforms);
          }
        }

        const alignGroup = new THREE.Group();
        alignGroup.add(model);
        alignGroup.rotation.y = -Math.PI / 2;

        astroPivot.add(alignGroup);
        loadedRoot = model;
        modelReady = true;

        if (gltf.animations.length > 0 && !prefersReduced) {
          mixer = new THREE.AnimationMixer(model);
          const action = mixer.clipAction(gltf.animations[0]);
          action.play();
        }

        if (prefersReduced) {
          entryScale = 1;
          entrySpin = 0;
          astroPivot.rotation.set(state.pitch, state.baseYaw + state.bodyGazeYaw, state.roll);
          astroPivot.scale.setScalar(state.scale);
          renderer.render(scene, camera);
        }
      },
      undefined,
      () => {
        // Keep procedural space environment active even if GLB fails
      }
    );

    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ theme: ThemeMode; spin?: boolean }>).detail;
      currentTheme = detail?.theme ?? getTheme();
      targetThemeMix = currentTheme === "light" ? 1 : 0;

      if (detail?.spin && !prefersReduced) {
        themeSpin += currentTheme === "light" ? Math.PI * 2 : -Math.PI * 2;
        for (let i = 0; i < 6; i++) {
          spawnRcsPuff(state.x, state.y - 0.1, state.z, (Math.random() - 0.5) * 0.9, -0.35);
        }
      }

      if (prefersReduced) {
        themeMix = targetThemeMix;
        applySceneTheme(themeMix, currentTheme === "light");
        renderer.render(scene, camera);
      }
    };

    const pointer = {
      x: 0,
      y: 0,
      smoothX: 0,
      smoothY: 0,
      lastMoveTs: 0,
      attention: 0,
    };
    let smoothScrollProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointer.lastMoveTs = performance.now();
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const mobile = w < 768;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
      renderer.setSize(w, h);
      refreshDocks();
      if (prefersReduced) {
        const snap = resolveTargetPose();
        astroPivot.position.set(snap.x, snap.y, snap.z);
        astroPivot.rotation.set(snap.pitch, snap.baseYaw + snap.bodyGazeYaw, snap.roll);
        astroPivot.scale.setScalar(snap.scale * entryScale);
        updateCelestialBodies(smoothScrollProgress, 0, 0, 0);
        renderer.render(scene, camera);
      }
    };

    window.addEventListener("akm-theme-change", onThemeChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const tick = (time: number, deltaTime: number) => {
      if (disposed || document.hidden) return;

      const dt = Math.min(Math.max(deltaTime / 1000, 0.001), 0.05);
      const posDamp = 1 - Math.exp(-7.2 * dt);
      const bodyDamp = 1 - Math.exp(-4.0 * dt);
      const headDamp = 1 - Math.exp(-8.8 * dt);
      const slowDamp = 1 - Math.exp(-4.8 * dt);

      if (mixer) mixer.update(dt);

      if (Math.abs(targetThemeMix - themeMix) > 0.001) {
        themeMix += (targetThemeMix - themeMix) * (1 - Math.exp(-6.5 * dt));
        applySceneTheme(themeMix, themeMix > 0.45);
      }

      if (Math.abs(themeSpin) > 0.001) {
        themeSpin += (0 - themeSpin) * (1 - Math.exp(-4.2 * dt));
      } else {
        themeSpin = 0;
      }

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      smoothScrollProgress += (targetProgress - smoothScrollProgress) * slowDamp;

      pointer.smoothX += (pointer.x - pointer.smoothX) * slowDamp;
      pointer.smoothY += (pointer.y - pointer.smoothY) * slowDamp;

      // Cursor curiosity fades smoothly back to section-reading focus after 2.4s idle
      const sinceMove = (performance.now() - pointer.lastMoveTs) / 1000;
      const targetAttention = pointer.lastMoveTs > 0 && sinceMove < 2.4 ? 1 : 0;
      pointer.attention += (targetAttention - pointer.attention) * (1 - Math.exp(-3.2 * dt));

      const target = resolveTargetPose();

      // Detect arrival at a new section dock -> gentle landing settle nod
      if (target.dockName !== state.lastDock && !target.inTransit) {
        state.settleImpulse = 1.0;
        state.lastDock = target.dockName;
      } else if (target.inTransit) {
        state.lastDock = "transit";
      }
      state.settleImpulse *= Math.exp(-3.8 * dt);

      const prevX = state.x;
      const prevY = state.y;

      state.x += (target.x - state.x) * posDamp;
      state.y += (target.y - state.y) * posDamp;
      state.z += (target.z - state.z) * posDamp;
      state.scale += (target.scale - state.scale) * posDamp;
      state.baseYaw += (target.baseYaw - state.baseYaw) * posDamp;

      // Compute live velocity for natural banking & RCS jetpack puffs
      const vx = (state.x - prevX) / dt;
      const vy = (state.y - prevY) / dt;
      const speed = Math.hypot(vx, vy);

      // Compute relative pointer angle from astronaut's screen position so he glances right at cursor
      const { worldW, worldH } = getVisibleWorldBounds(0);
      const astroScreenX = state.x / Math.max(0.1, worldW / 2);
      const astroScreenY = -state.y / Math.max(0.1, worldH / 2);
      const relPtrX = THREE.MathUtils.clamp(pointer.smoothX - astroScreenX, -1.2, 1.2);
      const relPtrY = THREE.MathUtils.clamp(pointer.smoothY - astroScreenY, -1.2, 1.2);

      // Periodic calm "check in with visitor -> back to reading section" micro-glance
      const glanceCycle = Math.max(0, Math.sin(time * 0.55) - 0.65) / 0.35;
      const sectionFocus = 1 - glanceCycle * 0.32;

      const desiredBodyGazeYaw =
        target.bodyGazeYaw * sectionFocus + relPtrX * 0.14 * pointer.attention;
      const desiredHeadYaw = THREE.MathUtils.clamp(
        target.headGazeYaw * sectionFocus +
          relPtrX * 0.22 * pointer.attention +
          Math.sin(time * 0.72) * 0.045,
        -0.32,
        0.32
      );
      const desiredHeadPitch = THREE.MathUtils.clamp(
        target.headGazePitch +
          relPtrY * 0.14 * pointer.attention +
          Math.sin(state.settleImpulse * Math.PI) * 0.09 +
          Math.sin(time * 1.15) * 0.025,
        -0.18,
        0.22
      );
      const desiredHeadTilt = THREE.MathUtils.clamp(
        target.headGazeTilt - relPtrX * 0.05 * pointer.attention + Math.cos(time * 0.9) * 0.025,
        -0.12,
        0.12
      );

      // Head leads quickly; torso follows with weightless zero-G lag
      state.headYaw += (desiredHeadYaw - state.headYaw) * headDamp;
      state.headPitch += (desiredHeadPitch - state.headPitch) * headDamp;
      state.headTilt += (desiredHeadTilt - state.headTilt) * headDamp;
      state.bodyGazeYaw += (desiredBodyGazeYaw - state.bodyGazeYaw) * bodyDamp;
      state.waveAmp += (target.wave - state.waveAmp) * bodyDamp;

      const bankRoll = THREE.MathUtils.clamp(-vx * 0.045, -0.22, 0.22);
      const bankPitch = THREE.MathUtils.clamp(-vy * 0.025, -0.14, 0.14);
      state.roll += (target.roll + bankRoll - state.roll) * bodyDamp;
      state.pitch += (target.pitch + bankPitch - state.pitch) * bodyDamp;

      if (modelReady) {
        const introDamp = 1 - Math.exp(-3.4 * dt);
        entryScale += (1 - entryScale) * (1 - Math.exp(-4.8 * dt));
        entrySpin += (0 - entrySpin) * introDamp;
      }

      const bobY = Math.sin(time * 1.55) * 0.068;
      const swayZ = Math.cos(time * 1.1) * 0.036;
      const spinLift = Math.sin(Math.min(Math.PI, Math.abs(themeSpin) * 0.5)) * 0.08;
      const settleDip = -Math.sin(state.settleImpulse * Math.PI) * 0.045;

      astroPivot.position.set(
        state.x + pointer.smoothX * 0.05,
        state.y + bobY + spinLift + settleDip - pointer.smoothY * 0.035,
        state.z
      );
      astroPivot.rotation.set(
        state.pitch + pointer.smoothY * 0.06 + spinLift * 0.65,
        state.baseYaw + state.bodyGazeYaw + entrySpin + themeSpin,
        state.roll + swayZ
      );
      astroPivot.scale.setScalar(state.scale * entryScale);

      // Drive procedural soft-rig uniforms (or real Head bone if a rigged GLB is swapped in later)
      astroRigUniforms.uTime.value = time;
      astroRigUniforms.uHeadYaw.value = state.headYaw;
      astroRigUniforms.uHeadPitch.value = state.headPitch;
      astroRigUniforms.uHeadTilt.value = state.headTilt;
      astroRigUniforms.uWaveAmp.value = state.waveAmp;

      if (headBone) {
        headBone.rotation.y = state.headYaw;
        headBone.rotation.x = state.headPitch;
        headBone.rotation.z = state.headTilt;
      }

      // Emit subtle cold-gas RCS jetpack puffs during rapid orbital burns
      rcsEmitCooldown -= dt;
      if (modelReady && (speed > 1.45 || Math.abs(themeSpin) > 0.45) && rcsEmitCooldown <= 0) {
        spawnRcsPuff(
          astroPivot.position.x - Math.sign(vx || 1) * 0.14 * state.scale,
          astroPivot.position.y - 0.08 * state.scale,
          astroPivot.position.z,
          -vx * 0.18,
          -vy * 0.18 - 0.12
        );
        rcsEmitCooldown = 0.055;
      }

      let rcsDirty = false;
      for (let i = 0; i < RCS_COUNT; i++) {
        const p = rcsPool[i];
        if (!p.active) continue;
        p.age += dt;
        if (p.age >= p.life) {
          p.active = false;
          rcsPositions[i * 3 + 2] = -999;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          p.vx *= 0.94;
          p.vy *= 0.94;
          rcsPositions[i * 3] = p.x;
          rcsPositions[i * 3 + 1] = p.y;
          rcsPositions[i * 3 + 2] = p.z;
        }
        rcsDirty = true;
      }
      if (rcsDirty) {
        rcsAttr.needsUpdate = true;
      }

      updateCelestialBodies(smoothScrollProgress, time, pointer.smoothX, pointer.smoothY);

      for (let i = 0; i < starLayers.length; i++) {
        const layer = starLayers[i];
        layer.points.position.y = smoothScrollProgress * layer.speed;
        layer.points.position.x = -pointer.smoothX * (0.1 + i * 0.1);
        layer.points.rotation.y = time * (0.006 + i * 0.003);
        const baseOp =
          layer.darkOpacity + (layer.lightOpacity - layer.darkOpacity) * themeMix;
        const twinkle = 1 + Math.sin(time * layer.twinkleRate + i * 2.1) * (0.1 * (1 - themeMix));
        layer.mat.opacity = Math.min(1, baseOp * twinkle);
      }

      crosshairs.position.y = smoothScrollProgress * 2.8;
      crosshairs.position.x = -pointer.smoothX * 0.14;

      if (themeMix < 0.35) {
        if (!meteorState.active) {
          meteorState.cooldown -= dt;
          if (meteorState.cooldown <= 0) {
            meteorState.active = true;
            meteorState.age = 0;
            meteorState.startX = 4 + Math.random() * 8;
            meteorState.startY = 2.5 + Math.random() * 4;
            meteorState.vx = -(9 + Math.random() * 5);
            meteorState.vy = -(2.8 + Math.random() * 2.2);
          }
        } else {
          meteorState.age += dt;
          const p = meteorState.age / meteorState.duration;
          if (p >= 1) {
            meteorState.active = false;
            meteorState.cooldown = 6.5 + Math.random() * 4.5;
            meteorMat.opacity = 0;
          } else {
            meteorLine.position.set(
              meteorState.startX + meteorState.vx * meteorState.age,
              meteorState.startY + meteorState.vy * meteorState.age,
              -14
            );
            meteorMat.opacity = Math.sin(p * Math.PI) * 0.62 * (1 - themeMix);
          }
        }
      } else {
        meteorMat.opacity = 0;
      }

      ringGroup.position.y = smoothScrollProgress * 1.2 - 0.4;
      const outerZ = 0.12 + time * 0.035 + smoothScrollProgress * 0.7;
      outerRing.rotation.z = outerZ;
      degreeTicks.rotation.z = outerZ;
      innerRing.rotation.z = 0.35 - time * 0.05 - smoothScrollProgress * 1.0;

      renderer.render(scene, camera);
    };

    if (prefersReduced) {
      renderer.render(scene, camera);
    } else {
      gsap.ticker.add(tick);
    }

    return () => {
      disposed = true;
      gsap.ticker.remove(tick);
      window.removeEventListener("akm-theme-change", onThemeChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      mixer?.stopAllAction();
      envTarget.dispose();
      disposableTextures.forEach((t) => t.dispose());
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());

      if (loadedRoot) {
        loadedRoot.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry?.dispose();
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach(disposeMaterial);
            } else if (mesh.material) {
              disposeMaterial(mesh.material);
            }
          }
        });
      }

      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}