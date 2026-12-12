import React, { useCallback, useRef, useState } from "react";
import { Crown, Sparkles, Star } from "lucide-react";
import type {
  ComboSetup,
  DioramaTheme,
  FishSpeciesDef,
  GearItem,
} from "../types/angler";
import { FishMiniatureIcon, GearMiniatureIcon } from "./MiniatureIcons";

interface Css3dDioramaBoxProps {
  mode: "fish" | "gear" | "combo";
  theme: DioramaTheme;
  // Fish props
  species?: FishSpeciesDef;
  unlocked?: boolean;
  justUnlocked?: boolean;
  isTrophy?: boolean;
  pbBadgeText?: string;
  // Single Gear props
  gear?: GearItem;
  // Combo props
  combo?: ComboSetup;
  comboRod?: GearItem;
  comboReel?: GearItem;
  comboLure?: GearItem;
  heightClass?: string;
}

function clampAngle(deg: number, max = 18): number {
  return Math.max(-max, Math.min(max, deg));
}

/**
 * PRD V2 §1.2 B: Pure CSS 3D Parallax Resin Epoxy Diorama Box & Wooden Gear Stand.
 * - Zero WebGL / Zero Three.js
 * - 5 explicit translateZ depth layers (0px -> 14px -> 28px -> 42px -> 54px)
 * - Clamped ±18° pointer/touch tilt with spring return cubic-bezier(0.22, 1, 0.36, 1)
 * - iOS Safari Safe: NO `overflow: hidden` or `filter` on the `perspective` stage or `preserve-3d` box!
 */
