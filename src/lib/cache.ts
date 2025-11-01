const NAMESPACE = "cache:v1";

export async function getCache<T>(key: string): Promise<T | null> {
  const obj = await chrome.storage.local.get([NAMESPACE, key]);
  const entry = obj?.[key] as
    | { value: T; storedAt: number; ttlMs: number }
    | undefined;
  if (!entry) {
    return null;
  }
  const expired = Date.now() - entry.storedAt > entry.ttlMs;
  if (expired) {
    await chrome.storage.local.remove(key);
    return null;
  }
  return entry.value;
}

export async function setCache<T>(key: string, value: T, ttlMs: number) {
  await chrome.storage.local.set({
    [key]: { value, storedAt: Date.now(), ttlMs },
  });
}

export async function clearCache(prefix?: string) {
  const all = await chrome.storage.local.get(null);
  const keys = Object.keys(all).filter((k) =>
    prefix ? k.startsWith(prefix) : true,
  );
  if (keys.length) {
    await chrome.storage.local.remove(keys);
  }
}
