export interface DocCheckResult {
  url: string;
  status: number;
  lastModified?: string;
  etag?: string;
  /** Hash of the response body, used to detect content changes. */
  hash?: string;
  error?: string;
}
export interface DocCheckResponse {
  checkedAt: string;
  results: DocCheckResult[];
}
export type SyncMode = "baseline" | "live" | "manual";
export interface SyncState {
  lastSynced: string;
  mode: SyncMode;
  snapshot: Record<string, string>;
  changed: string[];
  failed: string[];
}
