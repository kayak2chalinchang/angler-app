import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Star, X } from "lucide-react";
import {
  composeSpecsSummary,
  GEAR_ACCENT_SWATCHES,
  GEAR_CATEGORY_ORDER,
  GEAR_CATEGORY_PRESETS,
} from "../data/gearPresets";
import type { GearCategory, GearItem } from "../types/angler";

interface GearEditorModalProps {
  open: boolean;
  initialCategory: GearCategory;
  editingGear: GearItem | null;
  onClose: () => void;
  onSave: (item: GearItem) => void;
}

export const GearEditorModal: React.FC<GearEditorModalProps> = ({
  open,
  initialCategory,
  editingGear,
  onClose,
  onSave,
}) => {
  const [category, setCategory] = useState<GearCategory>(initialCategory);
  const [subType, setSubType] = useState("");
  const [brand, setBrand] = useState("");
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [specFields, setSpecFields] = useState<Record<string, string>>({});
  const [manualSpecs, setManualSpecs] = useState("");
  const [accentColor, setAccentColor] = useState("#E9C46A");
  const [priceText, setPriceText] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingGear) {
      setCategory(editingGear.category);
      setSubType(editingGear.subType);
      setBrand(editingGear.brand);
      setName(editingGear.name);
      setShortName(editingGear.shortName);
      setSpecFields(editingGear.specFields || {});
      setManualSpecs(editingGear.specs);
      setAccentColor(
        editingGear.accentColor ||
          GEAR_CATEGORY_PRESETS[editingGear.category].defaultAccent
      );
      setPriceText(editingGear.price ? String(editingGear.price) : "");
      setIsFavorite(editingGear.isFavorite);
      setNote(editingGear.note || "");
    } else {
      const preset = GEAR_CATEGORY_PRESETS[initialCategory];
      setCategory(initialCategory);
      setSubType(preset.subTypes[0]);
      setBrand(preset.internationalBrands[0]);
      setName("");
      setShortName("");
      setSpecFields({});
      setManualSpecs("");
      setAccentColor(preset.defaultAccent);
      setPriceText("");
      setIsFavorite(false);
      setNote("");
    }
  }, [open, initialCategory, editingGear]);

  if (!open || typeof document === "undefined") return null;

  const preset = GEAR_CATEGORY_PRESETS[category];

  const handleCategorySwitch = (nextCat: GearCategory) => {
    setCategory(nextCat);
    const p = GEAR_CATEGORY_PRESETS[nextCat];
    setSubType(p.subTypes[0]);
    if (!editingGear) {
      setBrand(p.internationalBrands[0]);
      setAccentColor(p.defaultAccent);
    }
    setSpecFields({});
    setManualSpecs("");
  };

  const handleSpecFieldChange = (key: string, val: string) => {
    const next = { ...specFields, [key]: val };
    setSpecFields(next);
    setManualSpecs(composeSpecsSummary(category, next));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("请填写装备型号名称（例如 22 Stella C3000XG 或 汉鼎一号）");
      return;
    }
    const cleanShort = (shortName.trim() || cleanName.slice(0, 4)).slice(0, 6);
    const cleanPrice = priceText.trim() ? Number(priceText.trim()) : undefined;
    const finalSpecs =
      manualSpecs.trim() || composeSpecsSummary(category, specFields);

    const item: GearItem = {
      id: editingGear?.id || `gear_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      subType: subType.trim() || preset.subTypes[0],
      brand: brand.trim() || "自定义品牌",
      name: cleanName,
      shortName: cleanShort,
      specs: finalSpecs,
      specFields,
      accentColor,
      price:
        typeof cleanPrice === "number" && Number.isFinite(cleanPrice) && cleanPrice > 0
          ? cleanPrice
          : undefined,
      isFavorite,
      note: note.trim() || undefined,
      createdAt: editingGear?.createdAt || new Date().toISOString(),
    };
    onSave(item);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-2.5"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[410px] max-h-[88dvh] overflow-y-auto diorama-scroll rounded-2xl border p-4 space-y-3 sheet-enter"
        style={{
          backgroundColor: "var(--bg-shell)",
          borderColor: "var(--border-strong)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between pb-2 border-b"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <h3 className="text-sm font-extrabold">
            {editingGear ? "编辑渔具装备" : "装备入库 · 微缩陈列馆"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full border flex items-center justify-center"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-4 gap-1.5">
          {GEAR_CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategorySwitch(cat)}
              className="py-1.5 rounded-lg text-[11px] font-bold border transition"
              style={{
                backgroundColor:
                  category === cat ? "rgba(231,111,81,0.18)" : "var(--bg-slot)",
                borderColor: category === cat ? "#E76F51" : "var(--border-subtle)",
                color: category === cat ? "#E76F51" : "var(--text-secondary)",
              }}
            >
              {GEAR_CATEGORY_PRESETS[cat].shortLabel}
            </button>
          ))}
        </div>

        {/* SubType Preset Chips + Custom */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
            细分品类
          </label>
          <div className="flex flex-wrap gap-1">
            {preset.subTypes.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSubType(st)}
                className="px-2 py-1 rounded-md text-[10px] font-semibold border transition"
                style={{
                  backgroundColor:
                    subType === st ? "rgba(42,157,143,0.2)" : "var(--bg-slot)",
                  borderColor: subType === st ? "#2A9D8F" : "var(--border-subtle)",
                  color: subType === st ? "#2A9D8F" : "var(--text-secondary)",
                }}
              >
                {st}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={subType}
            onChange={(e) => setSubType(e.target.value)}
            placeholder="或直接输入自定义细分品类"
            className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          />
        </div>

        {/* Brand Presets (International + Domestic) + Custom */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
            品牌（国际 + 国产主流预设，支持自定义）
          </label>
          <div className="flex flex-wrap gap-1">
            {[...preset.internationalBrands, ...preset.domesticBrands].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrand(b)}
                className="px-2 py-0.5 rounded-md text-[10px] font-medium border transition"
                style={{
                  backgroundColor:
                    brand === b ? "rgba(233,196,106,0.18)" : "var(--bg-slot)",
                  borderColor: brand === b ? "#E9C46A" : "var(--border-subtle)",
                  color: brand === b ? "#E9C46A" : "var(--text-secondary)",
                }}
              >
                {b}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="输入品牌名称"
            className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          />
        </div>

        {/* Full Name + Grid Short Name */}
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2 space-y-1">
            <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
              完整型号名 *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="如 22 Stella C3000XG"
              className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: "var(--border-subtle)",
              }}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
              网格简称
            </label>
            <input
              type="text"
              maxLength={6}
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="如 斯泰拉"
              className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: "var(--border-subtle)",
              }}
            />
          </div>
        </div>

        {/* Category-specific Structured Spec Fields */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
            核心专业参数
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {preset.specFields.map((field) => (
              <input
                key={field.key}
                type="text"
                value={specFields[field.key] || ""}
                onChange={(e) => handleSpecFieldChange(field.key, e.target.value)}
                placeholder={`${field.label}（${field.placeholder}）`}
                className="px-2.5 py-1.5 rounded-lg border text-[11px] outline-none"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              />
            ))}
          </div>
          <input
            type="text"
            value={manualSpecs}
            onChange={(e) => setManualSpecs(e.target.value)}
            placeholder="参数摘要预览（可直接微调，如 7.1:1 · 185g · 左手）"
            className="w-full px-2.5 py-1.5 rounded-lg border text-[11px] outline-none"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          />
        </div>

        {/* Miniature Paint Color + Price + Favorite */}
        <div className="grid grid-cols-2 gap-2 items-end">
          <div className="space-y-1">
            <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
              3D 微缩漆面点缀色
            </label>
            <div className="flex items-center gap-1.5">
              {GEAR_ACCENT_SWATCHES.map((sw) => (
                <button
                  key={sw.value}
                  type="button"
                  title={sw.label}
                  onClick={() => setAccentColor(sw.value)}
                  className="w-6 h-6 rounded-full border-2 transition active:scale-90"
                  style={{
                    backgroundColor: sw.value,
                    borderColor: accentColor === sw.value ? "#FFFFFF" : "transparent",
                    transform: accentColor === sw.value ? "scale(1.12)" : "scale(1)",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
              购入价格（元，选填）
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={priceText}
              onChange={(e) => setPriceText(e.target.value)}
              placeholder="如 1280"
              className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: "var(--border-subtle)",
              }}
            />
          </div>
        </div>

        {/* Note & Favorite Toggle */}
        <div className="space-y-2">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="备注（如：搭配 PE 1.2 专攻水库翘嘴）"
            className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          />

          <button
            type="button"
            onClick={() => setIsFavorite((v) => !v)}
            className="w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between"
            style={{
              backgroundColor: isFavorite ? "rgba(233,196,106,0.14)" : "var(--bg-slot)",
              borderColor: isFavorite ? "#E9C46A" : "var(--border-subtle)",
              color: isFavorite ? "#E9C46A" : "var(--text-secondary)",
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5" fill={isFavorite ? "#E9C46A" : "none"} />
              <span>设为「出钓主力」套装（槽位点亮钛金星标）</span>
            </span>
            <span>{isFavorite ? "已开启" : "未开启"}</span>
          </button>
        </div>

        {error && (
          <div className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#E76F51]/20 text-[#E76F51] border border-[#E76F51]/40">
            {error}
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border text-xs font-bold"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            取消
          </button>
          <button
            type="submit"
            className="flex-[2] py-2.5 rounded-xl text-xs font-extrabold text-white shadow-md active:scale-98"
            style={{ backgroundColor: "#E76F51" }}
          >
            {editingGear ? "保存修改" : "确认入库展柜"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};
