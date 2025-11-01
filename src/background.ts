import { clearCache } from "@lib/cache";
import { fetchWellKnown } from "@lib/wellknown";

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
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
