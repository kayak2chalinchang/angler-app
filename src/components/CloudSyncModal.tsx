import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  formatCodeLocal,
  loadApiBaseOverride,
  resolveSyncApiBase,
  saveApiBaseOverride,
  type CloudAccountInfo,
  type CloudSyncStatus,
} from "../lib/cloud-sync";

interface CloudSyncModalProps {
  open: boolean;
  onClose: () => void;
  account: CloudAccountInfo | null;
  syncStatus: CloudSyncStatus;
  lastError: string | null;
  onCreateSpace: () => Promise<void>;
  onJoinSpace: (code: string) => Promise<void>;
  onManualSync: () => Promise<void>;
  onRotateCode: () => Promise<void>;
  onDisconnect: () => void;
}

function formatSyncTime(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 15) return "刚刚";
  if (diffSec < 60) return `${diffSec} 秒前`;
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  open,
  onClose,
  account,
  syncStatus,
  lastError,
  onCreateSpace,
  onJoinSpace,
  onManualSync,
  onRotateCode,
  onDisconnect,
}) => {
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState<"create" | "join" | "sync" | "rotate" | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmRotate, setConfirmRotate] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [apiBaseInput, setApiBaseInput] = useState("");
  const [apiSavedHint, setApiSavedHint] = useState(false);

  useEffect(() => {
    if (open) {
      setLocalError(null);
      setCopied(false);
      setConfirmRotate(false);
      setConfirmLogout(false);
      setApiBaseInput(loadApiBaseOverride());
      if (!resolveSyncApiBase()) {
        setShowAdvanced(true);
      }
    }
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const effectiveBase = resolveSyncApiBase();

  const handleCreate = async () => {
    if (busy) return;
    setBusy("create");
    setLocalError(null);
    try {
      await onCreateSpace();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "创建同步码失败");
    } finally {
      setBusy(null);
    }
  };

  const handleJoin = async () => {
    const clean = joinCode.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean.length !== 8) {
      setLocalError("请输入完整的 8 位同步码（例如 BB8K-4M9P）");
      return;
    }
    if (busy) return;
    setBusy("join");
    setLocalError(null);
    try {
      await onJoinSpace(clean);
      setJoinCode("");
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "加入同步空间失败");
    } finally {
      setBusy(null);
    }
  };

  const handleSyncNow = async () => {
    if (busy) return;
    setBusy("sync");
    setLocalError(null);
    try {
      await onManualSync();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "同步失败");
    } finally {
      setBusy(null);
    }
  };

  const handleRotate = async () => {
    if (busy) return;
    setBusy("rotate");
    setLocalError(null);
    try {
      await onRotateCode();
      setConfirmRotate(false);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "更换同步码失败");
    } finally {
      setBusy(null);
    }
  };

  const handleCopyCode = async () => {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.displayCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setLocalError(`请手动长按复制：${account.displayCode}`);
    }
  };

  const handleSaveApiBase = () => {
    saveApiBaseOverride(apiBaseInput);
    setApiSavedHint(true);
    setLocalError(null);
    setTimeout(() => setApiSavedHint(false), 1800);
  };

  const displayError = localError || lastError;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3"
      role="dialog"
      aria-modal="true"
      aria-label="8位家庭码云端同步"
    >
      <div
        className="w-full max-w-[396px] max-h-[88dvh] overflow-y-auto diorama-scroll rounded-2xl border p-4 space-y-3.5 sheet-enter"
        style={{
          backgroundColor: "var(--bg-shell)",
          borderColor: "var(--border-strong)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between pb-2.5 border-b"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-1.5">
            <Cloud className="w-5 h-5 text-[#2A9D8F]" />
            <span className="text-sm font-extrabold">云端同步 · 8 位家庭/专属码</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭同步窗口"
            className="w-7 h-7 rounded-full border flex items-center justify-center"
            style={{
              backgroundColor: "var(--bg-slot)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Connected vs Disconnected View */}
        {account ? (
          <div className="space-y-3">
            <div
              className="p-3.5 rounded-2xl border text-center space-y-2"
              style={{
                backgroundColor: "rgba(42,157,143,0.12)",
                borderColor: "rgba(42,157,143,0.45)",
              }}
            >
              <div
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: "var(--bg-shell)",
                  borderColor: "rgba(42,157,143,0.45)",
                  color: "#2A9D8F",
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {syncStatus === "syncing"
                    ? "云端同步中…"
                    : syncStatus === "error"
                    ? "离线暂存 · 联网自动补传"
                    : `独立分区 angler 已同步 · ${formatSyncTime(account.lastSyncedAtMs)}`}
                </span>
              </div>

              <div className="font-mono text-3xl font-black tracking-[0.16em] select-all py-1 text-[#E9C46A]">
                {account.displayCode}
              </div>

              <p
                className="text-[11px] leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                与胎动 App 共用同一套 8 位码体系，本应用数据保存在独立分区{" "}
                <code className="text-[#2A9D8F] font-mono">angler</code>{" "}
                中，换机或清缓存输入此码即可找回全部渔具与图鉴。
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="py-2 px-3 rounded-xl text-xs font-extrabold text-[#1E262C] inline-flex items-center justify-center gap-1 active:scale-95"
                  style={{ backgroundColor: "#E9C46A" }}
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? "已复制 ✓" : "复制同步码"}</span>
                </button>
                <button
                  type="button"
                  disabled={busy === "sync"}
                  onClick={handleSyncNow}
                  className="py-2 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 disabled:opacity-50 active:scale-95"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${busy === "sync" ? "animate-spin" : ""}`}
                  />
                  <span>{busy === "sync" ? "同步中…" : "立即同步"}</span>
                </button>
              </div>
            </div>

            {/* Rotate / Disconnect */}
            {confirmRotate ? (
              <div
                className="p-3 rounded-xl border space-y-2"
                style={{
                  backgroundColor: "rgba(231,111,81,0.14)",
                  borderColor: "rgba(231,111,81,0.5)",
                }}
              >
                <div className="text-[11px] leading-relaxed text-[#E76F51] font-semibold">
                  注意：重置后旧同步码将立即失效。若与胎动/待产包共用同一家庭码，其他 App
                  的旧码也会同步变更！确定重置？
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmRotate(false)}
                    className="py-1.5 rounded-lg border text-xs font-bold"
                    style={{
                      backgroundColor: "var(--bg-slot)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    disabled={busy === "rotate"}
                    onClick={handleRotate}
                    className="py-1.5 rounded-lg bg-[#E76F51] text-white text-xs font-extrabold"
                  >
                    {busy === "rotate" ? "生成中…" : "确认换新码"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRotate(true)}
                  className="py-2 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 active:scale-95"
                  style={{
                    backgroundColor: "var(--bg-slot)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>重置同步码</span>
                </button>

                {confirmLogout ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDisconnect();
                      setConfirmLogout(false);
                    }}
                    className="py-2 px-2.5 rounded-xl bg-[#D63329] text-white text-xs font-extrabold"
                  >
                    确认退出空间
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmLogout(true)}
                    className="py-2 px-2.5 rounded-xl border text-xs font-bold text-[#E76F51] inline-flex items-center justify-center gap-1 active:scale-95"
                    style={{
                      backgroundColor: "rgba(231,111,81,0.1)",
                      borderColor: "rgba(231,111,81,0.35)",
                    }}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>切换/退出码</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Option 1: Join Existing Family Code (Recommended for reuse!) */}
            <div className="p-3.5 rounded-2xl border space-y-2 diorama-card">
              <div className="text-xs font-extrabold">
                🔑 复用已有 8 位家庭码 · 或多机同步
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={9}
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(formatCodeLocal(e.target.value));
                    setLocalError(null);
                  }}
                  placeholder="输入如 BB8K-4M9P"
                  className="font-mono flex-1 px-3 py-2 rounded-xl border text-sm font-black tracking-widest uppercase outline-none"
                  style={{
                    backgroundColor: "var(--bg-slot)",
                    borderColor: "var(--border-strong)",
                  }}
                />
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={handleJoin}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold text-white flex-shrink-0 disabled:opacity-50 active:scale-95"
                  style={{ backgroundColor: "#2A9D8F" }}
                >
                  {busy === "join" ? "验证中" : "加入"}
                </button>
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                可直接填你在胎动 App 使用的 8 位码：自动开辟独立的{" "}
                <code className="font-mono text-[#2A9D8F]">angler</code>{" "}
                存储区，不覆盖其他 App 数据；若两端均有记录会自动按 ID 合并。
              </p>
            </div>

            {/* Option 2: Create Brand-New Space */}
            <div
              className="p-3.5 rounded-2xl border space-y-2"
              style={{
                backgroundColor: "rgba(233,196,106,0.08)",
                borderColor: "rgba(233,196,106,0.35)",
              }}
            >
              <div className="text-xs font-extrabold">
                ✨ 首次使用 · 生成独立 8 位钓友码
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                分配永不重复的 8 位专属同步码，并立即把本机渔具陈列馆与鱼获图鉴安全备份到云端。
              </p>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={handleCreate}
                className="w-full py-2.5 rounded-xl text-xs font-extrabold text-[#1E262C] inline-flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-98"
                style={{ backgroundColor: "#E9C46A" }}
              >
                <Sparkles className="w-4 h-4" />
                <span>{busy === "create" ? "正在分配专属码…" : "一键生成我的 8 位同步码"}</span>
              </button>
            </div>
          </div>
        )}

        {displayError && (
          <div className="px-3 py-2 rounded-xl border text-xs font-semibold bg-[#E76F51]/15 border-[#E76F51]/50 text-[#E76F51]">
            ⚠️ {displayError}
          </div>
        )}

        {/* Advanced Sealos Backend URL Config */}
        <div
          className="border-t border-dashed pt-2.5"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="w-full flex items-center justify-between text-[11px] font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            <span className="truncate">云端后端地址：{effectiveBase || "未配置"}</span>
            {showAdvanced ? (
              <ChevronUp className="w-3.5 h-3.5 flex-shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" />
            )}
          </button>

          {showAdvanced && (
            <div className="mt-2 space-y-1.5">
              <div className="flex gap-1.5">
                <input
                  type="url"
                  value={apiBaseInput}
                  onChange={(e) => setApiBaseInput(e.target.value)}
                  placeholder="https://你的共用后端域名.sealosbja.site"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                  style={{
                    backgroundColor: "var(--bg-slot)",
                    borderColor: "var(--border-subtle)",
                  }}
                />
                <button
                  type="button"
                  onClick={handleSaveApiBase}
                  className="px-3 py-1.5 rounded-lg text-xs font-extrabold text-[#1E262C] flex-shrink-0"
                  style={{ backgroundColor: "#E9C46A" }}
                >
                  {apiSavedHint ? "已保存 ✓" : "保存"}
                </button>
              </div>
              <p className="text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                本地开发自动连接 3000 端口；部署在 Sealos 时配置环境变量{" "}
                <code>SYNC_API_BASE</code> 即可免填直连。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
