import { runDetectors } from "./lib/detectors";
import { extractMeta } from "./lib/meta";
import type { MetaReport } from "./lib/types";

function makeSnapshot() {
  const meta: MetaReport = extractMeta(document);
  const tech = runDetectors(window, document);
  return {
    type: "CONTENT_SNAPSHOT",
    url: location.href,
    origin: location.origin,
    meta,
    tech,
  };
}

function sendContentSnapshot() {
  chrome.runtime.sendMessage(makeSnapshot());
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "REQUEST_SNAPSHOT" || msg?.type === "PING") {
    chrome.runtime.sendMessage(makeSnapshot());
    sendResponse?.({ ok: true });
    return true;
  }
});

if (
  document.readyState === "complete" ||
  document.readyState === "interactive"
) {
  sendContentSnapshot();
} else {
  window.addEventListener("DOMContentLoaded", sendContentSnapshot);
}
