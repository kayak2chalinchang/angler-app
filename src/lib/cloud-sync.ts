import type { AnglerCloudSnapshot } from "../types/angler";

const CLOUD_ACCOUNT_KEY = "angler_cloud_account_v1";
const API_BASE_OVERRIDE_KEY = "angler_sync_api_base_v1";
export const APP_NAMESPACE = "angler";

export interface CloudAccountInfo {
  syncCode: string; // normalized 8 chars, e.g. "BB8K4M9P"
  displayCode: string; // formatted "BB8K-4M9P"
  token: string;
  revision: number;
  lastSyncedAtMs: number;
}

export type CloudSyncStatus = "disconnected" | "syncing" | "synced" | "error";

declare global {
  interface Window {
    __ANGLER_SYNC_CONFIG__?: {
      apiBase?: string;
    };
  }
}

function stripTrailingSlash(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function loadApiBaseOverride(): string {
  if (typeof window === "undefined") return "";
  try {
    return stripTrailingSlash(window.localStorage.getItem(API_BASE_OVERRIDE_KEY) || "");
  } catch {
    return "";
  }
}

export function saveApiBaseOverride(url: string): void {
  if (typeof window === "undefined") return;
  try {
    const clean = stripTrailingSlash(url);
    if (!clean) {
      window.localStorage.removeItem(API_BASE_OVERRIDE_KEY);
    } else {
      window.localStorage.setItem(API_BASE_OVERRIDE_KEY, clean);
    }
  } catch {
    // ignore
  }
}

/**
 * Resolves the shared baby-care-app 8-digit family-code backend URL in priority order:
 * 1. User manual override in localStorage
 * 2. Sealos Docker runtime-injected `/runtime-config.js` (`SYNC_API_BASE` env var)
 * 3. Build-time Vite env (`VITE_SYNC_API_BASE`)
 * 4. Local dev auto-detect (port 3003 / 5173 / localhost -> sibling port 3000)
 */
export function resolveSyncApiBase(): string {
  const override = loadApiBaseOverride();
  if (override) return override;

  if (typeof window !== "undefined") {
    const runtimeBase = stripTrailingSlash(window.__ANGLER_SYNC_CONFIG__?.apiBase || "");
    if (runtimeBase) return runtimeBase;
  }

  const buildBase = stripTrailingSlash(
    (import.meta as unknown as { env?: { VITE_SYNC_API_BASE?: string } }).env
      ?.VITE_SYNC_API_BASE || ""
  );
  if (buildBase) return buildBase;

  if (typeof window !== "undefined") {
    const { protocol, hostname, port } = window.location;
    if (
      port === "3003" ||
      port === "5173" ||
      hostname === "localhost" ||
      hostname === "127.0.0.1"
    ) {
      return `${protocol}//${hostname}:3000`;
    }
  }

  return "";
}

export function formatCodeLocal(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
}

export function loadCloudAccount(): CloudAccountInfo | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CLOUD_ACCOUNT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CloudAccountInfo>;
    if (
      typeof parsed.syncCode !== "string" ||
      typeof parsed.token !== "string" ||
      !parsed.syncCode ||
      !parsed.token
    ) {
      return null;
    }
    return {
      syncCode: parsed.syncCode,
      displayCode:
        typeof parsed.displayCode === "string" && parsed.displayCode
          ? parsed.displayCode
          : formatCodeLocal(parsed.syncCode),
      token: parsed.token,
      revision: typeof parsed.revision === "number" ? parsed.revision : 1,
      lastSyncedAtMs:
        typeof parsed.lastSyncedAtMs === "number" ? parsed.lastSyncedAtMs : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveCloudAccount(account: CloudAccountInfo | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!account) {
      window.localStorage.removeItem(CLOUD_ACCOUNT_KEY);
    } else {
      window.localStorage.setItem(CLOUD_ACCOUNT_KEY, JSON.stringify(account));
    }
  } catch {
    // ignore
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = resolveSyncApiBase();
  if (!base) {
    throw new Error(
      "请先在下方「云端服务地址」填写共用后端网址（或在 Sealos 环境变量配置 SYNC_API_BASE）"
    );
  }
  const url = `${base}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(`无法连接云端服务（${base}），请检查网络或服务地址`);
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // non-json error
  }

  if (!res.ok) {
    const errMsg =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `云端服务返回错误 (${res.status})`;
    const err = new Error(errMsg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return data as T;
}

export async function createCloudSpace(
  initialSnapshot: AnglerCloudSnapshot
): Promise<CloudAccountInfo> {
  const data = await apiFetch<{
    syncCode: string;
    displayCode: string;
    token: string;
    revision: number;
    updatedAt: string;
  }>("/api/pregnancy/spaces", {
    method: "POST",
    body: JSON.stringify({ app: APP_NAMESPACE, state: initialSnapshot }),
  });

  return {
    syncCode: data.syncCode,
    displayCode: data.displayCode,
    token: data.token,
    revision: data.revision,
    lastSyncedAtMs: Date.now(),
  };
}

export async function joinCloudSpace(code: string): Promise<{
  account: CloudAccountInfo;
  state: Partial<AnglerCloudSnapshot>;
}> {
  const data = await apiFetch<{
    syncCode: string;
    displayCode: string;
    token: string;
    state: Partial<AnglerCloudSnapshot>;
    revision: number;
    updatedAt: string;
  }>("/api/pregnancy/join", {
    method: "POST",
    body: JSON.stringify({ code, app: APP_NAMESPACE }),
  });

  return {
    account: {
      syncCode: data.syncCode,
      displayCode: data.displayCode,
      token: data.token,
      revision: data.revision,
      lastSyncedAtMs: Date.now(),
    },
    state: data.state || {},
  };
}

export async function pullCloudSnapshot(
  account: CloudAccountInfo,
  sinceRevision?: number
): Promise<{
  unchanged: boolean;
  syncCode: string;
  displayCode: string;
  revision: number;
  state?: Partial<AnglerCloudSnapshot>;
}> {
  const params = new URLSearchParams({ app: APP_NAMESPACE });
  if (typeof sinceRevision === "number") {
    params.set("sinceRevision", String(sinceRevision));
  }
  return apiFetch(`/api/pregnancy/sync?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${account.token}`,
    },
  });
}

export async function pushCloudSnapshot(
  account: CloudAccountInfo,
  snapshot: AnglerCloudSnapshot
): Promise<{ revision: number; updatedAt: string }> {
  return apiFetch("/api/pregnancy/sync", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${account.token}`,
    },
    body: JSON.stringify({ app: APP_NAMESPACE, state: snapshot }),
  });
}

export async function rotateCloudCode(
  account: CloudAccountInfo
): Promise<{ syncCode: string; displayCode: string; updatedAt: string }> {
  return apiFetch("/api/pregnancy/rotate-code", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${account.token}`,
    },
  });
}
