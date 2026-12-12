import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Crown, Sparkles, X } from "lucide-react";
import { trimZero } from "../lib/trophy";
import type { CelebrationEvent, DioramaTheme } from "../types/angler";
import { Css3dDioramaBox } from "./Css3dDioramaBox";

interface CelebrationModalProps {
  event: CelebrationEvent | null;
  theme: DioramaTheme;
  onClose: () => void;
}

/**
 * PRD V2 §1.2 C: Unpainted Gray-White Resin Primer -> Live Color Reveal + Bounce Celebration!
 * Uses pure CSS 3D Parallax Resin Diorama Box (zero WebGL).
 */
export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  event,
  theme,
  onClose,
}) => {
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    if (!event) return;
    if (event.isNewUnlock) {
      // Start briefly as unpainted gray-white resin primer, then bloom into full glossy color!
      setRevealed(false);
      const timer = setTimeout(() => setRevealed(true), 120);
      return () => clearTimeout(timer);
    }
    setRevealed(true);
  }, [event]);

  if (!event || typeof document === "undefined") return null;

  const { species, record, isNewUnlock, isNewPb, isTrophyNow } = event;

  const headline = isNewUnlock
    ? "素模上色点亮 · 新图鉴解锁！"
    : isTrophyNow
    ? "巨物王冠达成！"
    : isNewPb
    ? "刷新个人历史 PB！"
    : "鱼获入馆！";

  const pbBadge = record.lengthCm
    ? `${trimZero(record.lengthCm)}cm`
    : `${trimZero(record.weightJin)}斤`;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[382px] rounded-2xl border text-center sheet-enter"
        style={{
          backgroundColor: "var(--bg-shell)",
          borderColor: isTrophyNow ? "#E9C46A" : "#2A9D8F",
          boxShadow: isTrophyNow
            ? "0 0 36px rgba(233,196,106,0.32)"
            : "0 0 30px rgba(42,157,143,0.28)",
          color: "var(--text-primary)",
        }}
      >
        <div className="px-4 pt-4 pb-1 flex items-center justify-between">
          <span
            className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1"
            style={{
              backgroundColor: isTrophyNow
                ? "rgba(233,196,106,0.22)"
                : "rgba(42,157,143,0.2)",
              color: isTrophyNow ? "#E9C46A" : "#2A9D8F",
            }}
          >
            {isTrophyNow ? (
              <Crown className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{headline}</span>
          </span>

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

        {/* Interactive CSS 3D Parallax Resin Diorama Box (No overflow:hidden on direct parent!) */}
        <div className="py-1">
          <Css3dDioramaBox
            mode="fish"
            species={species}
            unlocked={revealed}
            justUnlocked={isNewUnlock && revealed}
            isTrophy={isTrophyNow}
            pbBadgeText={`PB ${pbBadge}`}
            theme={theme}
            heightClass="h-[196px]"
          />
        </div>

        <div className="px-5 pb-5 pt-1 space-y-2.5">
          <h3 className="text-xl font-black tracking-tight">{species.name}</h3>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg text-sm font-black font-mono bg-[#E9C46A]/20 text-[#E9C46A]">
              {trimZero(record.weightJin)} 斤
            </span>
            {record.lengthCm && (
              <span className="px-2.5 py-1 rounded-lg text-sm font-black font-mono bg-[#2A9D8F]/20 text-[#2A9D8F]">
                {trimZero(record.lengthCm)} cm
              </span>
            )}
            {record.fingerWidth && (
              <span className="px-2.5 py-1 rounded-lg text-sm font-black font-mono bg-[#2A9D8F]/20 text-[#2A9D8F]">
                {trimZero(record.fingerWidth)} 指宽
              </span>
            )}
          </div>
          {record.location && (
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              作钓地点：{record.location}
            </p>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 mt-2 rounded-xl text-xs font-extrabold text-[#1B2228] shadow-md active:scale-98"
            style={{ backgroundColor: "#E9C46A" }}
          >
            收入微缩滴胶生态馆
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
