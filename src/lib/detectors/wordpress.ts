import type { DetectorModule } from "../types";

const detector = {
  id: "wordpress",
  label: "WordPress",
  category: "cms",
  detect(_win, doc) {
    const hints: string[] = [];
    const gen =
      doc
        .querySelector('meta[name="generator"]')
        ?.getAttribute("content")
        ?.toLowerCase() || "";
    if (gen.includes("wordpress")) {
      hints.push(`meta generator: ${gen}`);
    }

    const wpAsset = Array.from(
      doc.querySelectorAll("link[href], script[src]"),
    ).some((el) =>
      /\/wp-(content|includes)\//.test(
        el.getAttribute("href") || el.getAttribute("src") || "",
      ),
    );
    if (wpAsset) {
      hints.push("/wp-content/ or /wp-includes/");
    }
    return hints.length ? hints : false;
  },
} satisfies DetectorModule;

export default detector;
