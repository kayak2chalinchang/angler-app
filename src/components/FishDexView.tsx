import React, { useMemo } from "react";
import { Crown, Mountain, Plus, Waves } from "lucide-react";
import { SPECIES_CATALOG } from "../data/speciesCatalog";
import { formatPbLabel } from "../lib/trophy";
import type { SpeciesProgress, WaterType } from "../types/angler";
import { FishMiniatureIcon } from "./MiniatureIcons";

interface FishDexViewProps {
  activeWaterType: WaterType;
  progressMap: Record<string, SpeciesProgress>;
  justUnlockedSpeciesId?: string | null;
  onChangeWaterType: (water: WaterType) => void;
  onSelectSpecies: (speciesId: string) => void;
  onOpenLogCatch: (preselectedSpeciesId?: string) => void;
}

export const FishDexView: React.FC<FishDexViewProps> = ({
  activeWaterType,
  progressMap,
  justUnlockedSpeciesId,
  onChangeWaterType,
  onSelectSpecies,
  onOpenLogCatch,
}) => {
  const { freshwaterList, saltwaterList, freshUnlocked, saltUnlocked, trophyCount } =
    useMemo(() => {
      const fresh = SPECIES_CATALOG.filter((s) => s.waterType === "freshwater");
      const salt = SPECIES_CATALOG.filter((s) => s.waterType === "saltwater");
      const fu = fresh.filter((s) => progressMap[s.id]?.unlocked).length;
      const su = salt.filter((s) => progressMap[s.id]?.unlocked).length;
      const tr = SPECIES_CATALOG.filter((s) => progressMap[s.id]?.isTrophy).length;
      return {
        freshwaterList: fresh,
        saltwaterList: salt,
        freshUnlocked: fu,
        saltUnlocked: su,
        trophyCount: tr,
      };
    }, [progressMap]);

  const list = activeWaterType === "freshwater" ? freshwaterList : saltwaterList;

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Top Water Type Switcher + Quick Log Catch CTA */}
      <div
        className="flex-shrink-0 px-3 py-2 flex items-center justify-between gap-2 border-b"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeWaterType("freshwater")}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1 transition active:scale-95"
            style={{
              backgroundColor:
                activeWaterType === "freshwater"
                  ? "rgba(42,157,143,0.2)"
                  : "var(--bg-slot)",
              borderColor:
                activeWaterType === "freshwater" ? "#2A9D8F" : "var(--border-subtle)",
              color:
                activeWaterType === "freshwater" ? "#2A9D8F" : "var(--text-secondary)",
            }}
          >
            <Mountain className="w-3.5 h-3.5" />
            <span>淡水鱼</span>
            <span className="font-mono text-[10px]">
              {freshUnlocked}/{freshwaterList.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeWaterType("saltwater")}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1 transition active:scale-95"
            style={{
              backgroundColor:
                activeWaterType === "saltwater"
                  ? "rgba(38,70,83,0.45)"
                  : "var(--bg-slot)",
              borderColor:
                activeWaterType === "saltwater" ? "#3A7CA5" : "var(--border-subtle)",
              color:
                activeWaterType === "saltwater" ? "#6CC5E8" : "var(--text-secondary)",
            }}
          >
            <Waves className="w-3.5 h-3.5" />
            <span>海域鱼</span>
            <span className="font-mono text-[10px]">
              {saltUnlocked}/{saltwaterList.length}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenLogCatch(undefined)}
          className="h-8 px-3 rounded-xl text-xs font-extrabold text-white inline-flex items-center gap-1 shadow-md active:scale-95"
          style={{
            background: "linear-gradient(135deg, #E76F51 0%, #D95A3C 100%)",
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>记一尾</span>
        </button>
      </div>

      {/* Ecological Progress Strip */}
      <div
        className="flex-shrink-0 px-3 py-1.5 flex items-center justify-between text-[10px] border-b"
        style={{
          borderColor: "var(--border-subtle)",
          color: "var(--text-secondary)",
        }}
      >
        <span>
          {activeWaterType === "freshwater"
            ? "微缩生境滴胶馆 · 未解锁为灰白素模，录入首尾即刻上色"
            : "中国海域微缩滴胶馆 · 达到巨物线自动升级钛金王冠底座"}
        </span>
        <span className="inline-flex items-center gap-1 font-bold text-[#E9C46A] flex-shrink-0">
          <Crown className="w-3 h-3" />
          <span>巨物 {trophyCount}</span>
        </span>
      </div>

      {/* 3-Column Static Miniature Grid (Zero WebGL, 120fps) */}
      <div className="flex-1 min-h-0 overflow-y-auto diorama-scroll px-3 py-2.5">
        <div className="grid grid-cols-3 gap-2.5 pb-3">
          {list.map((species) => {
            const prog = progressMap[species.id];
            const unlocked = Boolean(prog?.unlocked);
            const isTrophy = Boolean(prog?.isTrophy);
            const justUnlocked = justUnlockedSpeciesId === species.id;

            return (
              <button
                key={species.id}
                type="button"
                onClick={() => onSelectSpecies(species.id)}
                className={`relative rounded-2xl p-1.5 pb-2 flex flex-col items-center justify-between diorama-slot ${
                  isTrophy ? "diorama-trophy-card" : ""
                }`}
              >
                {/* Top Corner Badges */}
                <div className="w-full flex items-center justify-between px-0.5 min-h-[16px]">
                  {isTrophy ? (
                    <span
                      className="px-1.5 py-0.2 rounded-full text-[9px] font-black inline-flex items-center gap-0.5 trophy-glow"
                      style={{
                        backgroundColor: "rgba(233,196,106,0.22)",
                        color: "#E9C46A",
                      }}
                    >
                      <Crown className="w-2.5 h-2.5" />
                      巨物
                    </span>
                  ) : (
                    <span />
                  )}

                  {unlocked && prog ? (
                    <span
                      className="px-1.5 py-0.2 rounded-full text-[9px] font-bold font-mono"
                      style={{
                        backgroundColor:
                          species.waterType === "freshwater"
                            ? "rgba(42,157,143,0.2)"
                            : "rgba(58,124,165,0.25)",
                        color:
                          species.waterType === "freshwater" ? "#2A9D8F" : "#6CC5E8",
                      }}
                    >
                      ×{prog.count}
                    </span>
                  ) : (
                    <span
                      className="px-1 py-0.2 rounded text-[8px] font-semibold"
                      style={{ color: "var(--text-muted)" }}
                    >
                      素模
                    </span>
                  )}
                </div>

                {/* Single-layer Static Miniature Fish (Resin Primer CSS Filter when locked!) */}
                <div className="w-[88px] h-[76px] -my-0.5 pointer-events-none">
                  <FishMiniatureIcon
                    species={species}
                    unlocked={unlocked}
                    isTrophy={isTrophy}
                    justUnlocked={justUnlocked}
                  />
                </div>

                {/* Species Name & PB (or Common Fishing Methods when locked, per PRD V2 §4.1) */}
                <div className="w-full text-center space-y-0.5 mt-0.5 px-0.5">
                  <div
                    className="text-xs font-extrabold truncate leading-tight"
                    style={{
                      color: unlocked ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    {species.name}
                  </div>
                  <div
                    className="text-[10px] font-bold truncate"
                    style={{
                      color: isTrophy
                        ? "#E9C46A"
                        : unlocked
                        ? species.waterType === "freshwater"
                          ? "#2A9D8F"
                          : "#6CC5E8"
                        : "var(--text-muted)",
                    }}
                  >
                    {unlocked && prog
                      ? formatPbLabel(species, prog)
                      : species.methods.join(" / ")}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
