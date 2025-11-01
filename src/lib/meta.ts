import type { MetaReport } from "@lib/types";

export function extractMeta(doc: Document): MetaReport {
  const ogp: Record<string, string> = {};
  doc
    .querySelectorAll('meta[property^="og:"], meta[name^="og:"]')
    .forEach((m) => {
      const k = (
        m.getAttribute("property") ||
        m.getAttribute("name") ||
        ""
      ).trim();
      const v = m.getAttribute("content") || "";
      if (k) {
        ogp[k] = v;
      }
    });

  const meta: Record<string, string> = {};
  doc.querySelectorAll("meta[name][content]").forEach((m) => {
    const k = m.getAttribute("name")!;
    const v = m.getAttribute("content")!;
    if (!k.startsWith("og:")) {
      meta[k] = v;
    }
  });

  const ldjson: unknown[] = [];
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try {
      ldjson.push(JSON.parse(s.textContent || "{}"));
    } catch {
      //
    }
  });

  return { ogp, ldjson, meta };
}
