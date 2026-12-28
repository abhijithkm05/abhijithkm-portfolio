import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { getTheme, type ThemeMode } from "../utils/theme";

interface DockMetrics {
  index: number;
  x: number;
  y: number;
  scale: number;
  yaw: number;
  centerY: number;
  onScreen: boolean;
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
  grad.addColorStop(0.28, "rgba(244, 244, 245, 0.72)");
  grad.addColorStop(0.65, "rgba(244, 244, 245, 0.12)");
  grad.addColorStop(1, "rgba(244, 244, 245, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function disposeMaterial(material: THREE.Material): void {
  const std = material as THREE.MeshStandardMaterial;
  std.map?.dispose();
  std.normalMap?.dispose();
  std.roughnessMap?.dispose();
  std.metalnessMap?.dispose();
  std.emissiveMap?.dispose();
  std.aoMap?.dispose();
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
    renderer.toneMappingExposure = currentTheme === "light" ? 0.96 : 1.08;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio IBL environment map for crisp vinyl & glossy visor highlights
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
      100
    );
    camera.position.set(0, 0, 6.2);

    const keyDarkColor = new THREE.Color(0xffffff);
    const keyLightColor = new THREE.Color(0xfffbeb);
    const fillDarkColor = new THREE.Color(0xdbeafe);
    const fillLightColor = new THREE.Color(0x94a3b8);
    const rimDarkColor = new THREE.Color(0xe59a3c);
    const rimLightColor = new THREE.Color(0xa84b08);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(4.2, 5.2, 6.8);

    const softFill = new THREE.DirectionalLight(0xdbeafe, 0.7);
    softFill.position.set(-4.2, -1.8, 5.0);

    const warmRim = new THREE.DirectionalLight(0xe59a3c, 1.45);
    warmRim.position.set(-4.5, 3.2, -3.5);

    scene.add(keyLight, softFill, warmRim);

    // 3-layer circular-sprite parallax starfield -> adapts to Stratosphere celestial chart dots
    const starTexture = createStarSpriteTexture();
    const starConfigs = [
      {
        count: isMobileInit ? 420 : 950,
        size: 0.05,
        darkColor: new THREE.Color(0xa1a1aa),
        lightColor: new THREE.Color(0x64748b),
        darkOpacity: 0.42,
        lightOpacity: 0.3,
        spreadZ: [-28, -14] as const,
        speed: 1.9,
      },
      {
        count: isMobileInit ? 280 : 620,
        size: 0.08,
        darkColor: new THREE.Color(0xf4f4f5),
        lightColor: new THREE.Color(0x334155),
        darkOpacity: 0.7,
        lightOpacity: 0.36,
        spreadZ: [-15, -6] as const,
        speed: 4.2,
      },
      {
        count: isMobileInit ? 120 : 240,
        size: 0.11,
        darkColor: new THREE.Color(0xe59a3c),
        lightColor: new THREE.Color(0xa84b08),
        darkOpacity: 0.58,
        lightOpacity: 0.44,
        spreadZ: [-9, -3] as const,
        speed: 7.2,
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
    }[] = [];
    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];

