// ---- Well-known 検出関連（従来どおり）----
export type WellKnownKind =
  | "robots.txt"
  | "security.txt"
  | "llms.txt"
  | "sitemap.xml"
  | ".well-known/security.txt"
  | ".well-known/llms.txt";

export interface FetchResult {
  url: string;
  status: number | null;
  ok: boolean;
  contentType?: string;
  bodyText?: string;
  fetchedAt: number;
  fromCache: boolean;
}

export interface CacheEntry<T = unknown> {
  value: T;
  storedAt: number; // epoch ms
  ttlMs: number;
}

// ---- メタ情報抽出 ----
export interface MetaReport {
  ogp: Record<string, string>;
  ldjson: unknown[];
  meta: Record<string, string>;
}

// ---- Tech Stack 検出（新しい統一形式）----
export type TechCategory =
  | "frontend"
  | "backend"
  | "cms"
  | "build"
  | "infra"
  | "other";

export interface DetectorModule {
  id: string; // 例: "react"
  label: string; // 例: "React"
  category: TechCategory; // 例: "frontend"
   
  detect: (win: typeof window, doc: Document) => string[] | false;
}

export interface TechFinding {
  id: string;
  label: string;
  category: TechCategory;
  hints: string[];
}

export interface TechStackReport {
  findings: TechFinding[];
}
