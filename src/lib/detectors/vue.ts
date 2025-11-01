import type { DetectorModule } from "../types";

const detector = {
  id: "vue",
  label: "Vue",
  category: "frontend",
  detect(win, doc) {
    const hints: string[] = [];
    if ((win as any).__VUE__) {
      hints.push("__VUE__ present");
    }
    if (doc.querySelector("[data-v-app], [data-vue-meta]")) {
      hints.push("data-v-* present");
    }
    return hints.length ? hints : false;
  },
} satisfies DetectorModule;

export default detector;
