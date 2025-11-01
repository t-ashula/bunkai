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

export interface TechStackReport {
  frontend: string[];
  backend: string[];
  cms: string[];
  hints: string[]; // raw hints for debugging
}

export interface MetaReport {
  ogp: Record<string, string>;
  ldjson: unknown[];
  meta: Record<string, string>;
}
