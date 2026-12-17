/**
 * Weekly documentation review backend.
 * Browsers cannot fetch docs.dynatrace.com directly (CSP/CORS), so the UI calls
 * this app function, which runs in the Dynatrace JS runtime. The outbound host
 * must be allow-listed in Settings > External requests (see README).
 */
interface DocCheckResult {
  url: string;
  status: number;
  lastModified?: string;
  etag?: string;
  hash?: string;
  error?: string;
}

const ALLOWED_HOST = "docs.dynatrace.com";
const MAX_URLS = 100;
const CONCURRENCY = 6;

function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `${text.length}-${(h >>> 0).toString(16)}`;
}

async function check(url: string): Promise<DocCheckResult> {
  try {
    const res = await fetch(url, { headers: { Accept: "text/html" } });
    const body = await res.text();
    return {
      url,
      status: res.status,
      lastModified: res.headers.get("last-modified") ?? undefined,
      etag: res.headers.get("etag") ?? undefined,
      hash: hash(body),
    };
  } catch (e) {
    return { url, status: 0, error: e instanceof Error ? e.message : String(e) };
  }
}

export default async function (payload: { urls?: string[] }) {
  const urls = (payload?.urls ?? [])
    .filter((u) => {
      try {
        const p = new URL(u);
        return p.protocol === "https:" && p.hostname === ALLOWED_HOST;
      } catch {
        return false;
      }
    })
    .slice(0, MAX_URLS);

  const results: DocCheckResult[] = [];
  let next = 0;
  const worker = async () => {
    while (next < urls.length) results.push(await check(urls[next++]));
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return { checkedAt: new Date().toISOString(), results };
}
