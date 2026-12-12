import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Share2, Sparkles, X } from "lucide-react";
import { formatPbLabel, trimZero } from "../lib/trophy";
import type { GearItem, SpeciesProgress } from "../types/angler";
import { FishMiniatureIcon } from "./MiniatureIcons";

interface BattleReportModalProps {
  open: boolean;
  progress: SpeciesProgress | null;
  gearsById: Record<string, GearItem>;
  anglerName: string;
  rankTitle: string;
  onClose: () => void;
}

/**
 * PRD V2 §4.1: Square 1:1 Battle Report Share Card Generator (1080x1080 PNG).
 * Composites the exact SVG fish miniature inside a museum resin diorama frame
 * with PB record, catch date/spot, and hero gear/combo watermark.
 */
export const BattleReportModal: React.FC<BattleReportModalProps> = ({
  open,
  progress,
  gearsById,
  anglerName,
  rankTitle,
  onClose,
}) => {
  const svgCaptureRef = useRef<HTMLDivElement | null>(null);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );
  }, []);

  useEffect(() => {
    if (!open || !progress) {
      setPngUrl(null);
      return;
    }

    let cancelled = false;

    const renderCard = async () => {
      // Wait 1 frame so the hidden SVG miniature mounts with resolved gradient IDs
      await new Promise((r) => requestAnimationFrame(r));
      const host = svgCaptureRef.current;
      const svgEl = host?.querySelector("svg");
      if (!svgEl || cancelled) return;

      const S = 1080;
      const canvas = document.createElement("canvas");
      canvas.width = S;
      canvas.height = S;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { species, isTrophy, bestRecord, count, firstUnlockedDate, heroGearIds } =
        progress;
      const isSalt = species.waterType === "saltwater";

      // 1. Deep Slate Museum Background (#1B2228) + Studio Spotlight
      ctx.fillStyle = "#1B2228";
      ctx.fillRect(0, 0, S, S);

      const spot = ctx.createRadialGradient(S * 0.5, S * 0.24, 30, S * 0.5, S * 0.34, S * 0.72);
      spot.addColorStop(
        0,
        isTrophy
          ? "rgba(233, 196, 106, 0.22)"
          : isSalt
          ? "rgba(58, 124, 165, 0.22)"
          : "rgba(42, 157, 143, 0.22)"
      );
      spot.addColorStop(1, "rgba(27, 34, 40, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, S, S);

      // Outer Card Border
      ctx.strokeStyle = isTrophy ? "rgba(233, 196, 106, 0.55)" : "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(36, 36, S - 72, S - 72, 42);
      ctx.stroke();

      // 2. Top Header: Angler Title & App Badge
      ctx.fillStyle = "#E9C46A";
      ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(`${rankTitle} · ${anglerName}`, 84, 106);

      ctx.fillStyle = "#8FA3B0";
      ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = "right";
      ctx.fillText(
        isSalt ? "中国海域微缩图鉴" : "中国淡水微缩图鉴",
        S - 84,
        104
      );
      ctx.textAlign = "left";

      // 3. Center Resin Epoxy Ecological Diorama Box
      const boxX = 84;
      const boxY = 142;
      const boxW = S - 168;
      const boxH = 470;

      // Drop shadow
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
      ctx.shadowBlur = 38;
      ctx.shadowOffsetY = 18;
      const frameGrad = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
      if (isTrophy) {
        frameGrad.addColorStop(0, "#6E5528");
        frameGrad.addColorStop(0.5, "#2A241A");
        frameGrad.addColorStop(1, "#57431E");
      } else {
        frameGrad.addColorStop(0, "#27333D");
        frameGrad.addColorStop(1, "#141B20");
      }
      ctx.fillStyle = frameGrad;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 36);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isTrophy ? "#E9C46A" : "rgba(172, 232, 255, 0.32)";
      ctx.lineWidth = isTrophy ? 5 : 3;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 36);
      ctx.stroke();

      // Inner Habitat Resin Chamber
      const inX = boxX + 20;
      const inY = boxY + 20;
      const inW = boxW - 40;
      const inH = boxH - 40;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(inX, inY, inW, inH, 26);
      ctx.clip();

      const waterGrad = ctx.createLinearGradient(0, inY, 0, inY + inH);
      if (isSalt) {
        waterGrad.addColorStop(0, "#1D475B");
        waterGrad.addColorStop(1, "#0D202A");
      } else {
        waterGrad.addColorStop(0, "#1C534E");
        waterGrad.addColorStop(1, "#0E2626");
      }
      ctx.fillStyle = waterGrad;
      ctx.fillRect(inX, inY, inW, inH);

      // Subtle aquatic weeds / reef silhouette inside resin box
      ctx.fillStyle = isSalt ? "rgba(10, 22, 30, 0.55)" : "rgba(42, 157, 143, 0.25)";
      ctx.beginPath();
      ctx.ellipse(inX + 130, inY + inH - 12, 110, 34, 0, 0, Math.PI * 2);
      ctx.ellipse(inX + inW - 140, inY + inH - 10, 120, 38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Contact shadow below fish
      const fishShadow = ctx.createRadialGradient(
        S * 0.5,
        inY + inH - 54,
        10,
        S * 0.5,
        inY + inH - 54,
        240
      );
      fishShadow.addColorStop(0, "rgba(0, 0, 0, 0.5)");
      fishShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = fishShadow;
      ctx.fillRect(inX, inY + inH - 96, inW, 80);

      // Draw High-Res SVG Fish Miniature
      const clonedSvg = svgEl.cloneNode(true) as SVGSVGElement;
      clonedSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clonedSvg.setAttribute("width", "640");
      clonedSvg.setAttribute("height", "560");
      const xml = new XMLSerializer().serializeToString(clonedSvg);
      const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;

      const img = new Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = svgDataUrl;
      });
      if (cancelled) return;
      ctx.drawImage(img, S * 0.5 - 275, inY + 12, 550, 415);

      // Diagonal Epoxy Glass Glare Highlight
      const glare = ctx.createLinearGradient(inX, inY, inX + inW * 0.8, inY + inH);
      glare.addColorStop(0, "rgba(255,255,255,0)");
      glare.addColorStop(0.42, "rgba(255,255,255,0.12)");
      glare.addColorStop(0.5, "rgba(255,255,255,0.03)");
      glare.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glare;
      ctx.fillRect(inX, inY, inW, inH);
      ctx.restore();

      // Trophy / PB Pill at Top-Right of Resin Box
      const badgeText = isTrophy
        ? `👑 巨物认证 · ${formatPbLabel(species, progress)}`
        : formatPbLabel(species, progress);
      ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif';
      const bw = ctx.measureText(badgeText).width + 44;
      ctx.fillStyle = isTrophy ? "#E9C46A" : "rgba(20, 27, 33, 0.85)";
      ctx.beginPath();
      ctx.roundRect(boxX + boxW - bw - 28, boxY + 32, bw, 48, 24);
      ctx.fill();
      ctx.fillStyle = isTrophy ? "#1B2228" : "#E9C46A";
      ctx.fillText(badgeText, boxX + boxW - bw - 6, boxY + 65);

      // 4. Species Title & PB Stats Grid
      ctx.fillStyle = "#F1F5F8";
      ctx.font = '900 56px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(species.name, 84, 686);

      if (species.alias) {
        const nameW = ctx.measureText(species.name).width;
        ctx.fillStyle = "#7E919F";
        ctx.font = '600 28px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(species.alias, 84 + nameW + 20, 682);
      }

      const statDate = bestRecord?.date || firstUnlockedDate || new Date().toISOString().slice(0, 10);
      const statSpot = bestRecord?.location || "野钓秘境标点";
      ctx.fillStyle = "#9FB0BC";
      ctx.font = '600 25px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(`纪录日期：${statDate}   ·   作钓地点：${statSpot}`, 84, 734);

      // 3 Stat Boxes
      const stats = [
        {
          label: "历史最大重量 PB",
          value: progress.maxWeightJin > 0 ? `${trimZero(progress.maxWeightJin)} 斤` : "--",
          accent: "#E9C46A",
        },
        {
          label: species.trophy.metric === "fingerWidth" ? "最大指宽 PB" : "历史最大体长 PB",
          value:
            species.trophy.metric === "fingerWidth"
              ? progress.maxFingerWidth > 0
                ? `${trimZero(progress.maxFingerWidth)} 指`
                : "--"
              : progress.maxLengthCm > 0
              ? `${trimZero(progress.maxLengthCm)} cm`
              : `${count} 尾`,
          accent: "#2A9D8F",
        },
        {
          label: "累计入护 / 首次点亮",
          value: `${count} 尾 · ${(firstUnlockedDate || statDate).slice(5)}`,
          accent: "#F1F5F8",
        },
      ];

      stats.forEach((st, idx) => {
        const cardW = (S - 168 - 32) / 3;
        const cx = 84 + idx * (cardW + 16);
        const cy = 768;
        ctx.fillStyle = "#141A1F";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cardW, 128, 22);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#7E919F";
        ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(st.label, cx + 22, cy + 42);

        ctx.fillStyle = st.accent;
        ctx.font = '900 38px "SF Mono", "PingFang SC", sans-serif';
        ctx.fillText(st.value, cx + 22, cy + 98);
      });

      // 5. Bottom Hero Gear / Combo Watermark Bar
      const heroNames = heroGearIds
        .map((id) => gearsById[id]?.shortName)
        .filter(Boolean)
        .slice(0, 4);
      const gearWatermark =
        heroNames.length > 0
          ? `功臣套装：${heroNames.join(" · ")}`
          : `常见钓法：${species.methods.join(" / ")}`;

      ctx.fillStyle = "#2A9D8F";
      ctx.font = 'bold 25px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(gearWatermark, 84, 964);

      ctx.fillStyle = "#6E808D";
      ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = "right";
      ctx.fillText("《钓鱼佬》3D 微缩渔具陈列馆 & 鱼获图鉴", S - 84, 964);
      ctx.textAlign = "left";

      if (!cancelled) {
        setPngUrl(canvas.toDataURL("image/png"));
      }
    };

    void renderCard();
    return () => {
      cancelled = true;
    };
  }, [open, progress, gearsById, anglerName, rankTitle]);

  if (!open || !progress || typeof document === "undefined") return null;

  const fileName = `钓鱼佬战报_${progress.species.name}_${formatPbLabel(
    progress.species,
    progress
  ).replace(/\s+/g, "")}.png`;

  const handleDownload = () => {
    if (!pngUrl) return;
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = fileName;
    a.click();
  };

  const handleNativeShare = async () => {
    if (!pngUrl || !navigator.share) return;
    try {
      const res = await fetch(pngUrl);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${progress.species.name}鱼获战报`,
          files: [file],
        });
        return;
      }
    } catch {
      // fallback to download
    }
    handleDownload();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3.5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[392px] rounded-2xl border p-4 space-y-3 sheet-enter"
        style={{
          backgroundColor: "var(--bg-shell)",
          borderColor: "rgba(233, 196, 106, 0.55)",
          color: "var(--text-primary)",
        }}
      >
        {/* Offscreen SVG source for clean Canvas serialization */}
        <div
          ref={svgCaptureRef}
          className="fixed -left-[9999px] -top-[9999px] w-[320px] h-[280px] pointer-events-none"
          aria-hidden="true"
        >
          <FishMiniatureIcon
            species={progress.species}
            unlocked
            isTrophy={progress.isTrophy}
            withHabitatPedestal={false}
            withShadow={false}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#E9C46A]" />
            <h3 className="text-sm font-extrabold">鱼获战报分享卡（1:1 高清方形图）</h3>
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

        {/* Square Preview */}
        <div
          className="w-full aspect-square rounded-xl overflow-hidden border flex items-center justify-center"
          style={{
            backgroundColor: "#141A1F",
            borderColor: "var(--border-strong)",
          }}
        >
          {pngUrl ? (
            <img
              src={pngUrl}
              alt={`${progress.species.name}战报分享卡`}
              className="w-full h-full object-contain select-auto"
            />
          ) : (
            <span className="text-xs animate-pulse" style={{ color: "var(--text-muted)" }}>
              正在合成高清微缩战报卡…
            </span>
          )}
        </div>

        <p className="text-[11px] text-center" style={{ color: "var(--text-secondary)" }}>
          手机端亦可长按上方战报图直接保存或发送给钓友
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={!pngUrl}
            onClick={handleDownload}
            className="flex-1 py-2.5 rounded-xl text-xs font-extrabold text-[#1B2228] inline-flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 active:scale-98"
            style={{ backgroundColor: "#E9C46A" }}
          >
            <Download className="w-4 h-4" />
            <span>导出 PNG 战报图</span>
          </button>

          {canNativeShare && (
            <button
              type="button"
              disabled={!pngUrl}
              onClick={handleNativeShare}
              className="px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 disabled:opacity-50 active:scale-98"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-strong)",
              }}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>分享</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
