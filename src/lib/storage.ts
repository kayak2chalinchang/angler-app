import { buildDemoSeed } from "../data/demoSeed";
import type {
  AnglerAppState,
  CatchRecord,
  ComboSetup,
  DioramaTheme,
  GearCategory,
  GearItem,
} from "../types/angler";

const STORAGE_KEY_V2 = "angler_diorama_v2";
const LEGACY_STORAGE_KEY_V1 = "angler_diorama_v1";

export function createDefaultState(withDemo = true): AnglerAppState {
  const seed = withDemo
    ? buildDemoSeed()
    : { gears: [], combos: [], catches: [] };
  return {
    activeTab: "gallery",
    activeGearCategory: "reel",
    selectedGearId: seed.gears.find((g) => g.category === "reel")?.id ?? null,
    activeWaterType: "freshwater",
    selectedSpeciesId: null,
    theme: "museum",
    anglerName: "野钓收藏家",
    gears: seed.gears,
    combos: seed.combos,
    catches: seed.catches,
  };
}

function sanitizeGear(raw: unknown): GearItem | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as Partial<GearItem>;
  if (typeof g.id !== "string" || typeof g.name !== "string") return null;
  const category =
    g.category === "reel" ||
    g.category === "rod" ||
    g.category === "lure" ||
    g.category === "accessory"
      ? g.category
      : "reel";
  return {
    id: g.id,
    category,
    subType: typeof g.subType === "string" ? g.subType : "其他",
    brand: typeof g.brand === "string" ? g.brand : "自定义",
    name: g.name,
    shortName:
      typeof g.shortName === "string" && g.shortName.trim()
        ? g.shortName.trim().slice(0, 6)
        : g.name.trim().slice(0, 4),
    specs: typeof g.specs === "string" ? g.specs : "",
    specFields:
      g.specFields && typeof g.specFields === "object" ? g.specFields : undefined,
    accentColor: typeof g.accentColor === "string" ? g.accentColor : undefined,
    imageUrl: typeof g.imageUrl === "string" ? g.imageUrl : undefined,
    price:
      typeof g.price === "number" && Number.isFinite(g.price) ? g.price : undefined,
    isFavorite: Boolean(g.isFavorite),
    note: typeof g.note === "string" ? g.note : undefined,
    createdAt: typeof g.createdAt === "string" ? g.createdAt : new Date().toISOString(),
  };
}

function sanitizeCombo(raw: unknown): ComboSetup | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<ComboSetup>;
  if (typeof c.id !== "string" || typeof c.name !== "string" || !c.name.trim()) {
    return null;
  }
  return {
    id: c.id,
    name: c.name.trim().slice(0, 18),
    rodId: typeof c.rodId === "string" && c.rodId ? c.rodId : undefined,
    reelId: typeof c.reelId === "string" && c.reelId ? c.reelId : undefined,
    lureId: typeof c.lureId === "string" && c.lureId ? c.lureId : undefined,
    sceneTip: typeof c.sceneTip === "string" ? c.sceneTip : undefined,
    createdAt: typeof c.createdAt === "string" ? c.createdAt : new Date().toISOString(),
  };
}

function sanitizeCatch(raw: unknown): CatchRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<CatchRecord>;
  if (typeof c.id !== "string" || typeof c.speciesId !== "string") return null;
  return {
    id: c.id,
    speciesId: c.speciesId,
    waterType: c.waterType === "saltwater" ? "saltwater" : "freshwater",
    weightJin:
      typeof c.weightJin === "number" && Number.isFinite(c.weightJin)
        ? Math.max(0, c.weightJin)
        : 0,
    lengthCm:
      typeof c.lengthCm === "number" && Number.isFinite(c.lengthCm) && c.lengthCm > 0
        ? c.lengthCm
        : undefined,
    fingerWidth:
      typeof c.fingerWidth === "number" &&
      Number.isFinite(c.fingerWidth) &&
      c.fingerWidth > 0
        ? c.fingerWidth
        : undefined,
    date: typeof c.date === "string" ? c.date : new Date().toISOString().slice(0, 10),
    location: typeof c.location === "string" ? c.location : undefined,
    gearIds: Array.isArray(c.gearIds)
      ? c.gearIds.filter((id): id is string => typeof id === "string")
      : [],
    note: typeof c.note === "string" ? c.note : undefined,
    createdAt: typeof c.createdAt === "string" ? c.createdAt : new Date().toISOString(),
  };
}

