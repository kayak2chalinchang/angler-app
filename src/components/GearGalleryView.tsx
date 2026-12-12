import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Layers,
  Maximize2,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  GEAR_CATEGORY_PRESETS,
  getBrandBadge,
  PHYSICAL_GEAR_ORDER,
} from "../data/gearPresets";
import type {
  CatchRecord,
  ComboSetup,
  DioramaTheme,
  GearCategory,
  GearItem,
  GearSortMode,
  PhysicalGearCategory,
} from "../types/angler";
import { Css3dDioramaBox } from "./Css3dDioramaBox";
import { GearMiniatureIcon } from "./MiniatureIcons";

interface GearGalleryViewProps {
  gears: GearItem[];
  combos: ComboSetup[];
  catches: CatchRecord[];
  activeCategory: GearCategory;
  selectedGearId: string | null;
  theme: DioramaTheme;
  onChangeCategory: (category: GearCategory) => void;
  onSelectGear: (id: string) => void;
  onOpenAddGear: (category: PhysicalGearCategory) => void;
  onOpenEditGear: (gear: GearItem) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteGear: (id: string) => void;
  onOpenAddCombo: () => void;
  onOpenEditCombo: (combo: ComboSetup) => void;
  onDeleteCombo: (id: string) => void;
  onClearDemoOrAll?: () => void;
  hasDemoData?: boolean;
}

const SORT_LABELS: Record<GearSortMode, string> = {
  favorite: "常用",
  brand: "品牌",
  newest: "最新",
  price: "价格",
};

const SORT_ORDER: GearSortMode[] = ["favorite", "brand", "newest", "price"];

