import React from "react";
import { createPortal } from "react-dom";
import { Award, Calendar, MapPin, Plus, Trash2, Wrench, X } from "lucide-react";
import { isRecordTrophy, trimZero } from "../lib/trophy";
import type { DioramaTheme, GearItem, SpeciesProgress } from "../types/angler";
import { Diorama3DCanvas } from "./Diorama3DCanvas";

interface SpeciesDetailModalProps {
  progress: SpeciesProgress | null;
  gearsById: Record<string, GearItem>;
  theme: DioramaTheme;
  onClose: () => void;
  onLogCatchForSpecies: (speciesId: string) => void;
  onDeleteCatch: (catchId: string) => void;
  onJumpToGear: (gear: GearItem) => void;
}

export const SpeciesDetailModal: React.FC<SpeciesDetailModalProps> = ({
  progress,
  gearsById,
  theme,
  onClose,
  onLogCatchForSpecies,
  onDeleteCatch,
  onJumpToGear,
}) => {
  if (!progress || typeof document === "undefined") return null;

  const { species, unlocked, count, maxWeightJin, maxLengthCm, maxFingerWidth, isTrophy, records } =
    progress;

  const isSalt = species.waterType === "saltwater";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2.5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[410px] max-h-[90dvh] flex flex-col rounded-2xl border overflow-hidden sheet-enter"
        style={{
          backgroundColor: "var(--bg-shell)",
          borderColor: isTrophy ? "rgba(233,196,106,0.65)" : "var(--border-strong)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div
          className="px-4 py-3 flex items-center justify-between border-b flex-shrink-0"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold">{species.name}</h3>
              {species.alias && (
                <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {species.alias}
                </span>
              )}
              {isTrophy && (
                <span
                  className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-0.5"
                  style={{
                    backgroundColor: "rgba(233,196,106,0.2)",
                    color: "#E9C46A",
                  }}
                >
                  <Award className="w-3 h-3" />
                  巨物达成
                </span>
              )}
            </div>
            <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {isSalt ? "中国海域" : "中国淡水"} · 常见钓法：{species.methods.join(" / ")}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto diorama-scroll">
          {/* Interactive 360° 3D Fish Ecological Diorama */}
          <div
            className="relative h-[255px] w-full border-b"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <Diorama3DCanvas
              mode="fish"
              species={species}
              unlocked={unlocked}
              isTrophy={isTrophy}
              theme={theme}
              interactive
              autoRotateSpeed={0.006}
            />
            <span
              className="absolute top-2 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold"
              style={{
                backgroundColor: "rgba(18,24,29,0.68)",
                color: unlocked ? "#E9C46A" : "#9FB0BC",
              }}
            >
              {unlocked ? "3D 微缩生态箱 · 可拖拽旋转" : "未解锁剪影 · 记录首尾即刻点亮"}
            </span>
            <span
              className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold"
              style={{
                backgroundColor: "rgba(18,24,29,0.7)",
                color: "#E9C46A",
              }}
            >
              巨物线：{species.trophy.label}
            </span>
          </div>

          <div className="p-4 space-y-3">
            {/* Ecology Intro */}
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {species.description}
            </p>

            {/* PB Summary Board */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl p-2.5 text-center diorama-card">
                <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  累计钓获
                </div>
                <div className="text-base font-extrabold font-mono mt-0.5">
                  {count} <span className="text-[10px] font-normal">尾</span>
                </div>
              </div>

              <div className="rounded-xl p-2.5 text-center diorama-card">
                <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  最大重量 PB
                </div>
                <div
                  className="text-base font-extrabold font-mono mt-0.5"
                  style={{ color: unlocked ? "#2A9D8F" : "var(--text-muted)" }}
                >
                  {maxWeightJin > 0 ? `${trimZero(maxWeightJin)}斤` : "--"}
                </div>
              </div>

              <div className="rounded-xl p-2.5 text-center diorama-card">
                <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {species.trophy.metric === "fingerWidth" ? "最大宽度 PB" : "最大体长 PB"}
                </div>
                <div
                  className="text-base font-extrabold font-mono mt-0.5"
                  style={{ color: isTrophy ? "#E9C46A" : "var(--text-primary)" }}
                >
                  {species.trophy.metric === "fingerWidth"
                    ? maxFingerWidth > 0
                      ? `${trimZero(maxFingerWidth)}指`
                      : "--"
                    : maxLengthCm > 0
                    ? `${trimZero(maxLengthCm)}cm`
                    : "--"}
                </div>
              </div>
            </div>

            {/* Catch Log History for this Species */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold">个人渔获战绩档案</h4>
                <button
                  type="button"
                  onClick={() => onLogCatchForSpecies(species.id)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white inline-flex items-center gap-1 active:scale-95"
                  style={{ backgroundColor: "#E76F51" }}
                >
                  <Plus className="w-3 h-3" />
                  <span>{unlocked ? "再记一尾" : "点亮首尾"}</span>
                </button>
              </div>

              {records.length === 0 ? (
                <div
                  className="rounded-xl p-4 text-center border border-dashed text-xs"
                  style={{
                    borderColor: "var(--border-strong)",
                    color: "var(--text-muted)",
                  }}
                >
                  尚未钓获过{species.name}，快带上主力装备去解锁它的 3D 全彩微缩展台吧！
                </div>
              ) : (
                <div className="space-y-2">
                  {records.map((rec) => {
                    const recTrophy = isRecordTrophy(species, rec);
                    const linkedGears = rec.gearIds
                      .map((id) => gearsById[id])
                      .filter((g): g is GearItem => Boolean(g));
                    return (
                      <div
                        key={rec.id}
                        className="rounded-xl p-3 space-y-1.5 diorama-card"
                        style={{
                          borderColor: recTrophy
                            ? "rgba(233,196,106,0.55)"
                            : "var(--border-subtle)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-extrabold font-mono text-[#E9C46A]">
                              {trimZero(rec.weightJin)} 斤
                            </span>
                            {rec.lengthCm && (
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono"
                                style={{
                                  backgroundColor: "var(--bg-slot)",
                                  color: "var(--text-primary)",
                                }}
                              >
                                {trimZero(rec.lengthCm)} cm
                              </span>
                            )}
                            {rec.fingerWidth && (
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono"
                                style={{
                                  backgroundColor: "var(--bg-slot)",
                                  color: "var(--text-primary)",
                                }}
                              >
                                {trimZero(rec.fingerWidth)} 指宽
                              </span>
                            )}
                            {recTrophy && (
                              <span className="text-[10px] font-bold text-[#E9C46A]">
                                ★ 巨物
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteCatch(rec.id)}
                            title="删除该条记录"
                            className="p-1 rounded hover:bg-red-500/15 text-[#E76F51]/80"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div
                          className="flex items-center gap-3 text-[11px]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {rec.date}
                          </span>
                          {rec.location && (
                            <span className="inline-flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3" />
                              {rec.location}
                            </span>
                          )}
                        </div>

                        {rec.note && (
                          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {rec.note}
                          </p>
                        )}

                        {/* Linked Hero Gears */}
                        {linkedGears.length > 0 && (
                          <div className="pt-1 flex items-center gap-1.5 flex-wrap">
                            <span
                              className="text-[10px] font-semibold inline-flex items-center gap-0.5"
                              style={{ color: "var(--text-muted)" }}
                            >
                              <Wrench className="w-2.5 h-2.5" />
                              功臣装备:
                            </span>
                            {linkedGears.map((gear) => (
                              <button
                                key={gear.id}
                                type="button"
                                onClick={() => onJumpToGear(gear)}
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold border transition active:scale-95"
                                style={{
                                  backgroundColor: "rgba(42,157,143,0.14)",
                                  borderColor: "rgba(42,157,143,0.4)",
                                  color: "#2A9D8F",
                                }}
                              >
                                {gear.shortName} · {gear.subType.slice(0, 3)}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
