export type GearCategory = "reel" | "rod" | "lure" | "accessory";
export type WaterType = "freshwater" | "saltwater";
export type DioramaTheme = "museum" | "wood";
export type GearSortMode = "favorite" | "newest" | "brand" | "price";

export interface GearItem {
  id: string;
  category: GearCategory;
  subType: string; // 如 "水滴轮"、"路亚竿"
  brand: string; // 如 "禧玛诺 (Shimano)"
  name: string; // 完整型号名，如 "22 Stella C3000XG"
  shortName: string; // 网格简称，如 "斯泰拉"
  specs: string; // 核心参数摘要，如 "6.4:1 · 210g"
  specFields?: Record<string, string>; // 结构化参数字段
  accentColor?: string; // 微缩模型涂装点缀色
  price?: number; // 购入价格（元）
  isFavorite: boolean; // 是否为主力出钓装备
  note?: string;
  createdAt: string;
}

export interface CatchRecord {
  id: string;
  speciesId: string; // 关联预设鱼种 ID
  waterType: WaterType;
  weightJin: number; // 重量（斤）
  lengthCm?: number; // 体长（cm）
  fingerWidth?: number; // 带鱼指宽（指）
  date: string; // YYYY-MM-DD
  location?: string; // 钓点名称
  gearIds: string[]; // 关联渔具陈列馆中的装备 ID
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
  catches: CatchRecord[];
}

export interface AnglerCloudSnapshot {
  theme: DioramaTheme;
  anglerName: string;
  gears: GearItem[];
  catches: CatchRecord[];
  clientUpdatedAtMs: number;
}

export type FishBodyShape =
  | "diamond" // 侧扁菱形（鲫鱼、罗非、黑鲷、真鲷、黄鳍鲷、黑毛）
  | "plump" // 饱满厚实（鲤鱼、石斑、黑鲪）
  | "torpedo" // 圆柱/鱼雷修长（草鱼、青鱼、黑鱼、鱤鱼、鲅鱼、鲻鱼、红甘、七星鲈、马口、白条）
  | "knife" // 刀形上翘下颌（翘嘴）
  | "humpback" // 高背隆起（鳜鱼、大口黑鲈）
  | "bighead" // 大头低眼（鲢鳙）
  | "catfish" // 无鳞长须（黄颡鱼）
  | "ribbon" // 银色长带 S 形（带鱼）
  | "flat"; // 扁平贴底（牙鲆）

export type HabitatBaseType =
  | "weed_pebble" // 淡水鹅卵石 + 水草
  | "lilypad" // 淡水荷叶底座
  | "stream_stone" // 溪流圆润鹅卵石
  | "black_reef" // 海域黑色礁石
  | "coral_reef" // 海域珊瑚礁
  | "deep_sand"; // 深海/海沙底座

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
  label: string; // e.g. "≥ 8 斤", "≥ 80 cm", "≥ 4 指宽"
}

export interface FishSpeciesDef {
  id: string;
  name: string;
  alias?: string;
  waterType: WaterType;
  methods: string[];
  trophy: TrophyRule;
  description: string;
  visual: {
    shape: FishBodyShape;
    base: HabitatBaseType;
    pattern: FishPatternType;
    primaryColor: string; // 背部/主体色
    bellyColor: string; // 腹部色
    accentColor: string; // 斑纹/点缀色
    finColor: string; // 鳍色
    metallic: number; // 0-1 珠光/金属感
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
