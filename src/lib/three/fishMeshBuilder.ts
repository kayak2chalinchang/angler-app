import * as THREE from "three";
import type { FishBodyShape, FishSpeciesDef } from "../../types/angler";

interface FishAnatomyProfile {
  length: number;
  maxHalfWidth: number;
  dorsalCurve: (u: number) => number; // u in [0, 1] snout -> tail base
  ventralCurve: (u: number) => number;
  widthCurve: (u: number) => number;
  eyeU: number;
  eyeYRatio: number;
  dorsalStartU: number;
  dorsalEndU: number;
  dorsalHeight: number;
  splitDorsal?: boolean;
  tailHeight: number;
  tailLength: number;
  tailFork: number; // 0 = rounded/truncate, 0.5 = deeply forked
  pectoralYRatio: number;
  analStartU: number;
  analEndU: number;
  analDepth: number;
}

function getAnatomyProfile(shape: FishBodyShape): FishAnatomyProfile {
  switch (shape) {
    case "diamond":
      // Crucian, Tilapia, Black Porgy, Red Seabream, Yellowfin Porgy, Girella
      return {
        length: 1.95,
        maxHalfWidth: 0.24,
        dorsalCurve: (u) => {
          if (u < 0.08) return Math.sin((u / 0.08) * (Math.PI / 2)) * 0.22;
          return 0.08 + Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI), 0.78) * 0.56;
        },
        ventralCurve: (u) =>
          -(0.06 + Math.pow(Math.sin(Math.pow(u, 0.82) * Math.PI), 0.85) * 0.44),
        widthCurve: (u) => Math.sin(Math.pow(u, 0.65) * Math.PI),
        eyeU: 0.16,
        eyeYRatio: 0.32,
        dorsalStartU: 0.27,
        dorsalEndU: 0.82,
        dorsalHeight: 0.34,
        tailHeight: 0.44,
        tailLength: 0.48,
        tailFork: 0.42,
        pectoralYRatio: -0.25,
        analStartU: 0.6,
        analEndU: 0.84,
        analDepth: 0.2,
      };
    case "plump":
      // Carp, Grouper, Rockfish
      return {
        length: 2.15,
        maxHalfWidth: 0.34,
        dorsalCurve: (u) =>
          0.07 + Math.pow(Math.sin(Math.pow(u, 0.76) * Math.PI), 0.72) * 0.44,
        ventralCurve: (u) =>
          -(0.07 + Math.pow(Math.sin(Math.pow(u, 0.78) * Math.PI), 0.76) * 0.36),
        widthCurve: (u) => Math.pow(Math.sin(Math.pow(u, 0.62) * Math.PI), 0.8),
        eyeU: 0.15,
        eyeYRatio: 0.3,
        dorsalStartU: 0.3,
        dorsalEndU: 0.84,
        dorsalHeight: 0.3,
        tailHeight: 0.42,
        tailLength: 0.46,
        tailFork: 0.28,
        pectoralYRatio: -0.34,
        analStartU: 0.64,
        analEndU: 0.84,
        analDepth: 0.2,
      };
    case "knife":
      // Culter (upturned predatory jaw, sleek blade body)
      return {
        length: 2.38,
        maxHalfWidth: 0.19,
        dorsalCurve: (u) =>
          0.06 + Math.sin(Math.pow(u, 0.85) * Math.PI) * 0.27 + (u < 0.14 ? 0.05 * (1 - u / 0.14) : 0),
        ventralCurve: (u) =>
          -(0.05 + Math.pow(Math.sin(Math.pow(u, 0.75) * Math.PI), 0.82) * 0.31),
        widthCurve: (u) => Math.sin(Math.pow(u, 0.68) * Math.PI),
        eyeU: 0.13,
        eyeYRatio: 0.26,
        dorsalStartU: 0.46,
        dorsalEndU: 0.64,
        dorsalHeight: 0.3,
        tailHeight: 0.44,
        tailLength: 0.52,
        tailFork: 0.56,
        pectoralYRatio: -0.28,
        analStartU: 0.56,
        analEndU: 0.86,
        analDepth: 0.17,
      };
    case "humpback":
      // Mandarin Fish & Largemouth Bass (pronounced shoulder + spiny dual dorsal)
      return {
        length: 2.15,
        maxHalfWidth: 0.3,
        dorsalCurve: (u) => {
          const hump = u > 0.15 && u < 0.65 ? Math.sin(((u - 0.15) / 0.5) * Math.PI) * 0.14 : 0;
          return 0.06 + Math.pow(Math.sin(Math.pow(u, 0.75) * Math.PI), 0.78) * 0.38 + hump;
        },
        ventralCurve: (u) =>
          -(0.07 + Math.pow(Math.sin(Math.pow(u, 0.8) * Math.PI), 0.8) * 0.34),
        widthCurve: (u) => Math.pow(Math.sin(Math.pow(u, 0.65) * Math.PI), 0.82),
        eyeU: 0.16,
        eyeYRatio: 0.3,
        dorsalStartU: 0.28,
        dorsalEndU: 0.82,
        dorsalHeight: 0.34,
        splitDorsal: true,
        tailHeight: 0.42,
        tailLength: 0.46,
        tailFork: 0.22,
        pectoralYRatio: -0.28,
        analStartU: 0.6,
        analEndU: 0.82,
        analDepth: 0.21,
      };
    case "bighead":
      // Silver Carp (massive broad head, low-set eye)
      return {
        length: 2.18,
        maxHalfWidth: 0.34,
        dorsalCurve: (u) =>
          0.07 + Math.pow(Math.sin(Math.pow(u, 0.62) * Math.PI), 0.7) * 0.44,
        ventralCurve: (u) =>
          -(0.07 + Math.pow(Math.sin(Math.pow(u, 0.58) * Math.PI), 0.74) * 0.42),
        widthCurve: (u) => Math.pow(Math.sin(Math.pow(u, 0.5) * Math.PI), 0.75),
        eyeU: 0.14,
        eyeYRatio: -0.22, // distinctively low-set eye!
        dorsalStartU: 0.44,
        dorsalEndU: 0.64,
        dorsalHeight: 0.32,
        tailHeight: 0.46,
        tailLength: 0.5,
        tailFork: 0.52,
        pectoralYRatio: -0.35,
        analStartU: 0.64,
        analEndU: 0.86,
        analDepth: 0.2,
      };
    case "catfish":
      // Yellow Catfish (broad flat-ish head, sleek rear, tall adipose/dorsal spine)
      return {
        length: 2.15,
        maxHalfWidth: 0.3,
        dorsalCurve: (u) =>
          0.05 + Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI), 0.82) * 0.3,
        ventralCurve: (u) =>
          -(0.05 + Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI), 0.82) * 0.24),
        widthCurve: (u) => Math.pow(Math.sin(Math.pow(u, 0.52) * Math.PI), 0.85),
        eyeU: 0.14,
        eyeYRatio: 0.24,
        dorsalStartU: 0.26,
        dorsalEndU: 0.46,
        dorsalHeight: 0.34,
        tailHeight: 0.36,
        tailLength: 0.44,
        tailFork: 0.48,
        pectoralYRatio: -0.3,
        analStartU: 0.58,
        analEndU: 0.84,
        analDepth: 0.18,
      };
    default:
      // Torpedo (Grass Carp, Black Carp, Snakehead, Opsariichthys, Hemiculter, Elopichthys, Seabass, Mackerel, Mullet, Amberjack)
      return {
        length: 2.32,
        maxHalfWidth: 0.26,
        dorsalCurve: (u) =>
          0.06 + Math.pow(Math.sin(Math.pow(u, 0.76) * Math.PI), 0.82) * 0.31,
        ventralCurve: (u) =>
          -(0.06 + Math.pow(Math.sin(Math.pow(u, 0.78) * Math.PI), 0.82) * 0.27),
        widthCurve: (u) => Math.pow(Math.sin(Math.pow(u, 0.66) * Math.PI), 0.82),
        eyeU: 0.14,
        eyeYRatio: 0.24,
        dorsalStartU: 0.34,
        dorsalEndU: 0.72,
        dorsalHeight: 0.28,
        tailHeight: 0.44,
        tailLength: 0.48,
        tailFork: 0.52,
        pectoralYRatio: -0.26,
        analStartU: 0.62,
        analEndU: 0.84,
        analDepth: 0.17,
      };
  }
}

