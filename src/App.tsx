import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CatchLogModal } from "./components/CatchLogModal";
import { CelebrationModal } from "./components/CelebrationModal";
import { CloudSyncModal } from "./components/CloudSyncModal";
import { ComboEditorModal } from "./components/ComboEditorModal";
import { FishDexView } from "./components/FishDexView";
import { GearEditorModal } from "./components/GearEditorModal";
import { GearGalleryView } from "./components/GearGalleryView";
import { SpeciesDetailModal } from "./components/SpeciesDetailModal";
import { TopHud } from "./components/TopHud";
import { SPECIES_BY_ID, SPECIES_CATALOG } from "./data/speciesCatalog";
import {
  createCloudSpace,
  joinCloudSpace,
  loadCloudAccount,
  pullCloudSnapshot,
  pushCloudSnapshot,
  rotateCloudCode,
  saveCloudAccount,
  type CloudAccountInfo,
  type CloudSyncStatus,
} from "./lib/cloud-sync";
import {
  loadAppState,
  mergeCatchesById,
  mergeCombosById,
  mergeGearsById,
  saveAppState,
} from "./lib/storage";
import {
  computeAnglerRank,
  computeSpeciesProgressMap,
  getPbScore,
  isRecordTrophy,
} from "./lib/trophy";
import type {
  AnglerAppState,
  AnglerCloudSnapshot,
  CatchRecord,
  CelebrationEvent,
  ComboSetup,
  GearItem,
  PhysicalGearCategory,
} from "./types/angler";

