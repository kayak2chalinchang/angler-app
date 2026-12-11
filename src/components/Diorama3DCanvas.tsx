import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildFishDioramaGroup } from "../lib/three/fishMeshBuilder";
import { buildGearDioramaGroup } from "../lib/three/gearMeshBuilder";
import type { DioramaTheme, FishSpeciesDef, GearItem } from "../types/angler";

interface Diorama3DCanvasProps {
  mode: "gear" | "fish";
  gear?: GearItem;
  species?: FishSpeciesDef;
  unlocked?: boolean;
  isTrophy?: boolean;
  theme: DioramaTheme;
  interactive?: boolean;
  autoRotateSpeed?: number;
  className?: string;
}

function disposeSceneObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      }
    }
  });
}

/**
 * Layer 2: Realistic PBR Three.js Miniature Diorama & ACNH Aquarium Stage.
 * Uses PMREM RoomEnvironment for crisp studio reflections on glass, anodized CNC metal,
 * and wet iridescent fish scales, plus animated bubbles, water ripples, and living fish swim.
 */
export const Diorama3DCanvas: React.FC<Diorama3DCanvasProps> = ({
  mode,
  gear,
  species,
  unlocked = true,
  isTrophy = false,
  theme,
  interactive = true,
  autoRotateSpeed = 0.0055,
  className = "w-full h-full",
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 100);
    const height = Math.max(container.clientHeight, 100);
    const isWood = theme === "wood";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    if (mode === "fish") {
      camera.position.set(0, 0.96, 5.45);
      camera.lookAt(0, -0.04, 0);
    } else {
      camera.position.set(0, 1.05, 4.55);
      camera.lookAt(0, -0.1, 0);
    }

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isWood ? 1.1 : 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Studio Room PBR Reflection Environment (makes CNC metal, glass, & wet scales look real!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Museum / Aquarium 3-point lighting
    const hemi = new THREE.HemisphereLight(
      mode === "fish"
        ? species?.waterType === "saltwater"
          ? "#C9F0FF"
          : "#D8FFF6"
        : isWood
        ? "#FFF8EC"
        : "#E3EEF8",
      isWood ? "#8F7458" : "#162028",
      0.92
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight("#FFF8E8", 1.55);
    keyLight.position.set(3.2, 5.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      mode === "fish" && species?.waterType === "saltwater" ? "#56C2F0" : "#5CE0CE",
      0.95
    );
    rimLight.position.set(-3.6, 2.4, -3.2);
    scene.add(rimLight);

    // Build Realistic Diorama Group
    const stageGroup = new THREE.Group();
    let content: THREE.Group | null = null;
    if (mode === "gear" && gear) {
      content = buildGearDioramaGroup(gear, isWood);
    } else if (mode === "fish" && species) {
      content = buildFishDioramaGroup(species, unlocked, isTrophy, isWood);
    }
    if (content) {
      stageGroup.add(content);
    }
    stageGroup.rotation.y = mode === "fish" ? -0.34 : -0.36;
    scene.add(stageGroup);

    // Pointer / Touch 360° Orbit with Inertia
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velY = 0;
    let targetRotX = mode === "fish" ? 0.05 : 0.08;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = 0;
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = dx * 0.012;
      stageGroup.rotation.y += velY;
      targetRotX = Math.max(-0.36, Math.min(0.45, targetRotX + dy * 0.008));
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.touchAction = interactive ? "none" : "auto";
    dom.style.cursor = interactive ? "grab" : "default";
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 80);
      const h = Math.max(container.clientHeight, 80);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const hero = stageGroup.getObjectByName("heroModel");
    const heroBaseY = hero ? hero.position.y : 0;
    const heroBaseX = hero ? hero.position.x : 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prevTime) * 0.001);
      prevTime = now;
      const t = (now - startTime) * 0.001;

      if (!isDragging) {
        stageGroup.rotation.y += autoRotateSpeed + velY;
        velY *= 0.92;
      }
      stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * 0.12;

      if (hero) {
        if (mode === "fish" && unlocked) {
          // Living ACNH aquarium swim motion
          const isFlat = species?.visual.shape === "flat";
          hero.position.y = heroBaseY + Math.sin(t * 1.9) * (isFlat ? 0.015 : 0.045);
          hero.position.x = heroBaseX + Math.sin(t * 0.95) * (isFlat ? 0.01 : 0.05);
          hero.rotation.y = Math.sin(t * 1.4) * 0.06;

          const tail = hero.getObjectByName("tailFin");
          if (tail) {
            tail.rotation.y = Math.sin(t * 5.6) * 0.28;
          }
          const pecL = hero.getObjectByName("pectoralLeft");
          const pecR = hero.getObjectByName("pectoralRight");
          if (pecL) pecL.rotation.y = 0.52 + Math.sin(t * 4.4) * 0.18;
          if (pecR) pecR.rotation.y = -0.52 - Math.sin(t * 4.4) * 0.18;
        } else if (mode === "gear") {
          hero.position.y = heroBaseY + Math.sin(t * 1.6) * 0.012;
        }
      }

      // Animate rising ACNH aquarium air bubbles
      const bubbles = stageGroup.getObjectByName("tankBubbles");
      if (bubbles) {
        for (const child of bubbles.children) {
          const ud = child.userData as {
            baseX: number;
            baseZ: number;
            speed: number;
            minY: number;
            maxY: number;
            phase: number;
          };
          child.position.y += ud.speed * dt;
          if (child.position.y > ud.maxY) {
            child.position.y = ud.minY;
          }
          child.position.x = ud.baseX + Math.sin(t * 3.2 + ud.phase) * 0.025;
          child.position.z = ud.baseZ + Math.cos(t * 2.8 + ud.phase) * 0.02;
        }
      }

      // Gentle sway of underwater aquatic plants
      const plants = stageGroup.getObjectByName("aquaticPlants");
      if (plants) {
        plants.children.forEach((blade, idx) => {
          blade.rotation.z = Math.sin(t * 1.5 + idx * 0.7) * 0.09;
        });
      }

      // Subtle living water surface ripples
      const waterSurf = stageGroup.getObjectByName("waterSurface") as THREE.Mesh | undefined;
      if (waterSurf && waterSurf.geometry) {
        const pos = waterSurf.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          pos.setY(i, Math.sin(x * 3.2 + t * 2.4) * 0.014 + Math.cos(z * 3.8 + t * 1.9) * 0.012);
        }
        pos.needsUpdate = true;
      }

      // Trophy sparkles orbit
      const sparks = stageGroup.getObjectByName("trophySparks");
      if (sparks) {
        sparks.rotation.y = t * 0.55;
        sparks.position.y = Math.sin(t * 2.3) * 0.05;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      disposeSceneObject(scene);
      envTarget.dispose();
      renderer.dispose();
    };
  }, [
    mode,
    gear?.id,
    gear?.subType,
    gear?.accentColor,
    gear?.isFavorite,
    species?.id,
    unlocked,
    isTrophy,
    theme,
    interactive,
    autoRotateSpeed,
  ]);

  return <div ref={hostRef} className={className} />;
};