/**
 * Builds an anatomically sculpted 3D lofted fish body mesh (not a stretched sphere!).
 * Cross-sections smoothly transition from tapered snout -> rounded muscular mid-body -> thin caudal peduncle.
 */
function buildLoftedFishBodyGeometry(profile: FishAnatomyProfile): THREE.BufferGeometry {
  const segU = 38;
  const segV = 24;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    const x = (u - 0.48) * profile.length;
    const topY = profile.dorsalCurve(u);
    const botY = profile.ventralCurve(u);
    const midY = (topY + botY) * 0.5;
    const halfH = Math.max(0.012, (topY - botY) * 0.5);
    const halfW = Math.max(0.008, profile.widthCurve(u) * profile.maxHalfWidth);

    // Taper closed gently at snout (u=0) and narrow peduncle (u=1)
    const tipPinch = u === 0 ? 0.04 : u === 1 ? 0.18 : 1;

    for (let j = 0; j <= segV; j++) {
      const v = j / segV;
      // theta goes 0 (dorsal ridge) -> PI/2 (right flank) -> PI (belly) -> 3PI/2 (left flank) -> 2PI (dorsal)
      const theta = v * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Slightly fuller dorsal shoulders, streamlined ventral keel
      const y = midY + cosT * halfH * tipPinch;
      const z = sinT * halfW * tipPinch * (0.94 + 0.06 * cosT);

      positions.push(x, y, z);
      // Map v so BOTH flanks map dorsal (0) -> belly (1) symmetrically onto the skin texture!
      const symV = Math.abs(v - 0.5) * 2; // 1 at top/top, 0 at belly -> flip so 0=top, 1=belly
      uvs.push(u, 1 - symV);
    }
  }

  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j;
      const b = (i + 1) * (segV + 1) + j;
      const c = (i + 1) * (segV + 1) + (j + 1);
      const d = i * (segV + 1) + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a high-resolution (512x256) ACNH-grade biological skin texture:
 * dorsal-to-belly natural countershading, overlapping scale lattice, operculum gill arc,
 * subtle lateral line, mouth crease, and species-specific natural markings.
 */
