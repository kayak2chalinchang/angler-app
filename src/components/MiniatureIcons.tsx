import React, { useId, useState } from "react";
import type {
  DioramaTheme,
  FishSpeciesDef,
  PhysicalGearCategory,
} from "../types/angler";

interface GearSubjectProps {
  category: PhysicalGearCategory;
  subType: string;
  accentColor?: string;
  imageUrl?: string;
  withShadow?: boolean;
  className?: string;
}

/**
 * Pure zero-WebGL high-detail isometric 2.5D resin & metallic gear illustration.
 * Prioritizes external transparent WebP (`imageUrl`) when provided, falling back cleanly
 * to handcrafted multi-layer vector resin/CNC artwork for 60-120fps scrolling.
 */
export const GearMiniatureIcon: React.FC<
  GearSubjectProps & { isFavorite?: boolean; theme?: DioramaTheme }
> = ({
  category,
  subType,
  accentColor = "#E9C46A",
  imageUrl,
  withShadow = true,
  className = "w-full h-full",
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/:/g, "");

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative ${className} flex items-center justify-center`}>
        {withShadow && (
          <div
            className="absolute bottom-1.5 w-[72%] h-2.5 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(closest-side, rgba(0,0,0,0.45), transparent)" }}
          />
        )}
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain select-none"
        />
      </div>
    );
  }

  const isBaitcaster = subType.includes("水滴");
  const isDrum = subType.includes("鼓") || subType.includes("电绞");
  const isElectric = subType.includes("电绞");
  const isTaodiao = subType.includes("台钓") || subType.includes("溪流");
  const isFloat = subType.includes("浮漂") || subType.includes("线组");
  const isBox = subType.includes("箱") || subType.includes("包");
  const isNet = subType.includes("抄网");

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`g-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#566675" />
          <stop offset="45%" stopColor="#2A343E" />
          <stop offset="100%" stopColor="#141A20" />
        </linearGradient>
        <linearGradient id={`g-chrome-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#CED9E2" />
          <stop offset="70%" stopColor="#7C8E9C" />
          <stop offset="100%" stopColor="#43525E" />
        </linearGradient>
        <linearGradient id={`g-accent-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7DF" />
          <stop offset="28%" stopColor={accentColor} />
          <stop offset="85%" stopColor={accentColor} />
          <stop offset="100%" stopColor="#263038" />
        </linearGradient>
        <linearGradient id={`g-cork-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E4BE90" />
          <stop offset="55%" stopColor="#C79966" />
          <stop offset="100%" stopColor="#9A6F42" />
        </linearGradient>
        <linearGradient id={`g-braid-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#47CBB9" />
          <stop offset="50%" stopColor="#2A9D8F" />
          <stop offset="100%" stopColor="#1A655C" />
        </linearGradient>
        <pattern
          id={`g-carbon-${uid}`}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#1F272E" />
          <rect width="3" height="3" fill="#35424D" />
          <rect x="3" y="3" width="3" height="3" fill="#35424D" />
        </pattern>
      </defs>

      {/* Lightweight Contact Shadow */}
      {withShadow && (
        <ellipse cx="60" cy="101" rx="38" ry="8" fill="#060A0D" opacity="0.42" />
      )}

      {/* ==================== 1. BAITCASTING REEL (水滴轮) ==================== */}
      {category === "reel" && isBaitcaster && (
        <g transform="translate(2, 2)">
          {/* Reel foot */}
          <rect x="36" y="78" width="34" height="5" rx="2.5" fill={`url(#g-chrome-${uid})`} />
          {/* Aerodynamic low-profile frame */}
          <path
            d="M22 61 C19 42 34 30 56 31 C75 32 85 44 82 61 C80 73 70 79 53 79 C34 79 24 72 22 61 Z"
            fill={`url(#g-body-${uid})`}
            stroke="#6B7E8E"
            strokeWidth="1.2"
          />
          {/* Recessed Spool Arbor with Wound PE Braided Line + CNC Gold Flanges */}
          <rect x="38" y="39" width="26" height="25" rx="5" fill={`url(#g-braid-${uid})`} />
          <g stroke="#174741" strokeWidth="1.1" opacity="0.55">
            <line x1="40" y1="44" x2="62" y2="44" />
            <line x1="40" y1="48" x2="62" y2="48" />
            <line x1="40" y1="52" x2="62" y2="52" />
            <line x1="40" y1="56" x2="62" y2="56" />
            <line x1="40" y1="60" x2="62" y2="60" />
          </g>
          <rect
            x="36"
            y="38"
            width="4"
            height="27"
            rx="2"
            fill={`url(#g-accent-${uid})`}
          />
          <rect
            x="62"
            y="38"
            width="4"
            height="27"
            rx="2"
            fill={`url(#g-accent-${uid})`}
          />
          {/* Front level-wind bar & ceramic guide */}
          <rect x="29" y="54" width="32" height="3.5" rx="1.5" fill={`url(#g-chrome-${uid})`} />
          <circle cx="48" cy="55.5" r="4" fill="none" stroke={accentColor} strokeWidth="2" />
          {/* Thumb clutch bar */}
          <rect x="34" y="68" width="28" height="6" rx="3" fill={`url(#g-chrome-${uid})`} />
          {/* Right gearbox & tension knob */}
          <ellipse
            cx="74"
            cy="55"
            rx="11"
            ry="16"
            fill={`url(#g-body-${uid})`}
            stroke="#8CA0B0"
            strokeWidth="1.2"
          />
          <circle cx="74" cy="55" r="5.5" fill={`url(#g-accent-${uid})`} />
          {/* 5-point Star Drag + Swept Carbon Dual Handle + Twin EVA Knobs */}
          <path
            d="M84 53 L95 34 M84 53 L98 70 M80 46 L90 43 M80 60 L91 61"
            stroke={accentColor}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M93 33 C87 48 88 58 97 71"
            fill="none"
            stroke={`url(#g-carbon-${uid})`}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx="90" cy="52" r="4" fill={`url(#g-accent-${uid})`} />
          {/* Top & bottom EVA paddles */}
          <rect
            x="90"
            y="24"
            width="13"
            height="9"
            rx="4"
            fill="#192026"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <rect
            x="93"
            y="68"
            width="13"
            height="9"
            rx="4"
            fill="#192026"
            stroke={accentColor}
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* ==================== 2. SPINNING REEL (纺车轮 — e.g. Stella) ==================== */}
      {category === "reel" && !isBaitcaster && !isDrum && (
        <g transform="translate(2, 1)">
          {/* Ergonomic Reel Foot & Curved Stem */}
          <rect x="47" y="18" width="28" height="5" rx="2.5" fill={`url(#g-chrome-${uid})`} />
          <path
            d="M58 23 L65 44 L55 46 L52 23 Z"
            fill={`url(#g-body-${uid})`}
            stroke="#7B8E9D"
            strokeWidth="1"
          />
          {/* Bail Wire arcing over spool */}
          <path
            d="M32 41 C28 27 54 25 60 40"
            fill="none"
            stroke="#E8EFF5"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Rotor Arms */}
          <path
            d="M55 43 C47 36 36 37 33 43"
            fill="none"
            stroke={`url(#g-body-${uid})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="33" cy="42" r="3.6" fill={`url(#g-accent-${uid})`} />
          {/* Multi-step CNC Spool + Wound PE Braided Line */}
          <rect
            x="25"
            y="45"
            width="23"
            height="27"
            rx="3"
            fill={`url(#g-braid-${uid})`}
          />
          <g stroke="#14443E" strokeWidth="1.1" opacity="0.55">
            <line x1="27" y1="50" x2="46" y2="50" />
            <line x1="27" y1="55" x2="46" y2="55" />
            <line x1="27" y1="60" x2="46" y2="60" />
            <line x1="27" y1="65" x2="46" y2="65" />
          </g>
          {/* Gold Beveled Long-Cast Spool Lip + Perforated Skirt */}
          <rect x="22" y="44" width="5" height="29" rx="2" fill={`url(#g-accent-${uid})`} />
          <rect
            x="43"
            y="43"
            width="11"
            height="31"
            rx="3"
            fill={`url(#g-accent-${uid})`}
            stroke="#FFF4CC"
            strokeWidth="0.8"
          />
          <circle cx="48.5" cy="51" r="1.8" fill="#1B2228" />
          <circle cx="48.5" cy="58.5" r="1.8" fill="#1B2228" />
          <circle cx="48.5" cy="66" r="1.8" fill="#1B2228" />
          {/* Front Knurled Drag Knob */}
          <rect x="16" y="51" width="6" height="15" rx="2.5" fill={`url(#g-chrome-${uid})`} />
          {/* Teardrop Magnesium Gearbox + Chrome Rear Guard */}
          <path
            d="M53 43 C72 41 85 51 82 67 C80 78 66 83 53 75 Z"
            fill={`url(#g-body-${uid})`}
            stroke="#788C9B"
            strokeWidth="1.2"
          />
          <path d="M77 56 C85 59 86 72 76 77 L73 67 Z" fill={`url(#g-chrome-${uid})`} />
          <circle cx="67" cy="61" r="5.5" fill={`url(#g-chrome-${uid})`} />
          {/* Machined Swept Handle + Ergonomic T-Knob */}
          <path
            d="M67 61 L87 77 L95 66"
            fill="none"
            stroke={`url(#g-chrome-${uid})`}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="90"
            y="56"
            width="10"
            height="16"
            rx="4"
            fill="#182026"
            stroke="#9EB0BD"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* ==================== 3. DRUM / ELECTRIC REEL (鼓轮 / 电绞轮) ==================== */}
      {category === "reel" && isDrum && (
        <g transform="translate(2, 2)">
          <rect
            x="24"
            y="36"
            width="52"
            height="42"
            rx="16"
            fill={`url(#g-chrome-${uid})`}
            stroke="#FFF4CC"
            strokeWidth="1"
          />
          <rect x="36" y="40" width="28" height="34" rx="4" fill={`url(#g-braid-${uid})`} />
          <line x1="28" y1="42" x2="72" y2="42" stroke="#E8EFF5" strokeWidth="2.5" />
          {isElectric && (
            <>
              <rect x="35" y="27" width="30" height="12" rx="3" fill="#1D252C" stroke={accentColor} strokeWidth="1" />
              <rect x="39" y="30" width="22" height="6" rx="1.5" fill="#7CE6B4" />
            </>
          )}
          <circle
            cx="74"
            cy="57"
            r="18"
            fill={`url(#g-body-${uid})`}
            stroke={accentColor}
            strokeWidth="2"
          />
          <circle cx="74" cy="57" r="6" fill={`url(#g-accent-${uid})`} />
          <path d="M74 57 L93 38" stroke={`url(#g-chrome-${uid})`} strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="95" cy="36" r="8" fill={`url(#g-accent-${uid})`} stroke="#FFF4CC" strokeWidth="1" />
        </g>
      )}

      {/* ==================== 4. FISHING ROD (路亚竿 / 台钓竿) ==================== */}
      {category === "rod" && (
        <g>
          {/* 45° 3K Carbon-Weave Blank */}
          <line
            x1="20"
            y1="95"
            x2="98"
            y2="17"
            stroke={`url(#g-carbon-${uid})`}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="95"
            x2="98"
            y2="17"
            stroke={accentColor}
            strokeWidth="1.6"
            strokeDasharray="7 8"
            opacity="0.82"
          />
          {/* Split AAA Cork / Matte EVA Grip */}
          <line
            x1="18"
            y1="97"
            x2="34"
            y2="81"
            stroke={isTaodiao ? "#222B33" : `url(#g-cork-${uid})`}
            strokeWidth="11.5"
            strokeLinecap="round"
          />
          {/* Anodized butt cap & winding checks */}
          <circle cx="17" cy="98" r="5.5" fill={`url(#g-accent-${uid})`} />
          <line
            x1="40"
            y1="75"
            x2="52"
            y2="63"
            stroke={isTaodiao ? accentColor : `url(#g-body-${uid})`}
            strokeWidth="10"
            strokeLinecap="round"
          />
          {!isTaodiao ? (
            <>
              {/* Pistol Trigger + K-Series Ceramic Guides */}
              <path
                d="M49 66 L55 76 L45 71 Z"
                fill="#1A222A"
                stroke={accentColor}
                strokeWidth="1.2"
              />
              <circle cx="65" cy="46" r="4.6" fill="none" stroke={`url(#g-chrome-${uid})`} strokeWidth="2.2" />
              <circle cx="80" cy="31" r="3.6" fill="none" stroke={`url(#g-chrome-${uid})`} strokeWidth="2" />
              <circle cx="94" cy="18" r="2.8" fill="none" stroke={accentColor} strokeWidth="2" />
            </>
          ) : (
            <>
              {/* Taodiao brass tail lanyard ring & red braided tip lillian */}
              <circle cx="13" cy="102" r="4" fill="none" stroke="#E9C46A" strokeWidth="2" />
              <path d="M98 17 Q104 23 103 30" fill="none" stroke="#E76F51" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}
        </g>
      )}

      {/* ==================== 5. LURE / FLOAT (拟饵 / 浮漂) ==================== */}
      {category === "lure" && !isFloat && (
        <g transform="translate(0, -1)">
          {/* Polycarbonate Diving Lip */}
          <path
            d="M21 60 L9 71 L18 75 L28 64 Z"
            fill="#C7EFFB"
            fillOpacity="0.8"
            stroke="#FFFFFF"
            strokeWidth="1"
          />
          {/* Holographic Streamlined Minnow Body */}
          <path
            d="M18 58 C27 41 59 38 86 49 C96 53 102 57 105 60 C97 68 80 73 58 72 C37 71 23 66 18 58 Z"
            fill={`url(#g-accent-${uid})`}
            stroke="#FFF7DF"
            strokeWidth="1.1"
          />
          {/* Foil diamond crosshatch */}
          <g stroke="#FFFFFF" strokeWidth="0.9" opacity="0.38">
            <line x1="42" y1="45" x2="54" y2="69" />
            <line x1="54" y1="44" x2="66" y2="69" />
            <line x1="66" y1="45" x2="78" y2="68" />
            <line x1="54" y1="45" x2="42" y2="69" />
            <line x1="66" y1="44" x2="54" y2="69" />
          </g>
          {/* Gill plate arc & 3D gold-iris eye */}
          <path d="M38 47 Q43 58 37 68" fill="none" stroke="#18222B" strokeWidth="2" opacity="0.65" />
          <circle cx="30" cy="56" r="5" fill="#F4C95D" stroke="#141B20" strokeWidth="1.2" />
          <circle cx="30" cy="56" r="2.6" fill="#10161B" />
          <circle cx="28.8" cy="54.8" r="1.1" fill="#FFFFFF" />
          {/* Belly & Tail 3-Pronged Metallic Treble Hooks */}
          <path
            d="M57 72 L57 83 M57 83 C52 86 49 83 51 79 M57 83 C62 86 65 83 63 79"
            fill="none"
            stroke={`url(#g-chrome-${uid})`}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M96 65 L99 77 M99 77 C94 80 91 77 93 73 M99 77 C104 80 107 77 105 73"
            fill="none"
            stroke={`url(#g-chrome-${uid})`}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      )}

      {category === "lure" && isFloat && (
        <g>
          {/* Tapered Peacock-Quill Float with Multi-Band Fluorescent Tip */}
          <line x1="26" y1="94" x2="52" y2="65" stroke="#232D36" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse
            cx="57"
            cy="59"
            rx="20"
            ry="8.5"
            transform="rotate(-48 57 59)"
            fill={`url(#g-accent-${uid})`}
            stroke="#FFF4CC"
            strokeWidth="1.1"
          />
          <line x1="69" y1="45" x2="77" y2="36" stroke="#E76F51" strokeWidth="4" strokeLinecap="round" />
          <line x1="77" y1="36" x2="85" y2="27" stroke="#F6E652" strokeWidth="4" strokeLinecap="round" />
          <line x1="85" y1="27" x2="93" y2="18" stroke="#53DF9A" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* ==================== 6. ACCESSORIES (钓箱 / 抄网 / 控鱼器) ==================== */}
      {category === "accessory" && isBox && (
        <g transform="translate(0, -2)">
          {/* Isometric Hard Fishing Cooler Box with Dual Latches & Twin Rod Holders */}
          <path d="M25 53 L60 38 L95 53 L95 83 L60 98 L25 83 Z" fill="#DCE5EC" />
          <path d="M25 53 L60 67 L60 98 L25 83 Z" fill="#EDF2F6" />
          <path d="M60 67 L95 53 L95 83 L60 98 Z" fill="#A6B7C4" />
          {/* Molded Lid */}
          <path
            d="M22 49 L60 33 L98 49 L60 64 Z"
            fill={`url(#g-accent-${uid})`}
            stroke="#FFF5DA"
            strokeWidth="1"
          />
          {/* Dual latches */}
          <rect x="36" y="62" width="7" height="10" rx="2" fill="#232D36" />
          <rect x="49" y="67" width="7" height="10" rx="2" fill="#232D36" />
          {/* Twin side rod-holder tubes */}
          <rect
            x="89"
            y="34"
            width="9"
            height="38"
            rx="3.5"
            fill={`url(#g-body-${uid})`}
            stroke={accentColor}
            strokeWidth="1.2"
          />
        </g>
      )}

      {category === "accessory" && isNet && (
        <g>
          <line x1="22" y1="94" x2="54" y2="63" stroke={`url(#g-carbon-${uid})`} strokeWidth="6" strokeLinecap="round" />
          <ellipse
            cx="74"
            cy="44"
            rx="24"
            ry="17"
            transform="rotate(-36 74 44)"
            fill="#2A9D8F"
            fillOpacity="0.26"
            stroke={accentColor}
            strokeWidth="3.5"
          />
          <path
            d="M57 49 L90 38 M62 34 L84 55 M70 29 L76 60"
            stroke="#E3EDF3"
            strokeWidth="1.3"
            opacity="0.6"
          />
        </g>
      )}

      {category === "accessory" && !isBox && !isNet && (
        <g>
          {/* CNC Fish Lip Gripper / Pliers */}
          <path
            d="M26 84 L58 56 C70 45 84 34 94 42 C100 48 90 61 78 64 L60 67 L35 90 Z"
            fill={`url(#g-chrome-${uid})`}
            stroke="#475866"
            strokeWidth="1.2"
          />
          <line x1="28" y1="87" x2="49" y2="69" stroke={accentColor} strokeWidth="9" strokeLinecap="round" />
          <circle cx="63" cy="59" r="4" fill={accentColor} />
        </g>
      )}
    </svg>
  );
};

interface FishMiniatureProps {
  species: FishSpeciesDef;
  unlocked?: boolean;
  isTrophy?: boolean;
  justUnlocked?: boolean;
  withHabitatPedestal?: boolean;
  withShadow?: boolean;
  className?: string;
}

/**
 * Pure zero-WebGL, high-detail anatomical resin miniature fish artwork.
 * Always renders in full natural resin coloration; when `unlocked === false`,
 * applies `.resin-primer-locked` CSS filter for zero-double-asset unpainted garage-kit look!
 */
export const FishMiniatureIcon: React.FC<FishMiniatureProps> = ({
  species,
  unlocked = true,
  isTrophy = false,
  justUnlocked = false,
  withHabitatPedestal = true,
  withShadow = true,
  className = "w-full h-full",
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/:/g, "");
  const v = species.visual;

  const filterClass = `${unlocked ? "resin-primer-target" : "resin-primer-locked"} ${
    justUnlocked ? "primer-unlock-pop" : ""
  }`;

  if (species.imageUrl && !imgFailed) {
    return (
      <div className={`relative ${className} flex items-center justify-center ${filterClass}`}>
        {withShadow && (
          <div
            className="absolute bottom-2 w-[74%] h-2.5 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(closest-side, rgba(0,0,0,0.45), transparent)" }}
          />
        )}
        <img
          src={species.imageUrl}
          alt={species.name}
          loading="lazy"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain select-none"
        />
      </div>
    );
  }

  // Anatomical body path & proportions per species shape
  const getPaths = () => {
    switch (v.shape) {
      case "ribbon":
        return {
          isRibbon: true,
          body: "M24 30 C44 21 72 30 68 48 C64 64 36 60 39 74 C42 86 68 85 95 74 C76 92 31 92 28 73 C25 54 55 55 57 44 C59 35 40 34 24 38 Z",
          dorsal: "M28 28 C46 18 75 27 71 45 C67 32 45 25 28 28 Z",
          tail: "",
          anal: "",
          pectoral: "",
          gill: "M35 30 Q39 35 34 39",
          eyeX: 31,
          eyeY: 33,
        };
      case "flat":
        return {
          body: "M16 64 C28 38 66 35 93 54 C97 57 100 60 101 63 C98 67 94 70 91 72 C65 89 28 87 16 64 Z",
          dorsal: "M28 45 C52 30 78 34 92 52 C74 42 50 40 28 45 Z",
          tail: "M96 58 L113 49 L110 63 L113 76 L96 68 Z",
          anal: "M32 80 C55 92 78 88 91 72 C74 81 52 83 32 80 Z",
          pectoral: "M46 61 C54 57 61 62 56 68 Z",
          gill: "M39 48 Q45 63 38 77",
          eyeX: 31,
          eyeY: 55,
          secondEye: { x: 35, y: 65 },
        };
      case "knife":
        // Culter: sleek long silver blade + upturned predator jaw
        return {
          body: "M12 53 L19 50 C36 47 68 44 96 57 C76 70 43 72 21 63 C16 60 13 57 12 53 Z",
          dorsal: "M55 48 L67 35 L74 50 Z",
          tail: "M92 55 L114 40 L105 57 L115 74 L92 60 Z",
          anal: "M66 66 L89 60 L84 74 Z",
          pectoral: "M34 61 L50 73 L44 61 Z",
          gill: "M31 50 Q36 57 30 64",
          eyeX: 24,
          eyeY: 55,
        };
      case "bighead":
        // Silver carp: large head, low-set eye
        return {
          body: "M14 58 C14 39 34 34 57 38 C75 41 88 49 96 58 C86 70 67 77 45 76 C25 75 14 70 14 58 Z",
          dorsal: "M56 39 L70 27 L75 45 Z",
          tail: "M92 55 L113 40 L105 58 L113 76 L92 61 Z",
          anal: "M68 71 L87 63 L81 79 Z",
          pectoral: "M38 69 L53 81 L49 69 Z",
          gill: "M38 40 Q45 58 37 74",
          eyeX: 25,
          eyeY: 62,
        };
      case "catfish":
        // Yellow catfish: broad head + whiskers + dorsal spine
        return {
          body: "M15 60 C22 44 49 41 93 57 C78 72 48 75 23 68 C17 66 15 63 15 60 Z",
          dorsal: "M43 45 L53 29 L61 47 Z",
          tail: "M89 55 L111 43 L103 58 L111 73 L89 61 Z",
          anal: "M62 69 L85 62 L80 77 Z",
          pectoral: "M36 65 L49 77 L46 65 Z",
          gill: "M35 47 Q40 58 34 68",
          eyeX: 26,
          eyeY: 56,
        };
      case "diamond":
        // Bream / Crucian / Porgy / Tilapia
        return {
          body: "M16 59 C25 34 56 29 79 43 C88 48 93 54 96 59 C88 73 70 81 49 80 C31 79 19 69 16 59 Z",
          dorsal: v.spikyDorsal
            ? "M38 37 L44 25 L49 31 L55 24 L61 30 L68 25 L80 43 Z"
            : "M40 37 C54 22 72 25 81 44 Z",
          tail: "M91 56 L112 40 L104 59 L112 78 L91 63 Z",
          anal: "M64 76 L86 66 L79 84 Z",
          pectoral: "M40 64 L57 74 L51 62 Z",
          pelvic: "M44 77 L54 89 L61 78 Z",
          gill: "M36 42 Q43 59 35 74",
          eyeX: 28,
          eyeY: 55,
        };
      case "humpback":
        // Mandarin fish / Largemouth bass
        return {
          body: "M14 60 C21 38 45 31 71 39 C83 43 91 51 96 59 C87 72 67 78 45 77 C28 76 17 70 14 60 Z",
          dorsal: "M38 38 L44 26 L50 33 L57 26 L64 34 C72 26 81 31 85 45 Z",
          tail: "M91 56 L112 43 L107 59 L112 75 L91 62 Z",
          anal: "M65 74 L86 65 L80 82 Z",
          pectoral: "M39 64 L55 73 L50 61 Z",
          pelvic: "M43 75 L51 86 L58 76 Z",
          gill: "M36 43 Q43 59 34 73",
          eyeX: 26,
          eyeY: 54,
        };
      case "plump":
        // Carp / Grouper / Rockfish
        return {
          body: "M15 60 C22 39 49 34 75 41 C86 44 92 52 96 59 C88 73 68 79 46 78 C28 77 17 70 15 60 Z",
          dorsal: v.spikyDorsal
            ? "M41 39 L47 28 L54 34 L61 28 L79 42 Z"
            : "M42 39 C56 26 73 29 82 44 Z",
          tail: "M91 56 L113 41 L105 59 L113 77 L91 63 Z",
          anal: "M67 74 L86 65 L80 82 Z",
          pectoral: "M39 66 L55 76 L50 64 Z",
          pelvic: "M47 76 L55 87 L62 77 Z",
          gill: "M36 44 Q43 60 35 74",
          eyeX: 27,
          eyeY: 55,
        };
      default:
        // Torpedo
        return {
          body: "M13 58 C24 43 57 40 96 57 C79 72 47 75 21 67 C16 65 13 62 13 58 Z",
          dorsal: v.spikyDorsal
            ? "M45 46 L53 33 L60 40 L69 34 L77 48 Z"
            : "M48 45 L64 33 L74 48 Z",
          tail: "M91 55 L114 40 L105 58 L114 76 L91 61 Z",
          anal: "M67 69 L87 62 L81 77 Z",
          pectoral: "M37 63 L53 74 L48 62 Z",
          pelvic: "M49 71 L57 81 L63 71 Z",
          gill: "M34 48 Q40 58 33 68",
          eyeX: 25,
          eyeY: 55,
        };
    }
  };

  const p = getPaths();
  const pelvicColor = v.yellowPelvicFin ? "#F6CC46" : v.finColor;

  return (
    <div className={`relative ${className} ${filterClass}`}>
      <svg viewBox="0 0 124 112" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`f-body-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={v.primaryColor} />
            <stop offset="52%" stopColor={v.primaryColor} />
            <stop offset="82%" stopColor={v.bellyColor} />
            <stop offset="100%" stopColor="#D5DEE4" />
          </linearGradient>
          <linearGradient id={`f-sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.18 + v.metallic * 0.25} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`f-fin-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={v.finColor} stopOpacity="0.95" />
            <stop offset="100%" stopColor={v.finColor} stopOpacity="0.58" />
          </linearGradient>
          <pattern id={`f-scales-${uid}`} width="8" height="7" patternUnits="userSpaceOnUse">
            <path
              d="M1 1 Q5 3.5 1 6"
              fill="none"
              stroke="#0F1820"
              strokeWidth="0.7"
              opacity="0.22"
            />
            <path
              d="M0.5 1.2 Q4 3.5 0.5 5.8"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="0.55"
              opacity="0.22"
            />
          </pattern>
          <clipPath id={`f-clip-${uid}`}>
            <path d={p.body} />
          </clipPath>
        </defs>

        {/* Subtle Miniature Habitat Pedestal (for grid cards) */}
        {withHabitatPedestal && (
          <g>
            {withShadow && (
              <ellipse cx="62" cy="99" rx="44" ry="8.5" fill="#060B0E" opacity="0.46" />
            )}
            <ellipse
              cx="62"
              cy="95"
              rx="41"
              ry="7.5"
              fill={species.waterType === "saltwater" ? "#214A5E" : "#226F66"}
              stroke={isTrophy ? "#E9C46A" : "rgba(255,255,255,0.16)"}
              strokeWidth={isTrophy ? "2" : "1"}
            />
            <ellipse
              cx="62"
              cy="94"
              rx="32"
              ry="4.6"
              fill={species.waterType === "saltwater" ? "#3A7CA5" : "#2A9D8F"}
              opacity="0.42"
            />
          </g>
        )}

        {!withHabitatPedestal && withShadow && (
          <ellipse cx="60" cy="96" rx="38" ry="6.5" fill="#050A0E" opacity="0.34" />
        )}

        {/* Rear Fins (Dorsal, Tail, Anal, Pelvic) */}
        {p.dorsal && <path d={p.dorsal} fill={`url(#f-fin-${uid})`} />}
        {p.tail && <path d={p.tail} fill={`url(#f-fin-${uid})`} />}
        {p.anal && (
          <path d={p.anal} fill={v.yellowPelvicFin ? pelvicColor : `url(#f-fin-${uid})`} opacity="0.9" />
        )}
        {"pelvic" in p && p.pelvic && (
          <path d={p.pelvic} fill={pelvicColor} opacity="0.92" />
        )}

        {/* Fin Ray Texture Lines on Caudal Tail */}
        {p.tail && (
          <g stroke="#FFFFFF" strokeWidth="0.8" opacity="0.32">
            <line x1="93" y1="57" x2="109" y2="45" />
            <line x1="94" y1="59" x2="106" y2="59" />
            <line x1="93" y1="61" x2="109" y2="73" />
          </g>
        )}

        {/* Main Sculpted Resin Fish Body */}
        <path d={p.body} fill={`url(#f-body-${uid})`} />

        {/* Clipped Scales, Markings & Specular Resin Highlight */}
        <g clipPath={`url(#f-clip-${uid})`}>
          {species.id !== "pelteobagrus" && (
            <rect x="34" y="24" width="76" height="64" fill={`url(#f-scales-${uid})`} />
          )}

          {/* Species-accurate Organic Markings */}
          {v.pattern === "lateral_stripe" && (
            <path
              d="M36 58 L45 55 L54 59 L63 55 L72 59 L83 57 L93 59"
              fill="none"
              stroke={v.accentColor}
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.78"
            />
          )}
          {v.pattern === "vertical_bars" && (
            <g stroke={v.accentColor} strokeWidth="4" opacity="0.45">
              <line x1="46" y1="32" x2="46" y2="76" />
              <line x1="58" y1="32" x2="58" y2="77" />
              <line x1="70" y1="35" x2="70" y2="75" />
              <line x1="81" y1="40" x2="81" y2="72" />
            </g>
          )}
          {v.pattern === "nuptial_bars" && (
            <g>
              <rect x="34" y="42" width="60" height="28" fill="#E86C74" opacity="0.38" />
              <g stroke="#4E3BA6" strokeWidth="3.8" opacity="0.72">
                <line x1="45" y1="42" x2="45" y2="70" />
                <line x1="55" y1="41" x2="55" y2="71" />
                <line x1="65" y1="42" x2="65" y2="70" />
                <line x1="75" y1="44" x2="75" y2="68" />
              </g>
            </g>
          )}
          {v.pattern === "cloud_mottle" && (
            <g fill={v.accentColor} opacity="0.58">
              <ellipse cx="49" cy="52" rx="7" ry="5.5" />
              <ellipse cx="64" cy="57" rx="8" ry="5.5" />
              <ellipse cx="77" cy="52" rx="6.5" ry="5" />
              <ellipse cx="56" cy="66" rx="5.5" ry="4" />
            </g>
          )}
          {v.pattern === "python_camo" && (
            <g fill={v.accentColor} opacity="0.62">
              <rect x="41" y="48" width="9" height="7" rx="2.5" />
              <rect x="55" y="54" width="10" height="7" rx="2.5" />
              <rect x="70" y="49" width="9" height="7" rx="2.5" />
              <rect x="82" y="55" width="8" height="6" rx="2" />
            </g>
          )}
          {v.pattern === "yellow_patches" && (
            <g fill={v.accentColor} opacity="0.8">
              <ellipse cx="51" cy="56" rx="9" ry="8" />
              <ellipse cx="72" cy="57" rx="8" ry="7" />
            </g>
          )}
          {(v.pattern === "back_spots" || v.pattern === "mackerel_dots") && (
            <g fill={v.accentColor} opacity="0.84">
              <circle cx="46" cy="50" r="2" />
              <circle cx="55" cy="48" r="2" />
              <circle cx="64" cy="50" r="2" />
              <circle cx="73" cy="51" r="1.9" />
              <circle cx="82" cy="53" r="1.8" />
              <circle cx="60" cy="54" r="1.6" />
            </g>
          )}
          {v.pattern === "pink_blue_dots" && (
            <g fill="#6AD2FF" opacity="0.92">
              <circle cx="48" cy="47" r="1.8" />
              <circle cx="58" cy="44" r="1.8" />
              <circle cx="68" cy="48" r="1.7" />
              <circle cx="54" cy="53" r="1.6" />
              <circle cx="76" cy="53" r="1.6" />
            </g>
          )}
          {v.pattern === "amber_band" && (
            <path
              d="M28 57 C52 53 73 54 93 58"
              fill="none"
              stroke={v.accentColor}
              strokeWidth="4.2"
              strokeLinecap="round"
              opacity="0.9"
            />
          )}
          {v.pattern === "sand_speckle" && (
            <g fill={v.accentColor} opacity="0.58">
              <circle cx="50" cy="55" r="2.6" />
              <circle cx="64" cy="63" r="3" />
              <circle cx="74" cy="54" r="2.4" />
              <circle cx="56" cy="70" r="2.2" />
              <circle cx="81" cy="65" r="2.2" />
            </g>
          )}

          {/* Cylindrical Soft-Matte Resin Highlight Band */}
          <rect x="12" y="38" width="90" height="26" fill={`url(#f-sheen-${uid})`} />

          {/* Lateral line & dorsal contour highlight */}
          <path
            d="M36 53 Q64 49 91 58"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeDasharray="3 2.5"
            opacity="0.35"
          />
        </g>

        {/* Operculum Gill Cover Arc & Mouth Crease */}
        <path
          d={p.gill}
          fill="none"
          stroke="#111A21"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.58"
        />
        <path
          d="M15 59 Q21 61 25 63"
          fill="none"
          stroke="#111A21"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Pectoral Fin (semi-translucent foreground layer) */}
        {p.pectoral && (
          <path d={p.pectoral} fill={v.finColor} opacity="0.78" stroke="#FFFFFF" strokeWidth="0.5" />
        )}

        {/* Whiskers / Barbels (Carp & Yellow Catfish) */}
        {v.hasWhiskers && (
          <path
            d="M19 62 Q11 68 9 75 M22 65 Q16 72 15 79"
            fill="none"
            stroke={species.id === "pelteobagrus" ? "#54401E" : v.finColor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}

        {/* Multi-layer Glossy Resin Eye */}
        <circle cx={p.eyeX} cy={p.eyeY} r="4.3" fill="#F2DFAA" stroke="#18222B" strokeWidth="0.9" />
        <circle cx={p.eyeX} cy={p.eyeY} r="2.6" fill="#0F151A" />
        <circle cx={p.eyeX - 1.1} cy={p.eyeY - 1.1} r="1.1" fill="#FFFFFF" />

        {"secondEye" in p && p.secondEye && (
          <>
            <circle
              cx={p.secondEye.x}
              cy={p.secondEye.y}
              r="3.8"
              fill="#F2DFAA"
              stroke="#18222B"
              strokeWidth="0.9"
            />
            <circle cx={p.secondEye.x} cy={p.secondEye.y} r="2.3" fill="#0F151A" />
            <circle cx={p.secondEye.x - 1} cy={p.secondEye.y - 1} r="0.9" fill="#FFFFFF" />
          </>
        )}
      </svg>
    </div>
  );
};
