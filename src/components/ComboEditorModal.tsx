import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Layers, X } from "lucide-react";
import type { ComboSetup, GearItem } from "../types/angler";

interface ComboEditorModalProps {
  open: boolean;
  gears: GearItem[];
  editingCombo: ComboSetup | null;
  onClose: () => void;
  onSave: (combo: ComboSetup) => void;
}

const PRESET_COMBO_NAMES = [
  "泛用路亚主力套",
  "溪流微物精细套",
  "远投搜翘嘴套",
  "黑坑/野钓台钓套",
  "近海岸投海鲈套",
];

export const ComboEditorModal: React.FC<ComboEditorModalProps> = ({
  open,
  gears,
  editingCombo,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [rodId, setRodId] = useState<string>("");
  const [reelId, setReelId] = useState<string>("");
  const [lureId, setLureId] = useState<string>("");
  const [sceneTip, setSceneTip] = useState("");
  const [error, setError] = useState<string | null>(null);

  const rods = useMemo(() => gears.filter((g) => g.category === "rod"), [gears]);
  const reels = useMemo(() => gears.filter((g) => g.category === "reel"), [gears]);
  const lures = useMemo(() => gears.filter((g) => g.category === "lure"), [gears]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingCombo) {
      setName(editingCombo.name);
      setRodId(editingCombo.rodId || "");
      setReelId(editingCombo.reelId || "");
      setLureId(editingCombo.lureId || "");
      setSceneTip(editingCombo.sceneTip || "");
    } else {
      setName("泛用路亚主力套");
      setRodId(rods.find((g) => g.isFavorite)?.id || rods[0]?.id || "");
      setReelId(reels.find((g) => g.isFavorite)?.id || reels[0]?.id || "");
      setLureId(lures.find((g) => g.isFavorite)?.id || lures[0]?.id || "");
      setSceneTip("");
    }
  }, [open, editingCombo, rods, reels, lures]);

  if (!open || typeof document === "undefined") return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("请填写套装名称（如：泛用路亚主力套）");
      return;
    }
    if (!rodId && !reelId && !lureId) {
      setError("请至少勾选 1 件已入库的钓竿、钓轮或拟饵/线组");
      return;
    }

    onSave({
      id:
        editingCombo?.id ||
        `combo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName.slice(0, 18),
      rodId: rodId || undefined,
      reelId: reelId || undefined,
      lureId: lureId || undefined,
      sceneTip: sceneTip.trim() || undefined,
      createdAt: editingCombo?.createdAt || new Date().toISOString(),
    });
    onClose();
  };

  const renderSlotPicker = (
    title: string,
    emptyHint: string,
    items: GearItem[],
    selectedId: string,
    onSelect: (id: string) => void
  ) => (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
          {title}
        </label>
        {selectedId && (
          <button
            type="button"
            onClick={() => onSelect("")}
            className="text-[10px] underline"
            style={{ color: "var(--text-muted)" }}
          >
            留空
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <div
          className="px-2.5 py-2 rounded-lg border border-dashed text-[11px]"
          style={{
            borderColor: "var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          {emptyHint}
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(active ? "" : item.id)}
                className="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 transition"
                style={{
                  backgroundColor: active
                    ? "rgba(233, 196, 106, 0.2)"
                    : "var(--bg-slot)",
                  borderColor: active ? "#E9C46A" : "var(--border-subtle)",
                  color: active ? "#E9C46A" : "var(--text-primary)",
                }}
              >
                {active && <Check className="w-3 h-3" />}
                <span>{item.shortName}</span>
                <span className="text-[10px] opacity-70 font-normal">
                  {item.specs.split("·")[0]?.trim() || item.subType}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-2.5"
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
        <div
          className="flex items-center justify-between pb-2 border-b"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#E9C46A]" />
            <h3 className="text-sm font-extrabold">
              {editingCombo ? "调整出钓套装" : "组装出钓主力套装（竿 + 轮 + 饵）"}
            </h3>
          </div>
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

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
            套装名称 *
          </label>
          <div className="flex flex-wrap gap-1">
            {PRESET_COMBO_NAMES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setName(preset)}
                className="px-2 py-0.5 rounded-md text-[10px] font-semibold border"
                style={{
                  backgroundColor:
                    name === preset ? "rgba(231,111,81,0.18)" : "var(--bg-slot)",
                  borderColor: name === preset ? "#E76F51" : "var(--border-subtle)",
                  color: name === preset ? "#E76F51" : "var(--text-secondary)",
                }}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="如：泛用远投主力套"
            className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          />
        </div>

        {renderSlotPicker(
          "1. 选择钓竿 (Rod)",
          "尚未入库钓竿，可先去「钓竿」页签入库",
          rods,
          rodId,
          setRodId
        )}

        {renderSlotPicker(
          "2. 选择钓轮 (Reel)",
          "尚未入库钓轮，可先去「钓轮」页签入库",
          reels,
          reelId,
          setReelId
        )}

        {renderSlotPicker(
          "3. 选择拟饵 / 线组 (Lure / Rig)",
          "尚未入库拟饵或线组，可先去「拟饵/线组」页签入库",
          lures,
          lureId,
          setLureId
        )}

        <div className="space-y-1">
          <label className="text-[11px] font-bold" style={{ color: "var(--text-secondary)" }}>
            适用作钓场景备注（选填）
          </label>
          <input
            type="text"
            value={sceneTip}
            onChange={(e) => setSceneTip(e.target.value)}
            placeholder="如：水库大水面远投搜翘嘴 / 溪流马口微物"
            className="w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          />
        </div>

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
            className="flex-[2] py-2.5 rounded-xl text-xs font-extrabold text-[#1B2228] shadow-md active:scale-98"
            style={{ backgroundColor: "#E9C46A" }}
          >
            {editingCombo ? "保存套装配置" : "上架套装微缩台"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};