function buildRealisticFishSkinTexture(species: FishSpeciesDef): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const v = species.visual;

  // 1. Natural countershading gradient (dorsal dark -> flank sheen -> pearly belly)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, shadeHex(v.primaryColor, -28));
  bg.addColorStop(0.28, v.primaryColor);
  bg.addColorStop(0.58, blendHex(v.primaryColor, v.bellyColor, 0.42));
  bg.addColorStop(0.78, v.bellyColor);
  bg.addColorStop(1, shadeHex(v.bellyColor, -8));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. Iridescent flank highlight band
  const sheen = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.72);
  sheen.addColorStop(0, "rgba(255,255,255,0)");
  sheen.addColorStop(0.5, `rgba(255,255,255,${0.14 + v.metallic * 0.22})`);
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(w * 0.2, h * 0.22, w * 0.74, h * 0.5);

  // 3. Overlapping biological scale pattern (skip for scaleless yellow catfish)
  if (species.id !== "pelteobagrus") {
    const scaleR = species.id === "carp" || species.id === "black_carp" || species.id === "grass_carp" ? 13 : 9;
    const stepX = scaleR * 1.45;
    const stepY = scaleR * 1.25;
    ctx.save();
    for (let row = 0; row < h / stepY; row++) {
      const y = row * stepY + 8;
      if (y > h * 0.86) continue;
      for (let col = 0; col < w / stepX; col++) {
        const x = col * stepX + (row % 2 === 0 ? 0 : stepX * 0.5);
        if (x < w * 0.22 || x > w * 0.94) continue;
        // Dark scale edge
        ctx.strokeStyle =
          species.id === "grass_carp" || species.id === "carp"
            ? "rgba(30,24,12,0.34)"
            : "rgba(18,28,36,0.22)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(x, y, scaleR * 0.62, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        // Specular micro-glint
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(x - 1.5, y - 1, scaleR * 0.46, -Math.PI * 0.35, Math.PI * 0.35);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 4. Species-specific organic markings
  ctx.save();
  switch (v.pattern) {
    case "lateral_stripe": {
      // Largemouth bass serrated dark-olive lateral band + dorsal blotches
      ctx.fillStyle = v.accentColor;
      ctx.globalAlpha = 0.76;
      for (let i = 0; i < 12; i++) {
        const bx = w * 0.24 + i * (w * 0.058);
        const by = h * 0.48 + Math.sin(i * 1.1) * 7;
        ctx.beginPath();
        ctx.ellipse(bx, by, 16, 11 + (i % 3) * 4, (i % 2 ? 0.3 : -0.3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.4;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.28 + i * 42, h * 0.2, 20, 14, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "vertical_bars": {
      ctx.fillStyle = v.accentColor;
      ctx.globalAlpha = 0.44;
      for (let i = 0; i < 7; i++) {
        const bx = w * 0.26 + i * 46;
        const barGrad = ctx.createLinearGradient(bx, 18, bx, h * 0.76);
        barGrad.addColorStop(0, v.accentColor);
        barGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = barGrad;
        ctx.beginPath();
        ctx.roundRect(bx, 10, 18, h * 0.65, 8);
        ctx.fill();
      }
      break;
    }
    case "nuptial_bars": {
      // Opsariichthys vibrant iridescent blue-violet-crimson spawning bars
      const nuptial = ctx.createLinearGradient(0, h * 0.16, 0, h * 0.85);
      nuptial.addColorStop(0, "rgba(42,115,178,0.85)");
      nuptial.addColorStop(0.45, "rgba(116,74,186,0.72)");
      nuptial.addColorStop(0.8, "rgba(238,104,118,0.82)");
      nuptial.addColorStop(1, "rgba(255,210,180,0.6)");
      ctx.fillStyle = nuptial;
      ctx.fillRect(w * 0.18, h * 0.12, w * 0.78, h * 0.74);

      ctx.fillStyle = "#1E4B88";
      ctx.globalAlpha = 0.74;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.roundRect(w * 0.25 + i * 36, h * 0.24, 13, h * 0.44, 6);
        ctx.fill();
      }
      break;
    }
    case "cloud_mottle": {
      // Mandarin fish / Grouper / Silver carp / Rockfish natural blotches
      ctx.fillStyle = v.accentColor;
      ctx.globalAlpha = 0.56;
      const spots = [
        [145, 58, 34, 24],
        [195, 118, 38, 22],
        [242, 66, 40, 28],
        [292, 128, 34, 22],
        [342, 74, 36, 26],
        [390, 122, 32, 22],
        [432, 82, 26, 20],
        [168, 152, 24, 16],
        [318, 164, 26, 15],
      ];
      for (const [sx, sy, rx, ry] of spots) {
        ctx.beginPath();
        ctx.ellipse(sx, sy, rx, ry, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "python_camo": {
      // Snakehead reticulated python rings
      ctx.fillStyle = v.accentColor;
      ctx.globalAlpha = 0.58;
      for (let i = 0; i < 10; i++) {
        const px = w * 0.2 + i * 38;
        const py = h * (i % 2 === 0 ? 0.32 : 0.54);
        ctx.beginPath();
        ctx.roundRect(px, py, 28, 28, 10);
        ctx.fill();
        ctx.fillStyle = "#1F2420";
        ctx.beginPath();
        ctx.roundRect(px + 6, py + 6, 16, 16, 6);
        ctx.fill();
        ctx.fillStyle = v.accentColor;
      }
      break;
    }
    case "yellow_patches": {
      // Yellow catfish rich chocolate saddle patches
      ctx.fillStyle = v.accentColor;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(w * 0.36, h * 0.38, 48, 42, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.64, h * 0.42, 42, 38, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.84, h * 0.46, 28, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "back_spots":
    case "mackerel_dots": {
      ctx.fillStyle = v.accentColor;
      ctx.globalAlpha = 0.84;
      for (let i = 0; i < 18; i++) {
        const sx = w * 0.25 + (i % 9) * 38 + (i >= 9 ? 16 : 0);
        const sy = h * (i >= 9 ? 0.44 : 0.28) + ((i * 13) % 14);
        ctx.beginPath();
        ctx.ellipse(sx, sy, 6.5, 4.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "pink_blue_dots": {
      // Red seabream shimmering turquoise micro-dots
      ctx.fillStyle = "#6AD0FF";
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < 22; i++) {
        const sx = w * 0.24 + (i * 19) % (w * 0.66);
        const sy = h * 0.2 + ((i * 29) % (h * 0.36));
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "amber_band": {
      const bandGrad = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.56);
      bandGrad.addColorStop(0, "rgba(233,182,76,0)");
      bandGrad.addColorStop(0.5, "rgba(233,182,76,0.92)");
      bandGrad.addColorStop(1, "rgba(233,182,76,0)");
      ctx.fillStyle = bandGrad;
      ctx.fillRect(w * 0.14, h * 0.4, w * 0.82, h * 0.18);
      break;
    }
    case "sand_speckle": {
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 3 === 0 ? "#EFE4CC" : v.accentColor;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc((i * 59) % w, (i * 37) % h, 2.5 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();

  // 5. Realistic Gill Operculum Arc & Pre-operculum Shadow + Lateral Line
  ctx.save();
  // Operculum dark crease
  ctx.strokeStyle = "rgba(14,22,28,0.58)";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(w * 0.16, h * 0.5, h * 0.34, -0.78, 0.86);
  ctx.stroke();
  // Operculum metallic highlight edge
  ctx.strokeStyle = "rgba(255,255,255,0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.152, h * 0.5, h * 0.34, -0.75, 0.8);
  ctx.stroke();

  // Mouth jaw crease
  ctx.strokeStyle = "rgba(14,20,24,0.68)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(4, h * (v.upturnedJaw ? 0.45 : 0.54));
  ctx.quadraticCurveTo(w * 0.06, h * 0.58, w * 0.11, h * 0.62);
  ctx.stroke();

  // Subtle lateral line sensory groove
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.44);
  ctx.quadraticCurveTo(w * 0.54, h * 0.41, w * 0.92, h * 0.5);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic semi-translucent fin texture with radiating bone fin-rays.
 */
function buildFinRayTexture(finColor: string, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, finColor);
  grad.addColorStop(0.75, blendHex(finColor, accentColor, 0.25));
  grad.addColorStop(1, "rgba(255,255,255,0.35)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Radiating fin spines / rays
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.42)" : "rgba(20,28,34,0.26)";
    ctx.lineWidth = i % 2 === 0 ? 2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(128, t * 128);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds an ACNH-style Realistic Glass Aquarium Tank Diorama:
 * rectangular beveled glass box, dark matte tank frame, overhead LED light hood,
 * translucent water column, rippled water surface, rising micro-bubbles,
 * sculpted gravel/sand substrate, natural rocks, swaying plants, and species-matched decor!
 */
function buildAcnhAquariumTank(
  species: FishSpeciesDef,
  isTrophy: boolean,
  isWoodTheme: boolean
): THREE.Group {
  const tank = new THREE.Group();
  const isSalt = species.waterType === "saltwater";
  const W = 2.68;
  const H = 1.84;
  const D = 1.56;
  const baseY = -0.96;

  // 1. Matte Cabinet/Frame Bottom & Top Rim
  const frameColor = isTrophy
    ? "#B89342"
    : isWoodTheme
    ? "#59483B"
    : "#1E272E";
  const frameMat = new THREE.MeshStandardMaterial({
    color: frameColor,
    roughness: isTrophy ? 0.28 : 0.45,
    metalness: isTrophy ? 0.82 : 0.32,
  });

  // Bottom solid tank tray
  const bottomTray = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.14, D + 0.1), frameMat);
  bottomTray.position.y = baseY;
  tank.add(bottomTray);

  // Subtle brass museum nameplate on front of bottom tray
  const plaqueMat = new THREE.MeshStandardMaterial({
    color: isTrophy ? "#F4D37C" : "#C9B07A",
    roughness: 0.25,
    metalness: 0.85,
  });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.065, 0.025), plaqueMat);
  plaque.position.set(0, baseY, D / 2 + 0.055);
  tank.add(plaque);

  // Top frame rim (4 bars around top perimeter so tank stays open/clear from top angle)
  const topY = baseY + H;
  const rimThick = 0.065;
  const frontTop = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, rimThick, rimThick), frameMat);
  frontTop.position.set(0, topY, D / 2);
  tank.add(frontTop);
  const backTop = frontTop.clone();
  backTop.position.z = -D / 2;
  tank.add(backTop);
  const leftTop = new THREE.Mesh(new THREE.BoxGeometry(rimThick, rimThick, D + 0.08), frameMat);
  leftTop.position.set(-W / 2, topY, 0);
  tank.add(leftTop);
  const rightTop = leftTop.clone();
  rightTop.position.x = W / 2;
  tank.add(rightTop);

  // 4 thin vertical silicone/metal corner seams
  const pillarGeo = new THREE.BoxGeometry(0.032, H, 0.032);
  const pillarMat = new THREE.MeshStandardMaterial({
    color: isTrophy ? "#E9C46A" : "#394854",
    roughness: 0.35,
    metalness: 0.6,
  });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = new THREE.Mesh(pillarGeo, pillarMat);
      p.position.set(sx * (W / 2), baseY + H / 2, sz * (D / 2));
      tank.add(p);
    }
  }

  // ACNH Overhead Aquarium LED Hood Bar
  const hoodMat = new THREE.MeshStandardMaterial({
    color: "#253038",
    roughness: 0.35,
    metalness: 0.55,
  });
  const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, 0.075, 0.24), hoodMat);
  hood.position.set(0, topY + 0.07, -0.05);
  tank.add(hood);

  const ledStripMat = new THREE.MeshBasicMaterial({
    color: isSalt ? "#B8EEFF" : "#D6FFF5",
  });
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(W * 0.64, 0.02, 0.12), ledStripMat);
  ledStrip.position.set(0, topY + 0.028, -0.05);
  tank.add(ledStrip);

  // 2. Sculpted Substrate Bed inside the Aquarium (River gravel / Coral sand)
  const subColor =
    species.visual.base === "black_reef"
      ? "#3B444B"
      : species.visual.base === "deep_sand" || species.visual.base === "coral_reef"
      ? "#CBB88E"
      : "#8B7D65";
  const subMat = new THREE.MeshStandardMaterial({
    color: subColor,
    roughness: 0.92,
    metalness: 0.02,
  });
  const substrateGeo = new THREE.BoxGeometry(W - 0.08, 0.24, D - 0.08, 12, 1, 8);
  const posAttr = substrateGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    if (posAttr.getY(i) > 0) {
      const px = posAttr.getX(i);
      const pz = posAttr.getZ(i);
      const mound = Math.sin(px * 2.1 + 0.6) * 0.045 + Math.cos(pz * 2.7) * 0.035;
      posAttr.setY(i, posAttr.getY(i) + mound);
    }
  }
  substrateGeo.computeVertexNormals();
  const substrate = new THREE.Mesh(substrateGeo, subMat);
  substrate.position.y = baseY + 0.16;
  tank.add(substrate);

  // 3. Natural Aquarium Hardscape & Flora (rocks, driftwood, plants, coral, lilypad)
  const floorY = baseY + 0.28;
  const habitat = species.visual.base;

  // River pebbles / reef rocks
  const rockColor = isSalt ? "#333D45" : "#6E777A";
  const rockMat = new THREE.MeshStandardMaterial({ color: rockColor, roughness: 0.82 });
  const rockLayout: [number, number, number, number, number, number][] = [
    [-0.92, floorY + 0.08, -0.36, 0.34, 0.22, 0.26],
    [-0.62, floorY + 0.02, -0.44, 0.22, 0.14, 0.18],
    [0.86, floorY + 0.06, 0.32, 0.28, 0.16, 0.22],
    [0.54, floorY + 0.01, -0.38, 0.18, 0.11, 0.16],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of rockLayout) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), rockMat);
    rock.scale.set(sx, sy, sz);
    rock.position.set(rx, ry, rz);
    rock.rotation.set(rx, rz, 0.2);
    tank.add(rock);
  }

  if (habitat === "coral_reef") {
    // Branching sea coral clusters
    const coralColors = ["#E87B6A", "#F0A868", "#D96682"];
    const coralPositions = [
      [-0.86, -0.22],
      [0.82, -0.28],
      [-0.35, -0.46],
    ];
    coralPositions.forEach(([cx, cz], ci) => {
      const cMat = new THREE.MeshStandardMaterial({
        color: coralColors[ci % coralColors.length],
        roughness: 0.62,
      });
      for (let b = 0; b < 4; b++) {
        const hBranch = 0.28 + (b % 3) * 0.14;
        const branch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.055, hBranch, 8),
          cMat
        );
        branch.position.set(cx + (b - 1.5) * 0.08, floorY + hBranch * 0.45, cz + (b % 2) * 0.06);
        branch.rotation.z = (b - 1.5) * 0.24;
        tank.add(branch);
      }
    });
  } else if (habitat === "black_reef") {
    // Tall dark volcanic basalt spires + kelp ribbons
    const kelpMat = new THREE.MeshStandardMaterial({
      color: "#2E6E58",
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    const kelpGroup = new THREE.Group();
    kelpGroup.name = "aquaticPlants";
    for (let k = 0; k < 5; k++) {
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.68 + (k % 3) * 0.18, 1, 5), kelpMat);
      blade.position.set(-0.95 + k * 0.12, floorY + 0.34, -0.44 + (k % 2) * 0.12);
      blade.rotation.y = k * 0.5;
      kelpGroup.add(blade);
    }
    tank.add(kelpGroup);
  } else if (habitat !== "deep_sand") {
    // Lush freshwater Vallisneria / aquatic weeds swaying in background corners
    const weedMat = new THREE.MeshStandardMaterial({
      color: "#389E74",
      roughness: 0.58,
      side: THREE.DoubleSide,
    });
    const plantGroup = new THREE.Group();
    plantGroup.name = "aquaticPlants";
    const clusters = [
      [-1.0, -0.42],
      [-0.78, -0.48],
      [0.92, -0.42],
      [0.72, -0.48],
    ];
    clusters.forEach(([px, pz], ci) => {
      for (let b = 0; b < 4; b++) {
        const bh = 0.56 + ((b + ci) % 3) * 0.24;
        const geo = new THREE.PlaneGeometry(0.075, bh, 1, 4);
        geo.translate(0, bh * 0.5, 0);
        const blade = new THREE.Mesh(geo, weedMat);
        blade.position.set(px + (b - 1.5) * 0.055, floorY, pz + (b % 2) * 0.06);
        blade.rotation.y = b * 0.7 + ci;
        blade.rotation.z = (b - 1.5) * 0.1;
        plantGroup.add(blade);
      }
    });
    tank.add(plantGroup);

    // Floating Lilypad at the water surface for Snakehead
    if (habitat === "lilypad") {
      const padMat = new THREE.MeshStandardMaterial({ color: "#348E62", roughness: 0.55 });
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.024, 24, 1, false, 0, Math.PI * 1.82),
        padMat
      );
      pad.position.set(-0.68, topY - 0.17, 0.24);
      tank.add(pad);
      const blossomMat = new THREE.MeshStandardMaterial({ color: "#F69EB4", roughness: 0.35 });
      const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), blossomMat);
      blossom.position.set(-0.84, topY - 0.1, 0.12);
      tank.add(blossom);
    }
  }

  // 4. Corner Air-Stone + Rising Animated Micro Bubbles (signature ACNH aquarium detail!)
  const airStone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.08, 0.07, 12),
    new THREE.MeshStandardMaterial({ color: "#506470", roughness: 0.8 })
  );
  airStone.position.set(1.02, floorY + 0.02, -0.46);
  tank.add(airStone);

  const bubbleGroup = new THREE.Group();
  bubbleGroup.name = "tankBubbles";
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: "#E8FBFF",
    roughness: 0.06,
    metalness: 0.1,
    transparent: true,
    opacity: 0.65,
  });
  for (let i = 0; i < 10; i++) {
    const r = 0.018 + (i % 3) * 0.011;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 10), bubbleMat);
    b.position.set(
      1.02 + Math.sin(i * 2.1) * 0.08,
      floorY + 0.1 + (i / 10) * (H - 0.46),
      -0.46 + Math.cos(i * 1.7) * 0.08
    );
    b.userData = {
      baseX: b.position.x,
      baseZ: b.position.z,
      speed: 0.38 + (i % 4) * 0.12,
      minY: floorY + 0.08,
      maxY: topY - 0.2,
      phase: i * 1.3,
    };
    bubbleGroup.add(b);
  }
  tank.add(bubbleGroup);

  // 5. Rippled Water Surface Meniscus near Top of Tank
  const waterSurfGeo = new THREE.PlaneGeometry(W - 0.06, D - 0.06, 16, 10);
  waterSurfGeo.rotateX(-Math.PI / 2);
  const waterSurfMat = new THREE.MeshPhysicalMaterial({
    color: isSalt ? "#45A3C9" : "#44BFB0",
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const waterSurface = new THREE.Mesh(waterSurfGeo, waterSurfMat);
  waterSurface.position.y = topY - 0.16;
  waterSurface.name = "waterSurface";
  tank.add(waterSurface);

  // 6. Subtle Tinted Water Volume Back-glow & Glass Walls
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isSalt ? "#9ED8F0" : "#A7EBE2",
    roughness: 0.06,
    metalness: 0.05,
    transmission: 0.18,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(W - 0.01, H - 0.04, D - 0.01), glassMat);
  glassBox.position.y = baseY + H / 2;
  tank.add(glassBox);

  // Crisp subtle glass highlight wireframe edges
  const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H - 0.02, D));
  const edgeLines = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({
      color: isTrophy ? "#F4D582" : "#D6F3FA",
      transparent: true,
      opacity: isTrophy ? 0.55 : 0.24,
    })
  );
  edgeLines.position.y = baseY + H / 2;
  tank.add(edgeLines);

  // 7. Trophy Golden Sparkles inside the Tank
  if (isTrophy) {
    const sparkMat = new THREE.MeshStandardMaterial({
      color: "#FFF0B3",
      emissive: "#E9C46A",
      emissiveIntensity: 0.85,
      roughness: 0.18,
    });
    const sparkGroup = new THREE.Group();
    sparkGroup.name = "trophySparks";
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), sparkMat);
      orb.position.set(Math.cos(angle) * 1.1, -0.05 + (i % 3) * 0.26, Math.sin(angle) * 0.58);
      sparkGroup.add(orb);
    }
    tank.add(sparkGroup);
  }

  return tank;
}

