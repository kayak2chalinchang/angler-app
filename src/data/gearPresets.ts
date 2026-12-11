import type { GearCategory } from "../types/angler";

export interface SpecFieldDef {
  key: string;
  label: string;
  placeholder: string;
}

export interface GearCategoryPreset {
  category: GearCategory;
  label: string;
  shortLabel: string;
  subTypes: string[];
  internationalBrands: string[];
  domesticBrands: string[];
  specFields: SpecFieldDef[];
  defaultAccent: string;
}

export const GEAR_ACCENT_SWATCHES = [
  { label: "钛金", value: "#E9C46A" },
  { label: "朱砂红", value: "#E76F51" },
  { label: "湖水青", value: "#2A9D8F" },
  { label: "深海蓝", value: "#3A7CA5" },
  { label: "碳黑银", value: "#94A3B8" },
  { label: "琥珀铜", value: "#D97706" },
];

export const GEAR_CATEGORY_PRESETS: Record<GearCategory, GearCategoryPreset> = {
  reel: {
    category: "reel",
    label: "钓轮",
    shortLabel: "钓轮",
    subTypes: [
      "水滴轮（泛用）",
      "水滴轮（微物）",
      "水滴轮（远投）",
      "纺车轮",
      "鼓轮（雷强/海钓）",
      "电绞轮（深海船钓）",
    ],
    internationalBrands: [
      "达亿瓦 (Daiwa)",
      "禧玛诺 (Shimano)",
      "阿布 (Abu Garcia)",
      "宝熊 (Okuma)",
      "宾 (Penn)",
    ],
    domesticBrands: [
      "卡斯丁 (KastKing)",
      "哈斯达 (Histar)",
      "品钓",
      "海伯",
      "光威",
    ],
    specFields: [
      { key: "size", label: "型号/大小", placeholder: "如 2500S / C3000XG" },
      { key: "ratio", label: "速比", placeholder: "如 7.1:1" },
      { key: "weight", label: "自重 (g)", placeholder: "如 185g" },
      { key: "hand", label: "左右手", placeholder: "左手 / 右手" },
    ],
    defaultAccent: "#E9C46A",
  },
  rod: {
    category: "rod",
    label: "钓竿",
    shortLabel: "钓竿",
    subTypes: [
      "路亚竿（直柄）",
      "路亚竿（枪柄）",
      "台钓竿（综合）",
      "台钓竿（大物）",
      "矶钓竿（长节/滑漂）",
      "海竿/远投竿",
      "溪流竿 / 筏竿",
    ],
    internationalBrands: [
      "禧玛诺 (Shimano)",
      "达亿瓦 (Daiwa)",
      "阿布 (Abu Garcia)",
      "马牌 (Major Craft)",
      "Megabass",
      "伽玛卡兹 (Gamakatsu)",
    ],
    domesticBrands: [
      "化氏",
      "钓鱼王",
      "双宝",
      "光威",
      "汉鼎",
      "天元",
      "佳钓尼",
      "宝飞龙",
      "开沃",
      "哈斯达 (Histar)",
    ],
    specFields: [
      { key: "length", label: "长度", placeholder: "如 2.13m / 4.5m" },
      { key: "power", label: "硬度/调性", placeholder: "如 ML / M / 28调 / 5H" },
      { key: "lureOrLine", label: "饵重/线号", placeholder: "如 5-18g / PE 1.0" },
    ],
    defaultAccent: "#2A9D8F",
  },
  lure: {
    category: "lure",
    label: "拟饵/线组",
    shortLabel: "拟饵",
    subTypes: [
      "米诺",
      "亮片",
      "软虫/德州",
      "雷蛙",
      "铁板",
      "波爬/铅笔",
      "台钓浮漂/线组",
    ],
    internationalBrands: [
      "Rapala",
      "Megabass",
      "OSP",
      "Duo",
      "YGK",
      "BKK",
    ],
    domesticBrands: ["美人鱼", "化氏", "钓鱼王", "汉鼎", "卡斯丁 (KastKing)"],
    specFields: [
      { key: "weight", label: "克重 (g)", placeholder: "如 12g" },
      { key: "depth", label: "泳层", placeholder: "浮水 / 缓沉 / 沉水" },
      { key: "line", label: "线号", placeholder: "如 PE 1.2 / 碳线 2.5#" },
    ],
    defaultAccent: "#E76F51",
  },
  accessory: {
    category: "accessory",
    label: "配件/箱包",
    shortLabel: "配件",
    subTypes: [
      "钓箱",
      "路亚包",
      "控鱼器",
      "路亚钳",
      "抄网",
      "偏光镜",
      "防晒服",
    ],
    internationalBrands: ["达亿瓦 (Daiwa)", "禧玛诺 (Shimano)", "明邦 (Meiho)"],
    domesticBrands: ["光威", "连球", "佳钓尼", "汉鼎", "化氏"],
    specFields: [
      { key: "capacity", label: "规格/容量", placeholder: "如 32L / 碳素 3m" },
      { key: "usage", label: "用途", placeholder: "如 野钓保温 / 路亚腰包" },
    ],
    defaultAccent: "#3A7CA5",
  },
};

export const GEAR_CATEGORY_ORDER: GearCategory[] = ["reel", "rod", "lure", "accessory"];

/** Extract crisp 1–2 char brand emblem for grid badge */
export function getBrandBadge(brand: string): string {
  const clean = brand.trim();
  if (!clean) return "自";
  if (clean.includes("禧玛诺") || /shimano/i.test(clean)) return "SH";
  if (clean.includes("达亿瓦") || /daiwa/i.test(clean)) return "DW";
  if (clean.includes("阿布") || /abu/i.test(clean)) return "AB";
  if (clean.includes("马牌") || /major/i.test(clean)) return "MC";
  if (/megabass/i.test(clean)) return "MB";
  if (clean.includes("伽玛卡兹") || /gamakatsu/i.test(clean)) return "GM";
  if (clean.includes("明邦") || /meiho/i.test(clean)) return "MH";
  if (clean.includes("卡斯丁") || /kastking/i.test(clean)) return "KK";
  if (clean.includes("哈斯达") || /histar/i.test(clean)) return "HS";
  if (/rapala/i.test(clean)) return "RP";
  if (/osp/i.test(clean)) return "OS";
  if (/duo/i.test(clean)) return "DU";
  if (/bkk/i.test(clean)) return "BK";
  if (/ygk/i.test(clean)) return "YG";
  if (clean.includes("宝熊") || /okuma/i.test(clean)) return "OK";
  if (clean.includes("宾") || /penn/i.test(clean)) return "PN";
  return clean.slice(0, 2);
}

/** Compose concise spec summary string from structured spec fields */
export function composeSpecsSummary(
  category: GearCategory,
  fields: Record<string, string>
): string {
  const preset = GEAR_CATEGORY_PRESETS[category];
  const parts = preset.specFields
    .map((f) => (fields[f.key] || "").trim())
    .filter(Boolean);
  return parts.join(" · ");
}
