import { fetchWellKnown } from "@lib/wellknown";
import { clearCache } from "@lib/cache";

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (msg?.type === "FETCH_WELL_KNOWN") {
      const { origin, ttlMs } = msg;
      const data = await fetchWellKnown(origin, ttlMs);
      sendResponse({ ok: true, data });
    } else if (msg?.type === "CLEAR_CACHE") {
      await clearCache(msg.prefix);
      sendResponse({ ok: true });
    }
  })();
  return true; // keep channel open for async
});
