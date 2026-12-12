export type GearCategory = "combo" | "reel" | "rod" | "lure" | "accessory";
export type PhysicalGearCategory = Exclude<GearCategory, "combo">;
export type WaterType = "freshwater" | "saltwater";
export type DioramaTheme = "museum" | "wood";
export type GearSortMode = "favorite" | "newest" | "brand" | "price";

export interface GearItem {
  id: string;
  category: PhysicalGearCategory;
  subType: string; // 如 "水滴轮"、"路亚竿"
  brand: string; // 如 "禧玛诺 (Shimano)"
  name: string; // 完整型号，如 "22 Stella C3000XG"
  shortName: string; // 网格简称，如 "斯泰拉"
  specs: string; // 核心参数，如 "6.4:1 · 210g"
  specFields?: Record<string, string>;
  accentColor?: string;
  imageUrl?: string; // 预留外部透明底 WebP 微缩图路径
  price?: number;
  isFavorite: boolean;
  note?: string;
  createdAt: string;
}

export interface ComboSetup {
  id: string;
  name: string; // 如 "泛用路亚主力套"
  rodId?: string; // 关联钓竿 ID
  reelId?: string; // 关联钓轮 ID
  lureId?: string; // 关联拟饵/线组 ID
  sceneTip?: string; // 适用场景备注
  createdAt?: string;
}

export interface CatchRecord {
  id: string;
  speciesId: string; // 关联预设鱼种 ID
  waterType: WaterType;
  weightJin: number; // 重量（斤）
  lengthCm?: number; // 体长（cm）
  fingerWidth?: number; // 带鱼指宽（指）
  date: string; // YYYY-MM-DD
  location?: string;
  gearIds: string[]; // 关联功臣装备 ID
  note?: string;
  createdAt: string;
}

export interface AnglerAppState {
  activeTab: "gallery" | "catches";
  activeGearCategory: GearCategory;
  selectedGearId: string | null;
  activeWaterType: WaterType;
  selectedSpeciesId: string | null;
  theme: DioramaTheme;
  anglerName: string;
  gears: GearItem[];
  combos: ComboSetup[];
  catches: CatchRecord[];
}

export interface AnglerCloudSnapshot {
  theme: DioramaTheme;
  anglerName: string;
  gears: GearItem[];
  combos: ComboSetup[];
  catches: CatchRecord[];
  clientUpdatedAtMs: number;
}

export type FishBodyShape =
  | "diamond"
  | "plump"
  | "torpedo"
  | "knife"
  | "humpback"
  | "bighead"
  | "catfish"
  | "ribbon"
  | "flat";

export type HabitatBaseType =
  | "weed_pebble"
  | "lilypad"
  | "stream_stone"
  | "black_reef"
  | "coral_reef"
  | "deep_sand";

export type FishPatternType =
  | "solid_sheen"
  | "scale_gold"
  | "lateral_stripe"
  | "cloud_mottle"
  | "python_camo"
  | "nuptial_bars"
  | "vertical_bars"
  | "yellow_patches"
  | "back_spots"
  | "pink_blue_dots"
  | "amber_band"
  | "sand_speckle"
  | "mackerel_dots";

export interface TrophyRule {
  metric: "weightJin" | "lengthCm" | "fingerWidth";
  threshold: number;
  label: string;
}

export interface FishSpeciesDef {
  id: string;
  name: string;
  alias?: string;
  waterType: WaterType;
  methods: string[];
  trophy: TrophyRule;
  description: string;
  imageUrl?: string; // 预留外部透明底 WebP 微缩图路径（如 /miniatures/fish/culter.webp）
  visual: {
    shape: FishBodyShape;
    base: HabitatBaseType;
    pattern: FishPatternType;
    primaryColor: string;
    bellyColor: string;
    accentColor: string;
    finColor: string;
    metallic: number;
    hasWhiskers?: boolean;
    upturnedJaw?: boolean;
    spikyDorsal?: boolean;
    yellowPelvicFin?: boolean;
  };
}

export interface SpeciesProgress {
  species: FishSpeciesDef;
  unlocked: boolean;
  count: number;
  maxWeightJin: number;
  maxLengthCm: number;
  maxFingerWidth: number;
  isTrophy: boolean;
  firstUnlockedDate: string | null;
  heroGearIds: string[];
  bestRecord: CatchRecord | null;
  records: CatchRecord[];
}

export interface CelebrationEvent {
  species: FishSpeciesDef;
  record: CatchRecord;
  isNewUnlock: boolean;
  isNewPb: boolean;
  isTrophyNow: boolean;
}
