import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Maximize2,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  GEAR_CATEGORY_ORDER,
  GEAR_CATEGORY_PRESETS,
  getBrandBadge,
} from "../data/gearPresets";
import type {
  CatchRecord,
  DioramaTheme,
  GearCategory,
  GearItem,
  GearSortMode,
} from "../types/angler";
import { Diorama3DCanvas } from "./Diorama3DCanvas";
import { GearMiniatureIcon } from "./MiniatureIcons";

interface GearGalleryViewProps {
  gears: GearItem[];
  catches: CatchRecord[];
  activeCategory: GearCategory;
  selectedGearId: string | null;
  theme: DioramaTheme;
  onChangeCategory: (category: GearCategory) => void;
  onSelectGear: (id: string) => void;
  onOpenAddGear: (category: GearCategory) => void;
  onOpenEditGear: (gear: GearItem) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteGear: (id: string) => void;
  onClearDemoOrAll?: () => void;
  hasDemoData?: boolean;
}

const SORT_LABELS: Record<GearSortMode, string> = {
  favorite: "主力优先",
  newest: "最新入库",
  brand: "按品牌",
  price: "按价格",
};

const SORT_ORDER: GearSortMode[] = ["favorite", "newest", "brand", "price"];

export const GearGalleryView: React.FC<GearGalleryViewProps> = ({
  gears,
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
  onClearDemoOrAll,
  hasDemoData = false,
}) => {
  const [sortMode, setSortMode] = useState<GearSortMode>("favorite");
  const [fullscreen3D, setFullscreen3D] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const map: Record<GearCategory, number> = {
      reel: 0,
      rod: 0,
      lure: 0,
      accessory: 0,
    };
    for (const g of gears) map[g.category] += 1;
    return map;
  }, [gears]);

  const filteredGears = useMemo(() => {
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
    return (
      filteredGears.find((g) => g.id === selectedGearId) ||
      filteredGears[0] ||
      null
    );
  }, [filteredGears, selectedGearId]);

  const selectedGearCatchCount = useMemo(() => {
    if (!selectedGear) return 0;
    return catches.filter((c) => c.gearIds.includes(selectedGear.id)).length;
  }, [catches, selectedGear]);

  // Always pad grid to at least 16 RPG showcase slots (multiples of 4)
  const totalSlots = Math.max(16, Math.ceil((filteredGears.length + 2) / 4) * 4);
  const emptySlotCount = Math.max(0, totalSlots - filteredGears.length);

  const cycleSortMode = () => {
    const nextIdx = (SORT_ORDER.indexOf(sortMode) + 1) % SORT_ORDER.length;
    setSortMode(SORT_ORDER[nextIdx]);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* 1. Top Gear Category Bar (~10%) */}
      <div
        className="flex-shrink-0 px-3 py-2 flex items-center justify-between gap-1.5 border-b"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {GEAR_CATEGORY_ORDER.map((cat) => {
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
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition flex items-center gap-1 border"
                style={{
                  backgroundColor: active ? "rgba(231,111,81,0.16)" : "var(--bg-slot)",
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
          <button
            type="button"
            onClick={cycleSortMode}
            title={`当前排序：${SORT_LABELS[sortMode]}`}
            className="h-7 px-2 rounded-lg border text-[10px] font-semibold inline-flex items-center gap-1 active:scale-95"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>{SORT_LABELS[sortMode]}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAddGear(activeCategory)}
            className="h-7 px-2.5 rounded-lg text-[11px] font-bold text-white inline-flex items-center gap-0.5 shadow-sm active:scale-95"
            style={{ backgroundColor: "#E76F51" }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>入库</span>
          </button>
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
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#E9C46A]" />
            当前含示例装备与鱼获，可自由编辑或一键清空开始收藏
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

      {/* 2. Middle 4-Column Miniature Diorama Inventory Grid (~55%, Independent Scroll) */}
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
                {/* Top-left Brand Emblem */}
                <span
                  className="absolute top-1 left-1 px-1 py-0.2 rounded text-[9px] font-extrabold leading-tight tracking-tight"
                  style={{
                    backgroundColor:
                      theme === "wood"
                        ? "rgba(42,36,30,0.1)"
                        : "rgba(255,255,255,0.1)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {getBrandBadge(gear.brand)}
                </span>

                {/* Top-right Titanium Favorite Star */}
                {gear.isFavorite && (
                  <Star
                    className="w-3.5 h-3.5 absolute top-1 right-1 drop-shadow"
                    fill="#E9C46A"
                    color="#E9C46A"
                  />
                )}

                {/* Layer 1 3D Pre-rendered Miniature Thumbnail */}
                <div className="w-[82%] h-[78%] mt-0.5 pointer-events-none">
                  <GearMiniatureIcon
                    category={gear.category}
                    subType={gear.subType}
                    accentColor={gear.accentColor}
                    isFavorite={gear.isFavorite}
                    theme={theme}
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

          {/* Recessed Empty Display Slots */}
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

      {/* 3. Bottom Fixed Inspect Dock (~26%, Thumb Hotzone) */}
      <div className="flex-shrink-0 h-[168px] diorama-dock px-3 py-2.5 flex items-stretch gap-3">
        {selectedGear ? (
          <>
            {/* Left: Interactive Layer 2 Three.js 3D Miniature Preview Window */}
            <div
              className="relative w-[132px] flex-shrink-0 rounded-xl overflow-hidden border"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: selectedGear.isFavorite
                  ? "rgba(233,196,106,0.45)"
                  : "var(--border-subtle)",
                boxShadow: "var(--slot-shadow)",
              }}
            >
              <Diorama3DCanvas
                mode="gear"
                gear={selectedGear}
                theme={theme}
                interactive={!fullscreen3D}
              />
              <button
                type="button"
                onClick={() => setFullscreen3D(true)}
                title="全屏 360° 赏玩"
                className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-lg flex items-center justify-center border backdrop-blur-sm active:scale-95"
                style={{
                  backgroundColor: "rgba(20,27,32,0.72)",
                  borderColor: "rgba(255,255,255,0.18)",
                  color: "#E9C46A",
                }}
              >
                <Maximize2 className="w-3 h-3" />
              </button>
              <span
                className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold"
                style={{
                  backgroundColor: "rgba(20,27,32,0.68)",
                  color: "#CBD6DE",
                }}
              >
                3D 拖拽
              </span>
            </div>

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
                    title={selectedGear.isFavorite ? "取消出钓主力" : "设为出钓主力"}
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
                    <span>{selectedGear.isFavorite ? "主力" : "设常用"}</span>
                  </button>
                </div>

                {/* Spec Capsules */}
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
                  {typeof selectedGear.price === "number" && selectedGear.price > 0 && (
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
                      战绩 {selectedGearCatchCount} 尾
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

              {/* Bottom Action Bar */}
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
                  <span>编辑参数</span>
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
                    title="移除该装备"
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
            <p className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              当前「{GEAR_CATEGORY_PRESETS[activeCategory].label}」展柜暂无入库装备
            </p>
            <button
              type="button"
              onClick={() => onOpenAddGear(activeCategory)}
              className="px-4 py-1.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1 shadow active:scale-95"
              style={{ backgroundColor: "#E76F51" }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>立即入库第一件{GEAR_CATEGORY_PRESETS[activeCategory].shortLabel}</span>
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen 360° 3D Inspection Modal */}
      {fullscreen3D && selectedGear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[400px] rounded-2xl overflow-hidden border sheet-enter"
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
                <h3 className="text-sm font-extrabold">{selectedGear.name}</h3>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {selectedGear.brand} · {selectedGear.subType}（手指拖拽 360° 赏玩）
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFullscreen3D(false)}
                className="w-8 h-8 rounded-full border flex items-center justify-center"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="h-[310px] w-full relative"
              style={{ backgroundColor: "var(--bg-slot)" }}
            >
              <Diorama3DCanvas
                mode="gear"
                gear={selectedGear}
                theme={theme}
                interactive
                autoRotateSpeed={0.005}
              />
            </div>

            <div className="px-4 py-3 space-y-1.5">
              <div className="text-xs font-semibold" style={{ color: "#E9C46A" }}>
                {selectedGear.specs || "暂无规格参数"}
              </div>
              {selectedGear.note && (
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {selectedGear.note}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