/**
 * Builds an ACNH-style Realistic 3D Aquarium + Anatomically Sculpted Fish Diorama.
 */
export function buildFishDioramaGroup(
  species: FishSpeciesDef,
  unlocked: boolean,
  isTrophy: boolean,
  isWoodTheme: boolean
): THREE.Group {
  const root = new THREE.Group();
  root.add(buildAcnhAquariumTank(species, unlocked && isTrophy, isWoodTheme));

  const v = species.visual;
  const fishGroup = new THREE.Group();
  fishGroup.name = "heroModel";

  const skinTex = unlocked ? buildRealisticFishSkinTexture(species) : null;
  const finTex = unlocked ? buildFinRayTexture(v.finColor, v.accentColor) : null;

  const bodyMat = unlocked
    ? new THREE.MeshStandardMaterial({
        map: skinTex,
        roughness: Math.max(0.14, 0.48 - v.metallic * 0.34),
        metalness: 0.14 + v.metallic * 0.45,
      })
    : new THREE.MeshStandardMaterial({
        color: "#4B5D69",
        roughness: 0.72,
        metalness: 0.08,
        transparent: true,
        opacity: 0.52,
      });

  const finMat = unlocked
    ? new THREE.MeshStandardMaterial({
        map: finTex,
        color: "#FFFFFF",
        roughness: 0.32,
        metalness: 0.12,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshStandardMaterial({
        color: "#384752",
        roughness: 0.75,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });

  if (v.shape === "ribbon") {
    // Realistic undulating silver Hairtail (Ribbonfish) swimming upright-diagonal in the tank
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 0.36, 0.06),
      new THREE.Vector3(-0.36, 0.42, -0.14),
      new THREE.Vector3(0.24, 0.14, 0.18),
      new THREE.Vector3(0.66, -0.16, -0.12),
      new THREE.Vector3(1.08, -0.28, 0.06),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.15, 16, false);
    const p = tubeGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      // Flatten laterally into a gleaming knife-blade ribbon, tapering to filament tail
      const vx = p.getX(i);
      const t = Math.max(0, Math.min(1, (vx + 0.92) / 2.0));
      const taper = 1 - t * 0.82;
      p.setZ(i, p.getZ(i) * 0.36 * taper);
    }
    tubeGeo.computeVertexNormals();
    const ribbon = new THREE.Mesh(tubeGeo, bodyMat);
    fishGroup.add(ribbon);

    // Translucent flowing dorsal fin crest along ribbon back
    const crestGeo = new THREE.TubeGeometry(curve, 52, 0.08, 6, false);
    crestGeo.translate(0, 0.11, 0);
    crestGeo.scale(1, 1, 0.15);
    const crest = new THREE.Mesh(crestGeo, finMat);
    fishGroup.add(crest);

    if (unlocked) {
      addRealisticEyes(fishGroup, -0.78, 0.39, 0.065, 0.055);
    }
    fishGroup.position.y = -0.02;
  } else if (v.shape === "flat") {
    // Realistic Asymmetric Flounder resting gracefully over tank seabed
    const flounderShape = new THREE.Shape();
    flounderShape.moveTo(-1.02, 0);
    flounderShape.bezierCurveTo(-0.62, 0.64, 0.32, 0.68, 0.84, 0.1);
    flounderShape.lineTo(1.16, 0.24);
    flounderShape.lineTo(1.06, 0);
    flounderShape.lineTo(1.16, -0.24);
    flounderShape.lineTo(0.84, -0.1);
    flounderShape.bezierCurveTo(0.32, -0.68, -0.62, -0.64, -1.02, 0);

    const flatGeo = new THREE.ExtrudeGeometry(flounderShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    flatGeo.rotateX(Math.PI / 2);
    // Normalize UVs onto [0,1] for sand-speckle texture
    const uvAttr = flatGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, (uvAttr.getX(i) + 1.1) / 2.3, (uvAttr.getY(i) + 0.7) / 1.4);
    }
    const flatMesh = new THREE.Mesh(flatGeo, bodyMat);
    flatMesh.position.y = -0.42;
    flatMesh.rotation.z = 0.08;
    fishGroup.add(flatMesh);

    if (unlocked) {
      const eyeMat = new THREE.MeshStandardMaterial({ color: "#12161A", roughness: 0.05 });
      const irisMat = new THREE.MeshStandardMaterial({ color: "#D9C398", roughness: 0.2 });
      for (const [ex, ez] of [
        [-0.58, -0.12],
        [-0.48, 0.1],
      ]) {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), irisMat);
        dome.position.set(ex, -0.34, ez);
        fishGroup.add(dome);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), eyeMat);
        pupil.position.set(ex - 0.01, -0.31, ez);
        fishGroup.add(pupil);
      }
    }
  } else {
    // Anatomically Lofted Fish Body
    const profile = getAnatomyProfile(v.shape);
    const bodyGeo = buildLoftedFishBodyGeometry(profile);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    fishGroup.add(bodyMesh);

    const xAt = (u: number) => (u - 0.48) * profile.length;

    // 1. Sculpted Dorsal Fin (supports split spiny+soft dorsal or continuous crest)
    const dorsalShape = new THREE.Shape();
    const dStart = xAt(profile.dorsalStartU);
    const dEnd = xAt(profile.dorsalEndU);
    const dMid = (dStart + dEnd) * 0.52;
    const dBaseStartY = profile.dorsalCurve(profile.dorsalStartU) - 0.04;
    const dBaseEndY = profile.dorsalCurve(profile.dorsalEndU) - 0.04;

    dorsalShape.moveTo(dStart, dBaseStartY);
    if (profile.splitDorsal || v.spikyDorsal) {
      // Spiny anterior dorsal + soft rounded posterior dorsal
      const spikes = 5;
      for (let s = 0; s < spikes; s++) {
        const t = (s + 0.5) / spikes;
        const sx = dStart + (dMid - dStart) * t;
        const arch = Math.sin(t * Math.PI);
        dorsalShape.lineTo(sx - 0.03, dBaseStartY + profile.dorsalHeight * (0.52 + arch * 0.48));
        dorsalShape.lineTo(sx + 0.04, dBaseStartY + profile.dorsalHeight * (0.3 + arch * 0.38));
      }
      dorsalShape.quadraticCurveTo(
        (dMid + dEnd) * 0.5,
        Math.max(dBaseStartY, dBaseEndY) + profile.dorsalHeight * 1.12,
        dEnd + 0.08,
        dBaseEndY + 0.06
      );
    } else {
      dorsalShape.bezierCurveTo(
        dStart + 0.1,
        dBaseStartY + profile.dorsalHeight * 1.15,
        dMid,
        dBaseStartY + profile.dorsalHeight * 0.95,
        dEnd + 0.06,
        dBaseEndY + 0.06
      );
    }
    dorsalShape.lineTo(dEnd, dBaseEndY);
    dorsalShape.closePath();

    const dorsalGeo = new THREE.ShapeGeometry(dorsalShape, 12);
    normalizeShapeUVs(dorsalGeo);
    const dorsalMesh = new THREE.Mesh(dorsalGeo, finMat);
    fishGroup.add(dorsalMesh);

    // 2. Sculpted Caudal (Tail) Fin (attached to pivot so it smoothly swims!)
    const tailPivot = new THREE.Group();
    tailPivot.name = "tailFin";
    tailPivot.position.set(xAt(0.96), 0, 0);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0.07);
    tailShape.quadraticCurveTo(
      profile.tailLength * 0.48,
      profile.tailHeight * 0.65,
      profile.tailLength,
      profile.tailHeight
    );
    tailShape.quadraticCurveTo(
      profile.tailLength * (1 - profile.tailFork * 0.85),
      0,
      profile.tailLength,
      -profile.tailHeight
    );
    tailShape.quadraticCurveTo(
      profile.tailLength * 0.48,
      -profile.tailHeight * 0.65,
      0,
      -0.07
    );
    tailShape.closePath();

    const tailGeo = new THREE.ShapeGeometry(tailShape, 14);
    normalizeShapeUVs(tailGeo);
    const tailMesh = new THREE.Mesh(tailGeo, finMat);
    tailPivot.add(tailMesh);
    fishGroup.add(tailPivot);

    // 3. Ventral / Pelvic & Anal Fins (highlight bright canary yellow for Yellowfin Porgy!)
    const lowerFinMat =
      v.yellowPelvicFin && unlocked
        ? new THREE.MeshStandardMaterial({
            map: buildFinRayTexture("#F7D147", "#E6A81E"),
            roughness: 0.3,
            transparent: true,
            opacity: 0.92,
            side: THREE.DoubleSide,
          })
        : finMat;

    const analShape = new THREE.Shape();
    const aStart = xAt(profile.analStartU);
    const aEnd = xAt(profile.analEndU);
    const aYStart = profile.ventralCurve(profile.analStartU) + 0.03;
    const aYEnd = profile.ventralCurve(profile.analEndU) + 0.03;
    analShape.moveTo(aStart, aYStart);
    analShape.quadraticCurveTo(
      (aStart + aEnd) * 0.55,
      aYStart - profile.analDepth * 1.2,
      aEnd + 0.06,
      aYEnd - 0.05
    );
    analShape.lineTo(aEnd, aYEnd);
    analShape.closePath();
    const analGeo = new THREE.ShapeGeometry(analShape, 10);
    normalizeShapeUVs(analGeo);
    fishGroup.add(new THREE.Mesh(analGeo, lowerFinMat));

    // Paired Pelvic Fins
    for (const side of [-1, 1]) {
      const pelShape = new THREE.Shape();
      pelShape.moveTo(0, 0);
      pelShape.quadraticCurveTo(0.14, -0.2, 0.3, -0.22);
      pelShape.quadraticCurveTo(0.24, -0.06, 0.14, 0.02);
      pelShape.closePath();
      const pelGeo = new THREE.ShapeGeometry(pelShape, 8);
      normalizeShapeUVs(pelGeo);
      const pel = new THREE.Mesh(pelGeo, lowerFinMat);
      pel.position.set(xAt(0.36), profile.ventralCurve(0.36) + 0.04, side * 0.05);
      pel.rotation.x = side * 0.38;
      fishGroup.add(pel);
    }

    // 4. Paired Translucent Pectoral Fins (animated gentle paddling)
    for (const side of [-1, 1]) {
      const pecShape = new THREE.Shape();
      pecShape.moveTo(0, 0);
      pecShape.quadraticCurveTo(0.16, 0.12, 0.38, -0.02);
      pecShape.quadraticCurveTo(0.24, -0.18, 0.04, -0.1);
      pecShape.closePath();
      const pecGeo = new THREE.ShapeGeometry(pecShape, 10);
      normalizeShapeUVs(pecGeo);
      const pec = new THREE.Mesh(pecGeo, finMat);
      const pu = 0.25;
      pec.position.set(
        xAt(pu),
        (profile.dorsalCurve(pu) + profile.ventralCurve(pu)) * 0.5 +
          (profile.dorsalCurve(pu) - profile.ventralCurve(pu)) * profile.pectoralYRatio * 0.5,
        side * (profile.widthCurve(pu) * profile.maxHalfWidth * 0.92)
      );
      pec.rotation.y = side * -0.52;
      pec.rotation.z = -0.18;
      pec.name = side === 1 ? "pectoralRight" : "pectoralLeft";
      fishGroup.add(pec);
    }

    // 5. Realistic Curved Barbels / Whiskers (Carp & Yellow Catfish)
    if (v.hasWhiskers && unlocked) {
      const whiskerMat = new THREE.MeshStandardMaterial({
        color: species.id === "pelteobagrus" ? "#5A4420" : v.finColor,
        roughness: 0.45,
      });
      const pairs = species.id === "pelteobagrus" ? 2 : 1;
      for (let p = 0; p < pairs; p++) {
        for (const side of [-1, 1]) {
          const wCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(xAt(0.05 + p * 0.03), -0.04 - p * 0.04, side * 0.07),
            new THREE.Vector3(xAt(0.01) - 0.12, -0.14 - p * 0.06, side * (0.18 + p * 0.08)),
            new THREE.Vector3(xAt(0.06) - 0.22, -0.26 - p * 0.08, side * (0.28 + p * 0.1)),
          ]);
          const wMesh = new THREE.Mesh(
            new THREE.TubeGeometry(wCurve, 12, 0.011, 6, false),
            whiskerMat
          );
          fishGroup.add(wMesh);
        }
      }
    }

    // 6. Realistic Multi-Layer Glassy Eyes
    if (unlocked) {
      const ex = xAt(profile.eyeU);
      const eyTop = profile.dorsalCurve(profile.eyeU);
      const eyBot = profile.ventralCurve(profile.eyeU);
      const ey = (eyTop + eyBot) * 0.5 + (eyTop - eyBot) * 0.5 * profile.eyeYRatio;
      const ez = profile.widthCurve(profile.eyeU) * profile.maxHalfWidth * 0.86;
      addRealisticEyes(fishGroup, ex, ey, ez, 0.072);
    }

    fishGroup.position.set(-0.08, 0.04, 0);
  }

  // Keep the entire fish comfortably swimming inside the glass tank walls (ACNH proportions)
  fishGroup.scale.setScalar(v.shape === "ribbon" ? 0.78 : 0.74);
  root.add(fishGroup);
  return root;
}

