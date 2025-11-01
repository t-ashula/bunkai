import type { MetaReport, TechStackReport } from "./lib/types";
import { extractMeta } from "./lib/meta";
import { detectFrontend } from "./lib/detectors/frontend";
import { detectBackend } from "./lib/detectors/backend";
import { detectCms } from "./lib/detectors/cms";

function buildTechReport(): TechStackReport {
  const hints: string[] = [];
  const frontend = detectFrontend(window, document, hints);
  const backend = detectBackend(document, hints);
  const cms = detectCms(document, hints);
  return { frontend, backend, cms, hints };
}

function makeSnapshot() {
  const meta: MetaReport = extractMeta(document);
  const tech: TechStackReport = buildTechReport();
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

// popup からの要求（REQUEST_SNAPSHOT / PING）に応答
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "REQUEST_SNAPSHOT" || msg?.type === "PING") {
    try {
      chrome.runtime.sendMessage(makeSnapshot());
    } catch {}
    sendResponse?.({ ok: true });
    return true;
  }
});

// 初回ロード時も送信
if (
  document.readyState === "complete" ||
  document.readyState === "interactive"
) {
  sendContentSnapshot();
} else {
  window.addEventListener("DOMContentLoaded", sendContentSnapshot);
}
