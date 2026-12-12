import { SPECIES_CATALOG } from "../data/speciesCatalog";
import type { CatchRecord, FishSpeciesDef, SpeciesProgress } from "../types/angler";

/** Check if a single catch record meets the species' trophy threshold */
export function isRecordTrophy(
  species: FishSpeciesDef,
  record: CatchRecord
): boolean {
  const { metric, threshold } = species.trophy;
  if (metric === "weightJin") return record.weightJin >= threshold;
  if (metric === "lengthCm") return (record.lengthCm ?? 0) >= threshold;
  if (metric === "fingerWidth") {
    if (record.fingerWidth && record.fingerWidth >= threshold) return true;
    return record.weightJin >= 1.8;
  }
  return false;
}

/** Score a catch record for PB comparison (primary metric aligned with species trophy rule) */
export function getPbScore(species: FishSpeciesDef, record: CatchRecord): number {
  const { metric } = species.trophy;
  if (metric === "lengthCm") {
    return (record.lengthCm ?? 0) * 100 + record.weightJin;
  }
  if (metric === "fingerWidth") {
    return (record.fingerWidth ?? 0) * 100 + record.weightJin;
  }
  return record.weightJin * 100 + (record.lengthCm ?? 0) * 0.1;
}

export function formatPbLabel(
  species: FishSpeciesDef,
  progress: SpeciesProgress
): string {
  if (!progress.unlocked) return "未解锁";
  const { metric } = species.trophy;
  if (metric === "lengthCm" && progress.maxLengthCm > 0) {
    return `PB ${trimZero(progress.maxLengthCm)}cm`;
  }
  if (metric === "fingerWidth" && progress.maxFingerWidth > 0) {
    return `PB ${trimZero(progress.maxFingerWidth)}指`;
  }
  if (progress.maxWeightJin > 0) {
    return `PB ${trimZero(progress.maxWeightJin)}斤`;
  }
  if (progress.maxLengthCm > 0) {
    return `PB ${trimZero(progress.maxLengthCm)}cm`;
  }
  return "已点亮";
}

export function trimZero(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, "");
}

export function computeSpeciesProgressMap(
  catches: CatchRecord[]
): Record<string, SpeciesProgress> {
  const grouped = new Map<string, CatchRecord[]>();
  for (const c of catches) {
    const arr = grouped.get(c.speciesId) ?? [];
    arr.push(c);
    grouped.set(c.speciesId, arr);
  }

  const out: Record<string, SpeciesProgress> = {};
  for (const species of SPECIES_CATALOG) {
    const list = (grouped.get(species.id) ?? []).sort((a, b) =>
      (b.date + b.createdAt).localeCompare(a.date + a.createdAt)
    );
    let maxWeightJin = 0;
    let maxLengthCm = 0;
    let maxFingerWidth = 0;
    let isTrophy = false;
    let bestRecord: CatchRecord | null = null;
    let bestScore = -1;
    let firstUnlockedDate: string | null = null;
    const heroGearSet = new Set<string>();

    for (const r of list) {
      if (r.weightJin > maxWeightJin) maxWeightJin = r.weightJin;
      if ((r.lengthCm ?? 0) > maxLengthCm) maxLengthCm = r.lengthCm ?? 0;
      if ((r.fingerWidth ?? 0) > maxFingerWidth) maxFingerWidth = r.fingerWidth ?? 0;
      if (isRecordTrophy(species, r)) isTrophy = true;
      if (!firstUnlockedDate || r.date < firstUnlockedDate) {
        firstUnlockedDate = r.date;
      }
      for (const gid of r.gearIds) {
        heroGearSet.add(gid);
      }
      const score = getPbScore(species, r);
      if (score > bestScore) {
        bestScore = score;
        bestRecord = r;
      }
    }

    out[species.id] = {
      species,
      unlocked: list.length > 0,
      count: list.length,
      maxWeightJin,
      maxLengthCm,
      maxFingerWidth,
      isTrophy,
      firstUnlockedDate,
      heroGearIds: Array.from(heroGearSet),
      bestRecord,
      records: list,
    };
  }
  return out;
}

export function computeAnglerRank(unlockedCount: number, trophyCount: number): {
  title: string;
  tierColor: string;
} {
  if (unlockedCount >= 22 || trophyCount >= 8) {
    return { title: "百鱼宗师", tierColor: "#E9C46A" };
  }
  if (unlockedCount >= 14 || trophyCount >= 4) {
    return { title: "巨物猎手", tierColor: "#E76F51" };
  }
  if (unlockedCount >= 7 || trophyCount >= 2) {
    return { title: "江海老炮", tierColor: "#2A9D8F" };
  }
  if (unlockedCount >= 2) {
    return { title: "入坑钓友", tierColor: "#58B5CC" };
  }
  return { title: "初探野钓", tierColor: "#9FB0BC" };
}