function addRealisticEyes(
  parent: THREE.Group,
  x: number,
  y: number,
  zAbs: number,
  radius: number
) {
  const scleraMat = new THREE.MeshStandardMaterial({
    color: "#E8D9A8",
    roughness: 0.2,
    metalness: 0.4,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: "#0D1216",
    roughness: 0.04,
    metalness: 0.1,
  });
  const glintMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });

  for (const side of [-1, 1]) {
    const iris = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 14), scleraMat);
    iris.scale.set(1, 1, 0.55);
    iris.position.set(x, y, side * zAbs);
    parent.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.64, 12, 12), pupilMat);
    pupil.scale.set(1, 1, 0.6);
    pupil.position.set(x - radius * 0.08, y, side * (zAbs + radius * 0.34));
    parent.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.22, 8, 8), glintMat);
    glint.position.set(x - radius * 0.24, y + radius * 0.22, side * (zAbs + radius * 0.58));
    parent.add(glint);
  }
}

function normalizeShapeUVs(geo: THREE.ShapeGeometry) {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return;
  const dx = Math.max(0.001, box.max.x - box.min.x);
  const dy = Math.max(0.001, box.max.y - box.min.y);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) - box.min.x) / dx, (uv.getY(i) - box.min.y) / dy);
  }
}

function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

function blendHex(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.replace("#", ""), 16);
  const b = parseInt(hexB.replace("#", ""), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
  const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
  const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
  return `rgb(${r},${g},${bl})`;
}