export default function App() {
  const [appState, setAppState] = useState<AnglerAppState>(() => loadAppState());

  // Gear & Combo Editor Modals
  const [gearEditorOpen, setGearEditorOpen] = useState(false);
  const [editingGear, setEditingGear] = useState<GearItem | null>(null);
  const [editorDefaultCategory, setEditorDefaultCategory] =
    useState<PhysicalGearCategory>("reel");

  const [comboEditorOpen, setComboEditorOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<ComboSetup | null>(null);

  // Catch Log & Primer Unlock Celebration
  const [catchLogOpen, setCatchLogOpen] = useState(false);
  const [catchPreselectSpeciesId, setCatchPreselectSpeciesId] = useState<
    string | undefined
  >(undefined);
  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const [justUnlockedSpeciesId, setJustUnlockedSpeciesId] = useState<string | null>(
    null
  );

  // Cloud Sync (8-Digit Family Code, namespace = "angler")
  const [cloudAccount, setCloudAccount] = useState<CloudAccountInfo | null>(() =>
    loadCloudAccount()
  );
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>(() =>
    loadCloudAccount() ? "synced" : "disconnected"
  );
  const [cloudError, setCloudError] = useState<string | null>(null);
  const cloudAccountRef = useRef(cloudAccount);
  cloudAccountRef.current = cloudAccount;
  const lastSyncedFpRef = useRef<string>("");
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Local persistence + theme-color meta sync (#1B2228 per PRD V2 §1.1)
  useEffect(() => {
    saveAppState(appState);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        "content",
        appState.theme === "wood" ? "#F4EFE6" : "#1B2228"
      );
    }
  }, [appState]);

  const computeSnapshotFp = useCallback(
    (snap: Omit<AnglerCloudSnapshot, "clientUpdatedAtMs">) =>
      JSON.stringify({
        theme: snap.theme,
        anglerName: snap.anglerName,
        gears: snap.gears,
        combos: snap.combos,
        catches: snap.catches,
      }),
    []
  );

  if (!lastSyncedFpRef.current) {
    lastSyncedFpRef.current = computeSnapshotFp({
      theme: appState.theme,
      anglerName: appState.anglerName,
      gears: appState.gears,
      combos: appState.combos,
      catches: appState.catches,
    });
  }

  const buildCurrentSnapshot = useCallback(
    (): AnglerCloudSnapshot => ({
      theme: appState.theme,
      anglerName: appState.anglerName,
      gears: appState.gears,
      combos: appState.combos,
      catches: appState.catches,
      clientUpdatedAtMs: Date.now(),
    }),
    [
      appState.theme,
      appState.anglerName,
      appState.gears,
      appState.combos,
      appState.catches,
    ]
  );

  const applyRemoteSnapshot = useCallback(
    (remote: Partial<AnglerCloudSnapshot>, mergeWithLocal = false) => {
      setAppState((prev) => {
        const remoteGears = Array.isArray(remote.gears) ? remote.gears : [];
        const remoteCombos = Array.isArray(remote.combos) ? remote.combos : [];
        const remoteCatches = Array.isArray(remote.catches) ? remote.catches : [];

        const remoteHasData =
          remoteGears.length > 0 ||
          remoteCombos.length > 0 ||
          remoteCatches.length > 0;
        const localGearsClean =
          mergeWithLocal && remoteHasData
            ? prev.gears.filter((g) => !g.id.startsWith("demo-gear-"))
            : prev.gears;
        const localCombosClean =
          mergeWithLocal && remoteHasData
            ? prev.combos.filter((c) => !c.id.startsWith("demo-combo-"))
            : prev.combos;
        const localCatchesClean =
          mergeWithLocal && remoteHasData
            ? prev.catches.filter((c) => !c.id.startsWith("demo-catch-"))
            : prev.catches;

        const nextGears = mergeWithLocal
          ? mergeGearsById(localGearsClean, remoteGears)
          : remoteGears.length > 0 || Array.isArray(remote.gears)
          ? mergeGearsById([], remoteGears)
          : prev.gears;

        const nextCombos = mergeWithLocal
          ? mergeCombosById(localCombosClean, remoteCombos)
          : remoteCombos.length > 0 || Array.isArray(remote.combos)
          ? mergeCombosById([], remoteCombos)
          : prev.combos;

        const nextCatches = mergeWithLocal
          ? mergeCatchesById(localCatchesClean, remoteCatches)
          : remoteCatches.length > 0 || Array.isArray(remote.catches)
          ? mergeCatchesById([], remoteCatches)
          : prev.catches;

        const nextTheme =
          remote.theme === "wood" || remote.theme === "museum"
            ? remote.theme
            : prev.theme;
        const nextAnglerName =
          typeof remote.anglerName === "string" && remote.anglerName.trim()
            ? remote.anglerName.trim().slice(0, 12)
            : prev.anglerName;

        const nextSelectedGear =
          prev.selectedGearId && nextGears.some((g) => g.id === prev.selectedGearId)
            ? prev.selectedGearId
            : prev.activeGearCategory !== "combo"
            ? nextGears.find((g) => g.category === prev.activeGearCategory)?.id ??
              nextGears[0]?.id ??
              null
            : nextGears[0]?.id ?? null;

        const nextState: AnglerAppState = {
          ...prev,
          theme: nextTheme,
          anglerName: nextAnglerName,
          gears: nextGears,
          combos: nextCombos,
          catches: nextCatches,
          selectedGearId: nextSelectedGear,
        };

        lastSyncedFpRef.current = computeSnapshotFp({
          theme: nextState.theme,
          anglerName: nextState.anglerName,
          gears: nextState.gears,
          combos: nextState.combos,
          catches: nextState.catches,
        });
        return nextState;
      });
    },
    [computeSnapshotFp]
  );

  const pullLatestFromCloud = useCallback(
    async (forceFull = false) => {
      const acct = cloudAccountRef.current;
      if (!acct) return;
      setCloudStatus("syncing");
      try {
        const res = await pullCloudSnapshot(acct, forceFull ? undefined : acct.revision);
        if (!res.unchanged && res.state && Object.keys(res.state).length > 0) {
          applyRemoteSnapshot(res.state, false);
        }
        const nextAcct: CloudAccountInfo = {
          ...acct,
          syncCode: res.syncCode || acct.syncCode,
          displayCode: res.displayCode || acct.displayCode,
          revision: res.revision,
          lastSyncedAtMs: Date.now(),
        };
        cloudAccountRef.current = nextAcct;
        saveCloudAccount(nextAcct);
        setCloudAccount(nextAcct);
        setCloudStatus("synced");
        setCloudError(null);
      } catch (err) {
        setCloudStatus("error");
        setCloudError(err instanceof Error ? err.message : "同步拉取失败");
      }
    },
    [applyRemoteSnapshot]
  );

  // Pull on launch & returning to foreground
  useEffect(() => {
    if (!cloudAccount) return;
    void pullLatestFromCloud(false);

    const onReturn = () => {
      if (document.visibilityState === "visible" && !pushTimerRef.current) {
        void pullLatestFromCloud(false);
      }
    };
    const onFocus = () => {
      if (!pushTimerRef.current) {
        void pullLatestFromCloud(false);
      }
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("pageshow", onFocus);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("pageshow", onFocus);
      window.removeEventListener("focus", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloudAccount?.token]);

  // Debounced auto-push on local state changes
  useEffect(() => {
    const acct = cloudAccountRef.current;
    if (!acct) return;

    const snap = buildCurrentSnapshot();
    const fp = computeSnapshotFp(snap);
    if (fp === lastSyncedFpRef.current) return;

    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    setCloudStatus("syncing");
    pushTimerRef.current = setTimeout(async () => {
      pushTimerRef.current = null;
      const curAcct = cloudAccountRef.current;
      if (!curAcct) return;
      try {
        const res = await pushCloudSnapshot(curAcct, snap);
        lastSyncedFpRef.current = fp;
        const updatedAcct: CloudAccountInfo = {
          ...curAcct,
          revision: res.revision,
          lastSyncedAtMs: Date.now(),
        };
        cloudAccountRef.current = updatedAcct;
        saveCloudAccount(updatedAcct);
        setCloudAccount(updatedAcct);
        setCloudStatus("synced");
        setCloudError(null);
      } catch (err) {
        setCloudStatus("error");
        setCloudError(err instanceof Error ? err.message : "云端保存失败，将自动重试");
      }
    }, 650);

    return () => {
      if (pushTimerRef.current) {
        clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
    };
  }, [
    appState.theme,
    appState.anglerName,
    appState.gears,
    appState.combos,
    appState.catches,
    buildCurrentSnapshot,
    computeSnapshotFp,
  ]);

  // Derived stats
  const progressMap = useMemo(
    () => computeSpeciesProgressMap(appState.catches),
    [appState.catches]
  );

  const unlockedSpeciesCount = useMemo(
    () => SPECIES_CATALOG.filter((s) => progressMap[s.id]?.unlocked).length,
    [progressMap]
  );

  const trophyCount = useMemo(
    () => SPECIES_CATALOG.filter((s) => progressMap[s.id]?.isTrophy).length,
    [progressMap]
  );

  const rank = useMemo(
    () => computeAnglerRank(unlockedSpeciesCount, trophyCount),
    [unlockedSpeciesCount, trophyCount]
  );

  const gearsById = useMemo(
    () => Object.fromEntries(appState.gears.map((g) => [g.id, g])),
    [appState.gears]
  );

  const hasDemoData = useMemo(
    () =>
      appState.gears.some((g) => g.id.startsWith("demo-gear-")) ||
      appState.combos.some((c) => c.id.startsWith("demo-combo-")) ||
      appState.catches.some((c) => c.id.startsWith("demo-catch-")),
    [appState.gears, appState.combos, appState.catches]
  );

  // Gear CRUD
  const handleSaveGear = (item: GearItem) => {
    setAppState((prev) => {
      const exists = prev.gears.some((g) => g.id === item.id);
      const nextGears = exists
        ? prev.gears.map((g) => (g.id === item.id ? item : g))
        : [item, ...prev.gears];
      return {
        ...prev,
        activeGearCategory: item.category,
        selectedGearId: item.id,
        gears: nextGears,
      };
    });
  };

  const handleToggleFavorite = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      gears: prev.gears.map((g) =>
        g.id === id ? { ...g, isFavorite: !g.isFavorite } : g
      ),
    }));
  };

  const handleDeleteGear = (id: string) => {
    setAppState((prev) => {
      const nextGears = prev.gears.filter((g) => g.id !== id);
      const fallback =
        prev.activeGearCategory !== "combo"
          ? nextGears.find((g) => g.category === prev.activeGearCategory)?.id ?? null
          : null;
      return {
        ...prev,
        gears: nextGears,
        selectedGearId: prev.selectedGearId === id ? fallback : prev.selectedGearId,
      };
    });
  };

  // Combo CRUD
  const handleSaveCombo = (combo: ComboSetup) => {
    setAppState((prev) => {
      const exists = prev.combos.some((c) => c.id === combo.id);
      const nextCombos = exists
        ? prev.combos.map((c) => (c.id === combo.id ? combo : c))
        : [combo, ...prev.combos];
      return {
        ...prev,
        activeGearCategory: "combo",
        combos: nextCombos,
      };
    });
  };

  const handleDeleteCombo = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      combos: prev.combos.filter((c) => c.id !== id),
    }));
  };

  const handleClearDemoData = () => {
    setAppState((prev) => {
      const nextGears = prev.gears.filter((g) => !g.id.startsWith("demo-gear-"));
      const nextCombos = prev.combos.filter((c) => !c.id.startsWith("demo-combo-"));
      const nextCatches = prev.catches.filter((c) => !c.id.startsWith("demo-catch-"));
      return {
        ...prev,
        gears: nextGears,
        combos: nextCombos,
        catches: nextCatches,
        selectedGearId:
          prev.activeGearCategory !== "combo"
            ? nextGears.find((g) => g.category === prev.activeGearCategory)?.id ?? null
            : null,
      };
    });
  };

  // Catch CRUD
  const handleSaveCatch = (record: CatchRecord) => {
    const species = SPECIES_BY_ID[record.speciesId];
    const prevProg = progressMap[record.speciesId];

    setAppState((prev) => ({
      ...prev,
      activeWaterType: record.waterType,
      catches: [record, ...prev.catches],
    }));

    if (species) {
      const isNewUnlock = !prevProg?.unlocked;
      const isNewPb =
        isNewUnlock ||
        !prevProg?.bestRecord ||
        getPbScore(species, record) > getPbScore(species, prevProg.bestRecord);
      const isTrophyNow = isRecordTrophy(species, record);

      if (isNewUnlock) {
        setJustUnlockedSpeciesId(species.id);
        setTimeout(() => setJustUnlockedSpeciesId(null), 1600);
      }

      if (isNewUnlock || isNewPb || isTrophyNow) {
        setCelebration({
          species,
          record,
          isNewUnlock,
          isNewPb,
          isTrophyNow,
        });
      }
    }
  };

  const handleDeleteCatch = (catchId: string) => {
    setAppState((prev) => ({
      ...prev,
      catches: prev.catches.filter((c) => c.id !== catchId),
    }));
  };

  const handleJumpToGear = (gear: GearItem) => {
    setAppState((prev) => ({
      ...prev,
      selectedSpeciesId: null,
      activeTab: "gallery",
      activeGearCategory: gear.category,
      selectedGearId: gear.id,
    }));
  };

  // Cloud Sync Action Handlers
  const handleCreateCloudSpace = async () => {
    const snap = buildCurrentSnapshot();
    const acct = await createCloudSpace(snap);
    lastSyncedFpRef.current = computeSnapshotFp(snap);
    cloudAccountRef.current = acct;
    saveCloudAccount(acct);
    setCloudAccount(acct);
    setCloudStatus("synced");
    setCloudError(null);
  };

  const handleJoinCloudSpace = async (code: string) => {
    const { account, state } = await joinCloudSpace(code);
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }

    const remoteHasData =
      (Array.isArray(state.gears) && state.gears.length > 0) ||
      (Array.isArray(state.combos) && state.combos.length > 0) ||
      (Array.isArray(state.catches) && state.catches.length > 0);
    const localHasData =
      appState.gears.length > 0 ||
      appState.combos.length > 0 ||
      appState.catches.length > 0;

    let finalAccount = account;

    if (!remoteHasData && localHasData) {
      const snap = buildCurrentSnapshot();
      const pushed = await pushCloudSnapshot(account, snap);
      lastSyncedFpRef.current = computeSnapshotFp(snap);
      finalAccount = {
        ...account,
        revision: pushed.revision,
        lastSyncedAtMs: Date.now(),
      };
    } else {
      applyRemoteSnapshot(state, true);
      if (localHasData) {
        lastSyncedFpRef.current = "";
      }
    }

    cloudAccountRef.current = finalAccount;
    saveCloudAccount(finalAccount);
    setCloudAccount(finalAccount);
    setCloudStatus("synced");
    setCloudError(null);
  };

  const handleManualCloudSync = async () => {
    const acct = cloudAccountRef.current;
    if (!acct) return;
    setCloudStatus("syncing");
    const snap = buildCurrentSnapshot();
    const res = await pushCloudSnapshot(acct, snap);
    lastSyncedFpRef.current = computeSnapshotFp(snap);
    const nextAcct: CloudAccountInfo = {
      ...acct,
      revision: res.revision,
      lastSyncedAtMs: Date.now(),
    };
    cloudAccountRef.current = nextAcct;
    saveCloudAccount(nextAcct);
    setCloudAccount(nextAcct);
    setCloudStatus("synced");
    setCloudError(null);
  };

  const handleRotateCloudCode = async () => {
    const acct = cloudAccountRef.current;
    if (!acct) return;
    const rotated = await rotateCloudCode(acct);
    const nextAcct: CloudAccountInfo = {
      ...acct,
      syncCode: rotated.syncCode,
      displayCode: rotated.displayCode,
      lastSyncedAtMs: Date.now(),
    };
    cloudAccountRef.current = nextAcct;
    saveCloudAccount(nextAcct);
    setCloudAccount(nextAcct);
  };

  const handleDisconnectCloud = () => {
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    cloudAccountRef.current = null;
    saveCloudAccount(null);
    setCloudAccount(null);
    setCloudStatus("disconnected");
    setCloudError(null);
  };

  const selectedSpeciesProgress = appState.selectedSpeciesId
    ? progressMap[appState.selectedSpeciesId] ?? null
    : null;

  return (
    <div
      className={`h-[100dvh] w-full flex items-center justify-center overflow-hidden ${
        appState.theme === "wood" ? "bg-[#DDD4C4]" : "bg-[#101519]"
      }`}
    >
      {/* 9:16 Locked Mobile Viewport Shell (centered max-w-[430px] on desktop) */}
      <main
        className={`relative w-full max-w-[430px] h-[100dvh] flex flex-col overflow-hidden diorama-shell sm:shadow-2xl sm:border-x ${
          appState.theme === "wood"
            ? "theme-wood sm:border-[#C7B9A2]"
            : "theme-museum sm:border-white/10"
        }`}
      >
        <TopHud
          activeTab={appState.activeTab}
          onChangeTab={(tab) => setAppState((p) => ({ ...p, activeTab: tab }))}
          rankTitle={rank.title}
          rankColor={rank.tierColor}
          gearCount={appState.gears.length}
          unlockedSpeciesCount={unlockedSpeciesCount}
          totalSpeciesCount={SPECIES_CATALOG.length}
          theme={appState.theme}
          onToggleTheme={() =>
            setAppState((p) => ({
              ...p,
              theme: p.theme === "museum" ? "wood" : "museum",
            }))
          }
          cloudAccount={cloudAccount}
          cloudStatus={cloudStatus}
          onOpenCloudSync={() => setCloudModalOpen(true)}
        />

        {appState.activeTab === "gallery" ? (
          <GearGalleryView
            gears={appState.gears}
            combos={appState.combos}
            catches={appState.catches}
            activeCategory={appState.activeGearCategory}
            selectedGearId={appState.selectedGearId}
            theme={appState.theme}
            onChangeCategory={(cat) =>
              setAppState((prev) => ({
                ...prev,
                activeGearCategory: cat,
                selectedGearId:
                  cat !== "combo"
                    ? prev.gears.find((g) => g.category === cat)?.id ?? null
                    : prev.selectedGearId,
              }))
            }
            onSelectGear={(id) =>
              setAppState((prev) => ({ ...prev, selectedGearId: id }))
            }
            onOpenAddGear={(cat) => {
              setEditingGear(null);
              setEditorDefaultCategory(cat);
              setGearEditorOpen(true);
            }}
            onOpenEditGear={(gear) => {
              setEditingGear(gear);
              setEditorDefaultCategory(gear.category);
              setGearEditorOpen(true);
            }}
            onToggleFavorite={handleToggleFavorite}
            onDeleteGear={handleDeleteGear}
            onOpenAddCombo={() => {
              setEditingCombo(null);
              setComboEditorOpen(true);
            }}
            onOpenEditCombo={(combo) => {
              setEditingCombo(combo);
              setComboEditorOpen(true);
            }}
            onDeleteCombo={handleDeleteCombo}
            onClearDemoOrAll={handleClearDemoData}
            hasDemoData={hasDemoData}
          />
        ) : (
          <FishDexView
            activeWaterType={appState.activeWaterType}
            progressMap={progressMap}
            justUnlockedSpeciesId={justUnlockedSpeciesId}
            onChangeWaterType={(wt) =>
              setAppState((prev) => ({ ...prev, activeWaterType: wt }))
            }
            onSelectSpecies={(speciesId) =>
              setAppState((prev) => ({ ...prev, selectedSpeciesId: speciesId }))
            }
            onOpenLogCatch={(preselect) => {
              setCatchPreselectSpeciesId(preselect);
              setCatchLogOpen(true);
            }}
          />
        )}

        {/* Modals */}
        <GearEditorModal
          open={gearEditorOpen}
          initialCategory={editorDefaultCategory}
          editingGear={editingGear}
          onClose={() => setGearEditorOpen(false)}
          onSave={handleSaveGear}
        />

        <ComboEditorModal
          open={comboEditorOpen}
          gears={appState.gears}
          editingCombo={editingCombo}
          onClose={() => setComboEditorOpen(false)}
          onSave={handleSaveCombo}
        />

        <SpeciesDetailModal
          progress={selectedSpeciesProgress}
          gearsById={gearsById}
          theme={appState.theme}
          anglerName={appState.anglerName}
          rankTitle={rank.title}
          onClose={() =>
            setAppState((prev) => ({ ...prev, selectedSpeciesId: null }))
          }
          onLogCatchForSpecies={(spId) => {
            setAppState((prev) => ({ ...prev, selectedSpeciesId: null }));
            setCatchPreselectSpeciesId(spId);
            setCatchLogOpen(true);
          }}
          onDeleteCatch={handleDeleteCatch}
          onJumpToGear={handleJumpToGear}
        />

        <CatchLogModal
          open={catchLogOpen}
          defaultWaterType={appState.activeWaterType}
          preselectedSpeciesId={catchPreselectSpeciesId}
          gears={appState.gears}
          combos={appState.combos}
          progressMap={progressMap}
          onClose={() => setCatchLogOpen(false)}
          onSaveCatch={handleSaveCatch}
        />

        <CelebrationModal
          event={celebration}
          theme={appState.theme}
          onClose={() => setCelebration(null)}
        />

        <CloudSyncModal
          open={cloudModalOpen}
          onClose={() => setCloudModalOpen(false)}
          account={cloudAccount}
          syncStatus={cloudStatus}
          lastError={cloudError}
          onCreateSpace={handleCreateCloudSpace}
          onJoinSpace={handleJoinCloudSpace}
          onManualSync={handleManualCloudSync}
          onRotateCode={handleRotateCloudCode}
          onDisconnect={handleDisconnectCloud}
        />
      </main>
    </div>
  );
}
