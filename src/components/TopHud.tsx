import React from "react";
import { Backpack, Cloud, CloudOff, Fish, Moon, Sun } from "lucide-react";
import type { CloudAccountInfo, CloudSyncStatus } from "../lib/cloud-sync";
import type { DioramaTheme } from "../types/angler";

interface TopHudProps {
  activeTab: "gallery" | "catches";
  onChangeTab: (tab: "gallery" | "catches") => void;
  rankTitle: string;
  rankColor: string;
  gearCount: number;
  unlockedSpeciesCount: number;
  totalSpeciesCount: number;
  theme: DioramaTheme;
  onToggleTheme: () => void;
  cloudAccount: CloudAccountInfo | null;
  cloudStatus: CloudSyncStatus;
  onOpenCloudSync: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  activeTab,
  onChangeTab,
  rankTitle,
  rankColor,
  gearCount,
  unlockedSpeciesCount,
  totalSpeciesCount,
  theme,
  onToggleTheme,
  cloudAccount,
  cloudStatus,
  onOpenCloudSync,
}) => {
  const isWood = theme === "wood";

  return (
    <header
      className="flex-shrink-0 px-3 pt-2.5 pb-2 border-b"
      style={{
        borderColor: "var(--border-subtle)",
        background: isWood
          ? "linear-gradient(180deg, rgba(251,248,242,0.96), rgba(244,239,230,0.9))"
          : "linear-gradient(180deg, rgba(35,46,54,0.96), rgba(28,36,42,0.9))",
      }}
    >
      {/* Row 1: Rank + Stats Pill + Utility Icons */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide flex-shrink-0 border"
            style={{
              backgroundColor: `${rankColor}22`,
              borderColor: `${rankColor}66`,
              color: rankColor,
            }}
          >
            {rankTitle}
          </span>
          <span
            className="text-[11px] font-medium truncate"
            style={{ color: "var(--text-secondary)" }}
          >
            装备 <b style={{ color: "var(--text-primary)" }}>{gearCount}</b> 件 · 图鉴{" "}
            <b style={{ color: "#2A9D8F" }}>{unlockedSpeciesCount}</b>/{totalSpeciesCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={onOpenCloudSync}
            title="8位家庭码云端同步"
            className="h-7 px-2 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 transition active:scale-95"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor:
                cloudStatus === "error"
                  ? "rgba(231,111,81,0.7)"
                  : cloudAccount
                  ? "rgba(42,157,143,0.6)"
                  : "var(--border-subtle)",
              color: cloudAccount
                ? cloudStatus === "error"
                  ? "#E76F51"
                  : "#2A9D8F"
                : "var(--text-secondary)",
            }}
          >
            {cloudAccount ? (
              <Cloud
                className={`w-3.5 h-3.5 ${cloudStatus === "syncing" ? "animate-pulse" : ""}`}
              />
            ) : (
              <CloudOff className="w-3.5 h-3.5" />
            )}
            <span className="font-mono text-[10px]">
              {cloudAccount ? cloudAccount.displayCode.slice(0, 4) : "云同步"}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={isWood ? "切换深海展馆模式" : "切换暖木工作台模式"}
            className="w-7 h-7 rounded-full border flex items-center justify-center transition active:scale-95"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
              color: isWood ? "#B97A2E" : "#E9C46A",
            }}
          >
            {isWood ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Top-level Dual Module Switcher */}
      <div
        className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border"
        style={{
          backgroundColor: "var(--bg-slot)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <button
          type="button"
          onClick={() => onChangeTab("gallery")}
          className={`h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
            activeTab === "gallery" ? "shadow-md" : "opacity-75"
          }`}
          style={{
            backgroundColor: activeTab === "gallery" ? "#E76F51" : "transparent",
            color: activeTab === "gallery" ? "#FFFFFF" : "var(--text-secondary)",
          }}
        >
          <Backpack className="w-3.5 h-3.5" />
          <span>渔具陈列馆</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeTab("catches")}
          className={`h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
            activeTab === "catches" ? "shadow-md" : "opacity-75"
          }`}
          style={{
            backgroundColor: activeTab === "catches" ? "#2A9D8F" : "transparent",
            color: activeTab === "catches" ? "#FFFFFF" : "var(--text-secondary)",
          }}
        >
          <Fish className="w-3.5 h-3.5" />
          <span>鱼获图鉴</span>
        </button>
      </div>
    </header>
  );
};