export function loadAppState(): AnglerAppState {
  if (typeof window === "undefined") return createDefaultState(true);
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    const raw = rawV2 ?? window.localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (!raw) return createDefaultState(true);

    const parsed = JSON.parse(raw) as Partial<AnglerAppState>;
    const gears = Array.isArray(parsed.gears)
      ? parsed.gears.map(sanitizeGear).filter((x): x is GearItem => Boolean(x))
      : [];
    const catches = Array.isArray(parsed.catches)
      ? parsed.catches.map(sanitizeCatch).filter((x): x is CatchRecord => Boolean(x))
      : [];

    // When migrating from v1 where combos didn't exist yet, synthesize a starter combo if demo gears exist
    let combos: ComboSetup[] = Array.isArray(parsed.combos)
      ? parsed.combos.map(sanitizeCombo).filter((x): x is ComboSetup => Boolean(x))
      : [];
    if (!rawV2 && combos.length === 0 && gears.some((g) => g.id === "demo-gear-zodias")) {
      combos = buildDemoSeed().combos;
    }

    const activeGearCategory: GearCategory =
      parsed.activeGearCategory === "combo" ||
      parsed.activeGearCategory === "reel" ||
      parsed.activeGearCategory === "rod" ||
      parsed.activeGearCategory === "lure" ||
      parsed.activeGearCategory === "accessory"
        ? parsed.activeGearCategory
        : "reel";
    const theme: DioramaTheme = parsed.theme === "wood" ? "wood" : "museum";
    const selectedGearId =
      typeof parsed.selectedGearId === "string" &&
      gears.some((g) => g.id === parsed.selectedGearId)
        ? parsed.selectedGearId
        : activeGearCategory !== "combo"
        ? gears.find((g) => g.category === activeGearCategory)?.id ?? null
        : gears[0]?.id ?? null;

    return {
      activeTab: parsed.activeTab === "catches" ? "catches" : "gallery",
      activeGearCategory,
      selectedGearId,
      activeWaterType: parsed.activeWaterType === "saltwater" ? "saltwater" : "freshwater",
      selectedSpeciesId:
        typeof parsed.selectedSpeciesId === "string" ? parsed.selectedSpeciesId : null,
      theme,
      anglerName:
        typeof parsed.anglerName === "string" && parsed.anglerName.trim()
          ? parsed.anglerName.trim().slice(0, 12)
          : "野钓收藏家",
      gears,
      combos,
      catches,
    };
  } catch {
    return createDefaultState(true);
  }
}

export function saveAppState(state: AnglerAppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function mergeGearsById(local: GearItem[], remote: GearItem[]): GearItem[] {
  const map = new Map<string, GearItem>();
  for (const g of local) map.set(g.id, g);
  for (const g of remote) {
    const clean = sanitizeGear(g);
    if (clean) map.set(clean.id, clean);
  }
  return Array.from(map.values());
}

export function mergeCombosById(
  local: ComboSetup[],
  remote: ComboSetup[]
): ComboSetup[] {
  const map = new Map<string, ComboSetup>();
  for (const c of local) map.set(c.id, c);
  for (const c of remote) {
    const clean = sanitizeCombo(c);
    if (clean) map.set(clean.id, clean);
  }
  return Array.from(map.values());
}

export function mergeCatchesById(
  local: CatchRecord[],
  remote: CatchRecord[]
): CatchRecord[] {
  const map = new Map<string, CatchRecord>();
  for (const c of local) map.set(c.id, c);
  for (const c of remote) {
    const clean = sanitizeCatch(c);
    if (clean) map.set(clean.id, clean);
  }
  return Array.from(map.values()).sort((a, b) =>
    (b.date + b.createdAt).localeCompare(a.date + a.createdAt)
  );
}
