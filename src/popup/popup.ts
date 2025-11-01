function qs<T extends Element = Element>(
  sel: string,
  root: ParentNode = document,
) {
  return root.querySelector(sel) as T;
}
function qsa<T extends Element = Element>(
  sel: string,
  root: ParentNode = document,
) {
  return Array.from(root.querySelectorAll(sel)) as T[];
}

// content script からのスナップショット受信
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "CONTENT_SNAPSHOT") {
    renderContentPanels(msg);
  }
});

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function requestWellKnown(origin: string) {
  const res = await chrome.runtime.sendMessage({
    type: "FETCH_WELL_KNOWN",
    origin,
  });
  return res?.data || {};
}

function renderKV(obj: Record<string, string>) {
  const entries = Object.entries(obj);
  if (!entries.length) {
    return '<p class="muted">(none)</p>';
  }
  return `<div class="kv">${entries
    .map(
      ([k, v]) =>
        `<div class="muted">${k}</div><div>${escapeHtml(String(v))}</div>`,
    )
    .join("")}</div>`;
}

function escapeHtml(s: string) {
  return s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
}

function renderContentPanels(content: any) {
  const meta = content?.meta;
  const tech = content?.tech;

  const findings: Array<{
    id: string;
    label: string;
    category: string;
    hints: string[];
  }> = tech?.findings || [];

  // カテゴリごとにグループ化
  const ORDER = [
    "frontend",
    "backend",
    "cms",
    "build",
    "infra",
    "other",
  ] as const;
  const TITLE: Record<string, string> = {
    frontend: "Frontend",
    backend: "Backend",
    cms: "CMS",
    build: "Build",
    infra: "Infra",
    other: "Other",
  };

  const byCat = new Map<string, typeof findings>();
  for (const f of findings) {
    if (!byCat.has(f.category)) {
      byCat.set(f.category, []);
    }
    byCat.get(f.category)!.push(f);
  }

  // Tech パネルを findings ベースで描画
  const techHtml = ORDER.filter((cat) => byCat.has(cat))
    .map((cat) => {
      const items = byCat.get(cat)!;

      // ラベル重複をまとめる（同一技術が複数ヒントを持つ場合）
      const labelMap = new Map<string, string[]>();
      for (const it of items) {
        const arr = labelMap.get(it.label) || [];
        arr.push(...it.hints);
        labelMap.set(it.label, arr);
      }

      const list = Array.from(labelMap.entries())
        .map(([label, hints]) => {
          const hintBlock = hints.length
            ? `<details><summary>Hints</summary><pre>${escapeHtml(
                hints.join("\n"),
              )}</pre></details>`
            : "";
          return `<li><strong>${escapeHtml(label)}</strong>${hintBlock}</li>`;
        })
        .join("");

      return `<section>
        <h3>${TITLE[cat] || cat}</h3>
        <ul style="margin:6px 0 12px 16px;">${
          list || '<li class="muted">(none)</li>'
        }</ul>
      </section>`;
    })
    .join("");

  qs("#panel-tech").innerHTML =
    techHtml || '<p class="muted">(no detections)</p>';

  // Meta は従来どおり
  qs("#panel-meta").innerHTML = `
    <h3>Open Graph</h3>${renderKV(meta?.ogp || {})}
    <h3>Meta</h3>${renderKV(meta?.meta || {})}
    <h3>LD+JSON</h3><pre>${escapeHtml(
      JSON.stringify(meta?.ldjson || [], null, 2),
    )}</pre>
  `;
}

async function render() {
  const tab = await getActiveTab();
  const origin = new URL(tab?.url || location.origin).origin;
  qs("#origin").textContent = origin.replace(/^https?:\/\//, "");

  // Well-known: まずローディング表示
  qs("#panel-resources").innerHTML =
    '<div class="loading-row"><div class="spinner" role="status" aria-label="Loading"></div><span>Loading…</span></div>';

  // popup を開いたら毎回最新 snapshot を要求
  if (tab?.id) {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: "REQUEST_SNAPSHOT" });
    } catch {
      //
    }
  }

  try {
    const wk = await requestWellKnown(origin);
    const keys = Object.keys(wk);
    qs("#panel-resources").innerHTML = keys.length
      ? keys
          .map((k) => {
            const r = wk[k];
            const badge = r.fromCache ? "(cache)" : "";
            const head = `${k} ${badge}`;
            const ct = r.contentType
              ? ` <span class="muted">${r.contentType}</span>`
              : "";
            const body = r.bodyText
              ? `<details><summary>Body</summary><pre>${escapeHtml(
                  String(r.bodyText).slice(0, 4000),
                )}</pre></details>`
              : "";
            return `<article><h3>${head}${ct}</h3><div class="muted">${r.status}</div>${body}</article>`;
          })
          .join("<hr/>")
      : '<p class="muted">No well-known resources detected.</p>';
  } catch {
    qs("#panel-resources").innerHTML =
      '<p class="muted">Failed to load well-known resources.</p>';
  }
}

// タブ切替
qsa("nav.tabs button").forEach((btn) => {
  btn.addEventListener("click", () => {
    qsa("nav.tabs button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.getAttribute("data-tab");
    ["resources", "tech", "meta"].forEach((name) => {
      qs(`#panel-${name}`).style.display = name === tab ? "block" : "none";
    });
  });
});

qs<HTMLButtonElement>("#refresh").addEventListener("click", async () => {
  const tab = await getActiveTab();
  if (tab?.id) {
    // Refresh 押下時もローディングにしておく
    qs("#panel-resources").innerHTML =
      '<div class="loading-row"><div class="spinner" role="status" aria-label="Loading"></div><span>Loading…</span></div>';
    await chrome.tabs.reload(tab.id, { bypassCache: true });
    await render();
    setTimeout(
      () =>
        chrome.tabs
          .sendMessage(tab.id!, { type: "REQUEST_SNAPSHOT" })
          .catch(() => {}),
      500,
    );
  }
});

qs<HTMLButtonElement>("#clear").addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "CLEAR_CACHE", prefix: "wk:" });
  await render();
});

render();
