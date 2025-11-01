import type { DetectorModule } from "../types";

const detector = {
  id: "tailwind",
  label: "Tailwind CSS",
  category: "frontend",
  detect(_win, doc) {
    const hints: string[] = [];
    const selectors = [".flex", ".grid", ".mt-4", ".text-center", ".p-4"];
    if (selectors.some((sel) => doc.querySelector(sel))) {
      hints.push("utility classes detected");
    }
    if (
      Array.from(doc.querySelectorAll("script[src]")).some((s) =>
        /tailwind/i.test(s.getAttribute("src") || ""),
      )
    ) {
      hints.push("tailwind script referenced");
    }
    return hints.length ? hints : false;
  },
} satisfies DetectorModule;

export default detector;
