import React, { useEffect, useState } from "react";
import {
  getCachedThumb,
  getFishThumbKey,
  getGearThumbKey,
  requestFishThumbnail,
  requestGearThumbnail,
} from "../lib/three/thumbnailBaker";
import type { DioramaTheme, FishSpeciesDef, GearCategory } from "../types/angler";

interface GearIconProps {
  category: GearCategory;
  subType: string;
  accentColor?: string;
  isFavorite?: boolean;
  theme?: DioramaTheme;
  className?: string;
}

/**
 * Layer 1 (Upgraded): Real 3D Pre-rendered Miniature Thumbnail for 60fps 4-column gear grid.
 * Uses a single shared offscreen PBR Three.js baker so every slot shows the exact
 * high-detail mechanical 3D gear on its museum plinth without spawning extra WebGL contexts.
 */
export const GearMiniatureIcon: React.FC<GearIconProps> = ({
  category,
  subType,
  accentColor = "#E9C46A",
  isFavorite = false,
  theme = "museum",
  className = "w-full h-full",
}) => {
  const key = getGearThumbKey(category, subType, accentColor, isFavorite, theme);
  const [src, setSrc] = useState<string | null>(() => getCachedThumb(key));

  useEffect(() => {
    const existing = getCachedThumb(key);
    if (existing) {
      setSrc(existing);
      return;
    }
    return requestGearThumbnail(
      { category, subType, accentColor, isFavorite },
      theme,
      (url) => setSrc(url)
    );
  }, [key, category, subType, accentColor, isFavorite, theme]);

  if (src) {
    return (
      <img
        src={src}
        alt=""
        draggable={false}
        className={`${className} object-contain select-none drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]`}
      />
    );
  }

  return (
    <div
      className={`${className} rounded-lg animate-pulse`}
      style={{ backgroundColor: "rgba(255,255,255,0.04)" }}
    />
  );
};

interface FishIconProps {
  species: FishSpeciesDef;
  unlocked: boolean;
  isTrophy?: boolean;
  theme?: DioramaTheme;
  className?: string;
}

/**
 * Layer 1 (Upgraded): Real 3D Pre-rendered ACNH Glass Aquarium Snapshot for the 3-column Fish Dex grid.
 * Shows the actual glass tank, overhead LED bar, water surface, bubbles, substrate/plants,
 * and anatomically sculpted 3D fish (or translucent silhouette when locked) at 60fps!
 */
export const FishMiniatureIcon: React.FC<FishIconProps> = ({
  species,
  unlocked,
  isTrophy = false,
  theme = "museum",
  className = "w-full h-full",
}) => {
  const key = getFishThumbKey(species.id, unlocked, isTrophy, theme);
  const [src, setSrc] = useState<string | null>(() => getCachedThumb(key));

  useEffect(() => {
    const existing = getCachedThumb(key);
    if (existing) {
      setSrc(existing);
      return;
    }
    return requestFishThumbnail(species, unlocked, isTrophy, theme, (url) =>
      setSrc(url)
    );
  }, [key, species, unlocked, isTrophy, theme]);

  if (src) {
    return (
      <div className={`relative ${className} flex items-center justify-center`}>
        <img
          src={src}
          alt=""
          draggable={false}
          className={`w-full h-full object-contain select-none ${
            unlocked
              ? "drop-shadow-[0_4px_7px_rgba(0,0,0,0.45)]"
              : "opacity-55 grayscale-[40%]"
          }`}
        />
        {!unlocked && (
          <span
            className="absolute inset-0 flex items-center justify-center text-sm font-black pointer-events-none"
            style={{ color: "rgba(220,235,244,0.68)", textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
          >
            ?
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${className} rounded-xl animate-pulse`}
      style={{ backgroundColor: "rgba(255,255,255,0.04)" }}
    />
  );
};