    for (const cfg of starConfigs) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(cfg.count * 3);
      for (let i = 0; i < cfg.count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 32;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
        positions[i * 3 + 2] =
          cfg.spreadZ[0] + Math.random() * (cfg.spreadZ[1] - cfg.spreadZ[0]);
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
      });
      disposableGeometries.push(geo);
      disposableMaterials.push(mat);
    }

    // Matte orbital trajectory rings -> crisp technical flight diagram vectors in Stratosphere
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0, -5.0);

    const outerRingDark = new THREE.Color(0xf4f4f5);
    const outerRingLight = new THREE.Color(0x0f172a);
    const innerRingDark = new THREE.Color(0xe59a3c);
    const innerRingLight = new THREE.Color(0xa84b08);

    const outerRingGeo = new THREE.TorusGeometry(4.6, 0.007, 8, 128);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: currentTheme === "light" ? outerRingLight.clone() : outerRingDark.clone(),
      transparent: true,
      opacity: currentTheme === "light" ? 0.11 : 0.08,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(1.2, 0.3, 0.12);

    const innerRingGeo = new THREE.TorusGeometry(3.3, 0.008, 8, 128);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: currentTheme === "light" ? innerRingLight.clone() : innerRingDark.clone(),
      transparent: true,
      opacity: currentTheme === "light" ? 0.24 : 0.14,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.set(1.38, -0.4, 0.35);

    ringGroup.add(outerRing, innerRing);
    scene.add(ringGroup);
    disposableGeometries.push(outerRingGeo, innerRingGeo);
    disposableMaterials.push(outerRingMat, innerRingMat);

    // Astronaut pivot container
    const astroPivot = new THREE.Group();
    astroPivot.scale.setScalar(0.001);
    scene.add(astroPivot);

    let disposed = false;
    let modelReady = false;
    let entryScale = 0.001;
    let entrySpin = prefersReduced ? 0 : -Math.PI * 1.5;
    let loadedRoot: THREE.Object3D | null = null;
    const astroStdMaterials: THREE.MeshStandardMaterial[] = [];
    let mixer: THREE.AnimationMixer | null = null;

    const applySceneTheme = (mix: number, isLightBlend: boolean) => {
      renderer.toneMappingExposure = 1.08 + (0.96 - 1.08) * mix;

      keyLight.color.lerpColors(keyDarkColor, keyLightColor, mix);
      keyLight.intensity = 1.6 + (1.85 - 1.6) * mix;

      softFill.color.lerpColors(fillDarkColor, fillLightColor, mix);
      softFill.intensity = 0.7 + (0.36 - 0.7) * mix;

      warmRim.color.lerpColors(rimDarkColor, rimLightColor, mix);
      warmRim.intensity = 1.45 + (1.2 - 1.45) * mix;

      const envInt = 0.95 + (0.62 - 0.95) * mix;
      for (const m of astroStdMaterials) {
        m.envMapIntensity = envInt;
      }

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

      outerRingMat.color.lerpColors(outerRingDark, outerRingLight, mix);
      outerRingMat.opacity = 0.08 + (0.11 - 0.08) * mix;

      innerRingMat.color.lerpColors(innerRingDark, innerRingLight, mix);
      innerRingMat.opacity = 0.14 + (0.24 - 0.14) * mix;
    };

    applySceneTheme(themeMix, currentTheme === "light");

    let dockElements: HTMLElement[] = [];
    const refreshDocks = () => {
      dockElements = Array.from(document.querySelectorAll<HTMLElement>("[data-astro-dock]"));
    };
    refreshDocks();

    const getVisibleWorldBounds = () => {
      const worldH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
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

      const yaw = Number.parseFloat(el.dataset.astroYaw || "0") || 0;
      const onScreen = rect.bottom > 48 && rect.top < vh - 48;

      return { index, x, y, scale: fitScale, yaw, centerY: cy, onScreen };
    };

    const resolveTargetPose = () => {
      if (dockElements.length === 0) refreshDocks();
      const { worldW, worldH } = getVisibleWorldBounds();
      const vh = Math.max(1, window.innerHeight);
      const vpCenterY = vh * 0.48;

      if (dockElements.length === 0) {
        return { x: 0, y: 0, z: 0, scale: 0.72, yaw: 0, roll: 0, pitch: 0 };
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
          yaw: d.index * Math.PI * 2 + d.yaw,
          roll: 0.02,
          pitch: 0.02,
        };
      }

      if (visible.length > 1) {
        let totalW = 0;
        let bx = 0;
        let by = 0;
        let bScale = 0;
        let bYaw = 0;

        for (const d of visible) {
          const dist = Math.abs(d.centerY - vpCenterY);
          const w = 1 / Math.max(40, dist);
          totalW += w;
          bx += d.x * w;
          by += d.y * w;
          bScale += d.scale * w;
          bYaw += (d.index * Math.PI * 2 + d.yaw) * w;
        }
        return {
          x: bx / totalW,
          y: by / totalW,
          z: 0,
          scale: bScale / totalW,
          yaw: bYaw / totalW,
          roll: 0.02,
          pitch: 0.02,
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
        return { x: d.x, y: d.y, z: 0, scale: d.scale, yaw: d.yaw, roll: 0.02, pitch: 0.02 };
      }
      if (vpCenterY > measured[measured.length - 1].centerY) {
        const d = measured[measured.length - 1];
        return {
          x: d.x,
          y: d.y,
          z: 0,
          scale: d.scale,
          yaw: d.index * Math.PI * 2 + d.yaw,
          roll: 0.02,
          pitch: 0.02,
        };
      }

      const span = Math.max(1, next.centerY - prev.centerY);
      const u = Math.min(1, Math.max(0, (vpCenterY - prev.centerY) / span));
      const s = u * u * (3 - 2 * u);
      const arc = Math.sin(s * Math.PI);
      const dx = next.x - prev.x;

      const prevYaw = prev.index * Math.PI * 2 + prev.yaw;
      const nextYaw = next.index * Math.PI * 2 + next.yaw;

      return {
        x: prev.x + dx * s,
        y: (0.16 - u * 0.32) * (worldH * 0.18),
        z: -1.55 * arc,
        scale: (prev.scale + (next.scale - prev.scale) * s) * (1 - 0.14 * arc),
        yaw: prevYaw + (nextYaw - prevYaw) * s,
        roll: -Math.sign(dx) * 0.14 * arc,
        pitch: 0.08 * arc,
      };
    };

    const initial = resolveTargetPose();
    const state = {
      x: initial.x,
      y: initial.y,
      z: initial.z,
      scale: initial.scale,
      yaw: initial.yaw,
      roll: initial.roll,
      pitch: initial.pitch,
    };
    astroPivot.position.set(state.x, state.y, state.z);
    astroPivot.rotation.set(state.pitch, state.yaw + entrySpin, state.roll);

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

        model.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const std = mat as THREE.MeshStandardMaterial;
            if (std && "envMapIntensity" in std) {
              std.envMapIntensity = currentTheme === "light" ? 0.62 : 0.95;
              astroStdMaterials.push(std);
            }
          }
        });

        // Turn +X-facing GLB model by -90 deg Y so its visor faces straight at the viewer (+Z)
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
          astroPivot.rotation.set(state.pitch, state.yaw, state.roll);
          astroPivot.scale.setScalar(state.scale);
          renderer.render(scene, camera);
        }
      },
      undefined,
      () => {
        // Keep starfield and orbital rings active if GLB fetch fails
      }
    );

    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ theme: ThemeMode; spin?: boolean }>).detail;
      currentTheme = detail?.theme ?? getTheme();
      targetThemeMix = currentTheme === "light" ? 1 : 0;

      if (detail?.spin && !prefersReduced) {
        // Smooth 360-deg zero-G roll (clockwise for Stratosphere sunrise, counter-clockwise for Deep Space)
        themeSpin += currentTheme === "light" ? Math.PI * 2 : -Math.PI * 2;
      }

      if (prefersReduced) {
        themeMix = targetThemeMix;
        applySceneTheme(themeMix, currentTheme === "light");
        renderer.render(scene, camera);
      }
    };

    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    let smoothScrollProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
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
        astroPivot.rotation.set(snap.pitch, snap.yaw, snap.roll);
        astroPivot.scale.setScalar(snap.scale * entryScale);
        renderer.render(scene, camera);
      }
    };

    window.addEventListener("akm-theme-change", onThemeChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const tick = (time: number, deltaTime: number) => {
      if (disposed || document.hidden) return;

      const dt = Math.min(Math.max(deltaTime / 1000, 0.001), 0.05);
      const damp = 1 - Math.exp(-7.5 * dt);
      const slowDamp = 1 - Math.exp(-5.0 * dt);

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

      const target = resolveTargetPose();
      state.x += (target.x - state.x) * damp;
      state.y += (target.y - state.y) * damp;
      state.z += (target.z - state.z) * damp;
      state.scale += (target.scale - state.scale) * damp;
      state.yaw += (target.yaw - state.yaw) * damp;
      state.roll += (target.roll - state.roll) * damp;
      state.pitch += (target.pitch - state.pitch) * damp;

      if (modelReady) {
        const introDamp = 1 - Math.exp(-3.4 * dt);
        entryScale += (1 - entryScale) * (1 - Math.exp(-4.8 * dt));
        entrySpin += (0 - entrySpin) * introDamp;
      }

      const bobY = Math.sin(time * 1.55) * 0.07;
      const swayZ = Math.cos(time * 1.1) * 0.04;
      const subtleLookY = Math.sin(time * 0.85) * 0.08;
      const spinLift = Math.sin(Math.min(Math.PI, Math.abs(themeSpin) * 0.5)) * 0.08;

      astroPivot.position.set(
        state.x + pointer.smoothX * 0.06,
        state.y + bobY + spinLift - pointer.smoothY * 0.04,
        state.z
      );
      astroPivot.rotation.set(
        state.pitch + pointer.smoothY * 0.1 + spinLift * 0.7,
        state.yaw + entrySpin + themeSpin + subtleLookY + pointer.smoothX * 0.24,
        state.roll + swayZ
      );
      astroPivot.scale.setScalar(state.scale * entryScale);

      for (let i = 0; i < starLayers.length; i++) {
        const layer = starLayers[i];
        layer.points.position.y = smoothScrollProgress * layer.speed;
        layer.points.position.x = -pointer.smoothX * (0.1 + i * 0.1);
        layer.points.rotation.y = time * (0.006 + i * 0.003);
      }

      ringGroup.position.y = smoothScrollProgress * 1.2 - 0.4;
      outerRing.rotation.z = 0.12 + time * 0.035 + smoothScrollProgress * 0.7;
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
      starTexture?.dispose();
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