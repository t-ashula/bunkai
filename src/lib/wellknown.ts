import { getCache, setCache } from "@lib/cache";
import type { FetchResult, WellKnownKind } from "@lib/types";

const TTL_MS_DEFAULT = 1000 * 60 * 60 * 24; // 24h

const CANDIDATES: { kind: WellKnownKind; path: string }[] = [
  { kind: "robots.txt", path: "/robots.txt" },
  { kind: "security.txt", path: "/security.txt" },
  { kind: ".well-known/security.txt", path: "/.well-known/security.txt" },
  { kind: "llms.txt", path: "/llms.txt" },
  { kind: ".well-known/llms.txt", path: "/.well-known/llms.txt" },
  { kind: "sitemap.xml", path: "/sitemap.xml" },
];

async function fetchText(url: string): Promise<FetchResult> {
  try {
    const res = await fetch(url, { method: "GET", redirect: "follow" });
    const ct = res.headers.get("content-type") || undefined;
    const text = await res.text();
    return {
      url,
      status: res.status,
      ok: res.ok,
      contentType: ct,
      bodyText: text,
      fetchedAt: Date.now(),
      fromCache: false,
    };
  } catch {
    return {
      url,
      status: null,
      ok: false,
      fetchedAt: Date.now(),
      fromCache: false,
    };
  }
}

export async function fetchWellKnown(origin: string, ttlMs = TTL_MS_DEFAULT) {
  const base = new URL(origin).origin;
  const results: Record<string, FetchResult> = {};

  for (const c of CANDIDATES) {
    const key = `wk:${base}${c.path}`;
    const cached = await getCache<FetchResult>(key);
    if (cached) {
      results[c.kind] = { ...cached, fromCache: true };
      continue;
    }
    const out = await fetchText(`${base}${c.path}`);
    results[c.kind] = out;
    if (out.ok) {
      await setCache(key, out, ttlMs);
    }
  }

  // sitemap discovery from robots.txt
  const robots = results["robots.txt"]?.bodyText || "";
  const sitemaps = Array.from(robots.matchAll(/^sitemap:\s*(.+)$/gim)).map(
    (m) => m[1].trim(),
  );
  if (sitemaps.length) {
    for (const sm of sitemaps) {
      const key = `wk:${sm}`;
      const cached = await getCache<FetchResult>(key);
      if (cached) {
        continue;
      }
      const out = await fetchText(sm);
      results[`sitemap:${sm}`] = out;
      if (out.ok) {
        await setCache(key, out, ttlMs);
      }
    }
  }

  return results;
}
