import type { DetectorModule } from "../types";

const detector = {
  id: "react",
  label: "React",
  category: "frontend",
  detect(win, doc) {
    const hints: string[] = [];
    if ((win as any).__REACT_DEVTOOLS_GLOBAL_HOOK__) {
      hints.push("__REACT_DEVTOOLS_GLOBAL_HOOK__ present");
    }
    if (doc.querySelector("[data-reactroot], [data-reactid]")) {
      hints.push("data-reactroot / data-reactid present");
    }
    return hints.length ? hints : false;
  },
} satisfies DetectorModule;

export default detector;
