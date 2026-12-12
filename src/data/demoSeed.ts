import type { CatchRecord, ComboSetup, GearItem } from "../types/angler";

/**
 * Curated starter showcase so users immediately experience
 * the Combo Workbench, Gear Gallery, and CSS 3D Resin Fish Dex on first open.
 */
export function buildDemoSeed(): {
  gears: GearItem[];
  combos: ComboSetup[];
  catches: CatchRecord[];
} {
  const today = new Date().toISOString().slice(0, 10);
  const gears: GearItem[] = [
    {
      id: "demo-gear-stella",
      category: "reel",
      subType: "纺车轮",
      brand: "禧玛诺 (Shimano)",
      name: "22 Stella C3000XG",
      shortName: "斯泰拉",
      specs: "C3000XG · 6.4:1 · 210g · 左手",
      specFields: {
        size: "C3000XG",
        ratio: "6.4:1",
        weight: "210g",
        hand: "左手",
      },
      accentColor: "#E9C46A",
      price: 4280,
      isFavorite: true,
      note: "主力泛用路亚纺车轮，密绕顺滑质感拉满",
      createdAt: "2026-01-10T08:00:00.000Z",
    },
    {
      id: "demo-gear-steez",
      category: "reel",
      subType: "水滴轮（泛用）",
      brand: "达亿瓦 (Daiwa)",
      name: "Steez SV TW 100H",
      shortName: "斯蒂兹",
      specs: "100H · 7.1:1 · 160g · 左手",
      specFields: {
        size: "100H",
        ratio: "7.1:1",
        weight: "160g",
        hand: "左手",
      },
      accentColor: "#E76F51",
      price: 3350,
      isFavorite: true,
      note: "SV 线杯不易炸线，泛用远投兼顾微物",
      createdAt: "2026-01-12T08:00:00.000Z",
    },
    {
      id: "demo-gear-zodias",
      category: "rod",
      subType: "路亚竿（枪柄）",
      brand: "禧玛诺 (Shimano)",
      name: "Zodias 1610M-2",
      shortName: "佐迪亚斯",
      specs: "2.08m · M · 7-21g",
      specFields: {
        length: "2.08m",
        power: "M",
        lureOrLine: "7-21g",
      },
      accentColor: "#E76F51",
      price: 980,
      isFavorite: true,
      note: "碳布一体握把传导清晰，黑鲈翘嘴通杀",
      createdAt: "2026-01-14T08:00:00.000Z",
    },
    {
      id: "demo-gear-minnow",
      category: "lure",
      subType: "米诺",
      brand: "Megabass",
      name: "Vision Oneten 110",
      shortName: "110米诺",
      specs: "14g · 缓浮 · PE 1.2",
      specFields: {
        weight: "14g",
        depth: "缓浮",
        line: "PE 1.2",
      },
      accentColor: "#2A9D8F",
      price: 138,
      isFavorite: true,
      note: "经典抽停米诺，清澈水域翘嘴/黑鲈杀手",
      createdAt: "2026-01-16T08:00:00.000Z",
    },
  ];

  const combos: ComboSetup[] = [
    {
      id: "demo-combo-main",
      name: "泛用路亚主力套",
      rodId: "demo-gear-zodias",
      reelId: "demo-gear-steez",
      lureId: "demo-gear-minnow",
      sceneTip: "水库大水面搜翘嘴 / 标点抽停大口黑鲈",
      createdAt: "2026-01-18T08:00:00.000Z",
    },
  ];

  const catches: CatchRecord[] = [
    {
      id: "demo-catch-culter",
      speciesId: "culter",
      waterType: "freshwater",
      weightJin: 6.4,
      lengthCm: 84,
      date: today,
      location: "千岛湖·西湾深水坎",
      gearIds: ["demo-gear-zodias", "demo-gear-steez", "demo-gear-minnow"],
      note: "傍晚窗期抽停米诺暴口，刷新个人翘嘴巨物纪录！",
      createdAt: "2026-02-01T10:00:00.000Z",
    },
    {
      id: "demo-catch-seabass",
      speciesId: "seabass",
      waterType: "saltwater",
      weightJin: 5.2,
      lengthCm: 66,
      date: today,
      location: "舟山·东极礁石岸投点",
      gearIds: ["demo-gear-stella"],
      note: "涨潮七分岸投缓收中鱼，海鲈洗鳃非常带感",
      createdAt: "2026-02-02T10:00:00.000Z",
    },
  ];

  return { gears, combos, catches };
}
