import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";
import { functions } from "@dynatrace-sdk/app-utils";
import { DOC_URLS } from "../legacy/generated/docUrls";
import type { DocCheckResponse, SyncState } from "./types";

const KEY = "data-onboarding-explorer.docsync.v1";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** Date the bundled content was last reviewed against docs.dynatrace.com. */
export const CONTENT_BASELINE = "2026-12-17T00:00:00.000Z";

const initial: SyncState = {
  lastSynced: CONTENT_BASELINE, mode: "baseline", snapshot: {}, changed: [], failed: [],
};

function load(): SyncState {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...initial, ...(JSON.parse(raw) as Partial<SyncState>) } : initial;
  } catch {
    return initial;
  }
}

interface Ctx {
  state: SyncState;
  running: boolean;
  error?: string;
  nextDue: Date;
  isDue: boolean;
  /** Live check through the app function. */
  runLiveCheck: () => Promise<void>;
  /** Manual fallback: record that a person reviewed the docs. */
  markReviewed: () => void;
}
const DocSyncContext = createContext<Ctx | undefined>(undefined);

export const DocSyncProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<SyncState>(load);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string>();
  const busy = useRef(false);

  const persist = useCallback((s: SyncState) => {
    setState(s);
    try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ }
  }, []);

  const runLiveCheck = useCallback(async () => {
    if (busy.current) return;
    busy.current = true; setRunning(true); setError(undefined);
    try {
      const res = await functions.call("check-docs", { data: { urls: DOC_URLS } });
      const body = (await res.json()) as DocCheckResponse;
      const prev = state.snapshot;
      const snapshot: Record<string, string> = {};
      const changed: string[] = [];
      const failed: string[] = [];
      for (const r of body.results) {
        if (r.status < 200 || r.status >= 400) { failed.push(r.url); if (prev[r.url]) snapshot[r.url] = prev[r.url]; continue; }
        snapshot[r.url] = r.hash ?? r.etag ?? r.lastModified ?? "";
        if (prev[r.url] && prev[r.url] !== snapshot[r.url]) changed.push(r.url);
      }
      persist({ lastSynced: body.checkedAt, mode: "live", snapshot, changed, failed });
    } catch (e) {
      setError(
        (e instanceof Error ? e.message : "Check failed") +
          " - use manual review, or see the README to allow-list docs.dynatrace.com.",
      );
    } finally {
      busy.current = false; setRunning(false);
    }
  }, [persist, state.snapshot]);

  const markReviewed = useCallback(() => {
    persist({ ...state, lastSynced: new Date().toISOString(), mode: "manual" });
  }, [persist, state]);

  const nextDue = useMemo(() => new Date(new Date(state.lastSynced).getTime() + WEEK_MS), [state.lastSynced]);
  const isDue = nextDue.getTime() <= Date.now();

  // Weekly cadence: when the app is opened (and hourly while open) run the check if a week has passed.
  useEffect(() => {
    const tick = () => { if (new Date(state.lastSynced).getTime() + WEEK_MS <= Date.now()) void runLiveCheck(); };
    tick();
    const id = window.setInterval(tick, 60 * 60 * 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.lastSynced]);

  const value = useMemo(
    () => ({ state, running, error, nextDue, isDue, runLiveCheck, markReviewed }),
    [state, running, error, nextDue, isDue, runLiveCheck, markReviewed],
  );
  return <DocSyncContext.Provider value={value}>{children}</DocSyncContext.Provider>;
};

export const useDocSync = (): Ctx => {
  const c = useContext(DocSyncContext);
  if (!c) throw new Error("useDocSync must be used inside DocSyncProvider");
  return c;
};
