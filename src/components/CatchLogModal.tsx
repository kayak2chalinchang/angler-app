import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Award, Check, Layers, Search, Sparkles, Star, X } from "lucide-react";
import { SPECIES_BY_ID, SPECIES_CATALOG } from "../data/speciesCatalog";
import { getPbScore, isRecordTrophy } from "../lib/trophy";
import type {
  CatchRecord,
  ComboSetup,
  GearItem,
  SpeciesProgress,
  WaterType,
} from "../types/angler";

interface CatchLogModalProps {
  open: boolean;
  defaultWaterType: WaterType;
  preselectedSpeciesId?: string;
  gears: GearItem[];
  combos: ComboSetup[];
  progressMap: Record<string, SpeciesProgress>;
  onClose: () => void;
  onSaveCatch: (record: CatchRecord) => void;
}

export const CatchLogModal: React.FC<CatchLogModalProps> = ({
  open,
  defaultWaterType,
  preselectedSpeciesId,
  gears,
  combos,
  progressMap,
  onClose,
  onSaveCatch,
}) => {
  const [waterFilter, setWaterFilter] = useState<WaterType>(defaultWaterType);
  const [search, setSearch] = useState("");
  const [speciesId, setSpeciesId] = useState<string>("");
  const [weightUnit, setWeightUnit] = useState<"jin" | "kg">("jin");
  const [weightInput, setWeightInput] = useState("");
  const [lengthInput, setLengthInput] = useState("");
  const [fingerInput, setFingerInput] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState("");
  const [selectedGearIds, setSelectedGearIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSearch("");
    setWeightUnit("jin");
    setWeightInput("");
    setLengthInput("");
    setFingerInput("");
    setDate(new Date().toISOString().slice(0, 10));
    setLocation("");
    setNote("");

    // Default select first Combo's gears if available, otherwise favorite gears
    if (combos.length > 0) {
      const first = combos[0];
      const ids = [first.rodId, first.reelId, first.lureId].filter(
        (id): id is string =>
          typeof id === "string" && gears.some((g) => g.id === id)
      );
      setSelectedGearIds(ids);
    } else {
      const defaultGears = gears
        .filter((g) => g.isFavorite)
        .slice(0, 2)
        .map((g) => g.id);
      setSelectedGearIds(defaultGears);
    }

    if (preselectedSpeciesId && SPECIES_BY_ID[preselectedSpeciesId]) {
      setSpeciesId(preselectedSpeciesId);
      setWaterFilter(SPECIES_BY_ID[preselectedSpeciesId].waterType);
    } else {
      setWaterFilter(defaultWaterType);
      const first = SPECIES_CATALOG.find((s) => s.waterType === defaultWaterType);
      setSpeciesId(first?.id || SPECIES_CATALOG[0].id);
    }
  }, [open, defaultWaterType, preselectedSpeciesId, gears, combos]);

  const filteredSpecies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SPECIES_CATALOG.filter((s) => {
      if (!q && s.waterType !== waterFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.alias || "").toLowerCase().includes(q) ||
        s.methods.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [waterFilter, search]);

  const sortedGears = useMemo(() => {
    const order = { rod: 0, reel: 1, lure: 2, accessory: 3 };
    return [...gears].sort((a, b) => {
      if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
      return order[a.category] - order[b.category];
    });
  }, [gears]);

  const selectedSpecies = SPECIES_BY_ID[speciesId];
  const parsedWeightJin = useMemo(() => {
    const num = parseFloat(weightInput);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return weightUnit === "kg" ? Number((num * 2).toFixed(2)) : Number(num.toFixed(2));
  }, [weightInput, weightUnit]);

  const parsedLength = useMemo(() => {
    const num = parseFloat(lengthInput);
    return Number.isFinite(num) && num > 0 ? num : undefined;
  }, [lengthInput]);

  const parsedFingers = useMemo(() => {
    const num = parseFloat(fingerInput);
    return Number.isFinite(num) && num > 0 ? num : undefined;
  }, [fingerInput]);

  const previewBadges = useMemo(() => {
    if (!selectedSpecies || parsedWeightJin <= 0) return [];
    const prog = progressMap[selectedSpecies.id];
    const draft: CatchRecord = {
      id: "draft",
      speciesId: selectedSpecies.id,
      waterType: selectedSpecies.waterType,
      weightJin: parsedWeightJin,
      lengthCm: parsedLength,
      fingerWidth: parsedFingers,
      date,
      gearIds: selectedGearIds,
      createdAt: "",
    };
    const out: string[] = [];
    if (!prog?.unlocked) out.push("素模上色点亮!");
    else if (
      !prog.bestRecord ||
      getPbScore(selectedSpecies, draft) > getPbScore(selectedSpecies, prog.bestRecord)
    ) {
      out.push("刷新个人 PB!");
    }
    if (isRecordTrophy(selectedSpecies, draft)) out.push("👑 巨物认证!");
    return out;
  }, [
    selectedSpecies,
    parsedWeightJin,
    parsedLength,
    parsedFingers,
    date,
    selectedGearIds,
    progressMap,
  ]);

  if (!open || typeof document === "undefined") return null;

  const toggleGear = (id: string) => {
    setSelectedGearIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyCombo = (combo: ComboSetup) => {
    const ids = [combo.rodId, combo.reelId, combo.lureId].filter(
      (id): id is string =>
        typeof id === "string" && gears.some((g) => g.id === id)
    );
    setSelectedGearIds(ids);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpecies) {
      setError("请选择本次钓获的鱼种");
      return;
    }
    if (parsedWeightJin <= 0) {
      setError("请填写有效重量（例如 2.5 斤）");
      return;
    }
    const record: CatchRecord = {
      id: `catch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      speciesId: selectedSpecies.id,
      waterType: selectedSpecies.waterType,
      weightJin: parsedWeightJin,
      lengthCm: parsedLength,
      fingerWidth: parsedFingers,
      date: date || new Date().toISOString().slice(0, 10),
      location: location.trim() || undefined,
      gearIds: selectedGearIds,
      note: note.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    onSaveCatch(record);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2.5"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[410px] max-h-[90dvh] overflow-y-auto diorama-scroll rounded-2xl border p-4 space-y-3 sheet-enter"
        style={{
          backgroundColor: "var(--bg-shell)",
          borderColor: "var(--border-strong)",
          color: "var(--text-primary)",
        }}
      >
        <div
          className="flex items-center justify-between pb-2 border-b"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <h3 className="text-sm font-extrabold">极速记一尾 · 点亮鱼获图鉴</h3>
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

        {/* Species Picker */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1">
              {(["freshwater", "saltwater"] as WaterType[]).map((wt) => (
                <button
                  key={wt}
                  type="button"
                  onClick={() => {
                    setWaterFilter(wt);
                    setSearch("");
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold border"
                  style={{
                    backgroundColor:
                      waterFilter === wt
                        ? wt === "freshwater"
                          ? "rgba(42,157,143,0.2)"
                          : "rgba(38,70,83,0.45)"
                        : "var(--bg-slot)",
                    borderColor:
                      waterFilter === wt
                        ? wt === "freshwater"
                          ? "#2A9D8F"
                          : "#3A7CA5"
                        : "var(--border-subtle)",
                    color:
                      waterFilter === wt
                        ? wt === "freshwater"
                          ? "#2A9D8F"
                          : "#6CC5E8"
                        : "var(--text-secondary)",
                  }}
                >
                  {wt === "freshwater" ? "淡水 14种" : "海域 12种"}
                </button>
              ))}
            </div>

            <div className="relative flex-1 max-w-[165px]">
              <Search
                className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜鱼名/别名"
                className="w-full pl-7 pr-2 py-1 rounded-lg border text-[11px] outline-none"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              />
            </div>
          </div>

          <div
            className="flex flex-wrap gap-1 max-h-[104px] overflow-y-auto diorama-scroll p-1.5 rounded-xl border"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {filteredSpecies.map((sp) => {
              const active = sp.id === speciesId;
              const unlocked = Boolean(progressMap[sp.id]?.unlocked);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    setSpeciesId(sp.id);
                    setError(null);
                  }}
                  className="px-2 py-1 rounded-lg text-[11px] font-bold border transition"
                  style={{
                    backgroundColor: active
                      ? "#E76F51"
                      : unlocked
                      ? "rgba(42,157,143,0.14)"
                      : "transparent",
                    borderColor: active
                      ? "#E76F51"
                      : unlocked
                      ? "rgba(42,157,143,0.35)"
                      : "var(--border-subtle)",
                    color: active ? "#FFFFFF" : "var(--text-primary)",
                  }}
                >
                  {sp.name}
                </button>
              );
            })}
          </div>
          {selectedSpecies && (
            <div className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
              巨物参考线：<b className="text-[#E9C46A]">{selectedSpecies.trophy.label}</b> ·
              常见钓法：{selectedSpecies.methods.join(" / ")}
            </div>
          )}
        </div>

        {/* Weight + Length */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <div className="h-4 flex items-center justify-between">
              <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
                重量 *
              </label>
              <button
                type="button"
                onClick={() => setWeightUnit((u) => (u === "jin" ? "kg" : "jin"))}
                className="text-[10px] font-bold text-[#2A9D8F] underline"
              >
                单位：{weightUnit === "jin" ? "斤" : "kg"}
              </button>
            </div>
            <input
              type="number"
              inputMode="decimal"
              step="0.05"
              min="0"
              value={weightInput}
              onChange={(e) => {
                setWeightInput(e.target.value);
                setError(null);
              }}
              placeholder={weightUnit === "jin" ? "如 3.2 斤" : "如 1.6 kg"}
              className="w-full px-2.5 py-2 rounded-lg border text-sm font-mono font-bold outline-none"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: "var(--border-subtle)",
              }}
            />
          </div>

          <div className="space-y-1">
            <div className="h-4 flex items-center justify-between">
              <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
                {selectedSpecies?.id === "hairtail"
                  ? "宽度（指宽，选填）"
                  : "体长（cm，选填）"}
              </label>
            </div>
            {selectedSpecies?.id === "hairtail" ? (
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                min="0"
                value={fingerInput}
                onChange={(e) => setFingerInput(e.target.value)}
                placeholder="如 4 指"
                className="w-full px-2.5 py-2 rounded-lg border text-sm font-mono font-bold outline-none"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              />
            ) : (
              <input
                type="number"
                inputMode="decimal"
                step="1"
                min="0"
                value={lengthInput}
                onChange={(e) => setLengthInput(e.target.value)}
                placeholder="如 52 cm"
                className="w-full px-2.5 py-2 rounded-lg border text-sm font-mono font-bold outline-none"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              />
            )}
          </div>
        </div>

        {/* Real-time Achievement Preview Strip */}
        {previewBadges.length > 0 && (
          <div
            className="px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 flex-wrap border"
            style={{
              backgroundColor: "rgba(233,196,106,0.12)",
              borderColor: "rgba(233,196,106,0.45)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E9C46A]" />
            <span className="text-[11px] font-bold text-[#E9C46A]">保存后将触发：</span>
            {previewBadges.map((b) => (
              <span
                key={b}
                className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#E9C46A] text-[#1B2228]"
              >
                {b}
              </span>
            ))}
          </div>
        )}

        {/* Date & Fishing Spot */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
              作钓日期
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: "var(--border-subtle)",
              }}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
              钓点名称（选填）
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="如 千岛湖 / 东极岛"
              className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
              style={{
                backgroundColor: "var(--bg-slot)",
                borderColor: "var(--border-subtle)",
              }}
            />
          </div>
        </div>

        {/* Cross-Module Hero Gear & Combo Linker */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
            关联功臣装备 / 出钓套装
          </label>

          {/* 1-Tap Combo Quick Select */}
          {combos.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pb-0.5">
              {combos.map((cb) => {
                const cbIds = [cb.rodId, cb.reelId, cb.lureId].filter(
                  (id): id is string => Boolean(id)
                );
                const allSelected =
                  cbIds.length > 0 &&
                  cbIds.every((id) => selectedGearIds.includes(id));
                return (
                  <button
                    key={cb.id}
                    type="button"
                    onClick={() => applyCombo(cb)}
                    className="px-2 py-1 rounded-lg text-[10px] font-extrabold border inline-flex items-center gap-1 transition active:scale-95"
                    style={{
                      backgroundColor: allSelected
                        ? "rgba(233, 196, 106, 0.22)"
                        : "var(--bg-slot)",
                      borderColor: allSelected ? "#E9C46A" : "var(--border-subtle)",
                      color: allSelected ? "#E9C46A" : "var(--text-secondary)",
                    }}
                  >
                    <Layers className="w-3 h-3" />
                    <span>整套：{cb.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {sortedGears.length === 0 ? (
            <div
              className="text-[11px] px-2.5 py-2 rounded-lg border border-dashed"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--text-muted)",
              }}
            >
              渔具陈列馆暂无装备，可先保存鱼获，稍后入库装备
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-auto diorama-scroll">
              {sortedGears.map((g) => {
                const picked = selectedGearIds.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGear(g.id)}
                    className="px-2 py-1 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 transition"
                    style={{
                      backgroundColor: picked
                        ? "rgba(42,157,143,0.22)"
                        : "var(--bg-slot)",
                      borderColor: picked ? "#2A9D8F" : "var(--border-subtle)",
                      color: picked ? "#2A9D8F" : "var(--text-secondary)",
                    }}
                  >
                    {picked ? (
                      <Check className="w-3 h-3" />
                    ) : g.isFavorite ? (
                      <Star className="w-2.5 h-2.5 text-[#E9C46A]" fill="#E9C46A" />
                    ) : null}
                    <span>{g.shortName}</span>
                    <span className="opacity-70">{g.subType.slice(0, 3)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="战况备注（如：抽停米诺窗口期暴口、涨潮七分中鱼）"
          className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
          style={{
            backgroundColor: "var(--bg-slot)",
            borderColor: "var(--border-subtle)",
          }}
        />

        {error && (
          <div className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#E76F51]/20 text-[#E76F51] border border-[#E76F51]/40">
            {error}
          </div>
        )}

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
            className="flex-[2] py-2.5 rounded-xl text-xs font-extrabold text-white inline-flex items-center justify-center gap-1 shadow-md active:scale-98"
            style={{ backgroundColor: "#2A9D8F" }}
          >
            <Award className="w-4 h-4" />
            <span>收入鱼获图鉴</span>
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};