export const Css3dDioramaBox: React.FC<Css3dDioramaBoxProps> = ({
  mode,
  theme,
  species,
  unlocked = true,
  justUnlocked = false,
  isTrophy = false,
  pbBadgeText,
  gear,
  combo,
  comboRod,
  comboReel,
  comboLure,
  heightClass = "h-[208px]",
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; active: boolean }>({
    rx: 3,
    ry: -5,
    active: false,
  });

  const updateTiltFromClientXY = useCallback((clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((clientX - rect.left) / rect.width - 0.5) * 2; // [-1, 1]
    const ny = ((clientY - rect.top) / rect.height - 0.5) * 2; // [-1, 1]
    setTilt({
      rx: clampAngle(-ny * 18, 18),
      ry: clampAngle(nx * 18, 18),
      active: true,
    });
  }, []);

  const resetTilt = useCallback(() => {
    setTilt({ rx: 0, ry: 0, active: false });
  }, []);

  const isWood = theme === "wood";
  const isFish = mode === "fish";
  const isSalt = species?.waterType === "saltwater";
  const goldTrim = (isFish && isTrophy && unlocked) || (mode === "gear" && gear?.isFavorite);

  return (
    <div
      ref={stageRef}
      className={`diorama-perspective-stage relative w-full ${heightClass} flex items-center justify-center select-none px-4 py-3`}
      style={{ touchAction: "none" }}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        updateTiltFromClientXY(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.buttons > 0 || e.pointerType === "mouse") {
          updateTiltFromClientXY(e.clientX, e.clientY);
        }
      }}
      onPointerUp={resetTilt}
      onPointerCancel={resetTilt}
      onPointerLeave={resetTilt}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) updateTiltFromClientXY(t.clientX, t.clientY);
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) updateTiltFromClientXY(t.clientX, t.clientY);
      }}
      onTouchEnd={resetTilt}
    >
      {/* 3D Preserve-3D Container (NO overflow:hidden and NO filter here for iOS Safari!) */}
      <div
        className="diorama-3d-box relative w-full max-w-[324px] h-full"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: tilt.active
            ? "transform 60ms linear"
            : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* ==================== LAYER 1: translateZ(0px) 底座底托层 ==================== */}
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            transform: "translateZ(0px)",
            background: goldTrim
              ? "linear-gradient(145deg, #5A4723 0%, #262119 52%, #47371B 100%)"
              : isWood
              ? "linear-gradient(145deg, #D8C3A3 0%, #B79871 100%)"
              : "linear-gradient(145deg, #27323B 0%, #141A1F 100%)",
            border: goldTrim
              ? "2px solid #E9C46A"
              : isWood
              ? "1.5px solid rgba(114, 83, 48, 0.38)"
              : "1.5px solid rgba(255, 255, 255, 0.14)",
            boxShadow: goldTrim
              ? "0 18px 34px rgba(0, 0, 0, 0.5), 0 0 22px rgba(233, 196, 106, 0.25)"
              : "0 16px 30px rgba(0, 0, 0, 0.42)",
          }}
        >
          {/* Inner recessed wooden/acrylic tray bevel */}
          <div
            className="absolute inset-2 rounded-xl border pointer-events-none"
            style={{
              borderColor: goldTrim
                ? "rgba(233, 196, 106, 0.42)"
                : "rgba(255, 255, 255, 0.08)",
              background: isFish
                ? isSalt
                  ? "linear-gradient(180deg, #16313E 0%, #0E212B 100%)"
                  : "linear-gradient(180deg, #163A38 0%, #0F2626 100%)"
                : isWood
                ? "linear-gradient(180deg, #EFE6D6 0%, #DFD1BA 100%)"
                : "linear-gradient(180deg, #1D262D 0%, #13191E 100%)",
            }}
          />
        </div>

        {/* ==================== LAYER 2: translateZ(14px) 微缩生境背景层 ==================== */}
        <div
          className="absolute inset-2.5 rounded-xl overflow-hidden pointer-events-none"
          style={{ transform: "translateZ(14px)" }}
        >
          {isFish && !isSalt && (
            /* Freshwater Habitat: River Pebbles + Swaying Aquatic Weeds + Lilypad Glow */
            <svg viewBox="0 0 320 180" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <radialGradient id="fw-caustic" cx="50%" cy="12%" r="75%">
                  <stop offset="0%" stopColor="#5BE2CE" stopOpacity="0.34" />
                  <stop offset="55%" stopColor="#2A9D8F" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0E2424" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="320" height="180" fill="url(#fw-caustic)" />
              {/* Aquatic weeds silhouette */}
              <g fill="#2A9D8F" opacity="0.34">
                <path d="M26 180 Q18 132 30 96 Q36 132 34 180 Z" />
                <path d="M40 180 Q48 124 38 82 Q56 120 48 180 Z" />
                <path d="M56 180 Q52 142 62 114 Q64 146 62 180 Z" />
                <path d="M268 180 Q260 130 274 88 Q278 130 276 180 Z" />
                <path d="M284 180 Q296 132 288 102 Q302 136 294 180 Z" />
              </g>
              {species?.visual.base === "lilypad" && (
                <g opacity="0.38">
                  <ellipse cx="64" cy="26" rx="34" ry="8" fill="#46B883" />
                  <ellipse cx="252" cy="22" rx="24" ry="6" fill="#3CA474" />
                </g>
              )}
              {/* River pebbles along bottom */}
              <g fill="#0D1E20" opacity="0.55">
                <ellipse cx="52" cy="171" rx="26" ry="9" />
                <ellipse cx="96" cy="175" rx="18" ry="7" />
                <ellipse cx="236" cy="173" rx="24" ry="8" />
                <ellipse cx="276" cy="170" rx="20" ry="9" />
              </g>
              {/* Micro resin bubbles */}
              <g fill="#CFFAF2" opacity="0.45">
                <circle cx="48" cy="64" r="2.2" />
                <circle cx="56" cy="44" r="1.5" />
                <circle cx="272" cy="58" r="2.5" />
                <circle cx="263" cy="36" r="1.6" />
              </g>
            </svg>
          )}

          {isFish && isSalt && (
            /* Saltwater Habitat: Black Sea Reef + Coral + Miniature Ocean Wave Crests */
            <svg viewBox="0 0 320 180" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <radialGradient id="sw-caustic" cx="50%" cy="10%" r="78%">
                  <stop offset="0%" stopColor="#6CD4FF" stopOpacity="0.34" />
                  <stop offset="55%" stopColor="#264653" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#0A1821" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="320" height="180" fill="url(#sw-caustic)" />
              {/* Miniature surface wave ripple ribbon */}
              <path
                d="M0 22 Q40 14 80 22 T160 22 T240 22 T320 22 L320 0 L0 0 Z"
                fill="#7ED6FA"
                opacity="0.16"
              />
              {/* Jagged black sea reef silhouettes */}
              <path
                d="M0 180 L0 132 L26 112 L48 140 L74 126 L98 180 Z"
                fill="#0B161E"
                opacity="0.62"
              />
              <path
                d="M224 180 L248 128 L272 138 L294 106 L320 128 L320 180 Z"
                fill="#0B161E"
                opacity="0.62"
              />
              {species?.visual.base === "coral_reef" && (
                <g stroke="#E76F51" strokeWidth="4" strokeLinecap="round" opacity="0.38">
                  <path d="M254 166 L250 136 M252 150 L264 140" />
                  <path d="M62 168 L66 140 M64 152 L53 143" />
                </g>
              )}
              {/* Foam micro-bubbles */}
              <g fill="#D8F3FF" opacity="0.45">
                <circle cx="38" cy="48" r="2.2" />
                <circle cx="282" cy="52" r="2.4" />
                <circle cx="270" cy="34" r="1.5" />
              </g>
            </svg>
          )}

          {!isFish && (
            /* Gear / Combo Museum Studio Backplate */
            <div
              className="w-full h-full"
              style={{
                backgroundImage: isWood
                  ? "radial-gradient(circle at 50% 25%, rgba(255,255,255,0.68), transparent 68%), linear-gradient(rgba(90,68,42,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(90,68,42,0.06) 1px, transparent 1px)"
                  : "radial-gradient(circle at 50% 22%, rgba(233,196,106,0.16), transparent 66%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
                backgroundSize: "100% 100%, 20px 20px, 20px 20px",
              }}
            />
          )}
        </div>

        {/* ==================== LAYER 3: translateZ(28px) 主角微缩模型层 ==================== */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ transform: "translateZ(28px)" }}
        >
          {/* Offset dynamic contact shadow reacting to tilt */}
          <div
            className="absolute w-[62%] h-5 rounded-full pointer-events-none"
            style={{
              bottom: "22px",
              transform: `translate(${(-tilt.ry * 0.65).toFixed(1)}px, ${(tilt.rx * 0.45).toFixed(1)}px)`,
              background: "radial-gradient(closest-side, rgba(0, 0, 0, 0.52), transparent)",
            }}
          />

          {mode === "fish" && species && (
            <div className="w-[205px] h-[146px] flex items-center justify-center">
              <FishMiniatureIcon
                species={species}
                unlocked={unlocked}
                justUnlocked={justUnlocked}
                isTrophy={isTrophy}
                withHabitatPedestal={false}
                withShadow={false}
              />
            </div>
          )}

          {mode === "gear" && gear && (
            <div className="w-[156px] h-[146px] flex items-center justify-center">
              <GearMiniatureIcon
                category={gear.category}
                subType={gear.subType}
                accentColor={gear.accentColor}
                imageUrl={gear.imageUrl}
                withShadow={false}
              />
            </div>
          )}

          {mode === "combo" && (
            /* 3-Piece Combo Wooden Display Rack (Rod + Reel + Lure side-by-side) */
            <div className="w-full px-5 flex items-center justify-around gap-1">
              <div className="w-[88px] h-[88px] flex flex-col items-center justify-center">
                {comboRod ? (
                  <GearMiniatureIcon
                    category="rod"
                    subType={comboRod.subType}
                    accentColor={comboRod.accentColor}
                    imageUrl={comboRod.imageUrl}
                    withShadow={false}
                  />
                ) : (
                  <span className="text-[10px] opacity-40">未配竿</span>
                )}
              </div>
              <div className="w-[92px] h-[92px] flex flex-col items-center justify-center">
                {comboReel ? (
                  <GearMiniatureIcon
                    category="reel"
                    subType={comboReel.subType}
                    accentColor={comboReel.accentColor}
                    imageUrl={comboReel.imageUrl}
                    withShadow={false}
                  />
                ) : (
                  <span className="text-[10px] opacity-40">未配轮</span>
                )}
              </div>
              <div className="w-[82px] h-[82px] flex flex-col items-center justify-center">
                {comboLure ? (
                  <GearMiniatureIcon
                    category="lure"
                    subType={comboLure.subType}
                    accentColor={comboLure.accentColor}
                    imageUrl={comboLure.imageUrl}
                    withShadow={false}
                  />
                ) : (
                  <span className="text-[10px] opacity-40">未配饵</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ==================== LAYER 4: translateZ(42px) 滴胶玻璃高光罩 ==================== */}
        <div
          className="absolute inset-2 rounded-xl overflow-hidden pointer-events-none"
          style={{
            transform: "translateZ(42px)",
            border: isFish
              ? goldTrim
                ? "1.5px solid rgba(233, 196, 106, 0.55)"
                : "1.5px solid rgba(168, 230, 255, 0.34)"
              : "1px solid rgba(255, 255, 255, 0.14)",
            boxShadow: isFish
              ? "inset 0 1px 10px rgba(190, 242, 255, 0.16)"
              : "inset 0 1px 6px rgba(255, 255, 255, 0.08)",
          }}
        >
          {/* Dynamic Diagonal Specular Resin Glare Band (mix-blend-mode: overlay) */}
          <div
            className="absolute -inset-16 pointer-events-none"
            style={{
              mixBlendMode: "overlay",
              transform: `translate3d(${(tilt.ry * 3.4).toFixed(1)}px, ${(-tilt.rx * 2.5).toFixed(
                1
              )}px, 0) rotate(-28deg)`,
              background:
                "linear-gradient(90deg, rgba(255,255,255,0) 32%, rgba(255,255,255,0.34) 48%, rgba(255,255,255,0.08) 56%, rgba(255,255,255,0) 70%)",
            }}
          />
        </div>

        {/* ==================== LAYER 5: translateZ(54px) 悬浮铭牌层 ==================== */}
        <div
          className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3.5"
          style={{ transform: "translateZ(54px)" }}
        >
          <div className="flex items-center justify-between gap-2">
            {isFish && species && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide border"
                style={{
                  backgroundColor: "rgba(18, 24, 29, 0.76)",
                  borderColor: isSalt
                    ? "rgba(94, 194, 235, 0.4)"
                    : "rgba(42, 157, 143, 0.45)",
                  color: isSalt ? "#7AD4F5" : "#4FD4C3",
                }}
              >
                {isSalt ? "海域滴胶微景" : "淡水滴胶微景"}
              </span>
            )}

            {mode === "gear" && gear && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                style={{
                  backgroundColor: "rgba(18, 24, 29, 0.72)",
                  borderColor: "rgba(255, 255, 255, 0.16)",
                  color: "#E2EBF0",
                }}
              >
                {gear.subType}
              </span>
            )}

            {mode === "combo" && combo && (
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border inline-flex items-center gap-1"
                style={{
                  backgroundColor: "rgba(18, 24, 29, 0.78)",
                  borderColor: "rgba(233, 196, 106, 0.55)",
                  color: "#E9C46A",
                }}
              >
                <Sparkles className="w-3 h-3" />
                <span>{combo.name}</span>
              </span>
            )}

            {/* Right Floating Crown / Star Emblem */}
            {isFish && unlocked && (pbBadgeText || isTrophy) && (
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 shadow-md border"
                style={{
                  backgroundColor: isTrophy
                    ? "rgba(233, 196, 106, 0.94)"
                    : "rgba(22, 30, 36, 0.84)",
                  borderColor: "#E9C46A",
                  color: isTrophy ? "#1B2228" : "#E9C46A",
                }}
              >
                <Crown className="w-3 h-3" />
                <span>{pbBadgeText || "已点亮"}</span>
              </span>
            )}

            {isFish && !unlocked && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                style={{
                  backgroundColor: "rgba(18, 24, 29, 0.75)",
                  borderColor: "rgba(255, 255, 255, 0.16)",
                  color: "#B4C2CC",
                }}
              >
                灰白树脂素模
              </span>
            )}

            {mode === "gear" && gear?.isFavorite && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 shadow-md"
                style={{
                  backgroundColor: "#E9C46A",
                  color: "#1B2228",
                }}
              >
                <Star className="w-3 h-3" fill="#1B2228" />
                <span>主力装备</span>
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span
              className="text-[9px] font-semibold px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: "rgba(15, 20, 24, 0.58)",
                color: "rgba(230, 238, 244, 0.82)",
              }}
            >
              手指拖拽倾斜 ±18° 赏玩
            </span>

            {isFish && species && (
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: "rgba(15, 20, 24, 0.66)",
                  color: "#E9C46A",
                }}
              >
                巨物线 {species.trophy.label}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
