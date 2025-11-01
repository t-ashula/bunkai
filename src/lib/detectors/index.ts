import type { TechFinding, TechStackReport } from "../types";
import { REGISTRY } from "./registry.gen";

export function runDetectors(
  win: typeof window,
  doc: Document,
): TechStackReport {
  const findings: TechFinding[] = [];

  for (const d of REGISTRY) {
    const res = d.detect(win, doc);
    if (Array.isArray(res) && res.length) {
      findings.push({
        id: d.id,
        label: d.label,
        category: d.category,
        hints: res,
      });
    }
  }

  return { findings };
}
