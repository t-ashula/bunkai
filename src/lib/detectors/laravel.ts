import type { DetectorModule } from "../types";

const detector = {
	id: "laravel",
	label: "Laravel",
	category: "backend",
	detect(_win, _doc) {
		const hints: string[] = [];
		const cookie = document.cookie.toLowerCase();
		if (cookie.includes("laravel_session"))
			hints.push("cookie: laravel_session");
		return hints.length ? hints : false;
	},
} satisfies DetectorModule;

export default detector;
