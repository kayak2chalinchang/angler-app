import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { DioramaTheme, FishSpeciesDef, GearItem } from "../../types/angler";
import { buildFishDioramaGroup } from "./fishMeshBuilder";
import { buildGearDioramaGroup } from "./gearMeshBuilder";

const CACHE = new Map<string, string>();
const LISTENERS = new Map<string, Set<(url: string) => void>>();

interface BakeTask {
  key: string;
  build: () => { group: THREE.Group; mode: "gear" | "fish"; isSalt?: boolean };
  isWood: boolean;
}

const QUEUE: BakeTask[] = [];
const QUEUED_KEYS = new Set<string>();
let scheduled = false;

let sharedRenderer: THREE.WebGLRenderer | null = null;
let sharedEnv: THREE.Texture | null = null;

function ensureOffscreenRenderer(): {
  renderer: THREE.WebGLRenderer;
  env: THREE.Texture;
} | null {
  if (sharedRenderer && sharedEnv) {
    return { renderer: sharedRenderer, env: sharedEnv };
  }
  try {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(1);
    renderer.setSize(240, 240);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmrem.dispose();

    sharedRenderer = renderer;
    sharedEnv = envTarget.texture;
    return { renderer: sharedRenderer, env: sharedEnv };
  } catch {
    return null;
  }
}

function disposeObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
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

function processQueueChunk() {
  scheduled = false;
  const ctx = ensureOffscreenRenderer();
  if (!ctx) return;

  const { renderer, env } = ctx;
  // Bake up to 3 thumbnails per frame so scrolling & initial paint remain silky smooth
  const batchSize = 3;
  for (let i = 0; i < batchSize && QUEUE.length > 0; i++) {
    const task = QUEUE.shift()!;
    QUEUED_KEYS.delete(task.key);
    if (CACHE.has(task.key)) continue;

    const scene = new THREE.Scene();
    scene.environment = env;

    const { group, mode, isSalt } = task.build();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 40);

    if (mode === "fish") {
      // Classic ACNH 3/4 isometric aquarium view: shows glass tank depth + full side of fish!
      camera.position.set(0.72, 1.0, 5.1);
      camera.lookAt(0, -0.04, 0);
      group.rotation.y = -0.22;
    } else {
      // Museum collectible 3/4 view showing CNC spool, bail, handles & stepped plinth
      camera.position.set(0.75, 1.05, 4.2);
      camera.lookAt(0, -0.08, 0);
      group.rotation.y = -0.32;
    }

    const hemi = new THREE.HemisphereLight(
      mode === "fish" ? (isSalt ? "#D0F3FF" : "#DAFFF7") : "#FFF8EC",
      task.isWood ? "#8D7254" : "#152028",
      0.98
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight("#FFF8E8", 1.65);
    keyLight.position.set(3.4, 5.2, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      mode === "fish" && isSalt ? "#58C6F2" : "#5EE3D0",
      0.95
    );
    rimLight.position.set(-3.4, 2.2, -3.0);
    scene.add(rimLight);

    scene.add(group);
    renderer.render(scene, camera);

    const dataUrl = renderer.domElement.toDataURL("image/png");
    CACHE.set(task.key, dataUrl);
    disposeObject(scene);

    const subs = LISTENERS.get(task.key);
    if (subs) {
      subs.forEach((fn) => fn(dataUrl));
      LISTENERS.delete(task.key);
    }
  }

  if (QUEUE.length > 0 && !scheduled) {
    scheduled = true;
    requestAnimationFrame(processQueueChunk);
  }
}

function enqueueBake(task: BakeTask, cb: (url: string) => void): () => void {
  const cached = CACHE.get(task.key);
  if (cached) {
    cb(cached);
    return () => {};
  }

  let subs = LISTENERS.get(task.key);
  if (!subs) {
    subs = new Set();
    LISTENERS.set(task.key, subs);
  }
  subs.add(cb);

  if (!QUEUED_KEYS.has(task.key)) {
    QUEUED_KEYS.add(task.key);
    QUEUE.push(task);
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(processQueueChunk);
    }
  }

  return () => {
    const s = LISTENERS.get(task.key);
    if (s) {
      s.delete(cb);
      if (s.size === 0) LISTENERS.delete(task.key);
    }
  };
}

export function getGearThumbKey(
  category: GearItem["category"],
  subType: string,
  accentColor: string,
  isFavorite: boolean,
  theme: DioramaTheme
): string {
  return `gear:${category}:${subType}:${accentColor}:${isFavorite ? 1 : 0}:${theme}`;
}

export function requestGearThumbnail(
  gear: Pick<GearItem, "category" | "subType" | "accentColor" | "isFavorite">,
  theme: DioramaTheme,
  cb: (url: string) => void
): () => void {
  const accent = gear.accentColor || "#E9C46A";
  const key = getGearThumbKey(gear.category, gear.subType, accent, gear.isFavorite, theme);
  const fullGear: GearItem = {
    id: key,
    category: gear.category,
    subType: gear.subType,
    brand: "",
    name: "",
    shortName: "",
    specs: "",
    accentColor: accent,
    isFavorite: gear.isFavorite,
    createdAt: "",
  };
  return enqueueBake(
    {
      key,
      isWood: theme === "wood",
      build: () => ({
        group: buildGearDioramaGroup(fullGear, theme === "wood"),
        mode: "gear",
      }),
    },
    cb
  );
}

export function getFishThumbKey(
  speciesId: string,
  unlocked: boolean,
  isTrophy: boolean,
  theme: DioramaTheme
): string {
  return `fish:${speciesId}:${unlocked ? 1 : 0}:${isTrophy ? 1 : 0}:${theme}`;
}

export function requestFishThumbnail(
  species: FishSpeciesDef,
  unlocked: boolean,
  isTrophy: boolean,
  theme: DioramaTheme,
  cb: (url: string) => void
): () => void {
  const key = getFishThumbKey(species.id, unlocked, isTrophy, theme);
  return enqueueBake(
    {
      key,
      isWood: theme === "wood",
      build: () => ({
        group: buildFishDioramaGroup(species, unlocked, isTrophy, theme === "wood"),
        mode: "fish",
        isSalt: species.waterType === "saltwater",
      }),
    },
    cb
  );
}

export function getCachedThumb(key: string): string | null {
  return CACHE.get(key) ?? null;
}