export const GearGalleryView: React.FC<GearGalleryViewProps> = ({
  gears,
  combos,
  catches,
  activeCategory,
  selectedGearId,
  theme,
  onChangeCategory,
  onSelectGear,
  onOpenAddGear,
  onOpenEditGear,
  onToggleFavorite,
  onDeleteGear,
  onOpenAddCombo,
  onOpenEditCombo,
  onDeleteCombo,
  onClearDemoOrAll,
  hasDemoData = false,
}) => {
  const [sortMode, setSortMode] = useState<GearSortMode>("favorite");
  const [inspect3DGear, setInspect3DGear] = useState<GearItem | null>(null);
  const [inspect3DCombo, setInspect3DCombo] = useState<ComboSetup | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const gearsById = useMemo(
    () => Object.fromEntries(gears.map((g) => [g.id, g])),
    [gears]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<PhysicalGearCategory, number> = {
      reel: 0,
      rod: 0,
      lure: 0,
      accessory: 0,
    };
    for (const g of gears) map[g.category] += 1;
    return map;
  }, [gears]);

  const filteredGears = useMemo(() => {
    if (activeCategory === "combo") return [];
    const list = gears.filter((g) => g.category === activeCategory);
    return [...list].sort((a, b) => {
      if (sortMode === "favorite") {
        if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      }
      if (sortMode === "brand") {
        return a.brand.localeCompare(b.brand, "zh-CN");
      }
      if (sortMode === "price") {
        return (b.price ?? 0) - (a.price ?? 0);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [gears, activeCategory, sortMode]);

  const selectedGear = useMemo(() => {
    if (activeCategory === "combo") return null;
    return (
      filteredGears.find((g) => g.id === selectedGearId) ||
      filteredGears[0] ||
      null
    );
  }, [activeCategory, filteredGears, selectedGearId]);

  const selectedGearCatchCount = useMemo(() => {
    if (!selectedGear) return 0;
    return catches.filter((c) => c.gearIds.includes(selectedGear.id)).length;
  }, [catches, selectedGear]);

  const totalSlots = Math.max(16, Math.ceil((filteredGears.length + 2) / 4) * 4);
  const emptySlotCount = Math.max(0, totalSlots - filteredGears.length);

  const cycleSortMode = () => {
    const nextIdx = (SORT_ORDER.indexOf(sortMode) + 1) % SORT_ORDER.length;
    setSortMode(SORT_ORDER[nextIdx]);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* 1. Top Category Bar (~10%): 出钓套装 | 钓轮 | 钓竿 | 拟饵 | 配件 + [整理] [+入库] */}
      <div
        className="flex-shrink-0 px-2.5 py-2 flex items-center justify-between gap-1 border-b"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex items-center gap-1 overflow-x-auto diorama-scroll">
          {/* Combo Workbench Tab */}
          <button
            type="button"
            onClick={() => {
              onChangeCategory("combo");
              setConfirmDeleteId(null);
            }}
            className="px-1.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition flex items-center gap-0.5 border flex-shrink-0"
            style={{
              backgroundColor:
                activeCategory === "combo"
                  ? "rgba(233, 196, 106, 0.2)"
                  : "var(--bg-slot)",
              borderColor:
                activeCategory === "combo" ? "#E9C46A" : "var(--border-subtle)",
              color:
                activeCategory === "combo" ? "#E9C46A" : "var(--text-secondary)",
            }}
          >
            <Layers className="w-3 h-3" />
            <span>套装</span>
            <span className="text-[10px] opacity-80">{combos.length}</span>
          </button>

          {PHYSICAL_GEAR_ORDER.map((cat) => {
            const preset = GEAR_CATEGORY_PRESETS[cat];
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  onChangeCategory(cat);
                  setConfirmDeleteId(null);
                }}
                className="px-1.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition flex items-center gap-0.5 border flex-shrink-0"
                style={{
                  backgroundColor: active
                    ? "rgba(231, 111, 81, 0.16)"
                    : "var(--bg-slot)",
                  borderColor: active ? "#E76F51" : "var(--border-subtle)",
                  color: active ? "#E76F51" : "var(--text-secondary)",
                }}
              >
                <span>{preset.shortLabel}</span>
                <span className="text-[10px] opacity-75">{categoryCounts[cat]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {activeCategory !== "combo" && (
            <button
              type="button"
              onClick={cycleSortMode}
              title={`整理排序：按${SORT_LABELS[sortMode]}`}
              className="h-7 px-1.5 rounded-lg border text-[10px] font-semibold inline-flex items-center gap-0.5 active:scale-95"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              <ArrowUpDown className="w-3 h-3" />
              <span>{SORT_LABELS[sortMode]}</span>
            </button>
          )}

          {activeCategory === "combo" ? (
            <button
              type="button"
              onClick={onOpenAddCombo}
              className="h-7 px-2 rounded-lg text-[11px] font-extrabold text-[#1B2228] inline-flex items-center gap-0.5 shadow-sm active:scale-95"
              style={{ backgroundColor: "#E9C46A" }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>组套</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAddGear(activeCategory)}
              className="h-7 px-2 rounded-lg text-[11px] font-bold text-white inline-flex items-center gap-0.5 shadow-sm active:scale-95"
              style={{ backgroundColor: "#E76F51" }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>入库</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional Demo Banner */}
      {hasDemoData && onClearDemoOrAll && (
        <div
          className="flex-shrink-0 px-3 py-1 flex items-center justify-between text-[10px] border-b"
          style={{
            backgroundColor: "rgba(233,196,106,0.1)",
            borderColor: "rgba(233,196,106,0.22)",
            color: "var(--text-secondary)",
          }}
        >
          <span className="inline-flex items-center gap-1 truncate">
            <Sparkles className="w-3 h-3 text-[#E9C46A] flex-shrink-0" />
            <span className="truncate">含示例装备与鱼获，可自由编辑或一键清空</span>
          </span>
          <button
            type="button"
            onClick={onClearDemoOrAll}
            className="text-[#E9C46A] font-bold underline underline-offset-2 ml-2 flex-shrink-0"
          >
            清空示例
          </button>
        </div>
      )}

      {/* ==================== VIEW A: 出钓套装（Combo 台） ==================== */}
      {activeCategory === "combo" ? (
        <div className="flex-1 min-h-0 overflow-y-auto diorama-scroll p-3 space-y-3">
          {combos.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center border border-dashed space-y-2.5"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <Layers className="w-8 h-8 mx-auto text-[#E9C46A]" />
              <p className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                尚未组装「出钓主力套装」
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                将已入库的 1 支钓竿 + 1 颗钓轮 + 1 枚拟饵/线组同框陈列在微缩木架上，记鱼获时可一键整套关联。
              </p>
              <button
                type="button"
                onClick={onOpenAddCombo}
                className="px-4 py-2 rounded-xl text-xs font-extrabold text-[#1B2228] inline-flex items-center gap-1 shadow active:scale-95"
                style={{ backgroundColor: "#E9C46A" }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>组装第一套出钓主力</span>
              </button>
            </div>
          ) : (
            combos.map((combo) => {
              const rod = combo.rodId ? gearsById[combo.rodId] : undefined;
              const reel = combo.reelId ? gearsById[combo.reelId] : undefined;
              const lure = combo.lureId ? gearsById[combo.lureId] : undefined;
              const pieces = [rod, reel, lure].filter((x): x is GearItem => Boolean(x));
              const totalPrice = pieces.reduce((sum, item) => sum + (item.price || 0), 0);

              return (
                <div
                  key={combo.id}
                  className="rounded-2xl p-3 space-y-2.5 diorama-card"
                  style={{ borderColor: "rgba(233, 196, 106, 0.4)" }}
                >
                  {/* Combo Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-extrabold">{combo.name}</span>
                        {totalPrice > 0 && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono"
                            style={{
                              backgroundColor: "rgba(233,196,106,0.16)",
                              color: "#E9C46A",
                            }}
                          >
                            ¥{totalPrice}
                          </span>
                        )}
                      </div>
                      {combo.sceneTip && (
                        <p
                          className="text-[11px] mt-0.5"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {combo.sceneTip}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setInspect3DCombo(combo)}
                      className="px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 flex-shrink-0 active:scale-95"
                      style={{
                        backgroundColor: "var(--bg-slot)",
                        borderColor: "rgba(233, 196, 106, 0.45)",
                        color: "#E9C46A",
                      }}
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>3D 展架</span>
                    </button>
                  </div>

                  {/* Wooden Miniature Rack Showcase (Rod + Reel + Lure Co-displayed) */}
                  <div
                    onClick={() => setInspect3DCombo(combo)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setInspect3DCombo(combo);
                    }}
                    className="grid grid-cols-3 gap-2 p-2.5 rounded-xl border cursor-pointer transition active:scale-[0.99]"
                    style={{
                      background:
                        theme === "wood"
                          ? "linear-gradient(180deg, #E7DAC4 0%, #D9C6A8 100%)"
                          : "linear-gradient(180deg, #182026 0%, #12181D 100%)",
                      borderColor: "rgba(233, 196, 106, 0.28)",
                      boxShadow: "var(--slot-shadow)",
                    }}
                  >
                    {(
                      [
                        { label: "钓竿", item: rod },
                        { label: "钓轮", item: reel },
                        { label: "拟饵/线组", item: lure },
                      ] as const
                    ).map((slot) => (
                      <div
                        key={slot.label}
                        className="flex flex-col items-center justify-between py-1 px-1 rounded-lg"
                      >
                        <div className="w-16 h-16 flex items-center justify-center">
                          {slot.item ? (
                            <GearMiniatureIcon
                              category={slot.item.category}
                              subType={slot.item.subType}
                              accentColor={slot.item.accentColor}
                              imageUrl={slot.item.imageUrl}
                            />
                          ) : (
                            <span
                              className="text-[10px] font-medium"
                              style={{ color: "var(--text-muted)" }}
                            >
                              未装配{slot.label}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold truncate max-w-full mt-0.5">
                          {slot.item ? slot.item.shortName : slot.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Aggregated Core Parameter Tags */}
                  <div className="flex flex-wrap gap-1">
                    {pieces.map((p) => (
                      <span
                        key={p.id}
                        className="px-2 py-0.5 rounded-md text-[10px] font-semibold border"
                        style={{
                          backgroundColor: "var(--bg-slot)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-primary)",
                        }}
                      >
                        {p.shortName}：{p.specs || p.subType}
                      </span>
                    ))}
                  </div>

                  {/* Combo Actions */}
                  <div className="flex items-center justify-end gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenEditCombo(combo)}
                      className="px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 active:scale-95"
                      style={{
                        backgroundColor: "var(--bg-slot)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                      <span>调整配置</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCombo(combo.id)}
                      className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold text-[#E76F51] inline-flex items-center gap-1 active:scale-95"
                      style={{
                        backgroundColor: "rgba(231,111,81,0.1)",
                        borderColor: "rgba(231,111,81,0.3)",
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>移除</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* ==================== VIEW B: 4列微缩物品栏 + 底部固定检视坞 ==================== */
        <>
          {/* Middle 4-Column Static Miniature Grid (~55%, Zero WebGL 120fps) */}
          <div className="flex-1 min-h-0 overflow-y-auto diorama-scroll px-3 py-2.5">
            <div className="grid grid-cols-4 gap-2.5">
              {filteredGears.map((gear) => {
                const isSelected = selectedGear?.id === gear.id;
                return (
                  <button
                    key={gear.id}
                    type="button"
                    onClick={() => {
                      onSelectGear(gear.id);
                      setConfirmDeleteId(null);
                    }}
                    className={`relative aspect-square rounded-xl p-1 flex flex-col items-center justify-between diorama-slot ${
                      isSelected ? "diorama-slot-selected" : ""
                    }`}
                  >
                    {/* Top-left Brand Short Badge */}
                    <span
                      className="absolute top-1 left-1 px-1 py-0.2 rounded text-[9px] font-extrabold leading-tight tracking-tight"
                      style={{
                        backgroundColor:
                          theme === "wood"
                            ? "rgba(42,36,30,0.1)"
                            : "rgba(255,255,255,0.09)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {getBrandBadge(gear.brand)}
                    </span>

                    {/* Top-right Titanium Gold Star */}
                    {gear.isFavorite && (
                      <Star
                        className="w-3.5 h-3.5 absolute top-1 right-1 drop-shadow"
                        fill="#E9C46A"
                        color="#E9C46A"
                      />
                    )}

                    {/* Static Single-Layer Miniature Icon + Contact Shadow */}
                    <div className="w-[78%] h-[76%] mt-1 pointer-events-none">
                      <GearMiniatureIcon
                        category={gear.category}
                        subType={gear.subType}
                        accentColor={gear.accentColor}
                        imageUrl={gear.imageUrl}
                      />
                    </div>

                    {/* Bottom 3-4 char short name */}
                    <span
                      className="w-full text-center text-[10px] font-bold truncate leading-tight pb-0.5"
                      style={{
                        color: isSelected ? "#E76F51" : "var(--text-primary)",
                      }}
                    >
                      {gear.shortName}
                    </span>
                  </button>
                );
              })}

              {/* Empty Recessed Display Slots */}
              {Array.from({ length: emptySlotCount }).map((_, idx) => (
                <button
                  key={`empty-${idx}`}
                  type="button"
                  onClick={() => onOpenAddGear(activeCategory)}
                  title={`点击入库新的${GEAR_CATEGORY_PRESETS[activeCategory].label}`}
                  className="aspect-square rounded-xl flex flex-col items-center justify-center gap-1 border border-dashed transition opacity-55 hover:opacity-85 active:scale-95"
                  style={{
                    backgroundColor: "var(--bg-slot)",
                    borderColor: "var(--border-strong)",
                    boxShadow: "var(--slot-shadow)",
                  }}
                >
                  <Plus className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                  {idx === 0 && (
                    <span
                      className="text-[9px] font-medium"
                      style={{ color: "var(--text-muted)" }}
                    >
                      空展位
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Fixed Inspect Dock (~25%, Thumb Hotzone) */}
          <div className="flex-shrink-0 h-[164px] diorama-dock px-3 py-2.5 flex items-stretch gap-3">
            {selectedGear ? (
              <>
                {/* Left: Miniature Display Window (Tap -> CSS 3D Parallax Wooden/Slate Stand!) */}
                <button
                  type="button"
                  onClick={() => setInspect3DGear(selectedGear)}
                  title="点击打开 CSS 3D 视差微缩展台"
                  className="relative w-[126px] flex-shrink-0 rounded-xl p-2 flex items-center justify-center border transition active:scale-95"
                  style={{
                    backgroundColor: "var(--bg-slot)",
                    borderColor: selectedGear.isFavorite
                      ? "rgba(233,196,106,0.48)"
                      : "var(--border-subtle)",
                    boxShadow: "var(--slot-shadow)",
                  }}
                >
                  <div className="w-[96px] h-[96px] pointer-events-none">
                    <GearMiniatureIcon
                      category={selectedGear.category}
                      subType={selectedGear.subType}
                      accentColor={selectedGear.accentColor}
                      imageUrl={selectedGear.imageUrl}
                    />
                  </div>
                  <span
                    className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold inline-flex items-center gap-0.5 border"
                    style={{
                      backgroundColor: "rgba(19, 25, 30, 0.78)",
                      borderColor: "rgba(233, 196, 106, 0.4)",
                      color: "#E9C46A",
                    }}
                  >
                    <Maximize2 className="w-2.5 h-2.5" />
                    <span>3D展台</span>
                  </span>
                </button>

                {/* Right: Metadata, Spec Capsules & Action Buttons */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <h2
                          className="text-sm font-extrabold truncate leading-tight"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {selectedGear.name}
                        </h2>
                        <p
                          className="text-[11px] font-semibold truncate"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {selectedGear.brand} · {selectedGear.subType}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(selectedGear.id)}
                        className="px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 flex-shrink-0 active:scale-95"
                        style={{
                          backgroundColor: selectedGear.isFavorite
                            ? "rgba(233,196,106,0.18)"
                            : "var(--bg-slot)",
                          borderColor: selectedGear.isFavorite
                            ? "#E9C46A"
                            : "var(--border-subtle)",
                          color: selectedGear.isFavorite
                            ? "#E9C46A"
                            : "var(--text-secondary)",
                        }}
                      >
                        <Star
                          className="w-3 h-3"
                          fill={selectedGear.isFavorite ? "#E9C46A" : "none"}
                        />
                        <span>{selectedGear.isFavorite ? "主力" : "设为常用"}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {(selectedGear.specs || "未填参数")
                        .split("·")
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 4)
                        .map((token, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold border"
                            style={{
                              backgroundColor: "var(--bg-slot)",
                              borderColor: "var(--border-subtle)",
                              color: "var(--text-primary)",
                            }}
                          >
                            {token}
                          </span>
                        ))}
                      {typeof selectedGear.price === "number" &&
                        selectedGear.price > 0 && (
                          <span
                            className="px-1.5 py-0.5 rounded-md text-[10px] font-bold"
                            style={{
                              backgroundColor: "rgba(233,196,106,0.15)",
                              color: "#E9C46A",
                            }}
                          >
                            ¥{selectedGear.price}
                          </span>
                        )}
                      {selectedGearCatchCount > 0 && (
                        <span
                          className="px-1.5 py-0.5 rounded-md text-[10px] font-bold"
                          style={{
                            backgroundColor: "rgba(42,157,143,0.16)",
                            color: "#2A9D8F",
                          }}
                        >
                          功臣 {selectedGearCatchCount} 尾
                        </span>
                      )}
                    </div>

                    {selectedGear.note && (
                      <p
                        className="text-[10px] line-clamp-1 pt-0.5"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {selectedGear.note}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenEditGear(selectedGear)}
                      className="flex-1 h-7 rounded-lg border text-[11px] font-bold inline-flex items-center justify-center gap-1 active:scale-95"
                      style={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border-strong)",
                        color: "var(--text-primary)",
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                      <span>编辑</span>
                    </button>

                    {confirmDeleteId === selectedGear.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteGear(selectedGear.id);
                          setConfirmDeleteId(null);
                        }}
                        className="h-7 px-3 rounded-lg text-[11px] font-bold text-white bg-[#D63329] active:scale-95"
                      >
                        确认删除
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedGear.id)}
                        className="h-7 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 active:scale-95"
                        style={{
                          backgroundColor: "rgba(231,111,81,0.1)",
                          borderColor: "rgba(231,111,81,0.35)",
                          color: "#E76F51",
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>删除</span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="w-full flex flex-col items-center justify-center gap-2 text-center">
                <p
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  当前「{GEAR_CATEGORY_PRESETS[activeCategory].label}」展柜暂无装备
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAddGear(activeCategory)}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1 shadow active:scale-95"
                  style={{ backgroundColor: "#E76F51" }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    立即入库第一件{GEAR_CATEGORY_PRESETS[activeCategory].shortLabel}
                  </span>
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* CSS 3D Parallax Wooden/Slate Display Modal for Single Gear */}
      {inspect3DGear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[392px] rounded-2xl border sheet-enter"
            style={{
              backgroundColor: "var(--bg-shell)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div
              className="px-4 py-3 flex items-center justify-between border-b"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div>
                <h3 className="text-sm font-extrabold">{inspect3DGear.name}</h3>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {inspect3DGear.brand} · CSS 3D 视差微缩展台
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspect3DGear(null)}
                className="w-8 h-8 rounded-full border flex items-center justify-center"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Note: No overflow:hidden on direct parent of Css3dDioramaBox (iOS Safari safe!) */}
            <div className="py-2">
              <Css3dDioramaBox
                mode="gear"
                gear={inspect3DGear}
                theme={theme}
                heightClass="h-[224px]"
              />
            </div>

            <div className="px-4 pb-4 pt-1 space-y-1">
              <div className="text-xs font-bold text-[#E9C46A]">
                {inspect3DGear.specs || inspect3DGear.subType}
              </div>
              {inspect3DGear.note && (
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {inspect3DGear.note}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CSS 3D Parallax Display Modal for 3-Piece Combo Rack */}
      {inspect3DCombo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[396px] rounded-2xl border sheet-enter"
            style={{
              backgroundColor: "var(--bg-shell)",
              borderColor: "rgba(233, 196, 106, 0.55)",
            }}
          >
            <div
              className="px-4 py-3 flex items-center justify-between border-b"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div>
                <h3 className="text-sm font-extrabold">{inspect3DCombo.name}</h3>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  出钓主力套装 · CSS 3D 同框微缩展示架
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspect3DCombo(null)}
                className="w-8 h-8 rounded-full border flex items-center justify-center"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-2">
              <Css3dDioramaBox
                mode="combo"
                combo={inspect3DCombo}
                comboRod={inspect3DCombo.rodId ? gearsById[inspect3DCombo.rodId] : undefined}
                comboReel={inspect3DCombo.reelId ? gearsById[inspect3DCombo.reelId] : undefined}
                comboLure={inspect3DCombo.lureId ? gearsById[inspect3DCombo.lureId] : undefined}
                theme={theme}
                heightClass="h-[224px]"
              />
            </div>

            {inspect3DCombo.sceneTip && (
              <div className="px-4 pb-4 pt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                适用场景：{inspect3DCombo.sceneTip}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
