import type { DetectorModule, TechFinding, TechStackReport } from "../types";

import laravel from "./laravel";
import next from "./next";
// 各 detector は `export default` で DetectorModule を出す前提
import react from "./react";
import tailwind from "./tailwind";
import vue from "./vue";
import wordpress from "./wordpress";

export const REGISTRY: DetectorModule[] = [
	react,
	vue,
	tailwind,
	next,
	wordpress,
	laravel,
];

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

	// （任意）id の重複チェック（実行時安全）
	if (process.env.NODE_ENV !== "production") {
		const seen = new Set<string>();
		for (const f of findings) {
			if (seen.has(f.id))
				console.warn(`[detectors] duplicate id detected: ${f.id}`);
			seen.add(f.id);
		}
	}

	return { findings };
}
