import type { DetectorModule } from "../types";

const detector = {
  id: "nextjs",
  label: "Next.js",
  category: "frontend",
  detect(_win, doc) {
    const hints: string[] = [];
    for (const s of Array.from(doc.scripts)) {
      const src = s.src || "";
      if (/_next\//.test(src)) {
        hints.push("/_next/ script");
      }
    }

    const cookie = document.cookie.toLowerCase();
    if (cookie.includes("x_middleware_prefetch")) {
      hints.push("cookie: x_middleware_prefetch");
    }
    return hints.length ? hints : false;
  },
} satisfies DetectorModule;

export default detector;
