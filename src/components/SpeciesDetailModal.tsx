import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  Camera,
  Crown,
  MapPin,
  Plus,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { formatPbLabel, isRecordTrophy, trimZero } from "../lib/trophy";
import type { DioramaTheme, GearItem, SpeciesProgress } from "../types/angler";
import { BattleReportModal } from "./BattleReportModal";
import { Css3dDioramaBox } from "./Css3dDioramaBox";

interface SpeciesDetailModalProps {
  progress: SpeciesProgress | null;
  gearsById: Record<string, GearItem>;
  theme: DioramaTheme;
  anglerName: string;
  rankTitle: string;
  onClose: () => void;
  onLogCatchForSpecies: (speciesId: string) => void;
  onDeleteCatch: (catchId: string) => void;
  onJumpToGear: (gear: GearItem) => void;
}

export const SpeciesDetailModal: React.FC<SpeciesDetailModalProps> = ({
  progress,
  gearsById,
  theme,
  anglerName,
  rankTitle,
  onClose,
  onLogCatchForSpecies,
  onDeleteCatch,
  onJumpToGear,
}) => {
  const [reportOpen, setReportOpen] = useState(false);

  if (!progress || typeof document === "undefined") return null;

  const {
    species,
    unlocked,
    count,
    maxWeightJin,
    maxLengthCm,
    maxFingerWidth,
    isTrophy,
    firstUnlockedDate,
    heroGearIds,
    records,
  } = progress;

  const isSalt = species.waterType === "saltwater";
  const heroGears = heroGearIds
    .map((id) => gearsById[id])
    .filter((g): g is GearItem => Boolean(g));

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-2.5"
        role="dialog"
        aria-modal="true"
      >
        <div
          className="w-full max-w-[412px] max-h-[92dvh] flex flex-col rounded-2xl border sheet-enter"
          style={{
            backgroundColor: "var(--bg-shell)",
            borderColor: isTrophy ? "rgba(233,196,106,0.72)" : "var(--border-strong)",
            color: "var(--text-primary)",
          }}
        >
          {/* Header */}
          <div
            className="px-4 py-3 flex items-center justify-between border-b flex-shrink-0"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold">{species.name}</h3>
                {species.alias && (
                  <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {species.alias}
                  </span>
                )}
                {isTrophy && (
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1"
                    style={{
                      backgroundColor: "rgba(233,196,106,0.22)",
                      color: "#E9C46A",
                    }}
                  >
                    <Crown className="w-3 h-3" />
                    巨物王冠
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

          {/* Upper Zone: Interactive CSS 3D Parallax Resin Box (No overflow:hidden on direct parent!) */}
          <div
            className="flex-shrink-0 border-b py-1"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Css3dDioramaBox
              mode="fish"
              species={species}
              unlocked={unlocked}
              isTrophy={isTrophy}
              pbBadgeText={formatPbLabel(species, progress)}
              theme={theme}
              heightClass="h-[202px]"
            />
          </div>

          {/* Lower Zone: Natural History & Angler Archive (博物档案卡) */}
          <div className="flex-1 min-h-0 overflow-y-auto diorama-scroll p-4 space-y-3">
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {species.description}
            </p>

            {/* 4-Cell Structured Natural History Archive Grid */}
            <div className="grid grid-cols-4 gap-1.5">
              <div className="rounded-xl p-2 text-center diorama-card">
                <div className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                  PB 重量
                </div>
                <div
                  className="text-xs font-extrabold font-mono mt-0.5"
                  style={{ color: unlocked ? "#2A9D8F" : "var(--text-muted)" }}
                >
                  {maxWeightJin > 0 ? `${trimZero(maxWeightJin)}斤` : "--"}
                </div>
              </div>

              <div className="rounded-xl p-2 text-center diorama-card">
                <div className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                  {species.trophy.metric === "fingerWidth" ? "PB 指宽" : "PB 体长"}
                </div>
                <div
                  className="text-xs font-extrabold font-mono mt-0.5"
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

              <div className="rounded-xl p-2 text-center diorama-card">
                <div className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                  累计钓获
                </div>
                <div className="text-xs font-extrabold font-mono mt-0.5">{count}尾</div>
              </div>

              <div className="rounded-xl p-2 text-center diorama-card">
                <div className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                  首次点亮
                </div>
                <div className="text-[11px] font-bold font-mono mt-0.5">
                  {firstUnlockedDate ? firstUnlockedDate.slice(5) : "未点亮"}
                </div>
              </div>
            </div>

            {/* Historical Hero Gears Summary */}
            {heroGears.length > 0 && (
              <div
                className="rounded-xl p-2.5 border space-y-1.5"
                style={{
                  backgroundColor: "var(--bg-slot)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div
                  className="text-[10px] font-bold inline-flex items-center gap-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Wrench className="w-3 h-3 text-[#2A9D8F]" />
                  <span>历史功臣装备（点击跳转陈列馆检视）</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {heroGears.map((gear) => (
                    <button
                      key={gear.id}
                      type="button"
                      onClick={() => onJumpToGear(gear)}
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold border transition active:scale-95"
                      style={{
                        backgroundColor: "rgba(42,157,143,0.14)",
                        borderColor: "rgba(42,157,143,0.42)",
                        color: "#2A9D8F",
                      }}
                    >
                      {gear.shortName} · {gear.subType.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Catch Log Timeline */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold">作钓入护记录</h4>
                <button
                  type="button"
                  onClick={() => onLogCatchForSpecies(species.id)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white inline-flex items-center gap-1 active:scale-95"
                  style={{ backgroundColor: "#2A9D8F" }}
                >
                  <Plus className="w-3 h-3" />
                  <span>{unlocked ? "再记一尾" : "录入首尾"}</span>
                </button>
              </div>

              {records.length === 0 ? (
                <div
                  className="rounded-xl p-3.5 text-center border border-dashed text-xs"
                  style={{
                    borderColor: "var(--border-strong)",
                    color: "var(--text-muted)",
                  }}
                >
                  当前为灰白树脂素模状态，录入第一尾鱼获即可为它上色点亮！
                </div>
              ) : (
                <div className="space-y-2">
                  {records.map((rec) => {
                    const recTrophy = isRecordTrophy(species, rec);
                    return (
                      <div
                        key={rec.id}
                        className="rounded-xl p-2.5 space-y-1 diorama-card"
                        style={{
                          borderColor: recTrophy
                            ? "rgba(233,196,106,0.55)"
                            : "var(--border-subtle)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold font-mono text-[#E9C46A]">
                              {trimZero(rec.weightJin)} 斤
                            </span>
                            {rec.lengthCm && (
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono"
                                style={{ backgroundColor: "var(--bg-slot)" }}
                              >
                                {trimZero(rec.lengthCm)} cm
                              </span>
                            )}
                            {rec.fingerWidth && (
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono"
                                style={{ backgroundColor: "var(--bg-slot)" }}
                              >
                                {trimZero(rec.fingerWidth)} 指宽
                              </span>
                            )}
                            {recTrophy && (
                              <span className="text-[10px] font-bold text-[#E9C46A]">
                                👑 巨物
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
                          className="flex items-center gap-3 text-[10px]"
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
                          <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                            {rec.note}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Primary Button: [ 📸 生成战报分享卡 ] */}
          <div
            className="flex-shrink-0 px-4 py-3 border-t"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {unlocked ? (
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="w-full py-2.5 rounded-xl text-xs font-extrabold text-[#1B2228] inline-flex items-center justify-center gap-1.5 shadow-md active:scale-98"
                style={{
                  background: "linear-gradient(135deg, #F3D583 0%, #E9C46A 100%)",
                }}
              >
                <Camera className="w-4 h-4" />
                <span>生成战报分享卡（方形 PNG）</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onLogCatchForSpecies(species.id)}
                className="w-full py-2.5 rounded-xl text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 shadow-md active:scale-98"
                style={{ backgroundColor: "#E76F51" }}
              >
                <Plus className="w-4 h-4" />
                <span>录入第一尾 · 点亮灰白素模</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <BattleReportModal
        open={reportOpen}
        progress={progress}
        gearsById={gearsById}
        anglerName={anglerName}
        rankTitle={rankTitle}
        onClose={() => setReportOpen(false)}
      />
    </>,
    document.body
  );
};
