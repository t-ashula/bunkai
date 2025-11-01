import type { TechStackReport } from "@lib/types";

export function detectFrontend(
  win: typeof window,
  doc: Document,
  hints: string[],
): string[] {
  const found: Set<string> = new Set();

  // React
  if ((win as any).__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    found.add("React");
    hints.push("__REACT_DEVTOOLS_GLOBAL_HOOK__ present");
  }
  if (doc.querySelector("[data-reactroot], [data-reactid]")) {
    found.add("React");
    hints.push("data-reactroot present");
  }

  // Vue
  if ((win as any).__VUE__) {
    found.add("Vue");
    hints.push("__VUE__ present");
  }
  if (doc.querySelector("[data-v-app], [data-vue-meta]")) {
    found.add("Vue");
    hints.push("data-v-* present");
  }

  // Svelte
  if (doc.querySelector("[data-svelte]")) {
    found.add("Svelte");
    hints.push("data-svelte present");
  }

  // Angular
  if ((win as any).ng) {
    found.add("Angular");
    hints.push("window.ng present");
  }
  if (doc.querySelector("[ng-version]")) {
    found.add("Angular");
    hints.push("[ng-version] attribute");
  }

  // Next.js / Nuxt / Vite hints
  for (const s of Array.from(doc.scripts)) {
    const src = s.src || "";
    if (/\/_next\//.test(src)) {
      found.add("Next.js");
      hints.push("/_next/ script");
    }
    if (/\/_nuxt\//.test(src)) {
      found.add("Nuxt");
      hints.push("/_nuxt/ script");
    }
    if (/vite\/client/.test(src)) {
      found.add("Vite");
      hints.push("vite client script");
    }
  }

  return Array.from(found);
}
