import React from "react";
import { createPortal } from "react-dom";
import { Award, Sparkles, X } from "lucide-react";
import { trimZero } from "../lib/trophy";
import type { CelebrationEvent, DioramaTheme } from "../types/angler";
import { Diorama3DCanvas } from "./Diorama3DCanvas";

interface CelebrationModalProps {
  event: CelebrationEvent | null;
  theme: DioramaTheme;
  onClose: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  event,
  theme,
  onClose,
}) => {
  if (!event || typeof document === "undefined") return null;

  const { species, record, isNewUnlock, isNewPb, isTrophyNow } = event;

  const headline = isNewUnlock
    ? "新图鉴解锁！"
    : isTrophyNow
    ? "巨物殿堂达成！"
    : isNewPb
    ? "刷新个人 PB！"
    : "鱼获入馆！";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[372px] rounded-2xl border overflow-hidden text-center sheet-enter"
        style={{
          backgroundColor: "var(--bg-shell)",
          borderColor: isTrophyNow ? "#E9C46A" : "#2A9D8F",
          boxShadow: isTrophyNow
            ? "0 0 36px rgba(233,196,106,0.3)"
            : "0 0 30px rgba(42,157,143,0.28)",
          color: "var(--text-primary)",
        }}
      >
        <div className="px-4 pt-4 pb-1 flex items-center justify-between">
          <span
            className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1"
            style={{
              backgroundColor: isTrophyNow
                ? "rgba(233,196,106,0.2)"
                : "rgba(42,157,143,0.2)",
              color: isTrophyNow ? "#E9C46A" : "#2A9D8F",
            }}
          >
            {isTrophyNow ? (
              <Award className="w-3.5 h-3.5" />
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

        {/* Spinning 3D Miniature Diorama */}
        <div className="h-[215px] w-full">
          <Diorama3DCanvas
            mode="fish"
            species={species}
            unlocked
            isTrophy={isTrophyNow}
            theme={theme}
            interactive
            autoRotateSpeed={0.02}
          />
        </div>

        <div className="px-5 pb-5 space-y-2.5">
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
            className="w-full py-2.5 mt-2 rounded-xl text-xs font-extrabold text-[#1E262C] shadow-md active:scale-98"
            style={{ backgroundColor: "#E9C46A" }}
          >
            收入微缩生态馆
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
